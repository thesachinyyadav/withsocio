import { NextResponse } from "next/server";
import { hashEmailAddress, readUnsubscribeToken } from "@/lib/email-unsubscribe";
import { supabaseAdmin } from "@/app/api/interns/_utils";

export const dynamic = "force-dynamic";

const getEmail = (request: Request) => {
  const token = new URL(request.url).searchParams.get("token") || "";
  return readUnsubscribeToken(token);
};

export async function GET(request: Request) {
  const email = getEmail(request);
  if (!email) return new NextResponse("This unsubscribe link is invalid or expired.", { status: 400 });

  const token = new URL(request.url).searchParams.get("token");
  return new NextResponse(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email preferences · SOCIO</title><body style="margin:0;background:#f5f7fb;font-family:Arial,sans-serif;color:#263449"><main style="max-width:480px;margin:12vh auto;padding:32px 24px;background:#fff;border:1px solid #e3e9f2;border-radius:14px"><p style="margin:0;color:#154cb3;font-weight:700;letter-spacing:.08em">SOCIO</p><h1 style="font-size:24px;margin:18px 0 10px">Email preferences</h1><p style="line-height:1.6;color:#58677b">Stop receiving SOCIO internship reminders at this address?</p><form method="post" action="/api/email/unsubscribe?token=${encodeURIComponent(token || "")}"><button style="margin-top:14px;background:#154cb3;color:#fff;border:0;border-radius:8px;padding:12px 16px;font-weight:700;cursor:pointer">Unsubscribe from reminders</button></form></main></body></html>`, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const email = getEmail(request);
  if (!email) return NextResponse.json({ error: "Invalid unsubscribe link." }, { status: 400 });

  const { error } = await supabaseAdmin.from("email_unsubscribes").upsert({
    email_hash: hashEmailAddress(email),
    list_name: "socio_internship_updates",
  }, { onConflict: "email_hash,list_name" });

  if (error) {
    console.error("Failed to record email unsubscribe:", error.message);
    return NextResponse.json({ error: "Could not update email preferences." }, { status: 500 });
  }

  return new NextResponse("You are unsubscribed from SOCIO internship reminders.", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
