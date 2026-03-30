"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="app-shell" style={{ textAlign: "center", paddingTop: "2.5rem" }}>
      <p style={{ color: "#fff", marginBottom: "1rem", letterSpacing: "-1%" }}>
        Something went wrong loading this page.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        style={{
          background: "#fff",
          color: "#1a3d2b",
          border: "none",
          padding: "0.5rem 1rem",
          cursor: "pointer",
          fontFamily: "inherit",
          letterSpacing: "-1%",
        }}
      >
        Try again
      </button>
    </div>
  );
}
