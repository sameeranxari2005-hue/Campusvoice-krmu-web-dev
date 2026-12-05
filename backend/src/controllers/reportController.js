import Grievance from '../models/Grievance.js';
import Department from '../models/Department.js';

/**
 * Report: Resolution-time aggregation by Department & Priority
 */
export const getResolutionTimeReport = async (req, res) => {
  try {
    // 1. Resolution time grouped by Department
    const byDepartment = await Grievance.aggregate([
      {
        $match: {
          status: 'Resolved',
          resolvedAt: { $ne: null },
        },
      },
      {
        $project: {
          department: 1,
          priority: 1,
          durationHours: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
          },
        },
      },
      {
        $group: {
          _id: '$department',
          avgResolutionHours: { $avg: '$durationHours' },
          minResolutionHours: { $min: '$durationHours' },
          maxResolutionHours: { $max: '$durationHours' },
          totalResolved: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'departmentDetails',
        },
      },
      {
        $unwind: '$departmentDetails',
      },
      {
        $project: {
          departmentId: '$_id',
          departmentName: '$departmentDetails.name',
          departmentCode: '$departmentDetails.code',
          avgResolutionHours: { $round: ['$avgResolutionHours', 1] },
          minResolutionHours: { $round: ['$minResolutionHours', 1] },
          maxResolutionHours: { $round: ['$maxResolutionHours', 1] },
          totalResolved: 1,
        },
      },
      { $sort: { avgResolutionHours: 1 } },
    ]);

    // 2. Resolution time grouped by Priority
    const byPriority = await Grievance.aggregate([
      {
        $match: {
          status: 'Resolved',
          resolvedAt: { $ne: null },
        },
      },
      {
        $project: {
          priority: 1,
          durationHours: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
          },
        },
      },
      {
        $group: {
          _id: '$priority',
          avgResolutionHours: { $avg: '$durationHours' },
          totalResolved: { $sum: 1 },
        },
      },
      {
        $project: {
          priority: '$_id',
          avgResolutionHours: { $round: ['$avgResolutionHours', 1] },
          totalResolved: 1,
        },
      },
      { $sort: { avgResolutionHours: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byDepartment,
        byPriority,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Report: Pending-count aggregation by Department, Category & Priority
 */
export const getPendingCountsReport = async (req, res) => {
  try {
    // 1. Pending counts by Department
    const byDepartment = await Grievance.aggregate([
      {
        $match: {
          status: { $nin: ['Resolved', 'Rejected'] },
        },
      },
      {
        $group: {
          _id: '$department',
          totalPending: { $sum: 1 },
          urgentCount: {
            $sum: { $cond: [{ $eq: ['$priority', 'Urgent'] }, 1, 0] },
          },
          highCount: {
            $sum: { $cond: [{ $eq: ['$priority', 'High'] }, 1, 0] },
          },
          mediumCount: {
            $sum: { $cond: [{ $eq: ['$priority', 'Medium'] }, 1, 0] },
          },
          lowCount: {
            $sum: { $cond: [{ $eq: ['$priority', 'Low'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'departmentDetails',
        },
      },
      {
        $unwind: '$departmentDetails',
      },
      {
        $project: {
          departmentId: '$_id',
          departmentName: '$departmentDetails.name',
          departmentCode: '$departmentDetails.code',
          totalPending: 1,
          urgentCount: 1,
          highCount: 1,
          mediumCount: 1,
          lowCount: 1,
        },
      },
      { $sort: { totalPending: -1 } },
    ]);

    // 2. Pending counts by Category
    const byCategory = await Grievance.aggregate([
      {
        $match: {
          status: { $nin: ['Resolved', 'Rejected'] },
        },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          category: '$_id',
          count: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    // 3. Status breakdown
    const statusBreakdown = await Grievance.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          status: '$_id',
          count: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        byDepartment,
        byCategory,
        statusBreakdown,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Report: Executive Overview KPI stats
 */
export const getOverviewMetrics = async (req, res) => {
  try {
    const totalGrievances = await Grievance.countDocuments();
    const resolvedGrievances = await Grievance.countDocuments({ status: 'Resolved' });
    const pendingGrievances = await Grievance.countDocuments({
      status: { $nin: ['Resolved', 'Rejected'] },
    });
    const urgentPending = await Grievance.countDocuments({
      status: { $nin: ['Resolved', 'Rejected'] },
      priority: 'Urgent',
    });

    const resolutionRate = totalGrievances > 0
      ? Math.round((resolvedGrievances / totalGrievances) * 100)
      : 0;

    // Overall average resolution hours
    const avgDurationResult = await Grievance.aggregate([
      {
        $match: {
          status: 'Resolved',
          resolvedAt: { $ne: null },
        },
      },
      {
        $project: {
          durationHours: {
            $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
          },
        },
      },
      {
        $group: {
          _id: null,
          avgHours: { $avg: '$durationHours' },
        },
      },
    ]);

    const avgResolutionHours = avgDurationResult.length > 0
      ? Math.round(avgDurationResult[0].avgHours * 10) / 10
      : 0;

    // Feedback rating calculation
    const ratingAggregation = await Grievance.aggregate([
      { $match: { rating: { $ne: null } } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalRated: { $sum: 1 },
        },
      },
    ]);

    const avgRating = ratingAggregation.length > 0
      ? Math.round(ratingAggregation[0].avgRating * 10) / 10
      : 5.0;
    const totalRated = ratingAggregation.length > 0 ? ratingAggregation[0].totalRated : 0;

    // SLA Breaches count
    const slaBreachedCount = await Grievance.countDocuments({ slaBreached: true });

    res.status(200).json({
      success: true,
      data: {
        totalGrievances,
        resolvedGrievances,
        pendingGrievances,
        urgentPending,
        resolutionRate,
        avgResolutionHours,
        avgRating,
        totalRated,
        slaBreachedCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Feature 4: Export Grievances to CSV
 */
export const exportGrievancesCSV = async (req, res) => {
  try {
    const grievances = await Grievance.find()
      .sort({ createdAt: -1 })
      .populate('complainant', 'name email role')
      .populate('assignedOfficer', 'name email')
      .populate('department', 'name code');

    const headers = [
      'Ticket ID',
      'Title',
      'Category',
      'Priority',
      'Department',
      'Assigned Officer',
      'Status',
      'Complainant Name',
      'Complainant Email',
      'Created At',
      'Resolved At',
      'Duration (Hours)',
      'Rating (1-5)',
      'Feedback',
      'SLA Breached',
    ];

    const escapeCSV = (str) => {
      if (str === null || str === undefined) return '""';
      const s = String(str).replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = grievances.map((g) => [
      escapeCSV(g._id),
      escapeCSV(g.title),
      escapeCSV(g.category),
      escapeCSV(g.priority),
      escapeCSV(g.department?.name || 'Unassigned'),
      escapeCSV(g.assignedOfficer?.name || 'Unassigned'),
      escapeCSV(g.status),
      escapeCSV(g.complainant?.name || 'Anonymous'),
      escapeCSV(g.complainant?.email || ''),
      escapeCSV(g.createdAt ? new Date(g.createdAt).toISOString() : ''),
      escapeCSV(g.resolvedAt ? new Date(g.resolvedAt).toISOString() : ''),
      escapeCSV(g.resolutionDurationHours ?? ''),
      escapeCSV(g.rating ?? ''),
      escapeCSV(g.feedback || ''),
      escapeCSV(g.slaBreached ? 'YES' : 'NO'),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="CampusVoice_Grievances_Export.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
