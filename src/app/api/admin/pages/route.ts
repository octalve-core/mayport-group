import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getApiSession } from "@/src/app/lib/auth/session";
import { getDatabase } from "@/src/lib/database/client";
import { auditLogs, pages } from "@/src/lib/database/schema";
import { pageMutationSchema } from "@/src/lib/validation/content";
import { originAllowed } from "@/src/lib/security/request";
const roles = ["super_admin", "corporate_admin", "editor", "approver"] as const;
export async function GET() {
  const session = await getApiSession([...roles]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  const records = await getDatabase()
    .select()
    .from(pages)
    .orderBy(desc(pages.updatedAt))
    .limit(100);
  return NextResponse.json(
    { records },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: NextRequest) {
  const session = await getApiSession([...roles]);
  if (!session)
    return NextResponse.json({ message: "Unauthorised." }, { status: 401 });
  if (!originAllowed(request))
    return NextResponse.json({ message: "Request rejected." }, { status: 403 });
  const parsed = pageMutationSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      {
        message: "Invalid page data.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  const [record] = await getDatabase()
    .insert(pages)
    .values({
      ...parsed.data,
      publishedAt: parsed.data.status === "published" ? new Date() : null,
    })
    .returning();
  await getDatabase()
    .insert(auditLogs)
    .values({
      action: "page.create",
      entity: "page",
      entityId: record.id,
      metadata: { actor: session.sub, status: record.status },
    });
  return NextResponse.json({ record }, { status: 201 });
}
