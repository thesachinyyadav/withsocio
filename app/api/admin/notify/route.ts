import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const getAdminPassword = () =>
  process.env.ADMIN_DASHBOARD_PASSWORD || "socio2026";

const isAuthorized = (request: Request) => {
  const headerPassword = request.headers.get("x-admin-password");
  return headerPassword && headerPassword === getAdminPassword();
};

const baseUrl = "https://socio.christuniversity.in";
const DEFAULT_PANEL_PATH = "/socio/panel";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getPanelUrl = (request: Request) => {
  const configuredUrl = (process.env.MAILBOX_APP_URL || "").trim();
  if (configuredUrl) return configuredUrl;

  const forwardedProto = request.headers.get("x-forwarded-proto");
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = request.headers.get("host");

  const protocol = forwardedProto || (host?.includes("localhost") ? "http" : "https");
  const resolvedHost = forwardedHost || host;

  if (resolvedHost) {
    return `${protocol}://${resolvedHost}${DEFAULT_PANEL_PATH}`;
  }

  return `https://withsocio.com${DEFAULT_PANEL_PATH}`;
};

const sendTelegram = async (message: string) => {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.TELEGRAM_CHAT_ID || "";

  if (!token || !chatId) {
    return { ok: false, error: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID" };
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.ok === false) {
    return { ok: false, error: payload?.description || "Telegram send failed" };
  }

  return { ok: true };
};

const templates = {
  shortlisted: ({ firstName, role }: { firstName: string; role: string }) => ({
    subject: `Shortlisted - ${role} Internship at SOCIO`,
    text: `Hello ${firstName},

Great news! You've been shortlisted for the ${role} internship at SOCIO.

** YOUR INTERVIEWS WILL BE SCHEDULED IN THE UPCOMING WEEK **
Please stay active - the schedule and venue will be sent via email.

Please keep an eye on your email and phone for updates.

Visit: ${baseUrl}

Best regards,
Team SOCIO

---
© ${new Date().getFullYear()} SOCIO. All rights reserved.
To unsubscribe from career emails, reply to careers@withsocio.com with subject "UNSUBSCRIBE".`,
    html: `
      <!DOCTYPE html>
      <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Shortlisted</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f7f9fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',sans-serif;color:#333;">
        <table style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);width:100%;">
          <tr>
            <td style="background:linear-gradient(135deg,#154CB3 0%,#1a56c4 100%);padding:32px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:#fff;">SOCIO</div>
              <h1 style="margin:8px 0 0 0;color:#fff;font-size:26px;">You’re Shortlisted</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px 0;font-size:16px;color:#555;">Hello <strong>${firstName}</strong>,</p>
              <p style="margin:0 0 16px 0;font-size:15px;color:#666;line-height:1.7;">
                Great news! You’ve been shortlisted for the <strong>${role}</strong> internship at SOCIO.
              </p>
              <div style="background-color:#e8f4f8;border-left:4px solid #154CB3;padding:16px;border-radius:4px;margin:16px 0;">
                <p style="margin:0;font-size:15px;color:#154CB3;line-height:1.6;">
                  <strong style="font-size:16px;">YOUR INTERVIEWS WILL BE SCHEDULED IN THE UPCOMING WEEK.</strong><br><br>
                  Please stay active - the schedule and venue will be sent via email.
                </p>
              </div>
              <p style="margin:0 0 20px 0;font-size:15px;color:#666;line-height:1.7;">
                Please keep an eye on your email and phone for updates.
              </p>
              <a href="${baseUrl}" style="display:inline-block;padding:10px 16px;background:#154CB3;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;">Visit SOCIO</a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f7f9fc;text-align:center;font-size:11px;color:#999;">
              © ${new Date().getFullYear()} SOCIO. All rights reserved. | 
              <a href="mailto:careers@withsocio.com?subject=UNSUBSCRIBE" style="color:#999;">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  }),
  selected: ({ firstName, role }: { firstName: string; role: string }) => ({
    subject: `Selected - ${role} Internship at SOCIO`,
    text: `Hello ${firstName},

Congratulations! You've been selected for the ${role} internship at SOCIO.
We'll share onboarding details shortly.

Please keep an eye on your email and phone for the onboarding schedule.

To confirm your acceptance of the internship offer, please reply with the following details:
- Name
- Register Number
- Class

Visit: ${baseUrl}

Best regards,
Team SOCIO

---
© ${new Date().getFullYear()} SOCIO. All rights reserved.
To unsubscribe from career emails, reply to careers@withsocio.com with subject "UNSUBSCRIBE".`,
    html: `
      <!DOCTYPE html>
      <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Selected</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f7f9fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',sans-serif;color:#333;">
        <table style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);width:100%;">
          <tr>
            <td style="background:linear-gradient(135deg,#154CB3 0%,#1a56c4 100%);padding:32px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:#fff;">SOCIO</div>
              <h1 style="margin:8px 0 0 0;color:#fff;font-size:26px;">You’re Selected</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px 0;font-size:16px;color:#555;">Hello <strong>${firstName}</strong>,</p>
              <p style="margin:0 0 16px 0;font-size:15px;color:#666;line-height:1.7;">
                Congratulations! You’ve been selected for the <strong>${role}</strong> internship at SOCIO.
                We’ll share onboarding details shortly.
              </p>
              <p style="margin:0 0 20px 0;font-size:15px;color:#666;line-height:1.7;">
                Please keep an eye on your email and phone for the onboarding schedule.
              </p>
              <div style="background-color:#f0f6ff;border-left:4px solid #154CB3;padding:16px;border-radius:4px;margin:16px 0;">
                <p style="margin:0;font-size:15px;color:#154CB3;line-height:1.6;">
                  To confirm your acceptance of the internship offer, please reply with the following details:<br>
                  <strong>Name</strong>, <strong>Register Number</strong>, and <strong>Class</strong>.
                </p>
              </div>
              <a href="${baseUrl}" style="display:inline-block;padding:10px 16px;background:#154CB3;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;">Visit SOCIO</a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f7f9fc;text-align:center;font-size:11px;color:#999;">
              © ${new Date().getFullYear()} SOCIO. All rights reserved. | 
              <a href="mailto:careers@withsocio.com?subject=UNSUBSCRIBE" style="color:#999;">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  }),
  rejected: ({ firstName, role }: { firstName: string; role: string }) => ({
    subject: `Application Update - ${role} Internship at SOCIO`,
    text: `Hello ${firstName},

Thank you for your interest in the ${role} internship position at SOCIO.

Application update

We’re sorry, but we won’t be moving forward with your application for this role at this time. We truly appreciate the time and care you put into applying.

We encourage you to remain connected with us. We will retain your profile and consider you for future opportunities at SOCIO that align with your skills and experience. Should a suitable position become available, we will reach out to you directly.

Thank you once again for considering SOCIO!

Best regards,
Team SOCIO
careers@withsocio.com

---
© ${new Date().getFullYear()} SOCIO. All rights reserved.
To unsubscribe from career emails, reply to careers@withsocio.com with subject "UNSUBSCRIBE".`,
    html: `
      <!DOCTYPE html>
      <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Application Update</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f7f9fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',sans-serif;color:#333;">
        <table style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);width:100%;">
          <tr>
            <td style="background:linear-gradient(135deg,#154CB3 0%,#1a56c4 100%);padding:32px;text-align:center;">
              <div style="font-size:24px;font-weight:700;color:#fff;">SOCIO</div>
              <h1 style="margin:8px 0 0 0;color:#fff;font-size:26px;">Application Update</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px 0;font-size:16px;color:#555;">Hello <strong>${firstName}</strong>,</p>
              
              <p style="margin:0 0 20px 0;font-size:15px;color:#666;line-height:1.7;">
                Thank you for your interest in the <strong>${role}</strong> internship position at SOCIO.
              </p>

              <div style="background-color:#f3f6fb;border:1px solid #dbe4f0;border-left:4px solid #7b93b8;border-radius:8px;padding:20px;margin:24px 0;">
                <p style="margin:0 0 10px 0;font-size:12px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;">Application update</p>
                <p style="margin:0;font-size:15px;color:#334155;line-height:1.7;font-weight:500;">
                  We’re sorry, but we won’t be moving forward with your application for this role at this time.
                </p>
              </div>

              <p style="margin:20px 0 16px 0;font-size:15px;color:#666;line-height:1.7;">
                We truly appreciate the <strong>time and care</strong> you put into applying.
              </p>

              <div style="background-color:#e8f4f8;border-left:4px solid #154CB3;padding:16px;border-radius:4px;margin:20px 0;">
                <p style="margin:0;font-size:15px;color:#154CB3;line-height:1.6;">
                  We encourage you to remain connected with us. We will retain your profile and consider you for future opportunities at SOCIO that align with your skills and experience. Should a suitable position become available, we will reach out to you directly.
                </p>
              </div>

              <p style="margin:20px 0 0 0;font-size:15px;color:#666;">
                <strong>Thank you once again for considering SOCIO!</strong>
              </p>

              <p style="margin:24px 0 0 0;font-size:15px;color:#666;">
                Best regards,<br>
                <strong style="color:#154CB3;font-size:16px;">Team SOCIO</strong><br>
                <a href="mailto:careers@withsocio.com" style="color:#154CB3;text-decoration:none;font-size:13px;">careers@withsocio.com</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f7f9fc;text-align:center;font-size:11px;color:#999;">
              © ${new Date().getFullYear()} SOCIO. All rights reserved. | 
              <a href="mailto:careers@withsocio.com?subject=UNSUBSCRIBE" style="color:#999;">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  }),
  interview: ({ firstName, role, venue, date, time }: { firstName: string; role: string; venue: string; date: string; time: string }) => ({
    subject: `Interview Invitation - ${role} Internship at SOCIO`,
    text: `Dear ${firstName},

We would like to invite you to an interview for the ${role} internship position at SOCIO.

Interview Schedule:
Date: ${date}
Time: ${time}
Venue: ${venue}

Please arrive 10 minutes early and bring a copy of your resume. If you have any questions or need to reschedule, please reply to this email.

For further updates and communication, please join our WhatsApp group:
https://chat.whatsapp.com/KFWFO0vjuGu61upbDD4gH7

We look forward to meeting you.

Best regards,
Team SOCIO
careers@withsocio.com

---
© ${new Date().getFullYear()} SOCIO. All rights reserved.`,
    html: `
      <!DOCTYPE html>
      <html lang="en" xmlns="http://www.w3.org/1999/xhtml">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>Interview Invitation</title>
      </head>
      <body style="margin:0;padding:0;background-color:#f5f5f5;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
        <table style="max-width:600px;margin:40px auto;background:#ffffff;border:1px solid #e0e0e0;width:100%;">
          <tr>
            <td style="background:#154CB3;padding:24px;text-align:center;">
              <div style="font-size:28px;font-weight:600;color:#ffffff;letter-spacing:1px;">SOCIO</div>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;">
              <p style="margin:0 0 24px 0;font-size:16px;color:#333333;line-height:1.5;">Dear <strong>${firstName}</strong>,</p>
              
              <p style="margin:0 0 24px 0;font-size:15px;color:#333333;line-height:1.6;">
                We would like to invite you to an interview for the <strong>${role}</strong> internship position at SOCIO.
              </p>

              <table style="width:100%;border-collapse:collapse;margin:24px 0;">
                <tr>
                  <td style="padding:12px;background:#f8f9fa;border:1px solid #e0e0e0;font-weight:600;color:#333333;width:30%;">Date</td>
                  <td style="padding:12px;background:#ffffff;border:1px solid #e0e0e0;color:#333333;">${date}</td>
                </tr>
                <tr>
                  <td style="padding:12px;background:#f8f9fa;border:1px solid #e0e0e0;font-weight:600;color:#333333;">Time</td>
                  <td style="padding:12px;background:#ffffff;border:1px solid #e0e0e0;color:#333333;">${time}</td>
                </tr>
                <tr>
                  <td style="padding:12px;background:#f8f9fa;border:1px solid #e0e0e0;font-weight:600;color:#333333;">Venue</td>
                  <td style="padding:12px;background:#ffffff;border:1px solid #e0e0e0;color:#333333;">${venue}</td>
                </tr>
              </table>

              <p style="margin:24px 0;font-size:15px;color:#333333;line-height:1.6;">
                Please arrive 10 minutes early and bring a copy of your resume. If you have any questions or need to reschedule, please reply to this email.
              </p>

              <p style="margin:24px 0;font-size:15px;color:#333333;line-height:1.6;">
                For further updates and communication, please join our WhatsApp group:<br>
                <a href="https://chat.whatsapp.com/KFWFO0vjuGu61upbDD4gH7" style="color:#154CB3;text-decoration:none;font-weight:500;">Join WhatsApp Group</a>
              </p>

              <p style="margin:24px 0 0 0;font-size:15px;color:#333333;line-height:1.6;">
                We look forward to meeting you.
              </p>

              <p style="margin:32px 0 0 0;font-size:15px;color:#333333;line-height:1.6;">
                Best regards,<br>
                <strong>Team SOCIO</strong><br>
                <a href="mailto:careers@withsocio.com" style="color:#154CB3;text-decoration:none;">careers@withsocio.com</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#f8f9fa;text-align:center;font-size:12px;color:#666666;border-top:1px solid #e0e0e0;">
              © ${new Date().getFullYear()} SOCIO. All rights reserved.
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  }),
};

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    type,
    email,
    fullName,
    roleInterest,
    venue,
    date,
    time,
    ccEmails,
    customSubject,
    customBody,
  } = body || {};

  if (!type || !email || !fullName || (type !== "custom" && !roleInterest) || (type === "interview" && (!venue || !date || !time))) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  if (type !== "custom" && !(type in templates)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const optionalCc = Array.isArray(ccEmails)
    ? ccEmails
        .map((entry: unknown) => String(entry || "").trim().toLowerCase())
        .filter((entry: string) => entry.length > 0)
        .filter((entry: string) => isValidEmail(entry))
    : [];

  const ccRecipients = Array.from(
    new Set(["thesocio.blr@gmail.com", ...optionalCc])
  ).filter((entry) => entry !== String(email).trim().toLowerCase());

  if (type === "custom") {
    const subject = String(customSubject || "").trim();
    const messageBody = String(customBody || "").trim();

    if (!subject || !messageBody) {
      return NextResponse.json({ error: "Missing custom subject or body" }, { status: 400 });
    }

    const escapedBody = messageBody
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");

    const htmlBody = escapedBody.replace(/\r?\n/g, "<br>");

    await resend.emails.send({
      from: "SOCIO Careers <careers@withsocio.com>",
      to: email,
      cc: ccRecipients,
      replyTo: "careers@withsocio.com",
      subject,
      text: messageBody,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>${subject}</title>
        </head>
        <body style="margin:0;padding:0;background:#f7f9fc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',sans-serif;color:#333;">
          <table style="max-width:600px;margin:20px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);width:100%;">
            <tr>
              <td style="background:linear-gradient(135deg,#154CB3 0%,#1a56c4 100%);padding:24px;text-align:center;">
                <div style="font-size:22px;font-weight:700;color:#fff;">SOCIO</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;line-height:1.7;font-size:15px;color:#555;">
                ${htmlBody}
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
      headers: {
        "List-Unsubscribe": "<mailto:careers@withsocio.com?subject=UNSUBSCRIBE>",
      },
    });

    const panelUrl = getPanelUrl(request);
    const telegramMessage = [
      "📨 <b>Panel Mail Sent</b>",
      `Type: <b>custom</b>`,
      `To: <b>${escapeHtml(String(email))}</b>`,
      `Name: ${escapeHtml(String(fullName || "Unknown"))}`,
      `Subject: ${escapeHtml(subject)}`,
      `<a href=\"${panelUrl}\">Open Panel</a>`,
    ].join("\n");

    const telegramResult = await sendTelegram(telegramMessage);

    return NextResponse.json({
      success: true,
      telegramNotified: telegramResult.ok,
      telegramError: telegramResult.ok ? null : telegramResult.error,
    });
  }

  const firstName = String(fullName).split(" ")[0];
  let templateArgs: any = { firstName, role: roleInterest };
  if (type === "interview") {
    templateArgs = { ...templateArgs, venue, date, time };
  }
  const { subject, html, text } = templates[type as "shortlisted" | "selected" | "rejected" | "interview"](templateArgs);

  await resend.emails.send({
    from: "SOCIO Careers <careers@withsocio.com>",
    to: email,
    cc: ccRecipients,
    replyTo: "careers@withsocio.com",
    subject,
    text,
    html,
    headers: {
      "List-Unsubscribe": "<mailto:careers@withsocio.com?subject=UNSUBSCRIBE>",
    },
  });

  const panelUrl = getPanelUrl(request);
  const telegramMessage = [
    "📨 <b>Panel Mail Sent</b>",
    `Type: <b>${escapeHtml(String(type))}</b>`,
    `To: <b>${escapeHtml(String(email))}</b>`,
    `Name: ${escapeHtml(String(fullName || "Unknown"))}`,
    `Role: ${escapeHtml(String(roleInterest || "N/A"))}`,
    `Subject: ${escapeHtml(subject)}`,
    `<a href=\"${panelUrl}\">Open Panel</a>`,
  ].join("\n");

  const telegramResult = await sendTelegram(telegramMessage);

  return NextResponse.json({
    success: true,
    telegramNotified: telegramResult.ok,
    telegramError: telegramResult.ok ? null : telegramResult.error,
  });
}
