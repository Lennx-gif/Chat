import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, LockKeyhole, Radio, ShieldCheck, Sparkles } from "lucide-react";

const AuthImagePattern = ({ title, subtitle }) => {
  const reduceMotion = useReducedMotion();
  const rise = (delay = 0) =>
    reduceMotion
      ? {}
      : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay } };

  return (
    <section className="relative flex min-h-full w-full items-center justify-center overflow-hidden bg-sidebar px-10 py-12 text-sidebar-foreground xl:px-14">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(currentColor_1px,transparent_1px),linear-gradient(90deg,currentColor_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />

      <div className="relative z-10 w-full max-w-2xl">
        <motion.div {...rise(0)} className="mb-12 flex items-center gap-3">
          <img
            src="/can-favicon.svg"
            alt="CAN logo"
            className="size-11 rounded-2xl shadow-sm"
          />
          <div>
            <p className="text-lg font-black tracking-tight">CAN</p>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-muted-foreground">Chat &amp; Connect</p>
          </div>
        </motion.div>

        <motion.div {...rise(0.08)} className="max-w-xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            <Sparkles className="size-3.5" /> Private conversations, in real time
          </div>
          <h2 className="text-4xl font-black leading-[1.08] tracking-[-0.04em] xl:text-5xl">{title}</h2>
          <p className="max-w-lg text-sm leading-7 text-muted-foreground">{subtitle}</p>
        </motion.div>

        <motion.div {...rise(0.16)} className="mt-9 rounded-[2rem] border border-border bg-card p-3 shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-3 pb-3">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-2xl bg-primary/15 text-sm font-black text-primary">M</div>
              <div>
                <p className="text-sm font-bold text-foreground">Maya Chen</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-success">
                  <span className="size-1.5 rounded-full bg-success" /> Online now
                </p>
              </div>
            </div>
            <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-muted/60 text-muted-foreground">
              <Radio className="size-4" />
            </div>
          </div>

          <div className="space-y-3 px-2 py-5 sm:px-4">
            <div className="max-w-[82%] rounded-2xl rounded-bl-md border border-border bg-muted px-4 py-3 text-xs leading-5 text-foreground">
              Made it home. Sending you the photos now.
            </div>
            <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-md border border-primary/20 bg-primary/15 px-4 py-3 text-xs leading-5 text-foreground">
              Perfect, I&apos;ll take a look ✨
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-border bg-muted/50 px-4 py-3">
            <span className="text-[11px] text-muted-foreground">Write a message…</span>
            <div className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
              <ArrowUpRight className="size-4" />
            </div>
          </div>
        </motion.div>

        <motion.div {...rise(0.24)} className="mt-6 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3">
            <ShieldCheck className="size-4 shrink-0 text-success" />
            <div>
              <p className="text-[11px] font-bold text-foreground">Private by design</p>
              <p className="mt-0.5 text-[9px] text-muted-foreground">Encrypted message content</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/80 px-4 py-3">
            <LockKeyhole className="size-4 shrink-0 text-info" />
            <div>
              <p className="text-[11px] font-bold text-foreground">Stay connected</p>
              <p className="mt-0.5 text-[9px] text-muted-foreground">Live updates across chats</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AuthImagePattern;
