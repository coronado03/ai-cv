"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  RiUser3Line,
  RiLogoutBoxRLine,
  RiDashboard2Line,
  RiFileTextLine,
  RiArrowDownSLine,
} from "react-icons/ri";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/resume", label: "Submit Resume" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useAuth();

  function handleLogout() {
    clearAuth();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 text-lg font-bold text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-[11px] font-black text-black">
            AI
          </span>
          CV <span className="text-accent">Reviewer</span>
        </Link>

        {/* Nav links */}
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Auth area */}
        <div className="flex items-center gap-3">
          {user ? (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-all hover:border-accent/40 hover:bg-card focus:outline-none">
                  <RiUser3Line className="h-4 w-4 text-accent" />
                  <span className="hidden max-w-[140px] truncate sm:block">
                    {user.firstName ?? user.email}
                  </span>
                  <RiArrowDownSLine className="h-4 w-4 text-muted" />
                </button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 min-w-[190px] overflow-hidden rounded-xl border border-border bg-card p-1.5 shadow-2xl shadow-black/60"
                >
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/dashboard"
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-foreground outline-none transition-colors hover:bg-surface"
                    >
                      <RiDashboard2Line className="h-4 w-4 text-muted" />
                      Dashboard
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/resume"
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-foreground outline-none transition-colors hover:bg-surface"
                    >
                      <RiFileTextLine className="h-4 w-4 text-muted" />
                      Submit Resume
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Separator className="my-1.5 h-px bg-border" />
                  <DropdownMenu.Item
                    onSelect={handleLogout}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-red-400 outline-none transition-colors hover:bg-red-500/10"
                  >
                    <RiLogoutBoxRLine className="h-4 w-4" />
                    Log out
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-accent-hover"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
