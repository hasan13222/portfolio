export default function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-20 py-20">
      {title && <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>}
      <div className={title ? "mt-10" : undefined}>{children}</div>
    </section>
  );
}

export function LoadError({ what }) {
  return (
    <p className="text-zinc-500 dark:text-zinc-400">Couldn&apos;t load {what} right now. Please try again later.</p>
  );
}
