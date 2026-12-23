import { NextResponse } from "next/server";
import { Resend } from "resend";
import { supabaseAdmin } from "@/app/api/interns/_utils";
import { createUnsubscribeToken, hashEmailAddress } from "@/lib/email-unsubscribe";

const getAdminPassword = () => process.env.ADMIN_DASHBOARD_PASSWORD || "socio2026";
const isAuthorized = (request: Request) =>
  request.headers.get("x-admin-password") === getAdminPassword();

const subject = "SOCIO Internship Applications Are Open";
const rolePageUrl = "https://www.withsocio.com/socio/careers/christid/about-socio";
const applyUrl = "https://www.withsocio.com/socio/careers/christid";
const emailPattern = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

const html = (unsubscribeUrl: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f2f5fa;font-family:Arial,Helvetica,sans-serif;color:#263449">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f5fa;padding:32px 12px"><tr><td align="center">
    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#fff;border:1px solid #e4eaf2;border-radius:16px;overflow:hidden">
      <tr><td align="center" style="background:#154cb3;padding:25px 24px"><div style="font-size:30px;line-height:1;font-weight:800;letter-spacing:1px;color:#fff">SOCIO</div><div style="padding-top:8px;font-size:12px;color:#dce8ff;letter-spacing:1.5px">BUILD WITH US</div></td></tr>
      <tr><td style="padding:36px 32px 12px"><p style="margin:0 0 10px;color:#154cb3;font-size:12px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase">Internship opportunities</p><h1 style="margin:0;color:#17263d;font-size:28px;line-height:1.25">Applications are open</h1></td></tr>
      <tr><td style="padding:10px 32px 32px;font-size:16px;line-height:1.7;color:#46546a"><p style="margin:0 0 18px">Hi there,</p><p style="margin:0 0 18px">SOCIO is welcoming students who want to contribute to real projects and learn as part of a hands-on team.</p><p style="margin:0 0 18px">This is a hybrid internship, with remote work prioritized and in-person collaboration when needed.</p><p style="margin:0 0 12px">Current opportunities span:</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 22px"><tr><td style="background:#f5f8fd;border:1px solid #e4eaf2;border-radius:12px;padding:16px 18px;color:#263449;font-size:15px;line-height:1.9"><strong>Software and product development</strong><br><strong>Marketing and content</strong><br><strong>Institutional business development</strong><br><strong>Design, QA and testing</strong><br><strong>Product research and strategy</strong><br>Plus opportunities across operations, legal and video.</td></tr></table>
        <p style="margin:0 0 22px">Take a look at the role descriptions and apply for the opportunity that fits you best. Feel free to forward this email to a friend who you think would be a good fit.</p>
        <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 18px"><tr><td bgcolor="#154cb3" style="border-radius:9px"><a href="${applyUrl}" style="display:inline-block;padding:13px 22px;color:#fff;text-decoration:none;font-size:15px;font-weight:700">Apply to SOCIO</a></td></tr></table>
        <p style="margin:0;font-size:14px">Explore <a href="${rolePageUrl}" style="color:#154cb3;font-weight:600">open roles and descriptions</a>.</p>
      </td></tr>
      <tr><td style="border-top:1px solid #e8edf4;padding:18px 32px;color:#8390a2;font-size:12px;line-height:1.6">SOCIO · Internship opportunities<br>You received this invitation from SOCIO. <a href="${unsubscribeUrl}" style="color:#154cb3">Unsubscribe from internship reminders</a>.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

const text = (unsubscribeUrl: string) => `SOCIO Internship Applications Are Open\n\nHi there,\n\nSOCIO is welcoming students who want to contribute to real projects and learn as part of a hands-on team. This is a hybrid internship, with remote work prioritized and in-person collaboration when needed.\n\nCurrent opportunities span software and product development, marketing and content, institutional business development, design, QA and testing, and product research and strategy, plus opportunities across operations, legal and video.\n\nExplore open roles and descriptions: ${rolePageUrl}\nApply here: ${applyUrl}\n\nFeel free to forward this email to a friend who you think would be a good fit.\n\nSOCIO · Internship opportunities\n\nUnsubscribe from future internship reminders: ${unsubscribeUrl}`;

export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { recipients?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter a comma-separated list of email addresses." }, { status: 400 });
  }

  if (typeof body.recipients !== "string") {
    return NextResponse.json({ error: "Enter a comma-separated list of email addresses." }, { status: 400 });
  }

  const recipients = [...new Set(body.recipients.split(/[\s,;]+/).map((email) => email.trim().toLowerCase()).filter(Boolean))];
  if (recipients.length === 0) {
    return NextResponse.json({ error: "Add at least one email address." }, { status: 400 });
  }
  if (recipients.length > 100) {
    return NextResponse.json({ error: "Send to up to 100 recipients at a time." }, { status: 400 });
  }
  if (recipients.some((email) => !emailPattern.test(email))) {
    return NextResponse.json({ error: "One or more email addresses are invalid. Check the list and try again." }, { status: 400 });
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Email sending is not configured on the server." }, { status: 503 });
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: "Email preferences are not configured on the server." }, { status: 503 });
  }

  const hashes = recipients.map(hashEmailAddress);
  const { data: unsubscribedRows, error: preferenceError } = await supabaseAdmin
    .from("email_unsubscribes")
    .select("email_hash")
    .eq("list_name", "socio_internship_updates")
    .in("email_hash", hashes);
  if (preferenceError) {
    console.error("Could not check internship email preferences:", preferenceError.message);
    return NextResponse.json({ error: "Could not check email preferences. Apply the email unsubscribe migration and try again." }, { status: 503 });
  }
  const suppressed = new Set((unsubscribedRows || []).map((row) => row.email_hash));
  const eligibleRecipients = recipients.filter((email) => !suppressed.has(hashEmailAddress(email)));
  if (eligibleRecipients.length === 0) {
    return NextResponse.json({ sent: 0, skipped: recipients.length });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.withsocio.com";

  const resend = new Resend(process.env.RESEND_API_KEY);
  const result = await resend.batch.send(eligibleRecipients.map((to) => {
    const token = createUnsubscribeToken(to);
    const unsubscribeUrl = `${siteUrl}/api/email/unsubscribe?token=${encodeURIComponent(token)}`;
    return {
      from: "SOCIO Careers <careers@withsocio.com>",
      to: [to],
      subject,
      html: html(unsubscribeUrl),
      text: text(unsubscribeUrl),
      replyTo: "careers@withsocio.com",
      headers: {
        "List-Unsubscribe": `<${unsubscribeUrl}>, <mailto:careers@withsocio.com?subject=unsubscribe>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    };
  }));

  if (result.error) {
    return NextResponse.json({ error: result.error.message || "The email service could not send the announcement." }, { status: 502 });
  }

  return NextResponse.json({ sent: eligibleRecipients.length, skipped: recipients.length - eligibleRecipients.length });
}
