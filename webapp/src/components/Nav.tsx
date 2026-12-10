import type { NavTab } from "../dashboardData";

interface Props {
  activeTab: NavTab;
  onChange: (tab: NavTab) => void;
  variant?: "sidebar" | "mobile";
}

const ITEMS: { id: NavTab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "integrations", label: "Integrations" },
  { id: "profile", label: "Profile" },
];

function NavIcon({ id }: { id: NavTab }) {
  if (id === "dashboard") {
    return (
      <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }
  if (id === "integrations") {
    return (
      <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 22v-5m-3-9V3m6 5V3M7 8h10v4a5 5 0 0 1-10 0V8Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20a8 8 0 0 1 16 0" />
    </svg>
  );
}

export function Nav({ activeTab, onChange, variant = "sidebar" }: Props) {
  const isSidebar = variant === "sidebar";
  return (
    <nav
      aria-label="Dashboard sections"
      className={isSidebar ? "flex flex-col gap-1" : "grid grid-cols-3 gap-1 sm:inline-flex sm:items-center"}
    >
      {ITEMS.map((item) => {
        const active = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center rounded-xl font-semibold transition ${
              isSidebar
                ? "w-full gap-2.5 px-3 py-2 text-left text-sm"
                : "justify-center gap-1.5 px-2 py-1.5 text-xs sm:px-3"
            } ${
              active
                ? "bg-primary text-white shadow-xs"
                : "text-stone-600 hover:bg-stone-100 hover:text-ink"
            }`}
          >
            <NavIcon id={item.id} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
