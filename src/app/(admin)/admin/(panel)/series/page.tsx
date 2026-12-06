import { redirect } from "next/navigation";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { SeriesAdmin } from "@/components/admin/SeriesAdmin";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { routes } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { getProfileById } from "@/features/profile/queries";
import { createSeriesResult, deleteSeriesResult, updateSeriesResult } from "@/features/series/actions";
import { getOwnSeries } from "@/features/series/queries";
import { savedText } from "@/lib/flash";

type Param = string | string[] | undefined;
type Props = {
  searchParams: Promise<{ error?: Param; saved?: Param; t?: Param; edit?: Param; new?: Param }>;
};

const first = (v: Param): string | undefined => (Array.isArray(v) ? v[0] : v);

export default async function SeriesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const user = await requireUser();
  const profile = await getProfileById(user.id);
  if (!profile) redirect(routes.setup);
  const series = await getOwnSeries(user.id);
  const error = first(sp.error);
  const saved = first(sp.saved);
  const t = first(sp.t);

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice key={t} tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice key={t} tone="ok">{savedText(saved)}</FlashNotice>}
      <SeriesAdmin
        create={createSeriesResult}
        base={routes.series}
        editIds={parseEditIds(first(sp.edit))}
        adding={sp.new !== undefined}
        items={series.map((s) => ({
          ...s,
          update: updateSeriesResult.bind(null, s.id),
          remove: deleteSeriesResult.bind(null, s.id),
        }))}
      />
    </div>
  );
}