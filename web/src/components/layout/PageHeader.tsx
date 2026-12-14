/** Title block at the top of a standalone page. */
export function PageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className="max-w-2xl">
      <h1 className="text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-[2.5rem]">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 whitespace-pre-line text-base leading-7 text-pretty text-ink-2 sm:text-lg sm:leading-8">
          {description}
        </p>
      ) : null}
    </header>
  );
}
