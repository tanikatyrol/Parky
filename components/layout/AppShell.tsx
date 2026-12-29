import { BottomNav } from "@/components/layout/BottomNav";
import { SideNav } from "@/components/layout/SideNav";

export type ShellUser = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

/**
 * Signed-in application frame: desktop sidebar, mobile bottom bar,
 * and the page container that both breakpoints share.
 */
export function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas lg:flex">
      <SideNav user={user} />

      <main className="min-w-0 flex-1 pb-28 lg:pb-10">
        <div className="mx-auto w-full max-w-md px-page-margin pt-gutter-lg lg:max-w-5xl lg:px-8 lg:pt-8">
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
