import type { ReactNode } from "react";
import { BranchMenu } from "@/components/admin/shell/BranchMenu";
import { Button } from "@/components/ui/Button";
import { Toaster } from "@/components/ui/toast/Toaster";
import { siteConfig } from "@/config/site";
import type { FormAction } from "@/types/form";

type Props = { username: string; logoutAction: FormAction; children: ReactNode };

// Admin frame: the branched menu at the left (no divider) and a plain, open canvas at the right.
// On a desktop the frame is exactly one screen: the menu and the canvas each scroll on their own.
export function AdminShell({ username, logoutAction, children }: Props) {
  return (
    <div className="min-h-screen md:flex md:h-dvh md:overflow-hidden">
      <BranchMenu brand={siteConfig.name} username={username}>
        <form action={logoutAction}>
          <Button type="submit" size="sm">Log out</Button>
        </form>
      </BranchMenu>
      <main className="min-w-0 flex-1 px-5 py-8 md:h-dvh md:overflow-y-auto md:px-10 md:py-12">
        <div className="mx-auto w-full max-w-4xl">{children}</div>
      </main>
      <Toaster />
    </div>
  );
}