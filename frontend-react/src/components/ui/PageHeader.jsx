export default function PageHeader({ eyebrow, title, description, actions, className = "" }) {
  return (
    <div className={`mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b-2 border-ink pb-3 ${className}`}>
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-[11px] font-mono uppercase tracking-[0.16em] text-brick">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-black text-ink">{title}</h1>
        {description && <p className="mt-1 text-sm font-serif text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}