import { SearchIcon, ArrowRightIcon } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PixelLandscape from "../PixelLandscape";

export default function Hero() {
    const [url, setUrl] = useState("");
    const navigate = useNavigate();

    const handleQuickAnalyze = (e: React.SubmitEvent) => {
        e.preventDefault();
        navigate(`/analyze?url=${encodeURIComponent(url)}`);
    };

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center px-4 py-36 sm:py-44 text-center overflow-hidden border-b border-border">
            {/* Interactive Pixel-Art Mountain Landscape */}
            <PixelLandscape />

            <div className="relative z-10 max-w-2xl mx-auto w-full">
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-tight mb-6 text-foreground">
                    Audit &amp; Track Your <span className="text-[#10B981]">SEO Performance</span>
                </h1>
                <p className="text-sm text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
                    Run AI-powered technical SEO audits on any URL, uncover critical issues, and monitor live Google SERP rankings.
                </p>

                {/* URL Input Bar */}
                <form onSubmit={handleQuickAnalyze} className="max-w-2xl mx-auto relative">
                    <div className="bg-card border border-border hover:border-[var(--border-hover)] focus-within:border-[#10B981] rounded-lg px-2 py-1.5 flex items-center gap-2 transition-colors">
                        <div className="flex items-center gap-2.5 flex-1 px-3">
                            <SearchIcon size={16} className="text-muted-foreground shrink-0" />
                            <input
                                type="text"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="Enter website URL (e.g., example.com)"
                                className="w-full bg-transparent text-foreground placeholder-muted-foreground outline-none text-sm py-2"
                                id="hero-url-input"
                            />
                        </div>

                        <button
                            type="submit"
                            className="bg-primary px-5 py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity shrink-0 flex items-center gap-2 border border-border"
                            id="hero-analyze-btn"
                            style={{ color: "var(--background)" }}
                        >
                            Analyze
                            <ArrowRightIcon size={14} />
                        </button>
                    </div>
                </form>

                <p className="text-muted-foreground text-xs mt-6 tracking-wide">
                    Instant AI SEO audits &amp; live SERP rank tracking
                </p>
            </div>
        </section>
    );
}
