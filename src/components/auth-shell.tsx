import { Link } from "@tanstack/react-router";
import { ArrowLeft, StickyNote } from "lucide-react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export const authCardClass =
  "w-full rounded-2xl border border-[#e0d1b0] bg-[#fffdf7] p-6 shadow-[0_18px_50px_rgba(78,58,20,0.08)] sm:p-8 dark:border-[#3a3124] dark:bg-[#201c15] dark:shadow-[0_18px_50px_rgba(0,0,0,0.35)]";

export const authInputClass =
  "h-11 rounded-xl border-[#d9c8a6] bg-white px-4 text-base text-[#2f2a22] placeholder:text-[#9a8a70] focus-visible:border-[#b88615] focus-visible:ring-[#f2c14e]/40 dark:border-[#4a3f2d] dark:bg-[#17140f] dark:text-[#f6ecd6] dark:placeholder:text-[#9a8a70] dark:focus-visible:border-[#f2c14e]";

export const authLabelClass = "text-[#2f2a22] dark:text-[#f6ecd6]";

export const authMutedClass = "text-[#665946] dark:text-[#c9baa0]";

export const authLinkClass =
  "font-semibold text-[#7d5508] underline-offset-4 hover:underline dark:text-[#f2c14e]";

export const authErrorClass = "text-sm text-[#b42318] dark:text-[#fca5a5]";

export const authCheckboxClass =
  "border-[#b8a888] data-[state=checked]:border-[#2f2a22] data-[state=checked]:bg-[#2f2a22] data-[state=checked]:text-[#fff8e7] dark:border-[#8a7a5f] dark:data-[state=checked]:border-[#f2c14e] dark:data-[state=checked]:bg-[#f2c14e] dark:data-[state=checked]:text-[#231f18]";

const authButtonClass = cn(
  buttonVariants({ size: "lg" }),
  "h-11 rounded-xl bg-[#2f2a22] px-5 text-[#fff8e7] shadow-[0_4px_0_#c9a43c] transition-all hover:-translate-y-0.5 hover:bg-[#3d362c] active:translate-y-0.5 active:shadow-none disabled:translate-y-0 disabled:shadow-none disabled:opacity-60 dark:bg-[#f2c14e] dark:text-[#231f18] dark:shadow-[0_4px_0_#8f6f1f] dark:hover:bg-[#f7ce6a] focus-visible:ring-[#c4931a] dark:focus-visible:ring-[#f2c14e]",
);

export const authButtonFullClass = cn(authButtonClass, "w-full");

export const authButtonCompactClass = authButtonClass;

export const authOutlineButtonClass = cn(
  buttonVariants({ variant: "outline", size: "lg" }),
  "h-11 rounded-xl border-2 border-[#2f2a22] bg-transparent px-5 text-[#2f2a22] shadow-none hover:bg-[#2f2a22] hover:text-[#fff8e7] dark:border-[#d9c8a6] dark:bg-transparent dark:text-[#f6ecd6] dark:hover:bg-[#f6ecd6] dark:hover:text-[#231f18] focus-visible:ring-[#c4931a] dark:focus-visible:ring-[#f2c14e]",
);

type AuthShellProps = {
  children: ReactNode;
  sticky?: string;
  noteTitle?: string;
  noteLines?: string[];
};

export function AuthShell({
  children,
  sticky,
  noteTitle,
  noteLines = [],
}: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fff8e7] text-[#2f2a22] selection:bg-[#f2c14e] selection:text-[#231f18] dark:bg-[#17140f] dark:text-[#f6ecd6]">
      <header className="border-b border-[#e6d7b8]/80 dark:border-[#332c20]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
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
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5e5240] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
          >
            <ArrowLeft
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4"
            />
            Back to home
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d8c8a6_1px,transparent_1px)] opacity-50 [background-size:22px_22px] dark:bg-[radial-gradient(#3a3124_1px,transparent_1px)]"
        />
        <div className="relative mx-auto my-auto grid w-full max-w-5xl gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:py-16">
          <div className="mx-auto w-full max-w-lg lg:mx-0">{children}</div>
          {noteTitle && (
            <aside
              aria-hidden="true"
              className="relative mx-auto hidden h-[380px] w-full max-w-[360px] select-none lg:block"
            >
              <div className="absolute inset-x-4 inset-y-8 rotate-2 rounded-[28px] bg-[#f3e5c3] dark:bg-[#241f17]" />
              {sticky && (
                <div className="absolute left-0 top-2 w-[55%] -rotate-6 rounded-xl bg-[#f2c14e] p-4 font-serif text-xl font-bold leading-tight text-[#2f2a22] shadow-[0_10px_24px_rgba(78,58,20,0.18)]">
                  {sticky}
                </div>
              )}
              <div className="absolute left-[10%] top-[18%] w-[78%] -rotate-2 rounded-xl border border-[#ddcfb2] bg-[#fffdf7] px-5 pb-5 pt-8 font-serif text-[#2f2a22] shadow-[0_18px_40px_rgba(78,58,20,0.16)]">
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
                  <p className="text-2xl font-bold leading-8">{noteTitle}</p>
                  <ul className="mt-2 text-lg">
                    {noteLines.map((line) => (
                      <li key={line} className="flex h-8 items-center gap-2">
                        <span className="size-4 shrink-0 rounded-[4px] border-2 border-[#8d7d60]" />
                        <span className="truncate">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  );
}

export function AuthLoading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-[#fff8e7] px-6 dark:bg-[#17140f]">
      <div className="flex items-center gap-3 text-[#665946] dark:text-[#c9baa0]">
        <Spinner className="size-5" />
        <span>Loading...</span>
      </div>
    </div>
  );
}
