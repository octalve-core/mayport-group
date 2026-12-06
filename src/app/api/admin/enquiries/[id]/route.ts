import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiSession } from "@/src/app/lib/auth/session";
import { getDatabase } from "@/src/lib/database/client";
import { auditLogs, enquiries } from "@/src/lib/database/schema";
import { originAllowed } from "@/src/lib/security/request";
const updateSchema = z.object({
  status: z.enum(["new", "reviewing", "contacted", "closed", "spam"]),
});
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getApiSession([
    "super_admin",
    "corporate_admin",
    "enquiry_officer",
  ]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  if (!originAllowed(request))
    return NextResponse.json({ message: "Request rejected." }, { status: 403 });
  const { id } = await params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ message: "Invalid status." }, { status: 422 });
  const [record] = await getDatabase()
    .update(enquiries)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(and(eq(enquiries.id, id)))
    .returning({ id: enquiries.id, status: enquiries.status });
  if (!record)
    return NextResponse.json(
      { message: "Enquiry not found." },
      { status: 404 },
    );
  await getDatabase()
    .insert(auditLogs)
    .values({
      action: "enquiry.status_change",
      entity: "enquiry",
      entityId: id,
      metadata: { actor: session.sub, status: record.status },
    });
  return NextResponse.json({ record });
}
