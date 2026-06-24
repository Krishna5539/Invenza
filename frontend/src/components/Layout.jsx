import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: "▤", end: true },
  { to: "/products", label: "Inventory", icon: "📦" },
  { to: "/customers", label: "Customers", icon: "👥" },
  { to: "/orders", label: "Orders", icon: "🧾" },
];

function SettingsPanel({ onClose }) {
  const {
    theme,
    setTheme,
    lowStockThreshold,
    setLowStockThreshold,
    defaultView,
    setDefaultView,
  } = useSettings();

  const Seg = ({ value, current, onSelect, children }) => (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`flex-1 rounded-md px-3 py-1.5 text-sm transition ${
        current === value
          ? "bg-brand-500 text-brand-ink font-semibold"
          : "text-muted hover:text-content"
      }`}
    >
      {children}
    </button>
  );

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-night-border bg-night-850 p-4 shadow-xl">
        <p className="mb-3 text-sm font-semibold text-content">Settings</p>

        <div className="mb-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-faint">
            Appearance
          </p>
          <div className="flex gap-1 rounded-lg border border-night-border bg-night-900 p-1">
            <Seg value="dark" current={theme} onSelect={setTheme}>
              🌙 Dark
            </Seg>
            <Seg value="light" current={theme} onSelect={setTheme}>
              ☀️ Light
            </Seg>
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-faint">
            Low-stock threshold
          </label>
          <input
            type="number"
            min="0"
            className="input"
            value={lowStockThreshold}
            onChange={(e) => setLowStockThreshold(e.target.value)}
          />
          <p className="mt-1 text-xs text-faint">
            Products at or below this stock level are flagged “low”.
          </p>
        </div>

        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-faint">
            Default product view
          </p>
          <div className="flex gap-1 rounded-lg border border-night-border bg-night-900 p-1">
            <Seg value="list" current={defaultView} onSelect={setDefaultView}>
              ☰ List
            </Seg>
            <Seg value="grid" current={defaultView} onSelect={setDefaultView}>
              ▦ Grid
            </Seg>
          </div>
        </div>
      </div>
    </>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { theme, toggleTheme } = useSettings();

  const pillClass = ({ isActive }) =>
    `nav-pill ${isActive ? "nav-pill-active" : ""}`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 border-b border-night-border bg-night-950 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-4 px-4 md:px-6">
          {/* Brand — click to refresh and return to the dashboard */}
          <a
            href="/"
            className="flex items-center gap-2 shrink-0 transition hover:opacity-80"
            title="Back to dashboard"
            aria-label="Invenza — back to dashboard"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-brand-ink text-lg font-bold">
              ❖
            </span>
            <span className="text-lg font-bold tracking-tight text-content">
              Invenza
            </span>
          </a>

          {/* Desktop nav pills */}
          <nav className="hidden md:flex items-center gap-1 ml-2">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={pillClass}>
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex-1" />

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {/* Settings with working dropdown */}
            <div className="relative hidden sm:block">
              <button
                className={`flex h-9 w-9 items-center justify-center rounded-full border border-night-border hover:bg-night-800 ${
                  settingsOpen ? "bg-night-800 text-content" : "text-content"
                }`}
                onClick={() => setSettingsOpen((v) => !v)}
                aria-label="Settings"
                aria-expanded={settingsOpen}
              >
                ⚙
              </button>
              {settingsOpen && (
                <SettingsPanel onClose={() => setSettingsOpen(false)} />
              )}
            </div>

            {/* Dark / light theme toggle */}
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full border border-night-border text-content hover:bg-night-800"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {theme === "dark" ? "🌙" : "☀️"}
            </button>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-night-border text-content"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {open && (
          <nav className="md:hidden flex flex-col gap-1 border-t border-night-border px-4 py-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={pillClass}
                onClick={() => setOpen(false)}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-6 py-6">
        <Outlet />
      </main>
    </div>
  );
}
