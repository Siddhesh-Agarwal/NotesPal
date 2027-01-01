import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Cloud,
  LockKeyhole,
  NotebookPen,
  StickyNote,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const buttonTone =
  "bg-[#2f2a22] text-[#fff8e7] hover:bg-[#3d362c] dark:bg-[#f2c14e] dark:text-[#231f18] dark:hover:bg-[#f7ce6a] focus-visible:ring-[#c4931a] dark:focus-visible:ring-[#f2c14e]";

const primaryCta = cn(
  buttonVariants({ size: "lg" }),
  "h-11 rounded-xl px-5 shadow-[0_4px_0_#c9a43c] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none dark:shadow-[0_4px_0_#8f6f1f]",
  buttonTone,
);

const secondaryCta = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 rounded-xl border-2 border-[#2f2a22] bg-transparent px-5 text-[#2f2a22] shadow-none hover:bg-[#2f2a22] hover:text-[#fff8e7] dark:border-[#d9c8a6] dark:bg-transparent dark:text-[#f6ecd6] dark:hover:bg-[#f6ecd6] dark:hover:text-[#231f18]",
);

const mutedText = "text-[#665946] dark:text-[#c9baa0]";

function enter(reduce: boolean | null, delay = 0) {
  if (reduce) return {};
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: "easeOut" as const },
  };
}

function reveal(reduce: boolean | null) {
  if (reduce) return {};
  return {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.25 },
    transition: { duration: 0.45, ease: "easeOut" as const },
  };
}

function LandingPage() {
  const { data: session } = authClient.useSession();
  const reduce = useReducedMotion();
  const isSignedIn = Boolean(session);
  const ctaLabel = isSignedIn ? "Open notes" : "Start writing";
  const ctaTo = isSignedIn ? "/notes" : "/auth/sign-up";

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#fff8e7] text-[#2f2a22] selection:bg-[#f2c14e] selection:text-[#231f18] motion-safe:scroll-smooth dark:bg-[#17140f] dark:text-[#f6ecd6]">
      <header className="border-b border-[#e6d7b8]/80 dark:border-[#332c20]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <Link
            to="/"
            className="flex items-center gap-2 font-serif text-2xl font-bold tracking-tight"
          >
            <StickyNote
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-6 -rotate-6 text-[#c4931a] dark:text-[#f2c14e]"
            />
            NotesPal
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-7 text-sm font-medium md:flex"
          >
            <a
              href="#features"
              className="text-[#5e5240] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="text-[#5e5240] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
            >
              Pricing
            </a>
            <Link
              to="/explore"
              className="text-[#5e5240] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
            >
              Explore
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {!isSignedIn && (
              <Link
                to="/auth/sign-in"
                className="hidden text-sm font-medium text-[#5e5240] transition-colors hover:text-[#2f2a22] sm:inline dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
              >
                Sign in
              </Link>
            )}
            <Link
              to={ctaTo}
              className={cn(
                buttonVariants({ size: "sm" }),
                "h-9 rounded-xl px-4",
                buttonTone,
              )}
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d8c8a6_1px,transparent_1px)] opacity-60 [background-size:22px_22px] dark:bg-[radial-gradient(#3a3124_1px,transparent_1px)]"
          />
          <div className="relative mx-auto grid max-w-6xl content-center items-center gap-12 px-6 pb-16 pt-10 md:min-h-[calc(100dvh-4rem)] md:grid-cols-2 md:gap-10 md:pb-20 md:pt-14 lg:gap-16">
            <div>
              <motion.h1
                {...enter(reduce)}
                className="max-w-xl font-serif text-5xl font-bold leading-[1.05] md:text-6xl"
              >
                Notes that feel like{" "}
                <span className="relative inline-block whitespace-nowrap text-[#a97712] dark:text-[#f2c14e]">
                  paper.
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-2 w-full -rotate-1 rounded-full bg-[#f2c14e]/45 dark:bg-[#f2c14e]/25"
                  />
                </span>
              </motion.h1>
              <motion.p
                {...enter(reduce, 0.08)}
                className={cn(
                  "mt-5 max-w-[42ch] text-lg leading-relaxed",
                  mutedText,
                )}
              >
                Capture ideas, doodle thoughts, and keep your notes playful.
                Private, fast, and always in sync.
              </motion.p>
              <motion.div
                {...enter(reduce, 0.16)}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Link to={ctaTo} className={primaryCta}>
                  {ctaLabel}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link to="/explore" className={secondaryCta}>
                  Explore
                </Link>
              </motion.div>
            </div>

            <motion.div {...enter(reduce, 0.12)}>
              <PaperPreview />
            </motion.div>
          </div>
        </section>

        <section
          id="features"
          className="border-t border-[#e6d7b8] dark:border-[#332c20]"
        >
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
            <motion.div {...reveal(reduce)} className="max-w-2xl">
              <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
                A small app that keeps up.
              </h2>
              <p
                className={cn(
                  "mt-3 max-w-[48ch] text-lg leading-relaxed",
                  mutedText,
                )}
              >
                Everything you need to write it down, lock it up, and find it
                later.
              </p>
            </motion.div>

            <div className="mt-10 grid gap-4 md:grid-cols-12">
              <motion.article
                {...reveal(reduce)}
                className="flex flex-col rounded-2xl bg-[#f2c14e] p-7 text-[#2f2a22] md:col-span-7 md:p-8"
              >
                <LockKeyhole
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-7"
                />
                <h3 className="mt-5 font-serif text-3xl font-bold">
                  Locked when you want it.
                </h3>
                <p className="mt-2 max-w-[42ch] text-base leading-relaxed text-[#4a3c23]">
                  Pick a master password and encrypt individual notes with
                  AES-256.
                </p>
                <span className="mt-6 w-fit rounded-md border border-[#2f2a22]/20 px-2.5 py-1 font-mono text-xs text-[#4a3c23]">
                  AES-256-GCM
                </span>
              </motion.article>

              <motion.article
                {...reveal(reduce)}
                className="flex flex-col rounded-2xl border border-[#e0d1b0] bg-[#fffdf7] p-7 dark:border-[#3a3124] dark:bg-[#201c15] md:col-span-5 md:p-8"
              >
                <NotebookPen
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-7 text-[#a97712] dark:text-[#f2c14e]"
                />
                <h3 className="mt-5 font-serif text-3xl font-bold">
                  Markdown on ruled paper.
                </h3>
                <p
                  className={cn(
                    "mt-2 max-w-[34ch] text-base leading-relaxed",
                    mutedText,
                  )}
                >
                  Write in simple markdown, then preview it on a familiar note
                  card.
                </p>
              </motion.article>

              <motion.article
                {...reveal(reduce)}
                className="flex flex-col rounded-2xl border border-[#e0d1b0] bg-[#f7efd8] p-7 dark:border-[#3a3124] dark:bg-[#1f1a13] md:col-span-5 md:p-8"
              >
                <Cloud
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-7 text-[#a97712] dark:text-[#f2c14e]"
                />
                <h3 className="mt-5 font-serif text-3xl font-bold">
                  Yours on every screen.
                </h3>
                <p
                  className={cn(
                    "mt-2 max-w-[34ch] text-base leading-relaxed",
                    mutedText,
                  )}
                >
                  Sign in on another device and your notes are there with you.
                </p>
              </motion.article>

              <motion.article
                {...reveal(reduce)}
                className="flex flex-col rounded-2xl bg-[#2f2a22] p-7 text-[#fff8e7] dark:border dark:border-[#3d3425] dark:bg-[#262017] dark:text-[#f6ecd6] md:col-span-7 md:p-8"
              >
                <Zap
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-7 text-[#f2c14e]"
                />
                <h3 className="mt-5 font-serif text-3xl font-bold">
                  Open. Type. Done.
                </h3>
                <p className="mt-2 max-w-[42ch] text-base leading-relaxed text-[#efe4cd] dark:text-[#d9ccb6]">
                  No folder tree to feed and no setup ritual to learn.
                </p>
              </motion.article>
            </div>
          </div>
        </section>

        <section className="border-y border-[#e2d2ae] bg-[#f3e7ca] dark:border-[#332c20] dark:bg-[#1d1913]">
          <motion.div
            {...reveal(reduce)}
            className="mx-auto max-w-4xl px-6 py-20 text-center md:py-24"
          >
            <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
              Open a note. Start typing. That's the whole setup.
            </h2>
            <p
              className={cn(
                "mx-auto mt-5 max-w-[48ch] text-lg leading-relaxed",
                mutedText,
              )}
            >
              No folders, no tour, no system to maintain. Just a quiet place for
              the thoughts you want to keep.
            </p>
          </motion.div>
        </section>

        <section id="pricing">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
            <motion.div
              {...reveal(reduce)}
              className="rounded-2xl border border-[#d9c8a6] bg-[#fffdf7] p-7 shadow-[0_18px_50px_rgba(78,58,20,0.10)] dark:border-[#3a3124] dark:bg-[#201c15] md:p-10"
            >
              <div className="grid gap-10 md:grid-cols-2 md:items-center">
                <div>
                  <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
                    Start free. Stay if it fits.
                  </h2>
                  <p
                    className={cn(
                      "mt-3 max-w-[38ch] text-lg leading-relaxed",
                      mutedText,
                    )}
                  >
                    Try everything for 30 days. After that, NotesPal is $5 a
                    month.
                  </p>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="font-serif text-6xl font-bold leading-none">
                      $5
                    </span>
                    <span className={cn("pb-1 text-lg", mutedText)}>
                      / month
                    </span>
                  </div>
                  <p className={cn("mt-2 text-sm", mutedText)}>
                    No card needed for the trial. Cancel anytime.
                  </p>
                </div>

                <div className="md:border-l md:border-dashed md:border-[#d9c8a6] md:pl-10 dark:md:border-[#3a3124]">
                  <ul className="space-y-3 text-base">
                    {[
                      "Unlimited notes",
                      "Encrypted notes with a master password",
                      "Markdown editor and preview",
                      "Sync across devices",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#f2c14e] text-[#2f2a22]">
                          <Check
                            aria-hidden="true"
                            strokeWidth={2.25}
                            className="size-3.5"
                          />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={ctaTo}
                    className={cn(primaryCta, "mt-7 w-full sm:w-auto")}
                  >
                    {ctaLabel}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e6d7b8] dark:border-[#332c20]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-[#665946] dark:text-[#c9baa0] sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 font-serif text-xl font-bold text-[#2f2a22] dark:text-[#f6ecd6]"
          >
            <StickyNote
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5 -rotate-6 text-[#c4931a] dark:text-[#f2c14e]"
            />
            NotesPal
          </Link>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a
              href="#features"
              className="hover:text-[#2f2a22] dark:hover:text-[#f6ecd6]"
            >
              Features
            </a>
            <a
              href="#pricing"
              className="hover:text-[#2f2a22] dark:hover:text-[#f6ecd6]"
            >
              Pricing
            </a>
            <Link
              to="/explore"
              className="hover:text-[#2f2a22] dark:hover:text-[#f6ecd6]"
            >
              Explore
            </Link>
            <Link
              to="/terms-and-conditions"
              className="hover:text-[#2f2a22] dark:hover:text-[#f6ecd6]"
            >
              Terms
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function PaperPreview() {
  return (
    <div
      role="img"
      aria-label="Preview of lined NotesPal note cards and a yellow sticky note"
      className="relative mx-auto h-[430px] w-full max-w-[460px] select-none sm:h-[470px]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-6 inset-y-8 rotate-2 rounded-[28px] bg-[#f3e5c3] dark:bg-[#241f17]"
      />

      <div className="absolute left-0 top-3 w-[42%] -rotate-6 rounded-xl bg-[#f2c14e] p-4 font-serif text-xl font-bold leading-tight text-[#2f2a22] shadow-[0_10px_24px_rgba(78,58,20,0.18)]">
        write first, sort later.
      </div>

      <div className="absolute left-[12%] top-[17%] w-[70%] -rotate-2 rounded-xl border border-[#ddcfb2] bg-[#fffdf7] px-5 pb-5 pt-8 font-serif text-[#2f2a22] shadow-[0_18px_40px_rgba(78,58,20,0.16)]">
        <div
          aria-hidden="true"
          className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 -rotate-2 bg-[#f2c14e]/80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-xl opacity-70"
          style={{
            backgroundImage:
              "repeating-linear-gradient(transparent, transparent 31px, #eadfc8 31px, #eadfc8 32px)",
          }}
        />
        <div className="relative">
          <p className="text-2xl font-bold leading-8">weekend list</p>
          <ul className="mt-2 text-lg">
            <li className="flex h-8 items-center gap-2">
              <span className="size-4 rounded-[4px] border-2 border-[#8d7d60]" />
              oat milk
            </li>
            <li className="flex h-8 items-center gap-2">
              <span className="size-4 rounded-[4px] border-2 border-[#8d7d60]" />
              lemons
            </li>
            <li className="flex h-8 items-center gap-2">
              <span className="flex size-4 items-center justify-center rounded-[4px] bg-[#2f2a22] text-[#fff8e7]">
                <Check
                  aria-hidden="true"
                  strokeWidth={2.5}
                  className="size-3"
                />
              </span>
              <span className="line-through decoration-[#c4931a] decoration-2">
                birthday card
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="absolute bottom-1 right-0 w-[54%] rotate-3 rounded-xl border border-[#ddcfb2] bg-white p-4 pt-6 font-serif text-[#2f2a22] shadow-[0_14px_32px_rgba(78,58,20,0.14)]">
        <div
          aria-hidden="true"
          className="absolute -top-2.5 right-6 h-5 w-16 rotate-2 bg-[#f2c14e]/75"
        />
        <p className="text-xl font-bold leading-7">sunday plan</p>
        <p className="mt-1 text-base leading-7">long walk, no phone</p>
        <p className="text-base font-bold leading-7">call grandma</p>
      </div>
    </div>
  );
}
