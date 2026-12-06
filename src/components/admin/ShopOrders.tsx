import Link from "next/link";
import { PanelBlock, PanelFrame } from "@/components/admin/panel/PanelBlock";
import { orderStatusLabels, ordersHref, type OrderStatus } from "@/config/shop";
import { formatUsd } from "@/lib/shop-money";
import { cn } from "@/lib/utils";
import type { ResultAction } from "@/types/form";
import type { OrderRow } from "@/types/shop";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { RefundHold, SendLinkForm } from "./OrderButtons";

type Props = {
  orders: OrderRow[];
  filter: OrderStatus | null;
  // The ids of the open panels (from ?edit=).
  editIds: string[];
  actions: { sendLink: ResultAction; refund: ResultAction };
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
  actions,
}: {
  order: OrderRow;
  filter: OrderStatus | null;
  actions: Props["actions"];
}) {
  const canSend = order.status === "paid" || order.status === "needs_review";
  const review = order.status === "needs_review";
  const fields = { id: order.id, filter: filter ?? "" };
  return (
    <PanelFrame title={order.product_title} closeId={order.id} panelId={`order-${order.id}`} domId={`pn-${order.id}`}>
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
            <SendLinkForm
              action={actions.sendLink}
              fields={fields}
              label={review ? "Accept and send link" : "Send link again"}
              note="The buyer gets a new email with a new link. The old link stops working."
            />
          </PanelBlock>
          <PanelBlock
            kind="danger"
            hint="This blocks the downloads. It does not return any money: refund the buyer in your payment dashboard."
          >
            <RefundHold action={actions.refund} fields={fields} />
          </PanelBlock>
        </>
      ) : (
        <p className="text-xs text-ink-soft">Nothing to do for this order.</p>
      )}
    </PanelFrame>
  );
}

export function ShopOrders({ orders, filter, editIds, actions }: Props) {

  const rows: ItemRow[] = orders.map((o) => ({
    id: o.id,
    title: o.product_title,
    meta: `${formatUsd(o.amount_cents)} · ${o.email} · ${when(o.created_at)} · ${orderStatusLabels[o.status] ?? o.status}`,
    thumb: null,
  }));

  const open = editIds.flatMap((id) => orders.find((o) => o.id === id) ?? []);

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
      canAdd={false}
      above={chipsNav}
      rows={rows}
      selectedIds={open.map((o) => o.id)}
      empty="No orders here yet."
      panel={
        open.length > 0
          ? open.map((order) => <OrderPanel key={order.id} order={order} filter={filter} actions={actions} />)
          : null
      }
    />
  );
}