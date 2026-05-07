// utils/sentEmailUtility.ts
import nodemailer, { Transporter, SendMailOptions } from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

interface EmailAttachment {
  filename: string;
  path: string; // local path or URL
}

interface SentEmailOptions {
  to: string | string[];          // recipient(s)
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}

let transporter: Transporter | null = null;

// Initialize transporter once
const getTransporter = (): Transporter => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.hostinger.com",
      port: Number(process.env.SMTP_PORT) || 465,
      secure: process.env.SMTP_SECURE === "false" ? false : true, // SSL true/false
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

const sentEmailUtility = async (options: SentEmailOptions) => {
  const transporter = getTransporter();

  const mailOptions: SendMailOptions = {
    from: process.env.SMTP_USER, // sender email
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
    ...(options.replyTo && { replyTo: options.replyTo }),
    ...(options.attachments && { attachments: options.attachments }),
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${options.to}: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
};

export default sentEmailUtility;
