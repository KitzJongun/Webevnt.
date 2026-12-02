export function Spinner({ label = "Memuat…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink/60 font-mono text-sm">
      <i className="fa-solid fa-spinner fa-spin text-xl text-brick" />
      <span>{label}</span>
    </div>
  );
}
export function EventGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden border border-ink/20 bg-paper">
          <div className="kitzz-skeleton aspect-video w-full" />
          <div className="space-y-2 p-4">
            <div className="kitzz-skeleton h-4 w-11/12" />
            <div className="kitzz-skeleton h-3 w-2/3" />
            <div className="kitzz-skeleton h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
export function ErrorState({ message, onRetry, className = "" }) {
  return (
    <div className={`border border-brick bg-brick/5 p-6 text-center ${className}`}>
      <i className="fa-solid fa-triangle-exclamation text-2xl text-brick mb-2" />
      <p className="text-sm font-serif text-brick">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 inline-flex items-center gap-2 border border-brick px-4 py-2 text-sm font-mono uppercase text-brick hover:bg-brick hover:text-paper">
          <i className="fa-solid fa-rotate-right" />
          Coba lagi
        </button>
      )}
    </div>
  );
}