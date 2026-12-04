"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { logoutAction } from "@/app/auth/actions";
import { NAV_ITEMS } from "@/components/layout/nav-items";

interface AppShellProps {
  children: ReactNode;
  userSlot?: ReactNode;
}

export function AppShell({ children, userSlot }: AppShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryMobileItems = NAV_ITEMS.filter((item) => item.primaryMobile);

  return (
    <div className="min-h-screen bg-obsidian-900 text-ivory-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-obsidian-700/80 lg:bg-obsidian-950">
        <div className="flex h-16 items-center gap-3 border-b border-obsidian-700/70 px-6">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-gold-400/40 bg-gold-400/10 text-sm font-semibold tracking-wider text-gold-300">
              O
            </span>
            <div>
              <span className="block text-sm font-semibold tracking-[0.22em] text-ivory-100 group-hover:text-gold-300 transition-colors">
                ORLENA
              </span>
              <span className="block text-[10px] tracking-[0.14em] text-slate-400 uppercase">
                Private Ledger
              </span>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex-1 space-y-1 px-3 py-5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "border border-gold-400/25 bg-gold-400/10 text-gold-300"
                    : "border border-transparent text-slate-400 hover:bg-obsidian-850 hover:text-ivory-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-gold-400" : "text-slate-400"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-obsidian-700/70 p-4">{userSlot}</div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-obsidian-700/80 bg-obsidian-950/95 px-4 backdrop-blur-md lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-gold-400/40 bg-gold-400/10 text-xs font-semibold text-gold-300">
            O
          </span>
          <span className="text-sm font-semibold tracking-[0.2em] text-ivory-100">
            ORLENA
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-obsidian-700 bg-obsidian-850 px-3 py-1.5 text-xs font-medium text-ivory-300 hover:border-gold-400/30"
        >
          {mobileMenuOpen ? (
            <>
              <X className="h-4 w-4" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Menu className="h-4 w-4" />
              <span>Menu</span>
            </>
          )}
        </button>
      </header>

      {/* Mobile Full Navigation Drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-x-0 top-14 z-20 border-b border-obsidian-700 bg-obsidian-950/98 p-4 shadow-2xl backdrop-blur-md lg:hidden">
          <nav aria-label="Mobile Drawer Navigation" className="grid gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "border border-gold-400/25 bg-gold-400/10 text-gold-300"
                      : "text-slate-400 hover:bg-obsidian-850 hover:text-ivory-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <form action={logoutAction} className="mt-2 border-t border-obsidian-700/70 pt-3">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-obsidian-700 bg-obsidian-900 px-3.5 py-2.5 text-xs font-medium text-ivory-300 hover:border-gold-400/35 hover:text-gold-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </nav>
        </div>
      ) : null}

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-12 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-obsidian-700/80 bg-obsidian-950/95 backdrop-blur-md lg:hidden"
      >
        {primaryMobileItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                active ? "text-gold-300" : "text-slate-400 hover:text-ivory-100"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-gold-400" : "text-slate-400"
                }`}
              />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
