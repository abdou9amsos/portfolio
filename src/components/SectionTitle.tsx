/** Section heading whose letters rise one after another. Screen readers get the plain text. */
export function SectionTitle({ id, children, className = "" }: { id: string; children: string; className?: string }) {
  let n = 0;
  return (
    <h2 id={id} className={`section-title reveal ${className}`} data-rail="title">
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((c) => (
                <span key={n} className="letter" style={{ "--n": n++ } as React.CSSProperties}>{c}</span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </h2>
  );
}
