import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { UserSessionSlot } from "@/components/layout/UserSessionSlot";

export default function ProtectedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AppShell
      userSlot={
        <Suspense
          fallback={
            <div className="h-24 animate-pulse rounded-xl bg-obsidian-900/80" />
          }
        >
          <UserSessionSlot />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
