import {requireRole} from "@/src/app/lib/auth/session";
import {WorkspaceShell} from "@/src/app/components/workspace-shell";
import {WorkspaceConsole} from "@/src/features/workspace/components/workspace-console";
export default async function Page(){const account=await requireRole(["super_admin","corporate_admin","editor","approver","hr_admin","hse_officer","operations_editor","enquiry_officer","auditor","staff"]);return <WorkspaceShell mode="portal" name={account.name} role={account.role} account={account}><WorkspaceConsole account={account} section="notifications"/></WorkspaceShell>}
