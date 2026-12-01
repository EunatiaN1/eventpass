import { motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  ExternalLink,
  LogOut,
  ScanLine,
  Share2,
  Sliders,
  Ticket,
  Mail,
} from "lucide-react";
import { Button } from "./Button";

const NAV_ITEMS = [
  { id: "events", label: "Events & Buy", path: "/", icon: Calendar },
  { id: "campaigns", label: "Social Resale", path: "/campaigns", icon: Share2 },
  { id: "tickets", label: "My Tickets", path: "/tickets", icon: Ticket, gated: true },
  { id: "organizer", label: "Organizer & Ledger", path: "/organizer", icon: Sliders },
  { id: "checkin", label: "Gate Scanner", path: "/checkin", icon: ScanLine },
];

export function Navbar({ activeTab, onSelectTab, auth, onOpenAuth, onSignOut, docsUrl }) {
  const handleNavClick = (event, tabId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onSelectTab(tabId);
  };

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-6 pt-4">
      <div className="mx-auto max-w-7xl backdrop-blur-md bg-white/5 border border-white/10 shadow-2xl rounded-3xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand + Solana Devnet glowing pill */}
        <a
          href="/"
          onClick={(event) => handleNavClick(event, "events")}
          className="flex items-center gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]/70"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF9100] shadow-[0_8px_24px_-6px_rgba(255,107,0,0.65)]">
            <Ticket className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold tracking-tight text-white">EventPass</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#00E676]/10 text-[#00E676] border border-[#00E676]/30">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E676] shadow-[0_0_8px_#00E676]" />
                </span>
                Solana Devnet
              </span>
            </div>
          </div>
        </a>

        {/* Center Navigation Pills */}
        <nav className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.a
                key={item.id}
                href={item.path}
                onClick={(event) => handleNavClick(event, item.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 26 }}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs rounded-xl font-semibold tracking-tight transition-colors ${
                  isActive
                    ? "bg-gradient-to-r from-[#FF6B00] via-[#FF7A1A] to-[#FF9100] text-white shadow-[0_10px_30px_-8px_rgba(255,107,0,0.65)] border border-[#FF9100]/40 hover:brightness-110"
                    : "bg-transparent hover:bg-white/5 text-white/70 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </motion.a>
            );
          })}
          {docsUrl && (
            <a
              href={docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white/60 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              API Docs
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </nav>

        {/* Right Auth Action */}
        <div className="flex items-center gap-2">
          {auth.isAuthenticated ? (
            <div className="flex items-center gap-2">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex max-w-[220px] items-center gap-2 rounded-2xl border border-white/10 bg-white/[.05] px-2.5 py-1.5 text-xs font-medium text-white"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF9100] text-[11px] font-bold text-white shadow-[0_4px_14px_-5px_rgba(255,107,0,.8)]">
                  {(auth.email || auth.wallet || "E").slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[150px] truncate">{auth.email || `${auth.wallet?.slice(0, 6)}…`}</span>
              </motion.div>
              <Button variant="glass" size="sm" onClick={onSignOut} title="Sign Out">
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <Button variant="glass" size="md" onClick={() => onOpenAuth()}>
              <Mail className="w-4 h-4 text-[#FF8A35]" />
              <span>Sign In</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
