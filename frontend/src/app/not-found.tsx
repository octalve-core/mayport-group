import Link from "next/link";
import {InnerPageHero} from "@/src/components/shared/inner-page-hero";
import { Header } from "./components/header";
import { Footer } from "./components/footer";
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="mayport-content" tabIndex={-1}>
        <InnerPageHero mediaPath="/404" title="Page not found" summary="The page may have moved, the address may be incomplete, or the content is no longer available."/>
        <section className="not-found">
        <div className="shell">
          <p className="eyebrow light">Error 404</p>
          <strong>404</strong>
          <h2>This route does not lead to a Mayport page.</h2>
          <p>
            The page may have moved, the address may be incomplete, or the
            content is no longer available.
          </p>
          <div>
            <Link href="/">Return home →</Link>
            <Link href="/contact">Contact Mayport</Link>
          </div>
        </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
