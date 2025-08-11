const nodemailer = require("nodemailer");

const sendMail = async (options) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMPT_HOST,
    port: Number(process.env.SMPT_PORT), // Ensure port is a number
    service: process.env.SMPT_SERVICE,
    secure: true, // ✅ required for port 465
    auth: {
      user: process.env.SMPT_MAIL,
      pass: process.env.SMPT_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.SMPT_MAIL,
    to: options.email,
    subject: options.subject,
    text: options.message,
  };

  try {
    console.log("📨 Sending mail to:", options.email);
    await transporter.sendMail(mailOptions);
    console.log("✅ Email successfully sent!");
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    throw error; // Optional: so error is caught by your route
  }
};

module.exports = sendMail;
