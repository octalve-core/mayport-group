import Link from "next/link";
import { Header } from "./components/header";
import { Footer } from "./components/footer";
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="not-found">
        <div className="shell">
          <p className="eyebrow light">Error 404</p>
          <strong>404</strong>
          <h1>This route does not lead to a Mayport page.</h1>
          <p>
            The page may have moved, the address may be incomplete, or the
            content is no longer available.
          </p>
          <div>
            <Link href="/">Return home →</Link>
            <Link href="/contact">Contact Mayport</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
