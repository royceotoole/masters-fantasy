"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#1a3d2b",
          color: "#fff",
          fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          letterSpacing: "-1%",
        }}
      >
        <div style={{ textAlign: "center", padding: "1rem" }}>
          <p style={{ marginBottom: "1rem" }}>Something went wrong.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#fff",
              color: "#1a3d2b",
              border: "none",
              padding: "0.5rem 1rem",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
