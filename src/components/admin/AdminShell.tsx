"use client";

import { LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import MenuIcon from "@/src/components/admin/MenuIcon";
import { baseApi } from "@/src/redux/baseApi/baseApi";
import { logout, selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetMessagesQuery } from "@/src/redux/features/contact/contactApi";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import {
  canOpenPage,
  getHomePage,
  getMenuPages,
  isPageOpen,
  ROLE_LABELS,
  type PageIcon,
} from "@/src/lib/staffAccess";

const LOGIN_PAGE = "/dashboard/login";
const SMALL_MENU = "smile-cue-small-menu";

// The access list remains the source of truth for links and permissions.
const groupFor: Record<PageIcon, string> = {
  dashboard: "Clinic", queue: "Clinic", bookings: "Clinic", patients: "Clinic",
  schedule: "Clinic", sets: "Clinic", messages: "Clinic",
  medicines: "Management", doctors: "Management", staff: "Management",
  treatments: "Website", articles: "Website", stories: "Website",
  activity: "Workspace", settings: "Workspace",
};

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const router = useRouter();
  const menu = useRef<HTMLDialogElement>(null);
  // This only renders in the browser, after SavedLoginGate
  const [isSmall, setIsSmall] = useState(() => localStorage.getItem(SMALL_MENU) === "yes");
  const [tip, setTip] = useState<{ item: HTMLElement; top: number } | null>(null);
  const isLoginPage = pathname === LOGIN_PAGE;
  const isAllowed = !!user && canOpenPage(user.role, pathname);

  const { data: messages } = useGetMessagesQuery({ page: 1 }, {
    skip: user?.role !== "admin",
    pollingInterval: 60000,
  });
  const unread = messages?.unread ?? 0;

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

  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const close = () => menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  if (isLoginPage) return user ? null : <div className="staff">{children}</div>;
  if (!isAllowed) return null;

  const groups = new Map<string, ReturnType<typeof getMenuPages>>();
  for (const page of getMenuPages(user.role)) {
    const group = groupFor[page.icon];
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)?.push(page);
  }
  const close = () => menu.current?.close();
  const toggle = () => {
    localStorage.setItem(SMALL_MENU, isSmall ? "no" : "yes");
    setIsSmall(!isSmall);
    setTip(null);
  };
  /** The menu that shows only icons names the one under the mouse or focus. */
  const nameItem = (item?: HTMLElement | null) => {
    if (!isSmall || !item) return setTip(null);
    const { top, height } = item.getBoundingClientRect();
    setTip({ item, top: top + height / 2 });
  };
  const showTip = ({ target }: React.SyntheticEvent) =>
    nameItem((target as Element).closest<HTMLElement>("[data-tip]"));

  const brand = (
    <Link href={getHomePage(user.role)} onClick={close} className="staff-brand">
      <Image priority src="/smile-cue-reverse.svg" alt="Smile Cue" width={1252} height={256} />
    </Link>
  );
  const renderNavigation = (control: React.ReactNode) => (
    <>
      <div className="rail-top">
        {brand}
        {control}
      </div>
      <nav aria-label="Staff menu" className="staff-links">
        {[...groups].map(([group, pages]) => (
          <div key={group}>
            <p className="mb-1 px-3 text-xs font-medium text-mist">{group}</p>
            {pages.map(({ label, href, icon }) => (
              <Link key={href} href={href} className="menu-item" data-tip={label} onClick={close}
                aria-current={isPageOpen(href, pathname) ? "page" : undefined}>
                <MenuIcon name={icon} />
                <span className="rail-text flex-1">{label}</span>
                {icon === "messages" && unread > 0 && (
                  <span className="rail-count">
                    {unread}<span className="sr-only"> not read</span>
                  </span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="rail-person">
        <span className="staff-avatar bg-foam" aria-hidden="true" data-tip={`${user.name}, ${ROLE_LABELS[user.role]}`}>
          {user.name.slice(0, 1)}
        </span>
        <p className="rail-text min-w-0 flex-1 text-sm">
          <span className="block truncate font-medium">{user.name}</span>
          <span className="text-xs text-mist">{ROLE_LABELS[user.role]}</span>
        </p>
        <button type="button" onClick={() => dispatch(logout())} aria-label="Log out" data-tip="Log out" className="rail-control">
          <LogOut size={19} aria-hidden="true" />
        </button>
      </div>
    </>
  );
  const ToggleIcon = isSmall ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className="staff staff-workspace">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-60 focus:rounded-xl focus:bg-white focus:p-3">
        Skip to content
      </a>
      <aside
        id="staff-rail"
        data-small={isSmall || undefined}
        className="staff-rail hidden lg:flex print:hidden"
        onMouseOver={showTip}
        onMouseLeave={() => setTip(null)}
        onFocus={showTip}
        onBlur={() => setTip(null)}
        onScrollCapture={() => nameItem(tip?.item)}
        onKeyDown={({ key }) => key === "Escape" && setTip(null)}
      >
        {renderNavigation(
          <button type="button" onClick={toggle} className="rail-control"
            aria-expanded={!isSmall} aria-controls="staff-rail"
            aria-label={isSmall ? "Open the menu" : "Collapse the menu"}
            title={isSmall ? undefined : "Collapse the menu"}
            data-tip="Open the menu">
            <ToggleIcon size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>,
        )}
      </aside>
      {/* The names are in the menu itself for screen readers */}
      {isSmall && tip && (
        <span aria-hidden="true" className="rail-tip" style={{ top: tip.top }}>{tip.item.dataset.tip}</span>
      )}
      <div className="flex items-center justify-between bg-foreground px-5 py-3 text-white lg:hidden print:hidden">
        {brand}
        <button type="button" aria-haspopup="dialog" aria-controls="staff-menu"
          onClick={() => menu.current?.showModal()} className="site-button site-button-sm bg-white/10">
          <Menu size={18} aria-hidden="true" /> Menu
        </button>
      </div>
      <dialog ref={menu} id="staff-menu" aria-label="Staff navigation" className="staff-rail print:hidden"
        onClick={(event) => { if (event.target === menu.current && event.clientX > event.currentTarget.offsetWidth) close(); }}>
        {renderNavigation(
          <button type="button" className="rail-control" aria-label="Close menu" onClick={close}>
            <X size={21} aria-hidden="true" />
          </button>,
        )}
      </dialog>
      <main id="content" tabIndex={-1} className="staff-content min-w-0 flex-1 outline-none">
        <Suspense>{children}</Suspense>
      </main>
    </div>
  );
}
