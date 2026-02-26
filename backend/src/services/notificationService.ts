import nodemailer from 'nodemailer';
import { Twilio } from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

interface NotificationData {
  recipient_email?: string;
  recipient_phone?: string;
  subject: string;
  message: string;
  html_content?: string;
}

// Email Configuration
const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// SMS Configuration
let twilioClient: any = null;
if (
  process.env.TWILIO_ACCOUNT_SID &&
  process.env.TWILIO_ACCOUNT_SID.startsWith('AC')
) {
  twilioClient = new Twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN || ''
  );
}

const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER || '+1234567890';

export const sendEmailNotification = async (
  data: NotificationData
): Promise<boolean> => {
  try {
    if (!data.recipient_email) {
      console.warn('No recipient email provided');
      return false;
    }

    await emailTransporter.sendMail({
      from: process.env.EMAIL_USER,
      to: data.recipient_email,
      subject: data.subject,
      html: data.html_content || data.message,
    });

    console.log(`Email sent to ${data.recipient_email}`);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
};

export const sendSMSNotification = async (
  data: NotificationData
): Promise<boolean> => {
  try {
    if (!data.recipient_phone) {
      console.warn('No recipient phone provided');
      return false;
    }

    if (!process.env.TWILIO_ACCOUNT_SID) {
      console.warn('Twilio not configured, skipping SMS');
      return false;
    }

    await twilioClient.messages.create({
      body: data.message,
      from: TWILIO_PHONE,
      to: data.recipient_phone,
    });

    console.log(`SMS sent to ${data.recipient_phone}`);
    return true;
  } catch (error) {
    console.error('SMS sending error:', error);
    return false;
  }
};

export const sendChallanNotification = async (
  challanNumber: string,
  recipientEmail: string,
  recipientPhone: string,
  vehicleRegistration: string,
  fineAmount: number
): Promise<void> => {
  const subject = `🚦 Traffic Challan Issued - ${challanNumber}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
        <h2 style="color: #d32f2f;">Traffic Violation Challan</h2>
        <p>Dear Vehicle Owner,</p>
        <p>A traffic challan has been issued for your vehicle <strong>${vehicleRegistration}</strong>.</p>
        
        <div style="background-color: #fff; padding: 15px; border-left: 4px solid #d32f2f; margin: 20px 0;">
          <p><strong>Challan Number:</strong> ${challanNumber}</p>
          <p><strong>Fine Amount:</strong> ₹${fineAmount}</p>
          <p><strong>Payment Deadline:</strong> 30 days from issue date</p>
        </div>

        <h3>Next Steps:</h3>
        <ol>
          <li>Review the violation details in your email</li>
          <li>Visit our portal to pay online via UPI</li>
          <li>Keep the payment receipt for your records</li>
        </ol>

        <p>For dispute or grievances, please visit: <a href="https://dttes.gov.in/disputes">DTTES Disputes Portal</a></p>
        
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated message from Digital Transparent Traffic Enforcement System. Do not reply to this email.</p>
      </div>
    </div>
  `;

  const smsMessage = `Traffic Challan issued for ${vehicleRegistration}. Challan: ${challanNumber}. Fine: ₹${fineAmount}. Pay online: https://dttes.gov.in/pay`;

  await Promise.all([
    sendEmailNotification({
      recipient_email: recipientEmail,
      subject,
      message: htmlContent,
      html_content: htmlContent,
    }),
    sendSMSNotification({
      recipient_phone: recipientPhone,
      subject: 'Traffic Challan',
      message: smsMessage,
    }),
  ]);
};

export const sendPaymentConfirmation = async (
  recipientEmail: string,
  recipientPhone: string,
  challanNumber: string,
  amount: number,
  transactionId: string
): Promise<void> => {
  const subject = `✓ Payment Received - Challan ${challanNumber}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
        <h2 style="color: #388e3c;">Payment Confirmed</h2>
        <p>Your payment has been successfully received.</p>
        
        <div style="background-color: #fff; padding: 15px; border-left: 4px solid #388e3c; margin: 20px 0;">
          <p><strong>Challan Number:</strong> ${challanNumber}</p>
          <p><strong>Amount Paid:</strong> ₹${amount}</p>
          <p><strong>Transaction ID:</strong> ${transactionId}</p>
          <p><strong>Status:</strong> <span style="color: #388e3c;">PAID</span></p>
        </div>

        <p>Your receipt has been attached. Keep it for your records.</p>
        
        <p style="color: #666; font-size: 12px;">Thank you for using Digital Transparent Traffic Enforcement System.</p>
      </div>
    </div>
  `;

  const smsMessage = `Payment confirmed for challan ${challanNumber}. Amount: ₹${amount}. Transaction: ${transactionId}. Thank you!`;

  await Promise.all([
    sendEmailNotification({
      recipient_email: recipientEmail,
      subject,
      message: htmlContent,
      html_content: htmlContent,
    }),
    sendSMSNotification({
      recipient_phone: recipientPhone,
      subject: 'Payment Confirmation',
      message: smsMessage,
    }),
  ]);
};
