const VARIANTS = {
  primary: "bg-ink text-paper hover:bg-brick",
  secondary: "border border-ink/30 bg-paper text-ink hover:border-ink hover:text-brick",
  ghost: "text-ink hover:bg-cream hover:text-brick",
  danger: "bg-brick text-paper hover:bg-ink",
  success: "bg-moss text-paper hover:bg-ink",
};
const SIZES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2 text-sm",
  lg: "px-5 py-2.5 text-sm",
};
export default function Button({ as: Component = "button", variant = "primary", size = "md", className = "", children, ...props }) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 font-mono uppercase tracking-wider transition disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}