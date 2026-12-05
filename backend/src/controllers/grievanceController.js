import Grievance from '../models/Grievance.js';
import Department from '../models/Department.js';
import User from '../models/User.js';
import { sendGrievanceNotification } from '../services/notificationService.js';

export const createGrievance = async (req, res) => {
  try {
    const { title, description, category, priority, departmentId } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and category',
      });
    }

    // 1. Resolve Department
    let department = null;
    if (departmentId) {
      department = await Department.findById(departmentId).populate('officers');
    } else {
      // Find department that handles this category
      department = await Department.findOne({
        categories: { $regex: new RegExp(`^${category}$`, 'i') },
        active: true,
      }).populate('officers');
    }

    if (!department) {
      // Fallback: search by name or general category match
      department = await Department.findOne({ active: true }).populate('officers');
    }

    if (!department) {
      return res.status(400).json({
        success: false,
        message: 'No active department found to route this grievance. Please contact admin.',
      });
    }

    // 2. Auto-Assign Department Officer
    let assignedOfficer = null;
    let initialStatus = 'Submitted';

    if (department.officers && department.officers.length > 0) {
      // Workload balancing: find officer with least active open tickets
      const officerIds = department.officers.map((o) => o._id);
      const activeTickets = await Grievance.aggregate([
        {
          $match: {
            assignedOfficer: { $in: officerIds },
            status: { $nin: ['Resolved', 'Rejected'] },
          },
        },
        {
          $group: {
            _id: '$assignedOfficer',
            count: { $sum: 1 },
          },
        },
      ]);

      const countsMap = new Map();
      activeTickets.forEach((item) => countsMap.set(item._id.toString(), item.count));

      let minCount = Infinity;
      for (const officer of department.officers) {
        const count = countsMap.get(officer._id.toString()) || 0;
        if (count < minCount) {
          minCount = count;
          assignedOfficer = officer;
        }
      }

      if (assignedOfficer) {
        initialStatus = 'Assigned';
      }
    }

    // 3. Process File Attachments & SLA Deadline
    const attachments = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach((f) => {
        attachments.push({
          url: `/uploads/${f.filename}`,
          filename: f.originalname,
          mimetype: f.mimetype,
          size: f.size,
        });
      });
    } else if (req.file) {
      attachments.push({
        url: `/uploads/${req.file.filename}`,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      });
    }

    // Feature 5: Smart Safety & Urgency Triage
    const safetyKeywords = [
      'fire', 'smoke', 'electric', 'shock', 'ragging', 'harass', 'assault',
      'violence', 'flood', 'leakage', 'hazard', 'emergency', 'injury', 'bleed',
      'weapon', 'threat', 'suicide', 'broken bed'
    ];
    const textToScan = `${title} ${description}`.toLowerCase();
    const matchedSafetyKeywords = safetyKeywords.filter((kw) => textToScan.includes(kw));
    const isSafetyAlert = matchedSafetyKeywords.length > 0;

    const basePriority = priority || 'Medium';
    const finalPriority = isSafetyAlert ? 'Urgent' : basePriority;

    const slaHoursMap = { Urgent: 24, High: 48, Medium: 72, Low: 120 };
    const slaHours = slaHoursMap[finalPriority] || 72;
    const slaDeadline = new Date(Date.now() + slaHours * 3600 * 1000);

    // Feature 1: Anonymous Mode & Tracking Code
    const isAnon = Boolean(req.body.isAnonymous === 'true' || req.body.isAnonymous === true);
    const trackingCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const initialHistory = [
      {
        status: initialStatus,
        updatedBy: req.user._id,
        remarks: isAnon ? 'Anonymous grievance submitted' : 'Grievance submitted by complainant',
        timestamp: new Date(),
      },
    ];

    if (isSafetyAlert) {
      initialHistory.push({
        status: initialStatus,
        updatedBy: req.user._id,
        remarks: `[SAFETY TRIAGE ALERT] Critical safety keyword(s) detected: ${matchedSafetyKeywords.join(', ')}. Priority automatically elevated to Urgent.`,
        timestamp: new Date(),
      });
    }

    // 4. Create Grievance
    const grievance = await Grievance.create({
      title,
      description,
      category,
      priority: finalPriority,
      status: initialStatus,
      complainant: req.user._id,
      department: department._id,
      assignedOfficer: assignedOfficer ? assignedOfficer._id : null,
      attachments,
      slaDeadline,
      isAnonymous: isAnon,
      trackingCode,
      safetyAlert: isSafetyAlert,
      safetyKeywordsDetected: matchedSafetyKeywords,
      latestRemarks: assignedOfficer
        ? `Auto-assigned to ${assignedOfficer.name} (${department.name})`
        : 'Submitted for department review',
      statusHistory: initialHistory,
      messages: [],
    });

    const populatedGrievance = await Grievance.findById(grievance._id)
      .populate('complainant', 'name email role')
      .populate('assignedOfficer', 'name email role')
      .populate('department', 'name code')
      .populate('statusHistory.updatedBy', 'name role');

    // 4. Send Notifications
    const io = req.app.get('io');

    // Notify complainant of successful routing
    await sendGrievanceNotification({
      recipient: req.user,
      grievance: populatedGrievance,
      title: 'Grievance Submitted',
      message: `Your grievance "${title}" has been routed to ${department.name}${
        assignedOfficer ? ` and assigned to Officer ${assignedOfficer.name}` : ''
      }.`,
      type: 'ASSIGNMENT',
      io,
    });

    // Notify assigned officer if assigned
    if (assignedOfficer) {
      await sendGrievanceNotification({
        recipient: assignedOfficer,
        grievance: populatedGrievance,
        sender: req.user,
        title: 'New Grievance Assigned',
        message: `New ${priority || 'Medium'} priority grievance "${title}" in category "${category}" has been assigned to you.`,
        type: 'ASSIGNMENT',
        io,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Grievance created and routed successfully',
      data: populatedGrievance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getGrievances = async (req, res) => {
  try {
    // Proactively check for SLA breaches
    await checkAndEscalateSLAs(req.app.get('io'));

    const { status, priority, category, departmentId, search, safetyAlert, isEscalated, sortBy } = req.query;
    const filter = {};

    // Role-based access filtering
    if (req.user.role === 'complainant') {
      filter.complainant = req.user._id;
    } else if (req.user.role === 'officer') {
      filter.$or = [
        { assignedOfficer: req.user._id },
        { department: req.user.department },
      ];
    }
    // Admin sees all without role restriction

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    if (departmentId) filter.department = departmentId;
    if (safetyAlert === 'true') filter.safetyAlert = true;
    if (isEscalated === 'true') filter.isEscalated = true;

    // Feature 6: Full-text search across title, description, category, and tracking code
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { category: searchRegex },
          { trackingCode: searchRegex },
        ],
      });
    }

    // Dynamic sorting
    let sortOptions = { createdAt: -1 };
    if (sortBy === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else if (sortBy === 'sla') {
      sortOptions = { slaDeadline: 1 };
    }

    const rawGrievances = await Grievance.find(filter)
      .sort(sortOptions)
      .populate('complainant', 'name email role phone isStaff')
      .populate('assignedOfficer', 'name email role')
      .populate('department', 'name code categories')
      .populate('statusHistory.updatedBy', 'name role');

    // Feature 1: Mask anonymous complaints if viewer is not the author or an admin
    const grievances = rawGrievances.map((g) => {
      const gObj = g.toObject();
      if (
        gObj.isAnonymous &&
        req.user.role !== 'admin' &&
        gObj.complainant?._id?.toString() !== req.user._id.toString()
      ) {
        gObj.complainant = {
          _id: gObj.complainant?._id,
          name: 'Anonymous Complainant',
          email: '[Protected Whistleblower Identity]',
          role: 'complainant',
          isStaff: false,
        };
      }
      return gObj;
    });

    res.status(200).json({
      success: true,
      count: grievances.length,
      data: grievances,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getGrievanceById = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id)
      .populate('complainant', 'name email role phone isStaff')
      .populate('assignedOfficer', 'name email role phone')
      .populate('department', 'name code categories officers')
      .populate('statusHistory.updatedBy', 'name role email');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    // Role-based access authorization
    if (
      req.user.role === 'complainant' &&
      grievance.complainant._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this grievance',
      });
    }

    res.status(200).json({ success: true, data: grievance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateGrievanceStatus = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const grievanceId = req.params.id;

    const validStatuses = ['In Progress', 'Under Review', 'Resolved', 'Rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid status: ${validStatuses.join(', ')}`,
      });
    }

    const grievance = await Grievance.findById(grievanceId)
      .populate('complainant', 'name email')
      .populate('department', 'name code');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    // Check authority: Officer of the department or assigned officer or Admin
    if (req.user.role === 'complainant') {
      return res.status(403).json({
        success: false,
        message: 'Complainants cannot alter grievance status',
      });
    }

    if (
      req.user.role === 'officer' &&
      grievance.assignedOfficer &&
      grievance.assignedOfficer.toString() !== req.user._id.toString() &&
      req.user.department?.toString() !== grievance.department._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this department grievance',
      });
    }

    // Append to status history
    grievance.status = status;
    grievance.latestRemarks = remarks || `Status transitioned to ${status}`;
    grievance.statusHistory.push({
      status,
      updatedBy: req.user._id,
      remarks: remarks || '',
      timestamp: new Date(),
    });

    // Check for resolution timing calculation
    if (status === 'Resolved') {
      grievance.resolvedAt = new Date();
      const diffMs = grievance.resolvedAt.getTime() - grievance.createdAt.getTime();
      grievance.resolutionDurationHours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
    }

    await grievance.save();

    const updatedGrievance = await Grievance.findById(grievanceId)
      .populate('complainant', 'name email role')
      .populate('assignedOfficer', 'name email role')
      .populate('department', 'name code')
      .populate('statusHistory.updatedBy', 'name role');

    // Real-time Push Notification to Complainant
    const io = req.app.get('io');
    const notificationType = status === 'Resolved' ? 'GRIEVANCE_RESOLVED' : 'STATUS_CHANGE';

    await sendGrievanceNotification({
      recipient: grievance.complainant,
      grievance: updatedGrievance,
      sender: req.user,
      title: `Grievance Status: ${status}`,
      message: `Your grievance "${grievance.title}" has been updated to "${status}". ${remarks ? `Remarks: "${remarks}"` : ''}`,
      type: notificationType,
      io,
    });

    res.status(200).json({
      success: true,
      message: `Grievance status updated to ${status}`,
      data: updatedGrievance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 2: Complainant Submits Feedback & 1-5 Star Rating
 */
export const submitFeedback = async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    const grievanceId = req.params.id;

    const ratingNum = Number(rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid rating between 1 and 5 stars',
      });
    }

    const grievance = await Grievance.findById(grievanceId)
      .populate('complainant', 'name email')
      .populate('assignedOfficer', 'name email');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    if (grievance.complainant._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the complainant can submit feedback for this grievance',
      });
    }

    if (grievance.status !== 'Resolved') {
      return res.status(400).json({
        success: false,
        message: 'Feedback can only be submitted once the grievance is resolved',
      });
    }

    grievance.rating = ratingNum;
    grievance.feedback = feedback || '';
    grievance.feedbackSubmittedAt = new Date();

    grievance.statusHistory.push({
      status: 'Resolved',
      updatedBy: req.user._id,
      remarks: `Complainant rated resolution ${ratingNum}/5 stars: "${feedback || 'No written feedback'}"`,
      timestamp: new Date(),
    });

    await grievance.save();

    // Notify assigned officer if present
    const io = req.app.get('io');
    if (grievance.assignedOfficer) {
      await sendGrievanceNotification({
        recipient: grievance.assignedOfficer,
        grievance,
        sender: req.user,
        title: `Resolution Feedback: ${ratingNum}/5 Stars`,
        message: `Complainant ${req.user.name} submitted a ${ratingNum}-star review for grievance "${grievance.title}".`,
        type: 'STATUS_CHANGE',
        io,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Thank you! Your feedback has been recorded.',
      data: grievance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 3: Auto-Escalation & Manual SLA Escalation
 */
export const checkAndEscalateSLAs = async (io = null) => {
  try {
    const now = new Date();
    // Overdue grievances that haven't been breached yet
    const breachedGrievances = await Grievance.find({
      status: { $nin: ['Resolved', 'Rejected'] },
      slaDeadline: { $lt: now },
      slaBreached: false,
    }).populate('assignedOfficer', 'name email').populate('department', 'name');

    for (const g of breachedGrievances) {
      g.slaBreached = true;
      g.isEscalated = true;
      g.priority = 'Urgent';
      g.escalatedAt = now;
      g.escalationReason = 'SLA deadline exceeded without resolution';
      g.latestRemarks = '[AUTO-ESCALATION] Overdue ticket escalated to Urgent priority.';

      g.statusHistory.push({
        status: g.status,
        updatedBy: g.assignedOfficer?._id || g.complainant,
        remarks: '[AUTO-ESCALATED] SLA turnaround target exceeded. Escalated to Urgent priority.',
        timestamp: now,
      });

      await g.save();

      // Push real-time notification
      if (io && g.assignedOfficer) {
        await sendGrievanceNotification({
          recipient: g.assignedOfficer,
          grievance: g,
          title: '🚨 SLA Breach & Escalation Alert',
          message: `Ticket "${g.title}" exceeded its resolution SLA and has been auto-escalated to Urgent.`,
          type: 'STATUS_CHANGE',
          io,
        });
      }
    }
  } catch (err) {
    console.error('[SLA Engine Error]', err.message);
  }
};

export const escalateGrievance = async (req, res) => {
  try {
    const { reason } = req.body;
    const grievanceId = req.params.id;

    const grievance = await Grievance.findById(grievanceId)
      .populate('complainant', 'name email')
      .populate('assignedOfficer', 'name email');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    if (['Resolved', 'Rejected'].includes(grievance.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot escalate an already closed/resolved grievance',
      });
    }

    grievance.isEscalated = true;
    grievance.priority = 'Urgent';
    grievance.escalatedAt = new Date();
    grievance.escalationReason = reason || 'Escalated by user request due to delay';
    grievance.latestRemarks = `[ESCALATED] ${reason || 'Escalated to Urgent priority'}`;

    grievance.statusHistory.push({
      status: grievance.status,
      updatedBy: req.user._id,
      remarks: `[MANUAL ESCALATION] Priority escalated to Urgent. Reason: "${reason || 'Delayed resolution'}"`,
      timestamp: new Date(),
    });

    await grievance.save();

    const io = req.app.get('io');
    if (grievance.assignedOfficer) {
      await sendGrievanceNotification({
        recipient: grievance.assignedOfficer,
        grievance,
        sender: req.user,
        title: '🚨 Grievance Escalated to Urgent',
        message: `Grievance "${grievance.title}" was escalated by ${req.user.name}. Reason: "${reason || 'Urgent resolution required'}"`,
        type: 'STATUS_CHANGE',
        io,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Grievance escalated successfully',
      data: grievance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 2: Live Two-Way Chat Thread Inside Grievance
 */
export const addChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const grievanceId = req.params.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content is required' });
    }

    const grievance = await Grievance.findById(grievanceId)
      .populate('complainant', 'name email role')
      .populate('assignedOfficer', 'name email role');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    // Role check: must be complainant, assigned officer, department officer, or admin
    const isOwner = grievance.complainant._id.toString() === req.user._id.toString();
    const isAssigned = grievance.assignedOfficer?._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isDeptOfficer = req.user.role === 'officer' && req.user.department?.toString() === grievance.department.toString();

    if (!isOwner && !isAssigned && !isAdmin && !isDeptOfficer) {
      return res.status(403).json({ success: false, message: 'Not authorized to send messages on this ticket' });
    }

    // Mask name if anonymous complainant
    const senderDisplayName =
      isOwner && grievance.isAnonymous ? 'Anonymous Complainant' : req.user.name;

    const newMessage = {
      sender: req.user._id,
      senderName: senderDisplayName,
      senderRole: req.user.role,
      message: message.trim(),
      timestamp: new Date(),
    };

    grievance.messages.push(newMessage);
    await grievance.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`grievance:${grievanceId}`).emit('chat:message', {
        grievanceId,
        message: newMessage,
      });
    }

    // Push notification to the other party
    if (isOwner && grievance.assignedOfficer) {
      await sendGrievanceNotification({
        recipient: grievance.assignedOfficer,
        grievance,
        sender: req.user,
        title: `New Message on Ticket #${grievance.trackingCode || grievance._id.slice(-6)}`,
        message: `${senderDisplayName}: "${message.slice(0, 80)}"`,
        type: 'STATUS_CHANGE',
        io,
      });
    } else if (!isOwner && grievance.complainant) {
      await sendGrievanceNotification({
        recipient: grievance.complainant,
        grievance,
        sender: req.user,
        title: `Officer Reply on Ticket #${grievance.trackingCode || grievance._id.slice(-6)}`,
        message: `${req.user.name} (${req.user.role}): "${message.slice(0, 80)}"`,
        type: 'STATUS_CHANGE',
        io,
      });
    }

    res.status(201).json({ success: true, data: newMessage });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 4: Public Ticket Tracking (No Login Required)
 */
export const getPublicTicket = async (req, res) => {
  try {
    const { code } = req.params;
    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Tracking code is required' });
    }

    const cleanCode = code.trim().toUpperCase();

    // Query by trackingCode or ObjectId
    let query = { trackingCode: cleanCode };
    if (cleanCode.length === 24 && /^[0-9a-fA-F]{24}$/.test(cleanCode)) {
      query = { $or: [{ trackingCode: cleanCode }, { _id: cleanCode }] };
    }

    const grievance = await Grievance.findOne(query)
      .populate('department', 'name code')
      .populate('assignedOfficer', 'name')
      .populate('complainant', 'name')
      .populate('statusHistory.updatedBy', 'name role');

    if (!grievance) {
      return res.status(404).json({
        success: false,
        message: `No grievance found with tracking ID "${code}". Please verify your ticket code.`,
      });
    }

    // Safe public representation
    const publicData = {
      trackingCode: grievance.trackingCode || grievance._id.toString().slice(-6).toUpperCase(),
      title: grievance.title,
      description: grievance.description,
      category: grievance.category,
      priority: grievance.priority,
      status: grievance.status,
      department: grievance.department?.name,
      assignedOfficer: grievance.assignedOfficer?.name || 'Department Assigned',
      createdAt: grievance.createdAt,
      resolvedAt: grievance.resolvedAt,
      resolutionDurationHours: grievance.resolutionDurationHours,
      latestRemarks: grievance.latestRemarks,
      isEscalated: grievance.isEscalated,
      safetyAlert: grievance.safetyAlert,
      rating: grievance.rating,
      complainant: grievance.isAnonymous ? 'Anonymous Student/Staff' : grievance.complainant?.name || 'Student',
      statusHistory: grievance.statusHistory.map((h) => ({
        status: h.status,
        remarks: h.remarks,
        timestamp: h.timestamp,
        updatedByRole: h.updatedBy?.role || 'System',
      })),
    };

    res.status(200).json({ success: true, data: publicData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 3: Admin Reassign Grievance
 */
export const reassignGrievance = async (req, res) => {
  try {
    const { officerId, departmentId } = req.body;
    const grievance = await Grievance.findById(req.params.id)
      .populate('department')
      .populate('complainant');

    if (!grievance) {
      return res.status(404).json({ success: false, message: 'Grievance not found' });
    }

    if (departmentId) {
      const dept = await Department.findById(departmentId);
      if (dept) grievance.department = dept._id;
    }

    if (officerId) {
      const officer = await User.findById(officerId);
      if (!officer || officer.role !== 'officer') {
        return res.status(400).json({ success: false, message: 'Valid officer required' });
      }
      grievance.assignedOfficer = officer._id;
      grievance.latestRemarks = `Reassigned to Officer ${officer.name}`;
      grievance.statusHistory.push({
        status: grievance.status,
        updatedBy: req.user._id,
        remarks: `[REASSIGNMENT] Assigned to Officer ${officer.name}`,
        timestamp: new Date(),
      });
    }

    await grievance.save();

    res.status(200).json({
      success: true,
      message: 'Grievance reassigned successfully',
      data: grievance,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
