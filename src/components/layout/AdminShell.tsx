import type { ReactNode } from "react";
import { AdminMain } from "@/components/admin/shell/AdminMain";
import { BranchMenu } from "@/components/admin/shell/BranchMenu";
import { Button } from "@/components/ui/Button";
import { Toaster } from "@/components/ui/toast/Toaster";
import { siteConfig } from "@/config/site";
import type { FormAction } from "@/types/form";

type Props = { username: string; logoutAction: FormAction; children: ReactNode };

// Admin frame: the branched menu at the left (no divider) and a plain, open canvas at the right.
// On a desktop the frame is exactly one screen. overflow-clip (not hidden) so the frame can never be scrolled by code
// (for example by scrollIntoView), which would break the canvas.
export function AdminShell({ username, logoutAction, children }: Props) {
  return (
    <div className="min-h-screen md:flex md:h-dvh md:overflow-clip">
      <BranchMenu brand={siteConfig.name} username={username}>
        <form action={logoutAction}>
          <Button type="submit" size="sm">Log out</Button>
        </form>
      </BranchMenu>
      <AdminMain>{children}</AdminMain>
      <Toaster />
    </div>
  );
}