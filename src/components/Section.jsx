export default function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28 py-16 sm:py-20">
      {title && <h2 className="text-3xl tracking-tight sm:text-4xl">{title}</h2>}
      <div className={title ? "mt-8 sm:mt-10" : undefined}>{children}</div>
    </section>
  );
}

export function LoadError({ what }) {
  return <p className="text-muted">Couldn&apos;t load {what} right now. Please try again later.</p>;
}
