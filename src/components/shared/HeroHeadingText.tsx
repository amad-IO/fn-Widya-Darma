export default function HeroHeadingText({ title, highlight }: {
  title: string;
  highlight: string;
}) {
  const phrase = highlight.trim();
  const start = phrase ? title.lastIndexOf(phrase) : -1;
  return (
    <span className="sm:whitespace-pre-line">
      {start < 0 ? title : (
        <>
          {title.slice(0, start)}
          <span className="hero-highlight inline-block rounded-2xl px-[0.25em] pb-1 pt-0 leading-none tracking-tight text-primary">
            {phrase}
          </span>
          {title.slice(start + phrase.length)}
        </>
      )}
    </span>
  );
}
