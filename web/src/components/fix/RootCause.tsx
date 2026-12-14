import { getT } from "@/i18n/server";

export async function RootCause({ summary }: { summary: string }) {
  const t = (await getT()).fix;
  return (
    <section aria-labelledby="root-cause-heading">
      <h2
        id="root-cause-heading"
        className="text-xl font-semibold tracking-[-0.02em]"
      >
        {t.rootCause}
      </h2>
      <p lang="en" className="mt-3 max-w-[65ch] text-base leading-7 text-ink-2">
        {summary}
      </p>
    </section>
  );
}
