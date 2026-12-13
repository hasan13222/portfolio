// Hidden until focused: the first Tab stop on the page jumps keyboard users past the nav and
// hero straight to the work.
export default function SkipLink() {
  return (
    <a
      href="#projects"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-accent focus:px-5 focus:text-sm focus:font-semibold focus:text-white"
    >
      Skip to projects
    </a>
  );
}
