"use client";
export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x grid min-h-[50vh] place-items-center py-16 text-center">
      <div>
        <h1 className="font-display text-4xl font-semibold text-plum">Something went wrong</h1>
        <p className="mt-3 text-muted">Please try again. If the problem continues, contact us on WhatsApp.</p>
        <button type="button" onClick={reset} className="btn-primary mt-6">Try again</button>
      </div>
    </div>
  );
}
