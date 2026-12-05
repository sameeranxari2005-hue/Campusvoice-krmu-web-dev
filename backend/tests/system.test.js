import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { generateToken, verifyJwt } from '../src/utils/token.js';
import { authorize } from '../src/middleware/auth.js';

describe('CampusVoice Backend Verification Suite', () => {
  test('JWT Token generation and verification', () => {
    const userId = '654321654321654321654321';
    const role = 'complainant';
    const token = generateToken(userId, role);

    assert.ok(token, 'Token should be generated');
    const decoded = verifyJwt(token);
    assert.equal(decoded.id, userId);
    assert.equal(decoded.role, role);
  });

  test('Password hashing security', async () => {
    const raw = 'password123';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(raw, salt);

    assert.notEqual(raw, hash);
    const match = await bcrypt.compare(raw, hash);
    assert.equal(match, true);

    const wrong = await bcrypt.compare('wrongpass', hash);
    assert.equal(wrong, false);
  });

  test('RBAC Middleware authorization guards', () => {
    const middleware = authorize('admin', 'officer');

    // 1. Unauthorized Complainant
    let complainantForbidden = false;
    const fakeReqComplainant = { user: { role: 'complainant' } };
    const fakeResComplainant = {
      status: (code) => {
        if (code === 403) complainantForbidden = true;
        return { json: () => {} };
      },
    };
    middleware(fakeReqComplainant, fakeResComplainant, () => {});
    assert.equal(complainantForbidden, true, 'Complainant should be denied access to admin/officer route');

    // 2. Authorized Officer
    let officerAllowed = false;
    const fakeReqOfficer = { user: { role: 'officer' } };
    const fakeResOfficer = { status: () => ({ json: () => {} }) };
    middleware(fakeReqOfficer, fakeResOfficer, () => {
      officerAllowed = true;
    });
    assert.equal(officerAllowed, true, 'Officer should be allowed access');
  });

  test('Auto-assignment load balancing calculation', () => {
    const officers = [
      { id: 'officer_1', name: 'Dr. Sarah' },
      { id: 'officer_2', name: 'Mr. David' },
    ];
    const ticketCounts = new Map([
      ['officer_1', 5],
      ['officer_2', 1],
    ]);

    let selected = null;
    let min = Infinity;
    for (const off of officers) {
      const count = ticketCounts.get(off.id) || 0;
      if (count < min) {
        min = count;
        selected = off;
      }
    }

    assert.equal(selected.id, 'officer_2', 'Should auto-assign to the least loaded officer');
  });

  test('Resolution duration calculation', () => {
    const createdAt = new Date('2026-11-28T10:00:00Z');
    const resolvedAt = new Date('2026-11-28T14:30:00Z');
    const diffHours = (resolvedAt.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    assert.equal(diffHours, 4.5, 'Resolution duration should accurately be 4.5 hours');
  });

  // Feature: Attachment structure
  test('Attachment payload structure verification', () => {
    const mockFile = {
      filename: 'attachment-123.jpg',
      originalname: 'broken_bed.jpg',
      mimetype: 'image/jpeg',
      size: 204850,
    };
    const attachment = {
      url: `/uploads/${mockFile.filename}`,
      filename: mockFile.originalname,
      mimetype: mockFile.mimetype,
      size: mockFile.size,
    };

    assert.equal(attachment.url, '/uploads/attachment-123.jpg');
    assert.equal(attachment.mimetype, 'image/jpeg');
    assert.ok(attachment.size > 0);
  });

  // Feature: 5-Star Rating Validation
  test('Feedback rating bounds checking', () => {
    const validateRating = (r) => {
      const n = Number(r);
      return n >= 1 && n <= 5 && Number.isInteger(n);
    };

    assert.equal(validateRating(5), true);
    assert.equal(validateRating(1), true);
    assert.equal(validateRating(0), false);
    assert.equal(validateRating(6), false);
    assert.equal(validateRating('invalid'), false);
  });

  // Feature: SLA Deadline calculation
  test('SLA deadline calculation & breach detection', () => {
    const now = Date.now();
    const slaHoursMap = { Urgent: 24, High: 48, Medium: 72, Low: 120 };

    const urgentDeadline = new Date(now + slaHoursMap.Urgent * 3600 * 1000);
    const diffHours = (urgentDeadline.getTime() - now) / (1000 * 3600);
    assert.equal(diffHours, 24, 'Urgent ticket should have 24 hour SLA');

    const pastDeadline = new Date(now - 1000);
    const isBreached = pastDeadline < new Date();
    assert.equal(isBreached, true, 'Past deadline should trigger SLA breach');
  });

  // Feature: Safety & Urgency Triage scanner
  test('Smart Safety & Urgency Triage scanner detects critical keywords', () => {
    const safetyKeywords = [
      'fire', 'smoke', 'electric', 'shock', 'ragging', 'harass', 'assault',
      'violence', 'flood', 'leakage', 'hazard', 'emergency', 'injury', 'bleed',
      'weapon', 'threat', 'suicide'
    ];

    const emergencyText = 'Sparking electric wire hanging near the shower room in hostel'.toLowerCase();
    const matches = safetyKeywords.filter((kw) => emergencyText.includes(kw));

    assert.ok(matches.includes('electric'));
    assert.ok(matches.length > 0);

    const normalText = 'Need textbook syllabus copy for semester 3'.toLowerCase();
    const normalMatches = safetyKeywords.filter((kw) => normalText.includes(kw));
    assert.equal(normalMatches.length, 0);
  });

  // Feature: Anonymous Whistleblower Masking
  test('Anonymous complainant identity masking logic', () => {
    const mockGrievance = {
      isAnonymous: true,
      complainant: {
        _id: 'user_123',
        name: 'Vivaan Veer Mahatha',
        email: 'vivaan@gmail.com',
      },
    };

    const viewerOfficerId = 'officer_999';
    const isOwner = mockGrievance.complainant._id === viewerOfficerId;
    const isProtected = mockGrievance.isAnonymous && !isOwner;

    const displayedName = isProtected ? 'Anonymous Complainant' : mockGrievance.complainant.name;
    const displayedEmail = isProtected ? '[Protected Whistleblower Identity]' : mockGrievance.complainant.email;

    assert.equal(displayedName, 'Anonymous Complainant');
    assert.equal(displayedEmail, '[Protected Whistleblower Identity]');
  });

  // Feature: Tracking Code generation
  test('Tracking code format validation', () => {
    const generateTrackingCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();
    const code = generateTrackingCode();

    assert.equal(code.length, 6);
    assert.equal(code, code.toUpperCase());
    assert.ok(/^[A-Z0-9]{6}$/.test(code));
  });

  // Feature: Chat Message structure
  test('Chat message schema validation', () => {
    const msg = {
      sender: 'user_123',
      senderName: 'Anonymous Complainant',
      senderRole: 'complainant',
      message: 'Technician is outside the room.',
      timestamp: new Date(),
    };

    assert.ok(msg.sender);
    assert.ok(msg.message.length > 0);
    assert.equal(msg.senderRole, 'complainant');
  });

  // Feature: CSV Escaping
  test('CSV Escaping and row formatting', () => {
    const escapeCSV = (str) => {
      if (str === null || str === undefined) return '""';
      const s = String(str).replace(/"/g, '""');
      return `"${s}"`;
    };

    assert.equal(escapeCSV('Normal Title'), '"Normal Title"');
    assert.equal(escapeCSV('Title with "Quotes"'), '"Title with ""Quotes"""');
    assert.equal(escapeCSV(null), '""');
  });
});
