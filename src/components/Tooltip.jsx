// A small ink label that names an icon-only control on hover and keyboard focus. Put it inside
// a `group relative` wrapper next to the control; the control keeps its own aria-label, so this
// is hidden from assistive technology.
export default function Tooltip({ label, above = false }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-surface opacity-0 transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 ${
        above ? "bottom-full mb-2.5" : "top-full mt-2.5"
      }`}
    >
      {label}
    </span>
  );
}
