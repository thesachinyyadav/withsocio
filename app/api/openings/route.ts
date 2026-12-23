import { NextResponse } from "next/server";
import { supabaseAdmin } from "../interns/_utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("internship_openings")
    .select(
      "role_name,objective,responsibilities,preferred_skills,work_sample_label,work_sample_placeholder,work_sample_help,is_open,display_order"
    )
    .eq("is_open", true)
    .order("display_order", { ascending: true })
    .order("role_name", { ascending: true });

  if (error) {
    console.error("Failed to load internship openings:", error.message);
    return NextResponse.json({ error: "Failed to load current openings." }, { status: 500 });
  }

  return NextResponse.json({ data: data || [] });
}
