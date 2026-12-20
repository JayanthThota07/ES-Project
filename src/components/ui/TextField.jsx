import { useId } from "react";

/** Labelled input with optional hint / error text underneath. */
export default function TextField({ label, hint, error, className = "", ...props }) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium tracking-wide text-neutral-400 uppercase">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? messageId : undefined}
        className={`h-10 w-full rounded-lg border bg-neutral-950 px-3 text-sm text-neutral-100 outline-none placeholder:text-neutral-600 ${
          error ? "border-red-500/50 focus:border-red-400" : "border-white/10 focus:border-white/30"
        }`}
        {...props}
      />
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-xs ${error ? "text-red-400" : "text-neutral-500"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
