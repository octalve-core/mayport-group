import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getApiSession } from "@/src/app/lib/auth/session";
import { getDatabase } from "@/src/lib/database/client";
import { enquiries } from "@/src/lib/database/schema";
export async function GET() {
  const session = await getApiSession([
    "super_admin",
    "corporate_admin",
    "enquiry_officer",
    "auditor",
  ]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  const records = await getDatabase()
    .select({
      id: enquiries.id,
      reference: enquiries.reference,
      type: enquiries.type,
      name: enquiries.name,
      email: enquiries.email,
      organisation: enquiries.organisation,
      status: enquiries.status,
      assignedTo: enquiries.assignedTo,
      createdAt: enquiries.createdAt,
    })
    .from(enquiries)
    .orderBy(desc(enquiries.createdAt))
    .limit(200);
  return NextResponse.json(
    { records },
    { headers: { "Cache-Control": "no-store" } },
  );
}
