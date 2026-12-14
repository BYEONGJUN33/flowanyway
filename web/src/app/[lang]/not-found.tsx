import { Container } from "@/components/layout/Container";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <Container className="flex flex-1 flex-col items-start justify-center py-24">
      <p className="font-mono text-xs text-ink-3">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        {t.notFound.title}
      </h1>
      <p className="mt-3 max-w-md text-base leading-7 text-ink-2">
        {t.notFound.body}
      </p>
      <ButtonLink href="/fixes" variant="primary" className="mt-8">
        {t.notFound.cta}
      </ButtonLink>
    </Container>
  );
}
