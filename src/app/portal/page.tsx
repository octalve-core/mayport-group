import { getSession } from "../lib/auth/session";
import { redirect } from "next/navigation";
import { WorkspaceShell } from "../components/workspace-shell";
export default async function Portal() {
  const s = await getSession();
  if (!s) redirect("/sign-in");
  return (
    <WorkspaceShell mode="portal" name={s.name} role={s.role}>
      <main className="dashboard">
        <div className="dash-title">
          <p className="eyebrow">Staff workspace</p>
          <h1>Welcome back, {s.name.split(" ")[0]}.</h1>
          <p>
            Your announcements, safety resources and assigned documents are
            available here.
          </p>
        </div>
        <div className="metric-grid portal-metrics">
          {[
            ["Announcements", "4", "2 unread"],
            ["Assigned documents", "6", "1 requires action"],
            ["Training", "82%", "Completion"],
            ["Support requests", "1", "In progress"],
          ].map((x) => (
            <article key={x[0]}>
              <span>{x[0]}</span>
              <strong>{x[1]}</strong>
              <small>{x[2]}</small>
            </article>
          ))}
        </div>
        <div className="dash-panels">
          <section>
            <h2>Latest announcements</h2>
            <div className="task">
              <i />
              <span>Monthly HSE briefing and toolbox schedule</span>
              <button>Read</button>
            </div>
            <div className="task">
              <i />
              <span>Updated controlled-document procedure</span>
              <button>Read</button>
            </div>
          </section>
          <section>
            <h2>Emergency contacts</h2>
            <p>HSE response: Confirm internal number</p>
            <p>IT support: Confirm internal address</p>
            <p>Administration: Confirm internal address</p>
          </section>
        </div>
      </main>
    </WorkspaceShell>
  );
}
