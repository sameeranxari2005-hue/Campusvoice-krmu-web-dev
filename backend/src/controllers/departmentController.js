import Department from '../models/Department.js';
import User from '../models/User.js';

export const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ active: true }).populate(
      'officers',
      'name email role'
    );
    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDepartment = async (req, res) => {
  try {
    const { name, code, description, categories, officerIds } = req.body;

    const existing = await Department.findOne({
      $or: [{ code: code?.toUpperCase() }, { name }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Department with this code or name already exists',
      });
    }

    const dept = await Department.create({
      name,
      code: code?.toUpperCase(),
      description,
      categories: categories || [],
      officers: officerIds || [],
    });

    // Update officers' department field if officerIds provided
    if (officerIds && officerIds.length > 0) {
      await User.updateMany(
        { _id: { $in: officerIds } },
        { department: dept._id }
      );
    }

    res.status(201).json({ success: true, data: dept });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignOfficerToDepartment = async (req, res) => {
  try {
    const { departmentId, officerId } = req.body;

    const dept = await Department.findById(departmentId);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    const officer = await User.findById(officerId);
    if (!officer || officer.role !== 'officer') {
      return res.status(400).json({
        success: false,
        message: 'Valid user with role "officer" is required',
      });
    }

    if (!dept.officers.includes(officerId)) {
      dept.officers.push(officerId);
      await dept.save();
    }

    officer.department = dept._id;
    await officer.save();

    res.status(200).json({
      success: true,
      message: `Officer ${officer.name} assigned to ${dept.name}`,
      data: dept,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const { name, description, categories, active } = req.body;
    const dept = await Department.findById(req.params.id);

    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    if (name) dept.name = name;
    if (description !== undefined) dept.description = description;
    if (categories) dept.categories = categories;
    if (active !== undefined) dept.active = active;

    await dept.save();

    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: dept,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllOfficers = async (req, res) => {
  try {
    const officers = await User.find({ role: 'officer' })
      .populate('department', 'name code')
      .select('name email role department');

    res.status(200).json({ success: true, data: officers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
