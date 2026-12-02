
import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

async function testEmail() {
  try {
    await transporter.verify();
    console.log('Gmail connection successful!');

    const info = await transporter.sendMail({
      from: {
        name: process.env.EMAIL_FROM || 'MediTrack Support',
        address: process.env.EMAIL_USER
      },
      to: process.env.EMAIL_USER,
      subject: 'MediTrack Email Test',
      text: 'Hello! This is a test email from MediTrack using Nodemailer.'
    });

    console.log('Test email sent successfully:', info.messageId);

  } catch (error) {
    console.error('Email test failed:', error.message);
  }
}

testEmail();
