import { Card } from "@/components/ui/Card";
import { LocaleLink } from "@/i18n/client";
import { dictionaries } from "@/i18n/dictionaries";
import { getLocale } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { formatDate, formatSignedUsd } from "@/lib/format";
import type { UsageEntry } from "@/lib/types";

/** The account's top-ups, unlocks and refunds as a table, newest first. */
export async function UsageHistory({ entries }: { entries: UsageEntry[] }) {
  const locale = await getLocale();
  const t = dictionaries[locale].usage;
  const th = "px-3 py-3 text-left font-normal whitespace-nowrap first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";
  const td = "px-3 py-3 align-top first:pl-4 last:pr-4 sm:first:pl-5 sm:last:pr-5";

  return (
    <Card className="overflow-hidden">
      <div className="p-4 sm:p-5 sm:pb-4">
        <h3 id="usage-heading" className="text-base font-medium">
          {t.title}
        </h3>
        <p className="mt-1 text-sm leading-6 text-ink-2">{t.body}</p>
      </div>

      {entries.length === 0 ? (
        <p className="border-t border-line px-4 py-10 text-center sm:px-5 text-sm text-ink-3">
          {t.empty}
        </p>
      ) : (
        // On phones the status moves under the amount, so the table fits
        // without scrolling sideways.
        <div className="border-t border-line">
          <table aria-labelledby="usage-heading" className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-soft text-xs text-ink-3">
                <th scope="col" className={th}>
                  {t.columns.date}
                </th>
                <th scope="col" className={th}>
                  {t.columns.item}
                </th>
                <th scope="col" className={cn(th, "text-right max-sm:pr-4")}>
                  {t.columns.amount}
                </th>
                <th scope="col" className={cn(th, "hidden sm:table-cell")}>
                  {t.columns.status}
                </th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry.id}
                  className="border-b border-line-soft last:border-b-0"
                >
                  <td className={cn(td, "whitespace-nowrap text-ink-2 tabular-nums")}>
                    {formatDate(entry.at, locale)}
                  </td>
                  <td className={cn(td, "w-full max-w-0")}>
                    <p>{t.kinds[entry.kind]}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-3" lang="en">
                      {entry.fixSlug ? (
                        <LocaleLink
                          href={`/fixes/${entry.fixSlug}`}
                          className="hover:text-ink hover:underline"
                        >
                          {entry.description}
                        </LocaleLink>
                      ) : (
                        entry.description
                      )}
                    </p>
                  </td>
                  <td className={cn(td, "text-right whitespace-nowrap max-sm:pr-4")}>
                    <p
                      className={cn(
                        "font-mono tabular-nums",
                        entry.amountUsd < 0 && "text-ink-2",
                      )}
                    >
                      {formatSignedUsd(entry.amountUsd)}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-3 sm:hidden">
                      {t.statuses[entry.status]}
                    </p>
                  </td>
                  <td
                    className={cn(
                      td,
                      "hidden whitespace-nowrap text-ink-2 sm:table-cell",
                    )}
                  >
                    {t.statuses[entry.status]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
