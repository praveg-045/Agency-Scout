const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/** Sends an OTP verification email. Returns a promise. */
async function sendOtpEmail({ to, name, otp, role }) {
  const roleLabel = role === 'company' ? 'Company' : 'Shopkeeper';
  const html = `
  <div style="font-family: Inter, Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 20px;">
    <div style="background: linear-gradient(135deg,#6366f1,#8b5cf6); padding: 24px; border-radius: 14px 14px 0 0; color:white; text-align:center;">
      <h1 style="margin:0; font-size:24px;">AgencyScout</h1>
      <p style="margin:6px 0 0; opacity:.9;">Verify your ${roleLabel} account</p>
    </div>
    <div style="background:#f8fafc; padding: 28px; border-radius: 0 0 14px 14px; border:1px solid #e2e8f0;">
      <p style="font-size:15px; color:#0f172a;">Hi <b>${name || 'there'}</b>,</p>
      <p style="font-size:15px; color:#334155;">Use the OTP below to verify your email and activate your AgencyScout account. This code expires in <b>10 minutes</b>.</p>
      <div style="text-align:center; margin: 28px 0;">
        <div style="display:inline-block; background:white; padding: 18px 32px; border-radius:10px; border:1.5px solid #e2e8f0; font-size:32px; font-weight:800; letter-spacing: 10px; color:#4f46e5;">${otp}</div>
      </div>
      <p style="font-size:13px; color:#64748b;">If you didn't request this, ignore this email. No changes will be made.</p>
      <hr style="border:none; border-top:1px solid #e2e8f0; margin: 20px 0;">
      <p style="font-size:12px; color:#94a3b8; text-align:center;">© 2026 AgencyScout — Smart Wholesale Comparisons</p>
    </div>
  </div>`;

  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `AgencyScout OTP: ${otp}`,
    text: `Your AgencyScout verification code is ${otp}. It expires in 10 minutes.`,
    html,
  });
}

/** Generate a 6-digit OTP. */
function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

module.exports = { sendOtpEmail, generateOtp };
