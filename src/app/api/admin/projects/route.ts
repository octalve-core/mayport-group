import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getApiSession } from "@/src/app/lib/auth/session";
import { getDatabase } from "@/src/lib/database/client";
import { auditLogs, projects } from "@/src/lib/database/schema";
import { projectMutationSchema } from "@/src/lib/validation/content";
import { originAllowed } from "@/src/lib/security/request";
const roles = [
  "super_admin",
  "corporate_admin",
  "operations_editor",
  "approver",
] as const;
export async function GET() {
  const session = await getApiSession([...roles]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  return NextResponse.json(
    {
      records: await getDatabase()
        .select()
        .from(projects)
        .orderBy(desc(projects.updatedAt))
        .limit(100),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: NextRequest) {
  const session = await getApiSession([...roles]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  if (!originAllowed(request))
    return NextResponse.json({ message: "Request rejected." }, { status: 403 });
  const parsed = projectMutationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      {
        message: "Invalid project data.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  const [record] = await getDatabase()
    .insert(projects)
    .values({ ...parsed.data, location: parsed.data.location || null })
    .returning();
  await getDatabase()
    .insert(auditLogs)
    .values({
      action: "project.create",
      entity: "project",
      entityId: record.id,
      metadata: { actor: session.sub, status: record.status },
    });
  return NextResponse.json({ record }, { status: 201 });
}
