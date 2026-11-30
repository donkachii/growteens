import fetch from "node-fetch";
import nodemailer from "nodemailer";
import {
  BREVO_API_KEY,
  EMAIL_FROM,
  EMAIL_HOST,
  EMAIL_PASSWORD,
  EMAIL_PORT,
  EMAIL_SECURE,
  EMAIL_USERNAME,
} from "../config/secrets.ts";

const smtpTransport = EMAIL_HOST
  ? nodemailer.createTransport({
      host: EMAIL_HOST,
      port: EMAIL_PORT,
      secure: EMAIL_SECURE,
      auth:
        EMAIL_USERNAME && EMAIL_PASSWORD
          ? { user: EMAIL_USERNAME, pass: EMAIL_PASSWORD }
          : undefined,
    })
  : null;

const sendViaBrevo = async (to: string, subject: string, text: string, html: string) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": BREVO_API_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { email: EMAIL_FROM },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    console.error("Error sending email:", error);
    throw new Error(`Failed to send email: ${response.status}`);
  }
};

export const sendEmail = async (to: string, subject: string, text: string, html: string) => {
  if (smtpTransport) {
    await smtpTransport.sendMail({ from: EMAIL_FROM, to, subject, text, html });
  } else {
    await sendViaBrevo(to, subject, text, html);
  }

  console.log("Email sent successfully");
};
