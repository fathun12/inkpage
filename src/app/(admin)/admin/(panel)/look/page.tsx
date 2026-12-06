import type { Metadata } from "next";
import { LookPanel } from "@/components/admin/look/LookPanel";

export const metadata: Metadata = { title: "Appearance" };

export default function LookPage() {
  return (
    <div className="lk-wrap">
      <LookPanel />
    </div>
  );
}