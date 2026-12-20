const VARIANTS = {
  primary:
    "bg-white text-neutral-950 hover:bg-neutral-200 focus-visible:ring-white/40",
  secondary:
    "bg-white/5 text-neutral-100 border border-white/10 hover:bg-white/10 focus-visible:ring-white/20",
  ghost: "text-neutral-400 hover:text-white hover:bg-white/5 focus-visible:ring-white/20",
  danger:
    "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 focus-visible:ring-red-500/30",
};

const SIZES = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  icon: "size-8 justify-center",
};

export default function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center rounded-lg font-medium transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
