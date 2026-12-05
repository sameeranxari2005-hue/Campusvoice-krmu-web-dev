import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Grievance from '../models/Grievance.js';
import Notification from '../models/Notification.js';

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campusvoice');
    console.log('[Seeder] Connected to MongoDB');

    // Clean existing data
    await User.deleteMany();
    await Department.deleteMany();
    await Grievance.deleteMany();
    await Notification.deleteMany();
    console.log('[Seeder] Cleared old collections');

    // 1. Create Departments
    const depts = await Department.create([
      {
        name: 'School of Engineering & Academic Affairs',
        code: 'SOET',
        description: 'Course registration, internal marks, examinations, and academic queries',
        categories: ['Course Registration', 'Examination', 'Grades & Transcript', 'Faculty Dispute'],
      },
      {
        name: 'Hostel & Campus Housing',
        code: 'HOST',
        description: 'Hostel room allocations, maintenance, mess food quality, and sanitation',
        categories: ['Room Maintenance', 'Mess & Food Quality', 'Sanitation', 'Roommate Conflict'],
      },
      {
        name: 'IT Infrastructure & Labs',
        code: 'INFR',
        description: 'Campus Wi-Fi, computer lab systems, classroom projectors, and electrical maintenance',
        categories: ['Campus Wi-Fi / Network', 'Lab Equipment', 'Classroom Facilities', 'Electrical / AC'],
      },
      {
        name: 'Accounts & Scholarship Cell',
        code: 'FIN',
        description: 'Semester fee receipts, scholarship disbursements, fines, and refund processing',
        categories: ['Fee Payment', 'Scholarship Disbursement', 'Refund Processing', 'Fine Dispute'],
      },
    ]);

    console.log(`[Seeder] Seeded ${depts.length} departments`);

    // 2. Create Users (Admin, Officers for each department, Complainants)
    const admin = await User.create({
      name: 'KRMU Portal Admin',
      email: 'admin@krmu.edu.in',
      password: 'password123',
      role: 'admin',
    });

    // Department Officers
    const officerAcad = await User.create({
      name: 'Dr. Ananya Sharma',
      email: 'ananya.soet@krmu.edu.in',
      password: 'password123',
      role: 'officer',
      department: depts[0]._id,
    });

    const officerHost = await User.create({
      name: 'Mr. Vikramaditya Rao',
      email: 'vikram.hostel@krmu.edu.in',
      password: 'password123',
      role: 'officer',
      department: depts[1]._id,
    });

    const officerInfr = await User.create({
      name: 'Eng. Rohit Verma',
      email: 'rohit.it@krmu.edu.in',
      password: 'password123',
      role: 'officer',
      department: depts[2]._id,
    });

    const officerFin = await User.create({
      name: 'Ms. Neha Kapoor',
      email: 'neha.accounts@krmu.edu.in',
      password: 'password123',
      role: 'officer',
      department: depts[3]._id,
    });

    // Update departments with their officers
    depts[0].officers.push(officerAcad._id);
    await depts[0].save();

    depts[1].officers.push(officerHost._id);
    await depts[1].save();

    depts[2].officers.push(officerInfr._id);
    await depts[2].save();

    depts[3].officers.push(officerFin._id);
    await depts[3].save();

    // Complainants (Students & Staff)
    const student1 = await User.create({
      name: 'Sameer Ansari',
      email: 'sameer.student@krmu.edu.in',
      password: 'password123',
      role: 'complainant',
      phone: '+91 98100-25010',
      isStaff: false,
    });

    const student2 = await User.create({
      name: 'Riya Malhotra',
      email: 'riya.student@krmu.edu.in',
      password: 'password123',
      role: 'complainant',
      phone: '+91 98100-25011',
      isStaff: false,
    });

    const staff1 = await User.create({
      name: 'Prof. Rajeev Menon',
      email: 'rajeev.faculty@krmu.edu.in',
      password: 'password123',
      role: 'complainant',
      phone: '+91 98100-25012',
      isStaff: true,
    });

    console.log('[Seeder] Seeded users (1 Admin, 4 Officers, 3 Complainants)');

    // 3. Seed Sample Grievances with Status History
    const g1 = await Grievance.create({
      title: 'A-Block 3rd Floor Computer Lab Wi-Fi packet loss',
      description: 'The access point outside Lab 304 drops connectivity every 10 minutes during practical sessions.',
      category: 'Campus Wi-Fi / Network',
      priority: 'High',
      status: 'In Progress',
      complainant: student1._id,
      department: depts[2]._id,
      assignedOfficer: officerInfr._id,
      latestRemarks: 'Network engineer assigned to inspect and replace the faulty access point.',
      statusHistory: [
        {
          status: 'Submitted',
          updatedBy: student1._id,
          remarks: 'Grievance submitted by complainant',
          timestamp: new Date(Date.now() - 36 * 3600 * 1000),
        },
        {
          status: 'Assigned',
          updatedBy: student1._id,
          remarks: `Auto-assigned to ${officerInfr.name}`,
          timestamp: new Date(Date.now() - 35 * 3600 * 1000),
        },
        {
          status: 'In Progress',
          updatedBy: officerInfr._id,
          remarks: 'Network engineer assigned to inspect and replace the faulty access point.',
          timestamp: new Date(Date.now() - 12 * 3600 * 1000),
        },
      ],
    });

    const g2 = await Grievance.create({
      title: 'Internal assessment marks mismatch in Web Development 3',
      description: 'Lab evaluation score shows 16/20 on the portal instead of the verified 19/20 sheet.',
      category: 'Grades & Transcript',
      priority: 'Urgent',
      status: 'Resolved',
      complainant: student2._id,
      department: depts[0]._id,
      assignedOfficer: officerAcad._id,
      latestRemarks: 'Verified with course coordinator and updated marks in the academic portal.',
      resolvedAt: new Date(Date.now() - 4 * 3600 * 1000),
      resolutionDurationHours: 18.5,
      createdAt: new Date(Date.now() - 22.5 * 3600 * 1000),
      statusHistory: [
        {
          status: 'Submitted',
          updatedBy: student2._id,
          remarks: 'Grievance submitted',
          timestamp: new Date(Date.now() - 22.5 * 3600 * 1000),
        },
        {
          status: 'Assigned',
          updatedBy: student2._id,
          remarks: `Auto-assigned to ${officerAcad.name}`,
          timestamp: new Date(Date.now() - 22 * 3600 * 1000),
        },
        {
          status: 'Under Review',
          updatedBy: officerAcad._id,
          remarks: 'Cross-verifying evaluation sheet with Prof. Rajeev Menon.',
          timestamp: new Date(Date.now() - 10 * 3600 * 1000),
        },
        {
          status: 'Resolved',
          updatedBy: officerAcad._id,
          remarks: 'Verified with course coordinator and updated marks in the academic portal.',
          timestamp: new Date(Date.now() - 4 * 3600 * 1000),
        },
      ],
    });

    const g3 = await Grievance.create({
      title: 'Water cooler leakage near Boys Hostel Dining Hall',
      description: 'Continuous water seepage near the dining hall entrance causing slippery flooring.',
      category: 'Sanitation',
      priority: 'Medium',
      status: 'Submitted',
      complainant: student1._id,
      department: depts[1]._id,
      assignedOfficer: officerHost._id,
      latestRemarks: 'Auto-assigned to Mr. Vikramaditya Rao (Hostel & Campus Housing)',
      statusHistory: [
        {
          status: 'Submitted',
          updatedBy: student1._id,
          remarks: 'Grievance submitted by complainant',
          timestamp: new Date(),
        },
      ],
    });

    // 4. Seed Notifications
    await Notification.create([
      {
        recipient: student2._id,
        grievance: g2._id,
        sender: officerAcad._id,
        title: 'Grievance Status: Resolved',
        message: 'Your grievance "Internal assessment marks mismatch in Web Development 3" has been updated to "Resolved". Remarks: "Verified with course coordinator and updated marks in the academic portal."',
        type: 'GRIEVANCE_RESOLVED',
        read: false,
      },
      {
        recipient: student1._id,
        grievance: g1._id,
        sender: officerInfr._id,
        title: 'Grievance Status: In Progress',
        message: 'Your grievance "A-Block 3rd Floor Computer Lab Wi-Fi packet loss" has been updated to "In Progress".',
        type: 'STATUS_CHANGE',
        read: true,
      },
    ]);

    console.log('[Seeder] Seeded sample grievances and notifications!');
    console.log('\n--- DEMO CREDENTIALS ---');
    console.log('Admin:          admin@krmu.edu.in / password123');
    console.log('Acad Officer:   ananya.soet@krmu.edu.in / password123');
    console.log('Hostel Officer: vikram.hostel@krmu.edu.in / password123');
    console.log('IT Officer:     rohit.it@krmu.edu.in / password123');
    console.log('Student:        sameer.student@krmu.edu.in / password123');
    console.log('Faculty:        rajeev.faculty@krmu.edu.in / password123');
    console.log('------------------------\n');

    await mongoose.disconnect();
    console.log('[Seeder] Finished successfully.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seeder] Error: ${error.message}`);
    process.exit(1);
  }
};

seedData();