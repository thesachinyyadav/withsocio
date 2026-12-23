import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../interns/_utils";
import type { InternshipOpening } from "../../../../lib/internship-openings";

export const dynamic = "force-dynamic";

const getAdminPassword = () => process.env.ADMIN_DASHBOARD_PASSWORD || "socio2026";

const isAuthorized = (request: Request) =>
  request.headers.get("x-admin-password") === getAdminPassword();

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("internship_openings")
    .select(
      "role_name,objective,responsibilities,preferred_skills,work_sample_label,work_sample_placeholder,work_sample_help,is_open,display_order"
    )
    .order("display_order", { ascending: true })
    .order("role_name", { ascending: true });

  if (error) {
    console.error("Failed to load admin internship openings:", error.message);
    return NextResponse.json({ error: "Failed to load openings." }, { status: 500 });
  }

  return NextResponse.json({ data: data || [] });
}

export async function PATCH(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const roleName = typeof body?.roleName === "string" ? body.roleName.trim() : "";
  const isOpen = body?.isOpen;

  if (!roleName || typeof isOpen !== "boolean") {
    return NextResponse.json({ error: "roleName and isOpen are required." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("internship_openings")
    .update({ is_open: isOpen, updated_at: new Date().toISOString() })
    .eq("role_name", roleName)
    .select(
      "role_name,objective,responsibilities,preferred_skills,work_sample_label,work_sample_placeholder,work_sample_help,is_open,display_order"
    )
    .maybeSingle();

  if (error) {
    console.error("Failed to update internship opening:", error.message);
    return NextResponse.json({ error: "Failed to update opening." }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Opening not found." }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: data as InternshipOpening });
}
