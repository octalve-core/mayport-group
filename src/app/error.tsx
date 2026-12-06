"use client";
import { useEffect } from "react";
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("A page failed to render", { digest: error.digest });
  }, [error]);
  return (
    <main className="not-found">
      <div className="shell">
        <p className="eyebrow light">Temporary interruption</p>
        <strong>!</strong>
        <h1>We could not complete that request.</h1>
        <p>No information has been lost. Please try the request again.</p>
        <button onClick={reset}>Try again →</button>
      </div>
    </main>
  );
}
