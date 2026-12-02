const TONES = {
  success: "bg-moss/15 text-moss",
  warning: "bg-brick/10 text-brick",
  danger: "bg-brick text-paper",
  info: "bg-navy/10 text-navy",
  neutral: "bg-cream text-ink",
  primary: "bg-ink text-paper",
};
export default function Badge({ tone = "neutral", className = "", children }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono uppercase tracking-wider ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}