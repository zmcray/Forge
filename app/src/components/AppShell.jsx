import { useState } from "react";
import { useScoringState } from "../contexts/ScoringContext";
import { useDialog } from "../hooks/useDialog";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: "home" },
  { id: "practice", label: "Practice", icon: "analytics" },
  { id: "quickfire", label: "Quick Screen", icon: "bolt" },
  { id: "learn", label: "Learn", icon: "menu_book" },
  { id: "consult", label: "Consult", icon: "handshake" },
  { id: "progress", label: "Progress", icon: "trending_up" },
];

const SEARCH_KEYS = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? "") ? "⌘K" : "Ctrl K";

const ICON_BUTTON =
  "w-10 h-10 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors";

export default function AppShell({ activeView, onNavigate, theme, onToggleTheme, onSearchOpen, children }) {
  const { streak } = useScoringState();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // On a phone the sidebar is an overlay, so it behaves as a dialog while open.
  const { dialogRef, dialogProps } = useDialog({
    open: mobileOpen,
    onClose: () => setMobileOpen(false),
  });

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={dialogRef}
        {...(mobileOpen ? { ...dialogProps, "aria-label": "Navigation" } : {})}
        className={`fixed top-0 left-0 bottom-0 bg-surface-container-lowest z-50 flex flex-col transition-all duration-200
        ${collapsed ? "w-16" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full invisible"} md:translate-x-0 md:visible`}
      >
        {/* Branding + collapse toggle */}
        <div className={`pt-8 pb-6 flex items-center ${collapsed ? "px-3 justify-center" : "px-6 justify-between"}`}>
          {collapsed ? (
            <span className="text-lg font-extrabold tracking-tight text-on-surface font-headline">F</span>
          ) : (
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-on-surface font-headline">Forge</h1>
              <p className="text-xs text-on-surface-variant font-body mt-1">Deal practice</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(c => !c)}
            className={`${ICON_BUTTON} max-md:hidden`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {collapsed ? "chevron_right" : "chevron_left"}
            </span>
          </button>
          {/* Mobile close */}
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className={`${ICON_BUTTON} md:hidden`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2">
          <ul className="space-y-1">
            {NAV_ITEMS.map(item => {
              const isActive = item.id === activeView;
              return (
                <li key={item.id} className="relative group">
                  <button
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.label}
                    className={`w-full flex items-center gap-3 min-h-11 rounded-lg text-sm font-medium transition-all duration-200 ${collapsed ? "justify-center px-0" : "px-4"} ${
                      isActive
                        ? "bg-surface-container-high text-on-surface font-semibold"
                        : "text-on-surface-variant hover:translate-x-1 hover:text-on-surface"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{item.icon}</span>
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                  {collapsed && (
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2 py-1 bg-inverse-surface text-inverse-on-surface text-xs rounded whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      {item.label}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom section */}
        <div className={`pb-6 space-y-4 ${collapsed ? "px-2 items-center flex flex-col" : "px-6"}`}>
          {/* Streak */}
          <div className={`flex items-center text-on-surface-variant ${collapsed ? "justify-center gap-0 flex-col" : "gap-2"}`}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">local_fire_department</span>
            <span className="text-sm font-semibold text-on-surface">{streak?.current || 0}</span>
            {!collapsed && <span className="text-xs">day streak</span>}
          </div>

          {/* Theme toggle */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className={`flex items-center min-h-10 text-sm text-on-surface-variant hover:text-on-surface transition-colors ${collapsed ? "w-10 justify-center" : "gap-2"}`}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {theme === "dark" ? "light_mode" : "dark_mode"}
              </span>
              {!collapsed && (theme === "dark" ? "Light mode" : "Dark mode")}
            </button>
          )}
        </div>
      </aside>

      {/* Main content area */}
      <div className={`min-h-screen flex flex-col transition-all duration-200 ${collapsed ? "md:ml-16" : "md:ml-64"}`}>
        {/* Top header (glassmorphism) */}
        <header className="glass-panel sticky top-0 z-30 ghost-border px-4 md:px-6 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className={`${ICON_BUTTON} md:hidden`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
          </button>

          <button
            onClick={onSearchOpen}
            className="hidden md:flex items-center gap-2 min-h-10 w-80 px-3 text-sm bg-surface-container-low rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">search</span>
            <span className="flex-1 text-left">Search cases, lessons, terms</span>
            <kbd className="text-xs font-body">{SEARCH_KEYS}</kbd>
          </button>

          <button onClick={onSearchOpen} aria-label="Search" className={`${ICON_BUTTON} md:hidden`}>
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">search</span>
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 min-w-0 px-4 md:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
