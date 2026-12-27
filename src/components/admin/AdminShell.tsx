"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import MenuIcon from "@/src/components/admin/MenuIcon";
import { baseApi } from "@/src/redux/baseApi/baseApi";
import { logout, selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useViewInquiriesQuery } from "@/src/redux/features/contact/contactApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import {
  canOpenPage,
  getHomePage,
  getMenuPages,
  isPageOpen,
  ROLE_LABELS,
} from "@/src/lib/staffAccess";
import { cn } from "@/src/lib/utils";

const LOGIN_PAGE = "/admin-access/login";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isLoginPage = pathname === LOGIN_PAGE;
  const isAllowed = !!user && canOpenPage(user.role, pathname);

  const { data: messages } = useViewInquiriesQuery(undefined, {
    skip: user?.role !== "admin",
    pollingInterval: 60000,
  });
  const unread =
    messages?.filter(({ status }) => status === "unread").length ?? 0;

  // The next person at this computer must not see what the last one opened
  useEffect(() => {
    if (!user) dispatch(baseApi.util.resetApiState());
  }, [user, dispatch]);

  useEffect(() => {
    if (!user && !isLoginPage) {
      router.replace(LOGIN_PAGE);
    } else if (user && !isAllowed) {
      router.replace(getHomePage(user.role));
    }
  }, [user, isLoginPage, isAllowed, router]);

  if (isLoginPage) return user ? null : children;
  if (!isAllowed) return null;

  return (
    <div className="min-h-dvh bg-sand lg:flex print:block print:bg-white">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-semibold"
      >
        Skip to content
      </a>
      <div className="flex shrink-0 flex-col gap-4 bg-foreground px-3 py-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-58 lg:gap-6 lg:overflow-y-auto print:hidden">
        <div className="flex items-center justify-between px-2 lg:px-3 lg:py-2">
          <Link
            href={getHomePage(user.role)}
            className="flex min-h-11 items-center"
          >
            <Image src="/smile-cue-reverse.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-38" />
          </Link>
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="staff-menu"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="site-button site-button-sm bg-white text-foreground lg:hidden"
          >
            {isMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <div
          id="staff-menu"
          className={cn("flex-1 flex-col gap-6 lg:flex", isMenuOpen ? "flex" : "hidden")}
        >
          <nav aria-label="Staff menu" className="flex flex-1 flex-col gap-0.5">
            {getMenuPages(user.role).map(({ label, href, icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isPageOpen(href, pathname) ? "page" : undefined}
                onClick={() => setIsMenuOpen(false)}
                className="menu-item"
              >
                <MenuIcon name={icon} />
                <span className="flex-1">{label}</span>
                {icon === "messages" && unread > 0 && (
                  <span className="text-[13px] font-semibold">
                    {unread}
                    <span className="sr-only"> not read</span>
                  </span>
                )}
              </Link>
            ))}
          </nav>
          <div className="flex items-center justify-between gap-3 px-3">
            <p className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{user.name}</span>
              <span className="text-[13px] text-mist">{ROLE_LABELS[user.role]}</span>
            </p>
            <button
              type="button"
              onClick={() => dispatch(logout())}
              className="min-h-11 shrink-0 text-sm underline underline-offset-4"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
      <main
        id="content"
        tabIndex={-1}
        className="min-w-0 flex-1 p-[clamp(1.25rem,3vw,2.5rem)] outline-none print:p-0"
      >
        {children}
      </main>
    </div>
  );
}
