"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body>
        <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
          <h1>Bir sorun oluştu</h1>
          <p>Lütfen tekrar dene.</p>
          <button type="button" onClick={reset}>
            Tekrar dene
          </button>
        </main>
      </body>
    </html>
  );
}
