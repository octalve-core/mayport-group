import {requireRole} from "@/src/app/lib/auth/session";
import {WorkspaceShell} from "@/src/app/components/workspace-shell";
import {WorkspaceConsole} from "@/src/features/workspace/components/workspace-console";
export default async function Page(){const account=await requireRole(["super_admin"]);return <WorkspaceShell mode="admin" name={account.name} role={account.role} account={account}><WorkspaceConsole account={account} section="settings"/></WorkspaceShell>}
