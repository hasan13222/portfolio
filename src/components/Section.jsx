export default function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="scroll-mt-20 py-20">
      {eyebrow && (
        <p className="text-sm font-medium uppercase tracking-widest text-accent-600 dark:text-accent-400">{eyebrow}</p>
      )}
      {title && <h2 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h2>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

export function LoadError({ what }) {
  return <p className="text-zinc-500">Couldn&apos;t load {what} right now. Please try again later.</p>;
}
