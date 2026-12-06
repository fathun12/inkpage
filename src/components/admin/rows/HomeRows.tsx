import { Field, Input, Textarea } from "@/components/ui/Field";
import { PanelBlock } from "@/components/admin/panel/PanelBlock";
import { siteLimits, type NewsItem, type SiteSettings, type VisitItem } from "@/config/site-content";
import { RowSet, type RowSlot } from "./RowSet";

// The address boxes are plain text boxes on purpose: a hidden row with a wrong address would make the browser
// refuse Save without a word. The server checks the address and says what is wrong.

export function NewsRows({ site }: { site: SiteSettings }) {
  const slots: RowSlot[] = Array.from({ length: siteLimits.news }, (_, i) => {
    const item = site.news[i];
    const build = (it: NewsItem | undefined) => (
      <>
        <PanelBlock kind="text">
          <Field label="Line" htmlFor={`news_text_${i}`} hint="The short text that slides in the bar.">
            <Input id={`news_text_${i}`} name={`news_text_${i}`} defaultValue={it?.text ?? ""} maxLength={siteLimits.newsText} />
          </Field>
        </PanelBlock>
        <PanelBlock kind="link" hint="Optional.">
          <Field label="Link" htmlFor={`news_url_${i}`}>
            <Input id={`news_url_${i}`} name={`news_url_${i}`} type="text" inputMode="url" placeholder="https://" defaultValue={it?.url ?? ""} />
          </Field>
        </PanelBlock>
      </>
    );
    return {
      fields: build(item),
      blank: item ? build(undefined) : undefined,
      values: { [`news_text_${i}`]: item?.text ?? "", [`news_url_${i}`]: item?.url ?? "" },
    };
  });
  return (
    <RowSet
      noun="News line"
      icon="file"
      filled={site.news.map((_, i) => i)}
      slots={slots}
      titleFrom={["news_text_"]}
      metaFrom={["news_url_"]}
      fallbackTitle="New line"
      fallbackMeta="No link"
    />
  );
}

export function VisitRows({ site }: { site: SiteSettings }) {
  const slots: RowSlot[] = Array.from({ length: siteLimits.visits }, (_, i) => {
    const item = site.visits[i];
    const build = (it: VisitItem | undefined) => (
      <>
        <PanelBlock kind="text">
          <Field label="Name" htmlFor={`visit_name_${i}`} hint="For example itch.io.">
            <Input id={`visit_name_${i}`} name={`visit_name_${i}`} defaultValue={it?.name ?? ""} maxLength={siteLimits.visitName} />
          </Field>
          <Field label="Description" htmlFor={`visit_body_${i}`} hint="Optional. Up to 300 characters.">
            <Textarea id={`visit_body_${i}`} name={`visit_body_${i}`} defaultValue={it?.body ?? ""} rows={2} maxLength={siteLimits.visitBody} />
          </Field>
        </PanelBlock>
        <PanelBlock kind="link" hint="Must start with https://">
          <Field label="Address" htmlFor={`visit_url_${i}`}>
            <Input id={`visit_url_${i}`} name={`visit_url_${i}`} type="text" inputMode="url" placeholder="https://" defaultValue={it?.url ?? ""} />
          </Field>
        </PanelBlock>
      </>
    );
    return {
      fields: build(item),
      blank: item ? build(undefined) : undefined,
      values: { [`visit_name_${i}`]: item?.name ?? "", [`visit_url_${i}`]: item?.url ?? "" },
    };
  });
  return (
    <RowSet
      noun="Site"
      icon="external"
      filled={site.visits.map((_, i) => i)}
      slots={slots}
      titleFrom={["visit_name_"]}
      metaFrom={["visit_url_"]}
      fallbackTitle="New site"
      fallbackMeta="No address"
    />
  );
}