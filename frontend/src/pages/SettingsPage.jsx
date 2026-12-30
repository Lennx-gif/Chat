import { useState, useRef } from "react";
import { useThemeStore } from "../store/useThemeStore";
import { THEMES, THEME_META } from "../constants/index.js";
import { Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";

const PREVIEW_MESSAGES = [
  { id: 1, content: "Hello, how are you?", isSent: false },
  { id: 2, content: "I'm good, thanks! And you?", isSent: true },
  { id: 3, content: "Doing well, just working on a project.", isSent: false },
];

const SettingsPage = () => {
  const { theme, setTheme } = useThemeStore();
  const scrollRef = useRef(null);
  const [scrollOffset, setScrollOffset] = useState({ x: 0, y: 0 });

  const handleScroll = (e) => {
    const target = e.target;
    setScrollOffset({
      x: target.scrollLeft,
      y: target.scrollTop,
    });
  };

  const handleThemeChange = (e, newTheme) => {
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }

    const x = e.clientX;
    const y = e.clientY;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      setTheme(newTheme);
    });

    transition.ready.then(() => {
      document.documentElement.style.setProperty("--clip-x", x);
      document.documentElement.style.setProperty("--clip-y", y);
      document.documentElement.style.setProperty("--clip-radius", endRadius);

      transition.finished.finally(() => {
        document.documentElement.style.removeProperty("--clip-x");
        document.documentElement.style.removeProperty("--clip-y");
        document.documentElement.style.removeProperty("--clip-radius");
      });
    });
  };

  return (
    <div className="min-h-screen bg-muted/40 relative overflow-y-auto pb-24 md:pb-10 pt-16 md:pt-24">
      <div className="max-w-4xl mx-auto p-4 space-y-8">
        <Card className="border border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl font-black">Theme</CardTitle>
            <CardDescription>Choose a color palette for your chat workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="relative max-h-[min(62vh,520px)] overflow-y-auto border border-border rounded-3xl bg-muted/40 scrollbar-thin"
            >
              <div
                className="absolute -inset-10 bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_18%,transparent)_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"
                style={{
                  transform: `translate(${-scrollOffset.x * 0.3}px, ${-scrollOffset.y * 0.3}px)`,
                }}
              />

              <div className="relative z-10 grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 sm:p-4 lg:grid-cols-5">
                {THEMES.map((t) => {
                  const meta = THEME_META[t];
                  const isActive = theme === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`flex min-w-0 flex-col items-center justify-between gap-2.5 rounded-2xl p-3 transition-all active:scale-[0.98] cursor-pointer ${
                        isActive
                          ? "border-2 border-primary bg-primary/10 shadow-md shadow-primary/10"
                          : "border border-border bg-background/80 hover:border-primary/40 hover:bg-muted/60"
                      }`}
                      onClick={(e) => handleThemeChange(e, t)}
                      aria-pressed={isActive}
                    >
                      <div
                        className="relative h-12 w-full overflow-hidden rounded-xl border border-border/60 bg-background"
                        data-theme={t}
                      >
                        <div className="absolute inset-0 grid grid-cols-4 gap-1 p-1.5 bg-card">
                          <div className="rounded-md bg-primary" />
                          <div className="rounded-md bg-secondary" />
                          <div className="rounded-md bg-accent" />
                          <div className="rounded-md bg-neutral" />
                        </div>
                      </div>
                      <div className="w-full text-center">
                        <span className="block truncate text-xs font-black uppercase tracking-wider text-foreground">
                          {meta?.label ?? t}
                        </span>
                        {meta?.description && (
                          <span className="mt-0.5 block truncate text-[10px] font-medium text-muted-foreground">
                            {meta.description}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview Section */}
        <Card className="border border-border bg-card shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-black">Preview</CardTitle>
            <CardDescription>Live preview of the active theme tokens</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-2xl border border-border overflow-hidden bg-muted/50">
              <div className="p-4 sm:p-6">
                <div className="max-w-md mx-auto">
                  <div className="bg-background rounded-3xl border border-border shadow-md overflow-hidden">
                    <div className="px-6 py-4 border-b border-border bg-card">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black text-xs">
                          LS
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-foreground leading-none">Lady Sanza</h3>
                          <p className="text-[9px] font-black text-success uppercase tracking-widest mt-1">Online</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 space-y-5 min-h-[220px] max-h-[220px] overflow-y-auto bg-background">
                      {PREVIEW_MESSAGES.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${message.isSent ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl p-3.5 border ${
                              message.isSent
                                ? "bg-primary/15 border-primary/25 text-foreground rounded-br-sm"
                                : "bg-muted border-border text-foreground rounded-bl-sm"
                            }`}
                          >
                            <p className="text-xs font-semibold leading-relaxed">{message.content}</p>
                            <p className="text-[8px] font-black text-muted-foreground mt-2 text-right uppercase tracking-wider">
                              12:00 PM
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 border-t border-border bg-card">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          className="w-full bg-muted/60 border border-border rounded-2xl py-2.5 px-4 text-xs font-semibold text-foreground focus:outline-none placeholder:text-muted-foreground"
                          placeholder="Type a message..."
                          defaultValue="This is a preview"
                          readOnly
                        />
                        <button
                          type="button"
                          aria-label="Send preview message"
                          className="size-9 shrink-0 rounded-xl bg-primary text-primary-foreground flex items-center justify-center"
                        >
                          <Send size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
