import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { AppRole } from "../lib/auth/session";
const adminLinks = [
  ["Overview", "/admin"],
  ["Content", "/admin/content"],
  ["Projects", "/admin/projects"],
  ["Media", "/admin/media"],
  ["Careers", "/admin/careers"],
  ["Enquiries", "/admin/enquiries"],
  ["Users & roles", "/admin/users"],
  ["Audit logs", "/admin/audit"],
  ["Settings", "/admin/settings"],
];
const portalLinks = [
  ["My workspace", "/portal"],
  ["Announcements", "/portal/announcements"],
  ["HSE centre", "/portal/hse"],
  ["Documents", "/portal/documents"],
  ["Training", "/portal/training"],
  ["Support", "/portal/support"],
  ["My profile", "/portal/profile"],
];
export function WorkspaceShell({
  mode,
  name,
  role,
  children,
}: {
  mode: "admin" | "portal";
  name: string;
  role: AppRole;
  children: ReactNode;
}) {
  const links = mode === "admin" ? adminLinks : portalLinks;
  return (
    <div className="workspace">
      <aside>
        <Link href="/" className="ws-brand">
          <Image
            src="/brand/mayport-logo.png"
            alt="Mayport"
            width={2048}
            height={1066}
          />
        </Link>
        <p>{mode === "admin" ? "Administration" : "Staff workspace"}</p>
        <nav>
          {links.map(([x, h]) => (
            <Link key={h} href={h}>
              {x}
              <span>›</span>
            </Link>
          ))}
        </nav>
        <form action="/api/auth/sign-out" method="post">
          <button>Sign out</button>
        </form>
      </aside>
      <div className="workspace-main">
        <header>
          <div>
            <small>Mayport secure environment</small>
            <strong>{name}</strong>
          </div>
          <span>{role.replaceAll("_", " ")}</span>
        </header>
        {children}
      </div>
    </div>
  );
}
