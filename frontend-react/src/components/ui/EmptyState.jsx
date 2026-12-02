export default function EmptyState({ icon = "fa-inbox", title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-ink/30 bg-cream px-6 py-12 text-center">
      <div className="mb-3 grid h-12 w-12 place-items-center border border-ink/20 bg-paper text-ink/40">
        <i className={`fa-solid ${icon} text-lg`} />
      </div>
      {title && <p className="font-display text-base font-bold text-ink">{title}</p>}
      {description && <p className="mt-1 max-w-sm text-xs font-mono text-ink/60">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}