import nodemailer from 'nodemailer';
import { readFileSync } from 'fs';
import path from 'path';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const getEmailTemplate = () => {
  const templatePath = path.join(process.cwd(), 'src/templates/reset-password.html');
  return readFileSync(templatePath, 'utf-8');
};

export async function sendPasswordResetEmail(data: {
  email: string;
  name: string;
  resetLink: string;
}) {
  const template = getEmailTemplate()
    .replace('[resetPasswordLink]', data.resetLink)
    .replace('[email]', data.email)
    .replace('[name]', data.name);

  const mailOptions = {
    from: `"Your App" <${process.env.SMTP_USER}>`,
    to: data.email,
    subject: 'Reset Your Password',
    html: template,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error };
  }
}