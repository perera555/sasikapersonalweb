"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { allPages, pages } from "@/lib/navigation";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Menus remember the page they were opened on, so they close by themselves after navigating.
function useMenu() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return { pathname, open, toggle: () => setOpenOn(open ? null : pathname), close: () => setOpenOn(null) };
}

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, close, ref]);
}

const linkCls = (active: boolean) =>
  `rounded-full px-3 py-1.5 transition-colors hover:bg-accent-soft hover:text-foreground ${active ? "bg-accent-soft text-foreground" : ""}`;

export function DesktopNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** The links alone; also shown while the current page's address is still loading. */
export function NavLinks({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-0.5 text-sm text-muted">
        {pages.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
                {item.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MobileMenu() {
  const { pathname, open, toggle, close } = useMenu();
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useDismiss(open, close, ref);
  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
        className="flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm shadow-sm"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          {open ? (
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          ) : (
            <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </svg>
        Menu
      </button>
      {open && (
        <nav
          id={menuId}
          aria-label="Mobile"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background/95 shadow-2xl backdrop-blur-xl"
        >
          <ul className="mx-auto max-w-5xl space-y-0.5 px-4 py-4 sm:px-6">
            {[{ href: "/", label: "Home" }, ...allPages, { href: "/admin", label: "Admin" }].map((item) => {
              const active = item.href === "/" ? pathname === "/" : isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-3 py-2.5 text-[15px] hover:bg-accent-soft ${active ? "bg-accent-soft font-medium" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
