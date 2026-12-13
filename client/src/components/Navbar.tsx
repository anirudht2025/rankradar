import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  Search,
  BarChart3,
  History,
  LogOut,
  Menu,
  X,
  Target,
  Sun,
  Moon,
  ChartNoAxesColumnIcon,
} from "lucide-react";
import { useState } from "react";
import { useApp } from "../context/AppContext";
import toast from "react-hot-toast";

export default function Navbar() {
  const { user, logout, updateName } = useApp();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showEditName, setShowEditName] = useState(false);
  const [editName, setEditName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const openEditName = () => {
    setEditName(user?.name || "");
    setShowEditName(true);
    setMobileOpen(false);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setSavingName(true);
    const res = await updateName(editName.trim());
    setSavingName(false);
    if (res.success) {
      toast.success("Name updated");
      setShowEditName(false);
    } else {
      toast.error(res.message || "Failed to update name");
    }
  };

  const handleLogout = () => {
    setLoggingOut(true);
    setTimeout(() => {
      logout();
      navigate("/");
      setLoggingOut(false);
    }, 260);
  };

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: "/dashboard", label: "Dashboard", icon: <BarChart3 size={18} /> },
    { path: "/analyze", label: "Analyze", icon: <Search size={18} /> },
    {
      path: "/rank-tracker",
      label: "Rank Tracker",
      icon: <Target size={18} />,
    },
    { path: "/history", label: "History", icon: <History size={18} /> },
  ];

  return (
    <>
    <nav className="fixed top-0 w-full bg-background/85 backdrop-blur-md border-b border-border z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <ChartNoAxesColumnIcon size={18} className="text-[#10B981]" />
            <span className="text-lg font-semibold tracking-tight text-foreground whitespace-nowrap">
              RankRadar
            </span>
          </Link>

          {/* Desktop nav */}
          {user && (
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs whitespace-nowrap transition-all ${isActive(link.path) ? "bg-accent/10 text-accent font-medium border border-accent/20" : "text-muted-foreground hover:text-foreground hover:bg-muted/80 border border-transparent"}`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md border border-transparent hover:border-border transition-colors flex items-center justify-center"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {user ? (
              <>
                <button
                  type="button"
                  onClick={openEditName}
                  className="px-3 py-1.5 rounded-md border border-border hover:border-[var(--border-hover)] bg-card text-xs text-foreground font-medium max-w-[140px] truncate transition-colors"
                >
                  {user.name}
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs whitespace-nowrap text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent hover:border-border transition-all"
                >
                  <LogOut size={14} />
                  Logout
                </button>
                {/* Logout Transition Overlay */}
      {loggingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-xs auth-fade">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-border bg-card text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-[#10B981] animate-ping" />
            <span>Signing out...</span>
          </div>
        </div>
      )}
    </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground hover:text-foreground transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 rounded-md bg-primary text-xs font-medium whitespace-nowrap transition-opacity hover:opacity-90"
                  style={{ color: "var(--background)" }}
                >
                  Get Started
                </Link>
                {/* Logout Transition Overlay */}
      {loggingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-xs auth-fade">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-border bg-card text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-[#10B981] animate-ping" />
            <span>Signing out...</span>
          </div>
        </div>
      )}
    </>
            )}
          </div>

          {/* Mobile toggle container */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              className="text-muted-foreground hover:text-foreground p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-border bg-background origin-top">
          <div className="px-4 py-3 space-y-1">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={openEditName}
                  className="w-full px-3 py-3 mb-2 bg-muted rounded-lg border border-border text-left"
                >
                  <div className="text-sm font-semibold text-foreground">
                    {user.name}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {user.email}
                  </div>
                </button>
                <div className="py-2 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all ${isActive(link.path) ? "bg-accent/10 text-accent" : "text-muted-foreground hover:text-foreground hover:bg-muted"}`}
                    >
                      {link.icon}
                      {link.label}
                    </Link>
                  ))}
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-danger hover:bg-danger/10 w-full mt-2"
                >
                  <LogOut size={18} />
                  Logout
                </button>
                {/* Logout Transition Overlay */}
      {loggingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-xs auth-fade">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-border bg-card text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-[#10B981] animate-ping" />
            <span>Signing out...</span>
          </div>
        </div>
      )}
    </>
            ) : (
              <div className="py-2 space-y-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-3 text-sm font-medium text-foreground text-center rounded-lg hover:bg-muted"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-3 text-sm font-semibold text-center rounded-lg bg-primary"
                  style={{ color: "var(--background)" }}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>

      {/* Account Settings Modal (outside <nav> so backdrop-blur doesn't trap fixed positioning) */}
      {showEditName && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs px-4">
          <div className="w-full max-w-sm bg-card border border-border rounded-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-foreground">
                Account Settings
              </h2>
              <button
                type="button"
                onClick={() => setShowEditName(false)}
                className="text-muted-foreground hover:text-foreground p-1"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveName} className="space-y-4">
              <div>
                <label className="block text-[11px] text-muted-foreground mb-1.5">
                  Email
                </label>
                <div className="w-full px-3 py-2 text-xs bg-background/60 border border-border rounded-md text-muted-foreground truncate">
                  {user.email}
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-muted-foreground mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  autoFocus
                  className="w-full px-3 py-2 text-xs bg-background border border-border focus:border-[#10B981] rounded-md text-foreground outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditName(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-danger hover:bg-danger/10 rounded-md transition-colors"
                >
                  <LogOut size={13} />
                  Logout
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditName(false)}
                    className="px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground border border-border rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingName || !editName.trim()}
                    className="px-4 py-1.5 text-xs font-medium bg-primary rounded-md hover:opacity-90 disabled:opacity-50"
                    style={{ color: "var(--background)" }}
                  >
                    {savingName ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Logout Transition Overlay */}
      {loggingOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-xs auth-fade">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-md border border-border bg-card text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-[#10B981] animate-ping" />
            <span>Signing out...</span>
          </div>
        </div>
      )}
    </>
  );
}
