import { requireRole } from "@/src/app/lib/auth/session";
import { WorkspaceShell } from "@/src/app/components/workspace-shell";
import { AnnouncementsPage } from "@/src/features/portal/announcements/page";
export default async function Page() {
  const session = await requireRole([
    "super_admin",
    "corporate_admin",
    "editor",
    "approver",
    "hr_admin",
    "hse_officer",
    "operations_editor",
    "enquiry_officer",
    "staff",
    "auditor",
  ]);
  return (
    <WorkspaceShell mode="portal" name={session.name} role={session.role}>
      <AnnouncementsPage />
    </WorkspaceShell>
  );
}
