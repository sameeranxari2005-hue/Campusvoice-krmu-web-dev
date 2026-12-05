import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['Submitted', 'Assigned', 'In Progress', 'Under Review', 'Resolved', 'Rejected'],
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    remarks: {
      type: String,
      default: '',
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const grievanceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please enter grievance title'],
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: [true, 'Please enter detailed description'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please specify category'],
      trim: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Submitted', 'Assigned', 'In Progress', 'Under Review', 'Resolved', 'Rejected'],
      default: 'Submitted',
    },
    complainant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    statusHistory: [statusHistorySchema],
    latestRemarks: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    resolutionDurationHours: {
      type: Number,
      default: null,
    },
    attachments: [
      {
        url: { type: String, required: true },
        filename: { type: String, required: true },
        mimetype: { type: String, required: true },
        size: { type: Number, required: true },
      },
    ],
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
    },
    feedbackSubmittedAt: {
      type: Date,
      default: null,
    },
    slaDeadline: {
      type: Date,
      default: null,
    },
    slaBreached: {
      type: Boolean,
      default: false,
    },
    isEscalated: {
      type: Boolean,
      default: false,
    },
    escalatedAt: {
      type: Date,
      default: null,
    },
    escalationReason: {
      type: String,
      default: '',
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    trackingCode: {
      type: String,
      index: true,
      trim: true,
    },
    safetyAlert: {
      type: Boolean,
      default: false,
    },
    safetyKeywordsDetected: [
      {
        type: String,
      },
    ],
    messages: [
      {
        sender: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        senderName: {
          type: String,
          required: true,
        },
        senderRole: {
          type: String,
          required: true,
        },
        message: {
          type: String,
          required: true,
          trim: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes for aggregations and fast queries
grievanceSchema.index({ status: 1, department: 1 });
grievanceSchema.index({ complainant: 1, createdAt: -1 });
grievanceSchema.index({ assignedOfficer: 1, status: 1 });
grievanceSchema.index({ priority: 1 });

export const Grievance = mongoose.model('Grievance', grievanceSchema);
export default Grievance;
