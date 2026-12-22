// A small ink label that names an icon-only control on hover and keyboard focus. Put it inside
// a `group relative` wrapper next to the control; the control keeps its own aria-label, so this
// is hidden from assistive technology. It sits below the control unless `above` or `before`
// is set. `before` puts it to the left, and hides it on touch screens, where a tap would leave it stuck open.
export default function Tooltip({ label, above = false, before = false }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-surface opacity-0 transition-opacity group-hover:opacity-100 group-has-[:focus-visible]:opacity-100 ${
        before ? "right-full top-1/2 mr-3 -translate-y-1/2 [@media(hover:none)]:hidden" : `left-1/2 -translate-x-1/2 ${above ? "bottom-full mb-2.5" : "top-full mt-2.5"}`
      }`}
    >
      {label}
    </span>
  );
}
