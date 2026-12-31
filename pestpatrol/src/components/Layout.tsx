import {
  Baby,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Home,
  LayoutDashboard,
  Menu,
  PawPrint,
  ScanSearch,
  Settings,
  ShieldCheck,
  SprayCan,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { useSettings } from '../hooks/useSettings';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/identify', label: 'Identify Pest', icon: ScanSearch },
  { to: '/sightings', label: 'Sightings Log', icon: ClipboardList },
  { to: '/treatments', label: 'Treatments', icon: SprayCan },
  { to: '/prevention', label: 'Prevention Plan', icon: CalendarCheck },
  { to: '/rooms', label: 'Rooms & Zones', icon: Home },
  { to: '/encyclopedia', label: 'Pest Guide', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSettings();

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-[#E8EBE5]">
        <div className="w-9 h-9 rounded-xl bg-[#1B4332] text-white flex items-center justify-center shadow-xs shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-base font-bold tracking-tight text-[#17211C] leading-none">
            PestPatrol
          </div>
          <div className="text-[11px] text-[#5B6860] mt-1 truncate">
            {settings?.home_name ?? 'Home Protection'}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#EFF6F2] text-[#1B4332]'
                  : 'text-[#4C5951] hover:bg-[#F3F5F1] hover:text-[#17211C]'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-[#E8EBE5]">
        <div className="rounded-xl bg-[#F6F8F5] border border-[#E4E7E0] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5B6860] mb-2">
            Safety Profile
          </p>
          <div className="flex flex-wrap gap-1.5">
            {settings?.has_pets && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 px-2 py-0.5 text-[11px] font-medium">
                <PawPrint className="w-3 h-3" />
                Pets
              </span>
            )}
            {settings?.has_children && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 text-sky-800 border border-sky-200/80 px-2 py-0.5 text-[11px] font-medium">
                <Baby className="w-3 h-3" />
                Children
              </span>
            )}
            {!settings?.has_pets && !settings?.has_children && (
              <span className="text-[11px] text-[#66736B]">Standard adult household</span>
            )}
          </div>
          <p className="text-[11px] text-[#6B7870] mt-2 leading-snug">
            {settings?.climate_zone ?? 'Temperate'} · {(settings?.square_feet ?? 0).toLocaleString()} sq ft
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F7F4]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E4E7E0] sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#142019]/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full shadow-2xl z-10 flex flex-col">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F3F5F1]"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E4E7E0] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-1.5 -ml-1.5 rounded-lg text-[#3D4B43] hover:bg-[#F3F5F1]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#1B4332] text-white flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="font-bold text-[#17211C] tracking-tight">PestPatrol</span>
            </div>
          </div>
          <NavLink
            to="/sightings?new=1"
            className="text-xs font-medium bg-[#1B4332] text-white px-3 py-1.5 rounded-lg"
          >
            Log Sighting
          </NavLink>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
