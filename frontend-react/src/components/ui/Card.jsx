export default function Card({ children, className = "", padding = "p-5", ...props }) {
  return (
    <div className={`border border-ink/20 bg-paper ${padding} ${className}`} {...props}>
      {children}
    </div>
  );
}
export function CardHeader({ title, description, action, className = "" }) {
  return (
    <div className={`mb-4 flex items-start justify-between gap-3 ${className}`}>
      <div>
        {title && <h3 className="font-display text-lg font-bold text-ink">{title}</h3>}
        {description && <p className="mt-0.5 text-xs font-mono text-ink/60">{description}</p>}
      </div>
      {action}
    </div>
  );
}