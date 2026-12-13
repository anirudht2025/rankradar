import { ChartNoAxesColumnIcon } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  const navLinks = [
    { to: "/analyze", label: "Analyze" },
    { to: "/rank-tracker", label: "Rank Tracker" },
    { to: "/dashboard", label: "Dashboard" },
    { to: "/history", label: "History" },
  ];

  return (
    <footer className="border-t border-border bg-card text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 mb-2 group">
              <ChartNoAxesColumnIcon size={18} className="text-[#10B981]" />
              <span className="text-base font-semibold tracking-tight text-foreground">
                RankRadar
              </span>
            </Link>
            <p className="text-xs text-muted-foreground max-w-md">
              AI-powered technical SEO audits and live Google SERP rank telemetry.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
