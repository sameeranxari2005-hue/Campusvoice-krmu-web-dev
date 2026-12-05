import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';

let transporter = null;

// Initialize free email transporter (Ethereal for dev/testing, or custom free SMTP)
export const initEmailService = async () => {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    console.log('[EmailService] Configured with custom SMTP credentials.');
  } else {
    // Generate free test account on Ethereal for zero-config free testing
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[EmailService] Free Ethereal test account initialized: ${testAccount.user}`);
    } catch (err) {
      console.warn('[EmailService] Free email service fallback to console logging.');
    }
  }
};

/**
 * Dispatch notification across in-app DB, WebSockets, and free email
 */
export const sendGrievanceNotification = async ({
  recipient,
  grievance,
  sender = null,
  title,
  message,
  type = 'STATUS_CHANGE',
  io = null,
}) => {
  try {
    // 1. Create In-App Notification in MongoDB
    const notification = await Notification.create({
      recipient: recipient._id || recipient,
      grievance: grievance._id || grievance,
      sender: sender?._id || sender || null,
      title,
      message,
      type,
    });

    const populatedNotification = await Notification.findById(notification._id)
      .populate('sender', 'name role email')
      .populate('grievance', 'title category priority status');

    // 2. Real-time Live Notification via Socket.IO
    if (io) {
      const recipientIdStr = (recipient._id || recipient).toString();
      io.to(`user:${recipientIdStr}`).emit('notification:new', populatedNotification);
      io.to(`grievance:${grievance._id || grievance}`).emit('grievance:updated', {
        grievanceId: grievance._id || grievance,
        status: grievance.status,
        remarks: grievance.latestRemarks,
        notification: populatedNotification,
      });
    }

    // 3. Free Email Alert (asynchronous, non-blocking)
    if (recipient.email && transporter) {
      const mailOptions = {
        from: process.env.FROM_EMAIL || '"CampusVoice System" <notifications@campusvoice.edu>',
        to: recipient.email,
        subject: `[CampusVoice] ${title}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #2563eb; margin-top: 0;">CampusVoice Alert</h2>
            <p>Hello <strong>${recipient.name || 'User'}</strong>,</p>
            <p style="font-size: 16px; color: #1e293b;">${message}</p>
            <div style="background-color: #f8fafc; padding: 12px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 4px 0;"><strong>Grievance:</strong> ${grievance.title || 'Ticket #' + (grievance._id || grievance)}</p>
              <p style="margin: 4px 0;"><strong>Status:</strong> <span style="color: #2563eb; font-weight: bold;">${grievance.status || 'Updated'}</span></p>
              ${grievance.latestRemarks ? `<p style="margin: 4px 0;"><strong>Remarks:</strong> ${grievance.latestRemarks}</p>` : ''}
            </div>
            <p style="color: #64748b; font-size: 13px;">Log in to your CampusVoice portal to view the full audit history.</p>
          </div>
        `,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.warn(`[EmailService] Failed to send email: ${error.message}`);
        } else {
          console.log(`[EmailService] Free email notification sent. Preview URL: ${nodemailer.getTestMessageUrl(info) || 'Sent via SMTP'}`);
        }
      });
    }

    return populatedNotification;
  } catch (error) {
    console.error(`[NotificationService] Error dispatching notification: ${error.message}`);
  }
};
