import { getFixes } from "@/lib/data";
import { buildLlmsDocument } from "@/lib/llms";

export async function GET() {
  const fixes = await getFixes();
  const body = buildLlmsDocument(fixes, { full: false });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
