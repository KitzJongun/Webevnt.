export default function Modal({ open, onClose, title, children, maxWidth = "max-w-md" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto border-2 border-ink bg-paper p-6`} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className="mb-4 flex items-start justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
            <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center text-ink/40 hover:bg-cream hover:text-ink" aria-label="Tutup">
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}