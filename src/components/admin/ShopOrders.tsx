import Link from "next/link";
import { PanelBlock, PanelFrame } from "@/components/admin/panel/PanelBlock";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { orderStatusLabels, ordersHref, type OrderStatus } from "@/config/shop";
import { formatUsd } from "@/lib/shop-money";
import { cn } from "@/lib/utils";
import type { FormAction } from "@/types/form";
import type { OrderRow } from "@/types/shop";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { DangerBlock } from "./panel/DangerBlock";

type Props = {
  orders: OrderRow[];
  filter: OrderStatus | null;
  editId: string | null;
  actions: { sendLink: FormAction; refund: FormAction };
};

const chips: OrderStatus[] = ["paid", "needs_review", "pending", "refunded"];

function when(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

function OrderPanel({
  order,
  filter,
  base,
  actions,
}: {
  order: OrderRow;
  filter: OrderStatus | null;
  base: string;
  actions: Props["actions"];
}) {
  const canSend = order.status === "paid" || order.status === "needs_review";
  const review = order.status === "needs_review";
  const fields = { id: order.id, filter: filter ?? "" };
  return (
    <PanelFrame title={order.product_title} closeHref={base} panelId="child">
      <PanelBlock kind="info">
        <dl className="grid grid-cols-[6rem_1fr] gap-y-1 text-sm">
          <dt className="text-ink-soft">Order</dt>
          <dd className="font-mono">{order.id.slice(0, 8).toUpperCase()}</dd>
          <dt className="text-ink-soft">Status</dt>
          <dd>{orderStatusLabels[order.status] ?? order.status}</dd>
          <dt className="text-ink-soft">Amount</dt>
          <dd>{formatUsd(order.amount_cents)}</dd>
          <dt className="text-ink-soft">Buyer</dt>
          <dd>{order.email}</dd>
          <dt className="text-ink-soft">Provider</dt>
          <dd>{order.provider}</dd>
          <dt className="text-ink-soft">Created</dt>
          <dd>{when(order.created_at)}</dd>
          <dt className="text-ink-soft">Paid</dt>
          <dd>{when(order.paid_at)}</dd>
        </dl>
        {review && (
          <p className="text-sm text-ink-soft">
            The payment arrived after the hold ended and the stock was already gone. Accept it to send the files anyway,
            or mark it as refunded.
          </p>
        )}
      </PanelBlock>

      {canSend ? (
        <>
          <PanelBlock kind="options">
            <form action={actions.sendLink} className="flex flex-col gap-2">
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="filter" value={filter ?? ""} />
              <div>
                <SubmitButton size="sm" pendingLabel="Sending...">
                  {review ? "Accept and send link" : "Send link again"}
                </SubmitButton>
              </div>
              <p className="text-xs text-ink-soft">The buyer gets a new email with a new link. The old link stops working.</p>
            </form>
          </PanelBlock>
          <DangerBlock
            action={actions.refund}
            fields={fields}
            summary="Mark as refunded"
            button="Mark refunded"
            confirm="Yes, mark this order as refunded"
            note="This blocks the downloads. It does not return any money: refund the buyer in your payment dashboard."
          />
        </>
      ) : (
        <p className="text-xs text-ink-soft">Nothing to do for this order.</p>
      )}
    </PanelFrame>
  );
}

export function ShopOrders({ orders, filter, editId, actions }: Props) {
  const base = ordersHref(filter);

  const rows: ItemRow[] = orders.map((o) => ({
    id: o.id,
    title: o.product_title,
    meta: `${formatUsd(o.amount_cents)} · ${o.email} · ${when(o.created_at)} · ${orderStatusLabels[o.status] ?? o.status}`,
    thumb: null,
  }));

  const editing = editId ? (orders.find((o) => o.id === editId) ?? null) : null;

  const chipsNav = (
    <nav aria-label="Filter orders" className="flex flex-wrap gap-1.5">
      {[null, ...chips].map((status) => (
        <Link
          key={status ?? "all"}
          href={ordersHref(status)}
          aria-current={status === filter ? "true" : undefined}
          className={cn(
            "rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-widest",
            status === filter ? "border-ink text-ink" : "border-line text-ink-soft hover:text-ink",
          )}
        >
          {status ? orderStatusLabels[status] : "All"}
        </Link>
      ))}
    </nav>
  );

  return (
    <ItemWorkspace
      title="Orders"
      base={base}
      canAdd={false}
      above={chipsNav}
      rows={rows}
      selectedId={editing?.id ?? null}
      empty="No orders here yet."
      panel={
        editing ? (
          <OrderPanel key={editing.id} order={editing} filter={filter} base={base} actions={actions} />
        ) : null
      }
    />
  );
}