import { BottomNav } from "@/components/layout/BottomNav";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { SideNav } from "@/components/layout/SideNav";
import { getLanguage } from "@/lib/i18n/server";

export type ShellUser = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

/**
 * Signed-in application frame: desktop sidebar, mobile bottom bar,
 * and the page container that both breakpoints share.
 */
export async function AppShell({
  user,
  children,
  showNav = true,
}: {
  user: ShellUser;
  children: React.ReactNode;
  showNav?: boolean;
}) {
  const language = await getLanguage();

  return (
    <LanguageProvider initialLanguage={language}>
      <div className="min-h-dvh bg-canvas lg:flex">
        <SideNav user={user} />

        <main
          className={`min-w-0 flex-1 lg:pb-10 ${showNav ? "pb-28" : "pb-gutter-xl"}`}
        >
          <div className="mx-auto w-full max-w-md px-page-margin pt-gutter-lg lg:max-w-5xl lg:px-8 lg:pt-8">
            {children}
          </div>
        </main>

        {showNav ? <BottomNav /> : null}
      </div>
    </LanguageProvider>
  );
}
