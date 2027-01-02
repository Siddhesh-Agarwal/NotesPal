import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@tanstack/react-store";
import {
  DollarSignIcon,
  LogOutIcon,
  NotepadTextIcon,
  PlusIcon,
  RefreshCcwIcon,
  StickyNote,
  UserIcon,
} from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { NoteCard } from "@/components/note";
import { ThemeMenuItems } from "@/components/theme-menu-items";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  createNoteFn,
  deleteNoteFn,
  getCustomerPortalFn,
  getNotesFn,
  getUserFn,
} from "@/functions";
import { queryClient } from "@/integrations/query";
import { authClient } from "@/lib/auth-client";
import { getAvatarUrl } from "@/lib/avatar";
import { getRemainingTrialDays } from "@/lib/trial";
import { cn } from "@/lib/utils";
import { store } from "@/store";

export const Route = createFileRoute("/notes")({
  component: RouteComponent,
});

const mutedText = "text-[#665946] dark:text-[#c9baa0]";

const primaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2f2a22] px-4 text-sm font-semibold text-[#fff8e7] shadow-[0_3px_0_#c9a43c] transition-all hover:-translate-y-0.5 hover:bg-[#3d362c] active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:opacity-60 dark:bg-[#f2c14e] dark:text-[#231f18] dark:shadow-[0_3px_0_#8f6f1f] dark:hover:bg-[#f7ce6a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]";

const outlineButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#d9c8a6] bg-[#fffdf7] px-3.5 text-sm font-medium text-[#2f2a22] shadow-none transition-colors hover:bg-[#f7efd8] disabled:pointer-events-none disabled:opacity-50 dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6] dark:hover:bg-[#262017] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]";

const menuItemClass =
  "cursor-pointer gap-2 rounded-lg px-2.5 py-2 text-sm focus:bg-[#f3e7ca] focus:text-[#2f2a22] dark:focus:bg-[#2a241b] dark:focus:text-[#f6ecd6]";

function RouteComponent() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const user = session?.user;
  const storeState = useStore(store);
  const emailAddress = user?.email;
  const navigate = useNavigate();

  const {
    data: notes,
    status: notesStatus,
    refetch: notesRefetch,
    error: notesError,
  } = useQuery({
    queryKey: ["notes", user?.id],
    queryFn: () => getNotesFn(),
    enabled: !!user?.id,
  });

  useQuery({
    queryKey: ["user", user?.id],
    queryFn: () =>
      getUserFn().then((val) => {
        if (!val) {
          toast.error("Failed to get user");
        }
        store.setState(() => val);
      }),
    enabled: !!user?.id,
  });

  const { mutateAsync: deleteNoteAsync } = useMutation({
    mutationKey: ["deleteNote", user?.id],
    mutationFn: ({ id }: { id: string }) =>
      deleteNoteFn({ data: { noteId: id } }),
    onSuccess: () => refetchNotes(),
  });

  const { mutateAsync: createNoteAsync, status: createNoteStatus } =
    useMutation({
      mutationKey: ["createNote", user?.id],
      mutationFn: () =>
        createNoteFn().then((val) => {
          if (!val) {
            toast.error("Failed to create note");
          }
        }),
      onSuccess: () => refetchNotes(),
    });

  const { data: customerPortal } = useQuery({
    queryKey: ["customerPortal", user?.id],
    queryFn: () => getCustomerPortalFn(),
    enabled:
      !!user?.id &&
      !!storeState?.subscribedTill &&
      storeState.subscribedTill > new Date(),
  });

  const trialDaysLeft = storeState?.createdAt
    ? getRemainingTrialDays(new Date(storeState.createdAt))
    : 0;
  const hasActiveSubscription =
    !!storeState?.subscribedTill && storeState.subscribedTill > new Date();

  async function refetchNotes() {
    await queryClient.invalidateQueries({
      queryKey: ["notes", user?.id],
    });
    await notesRefetch();
  }

  useEffect(() => {
    if (!isSessionPending && !session) {
      navigate({ to: "/auth/sign-in" });
    }
  }, [isSessionPending, session, navigate]);

  if (isSessionPending) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#fff8e7] px-6 dark:bg-[#17140f]">
        <div className={cn("flex items-center gap-3", mutedText)}>
          <Spinner className="size-5" />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#fff8e7] text-[#2f2a22] selection:bg-[#f2c14e] selection:text-[#231f18] dark:bg-[#17140f] dark:text-[#f6ecd6]">
      <header className="border-b border-[#e6d7b8]/80 dark:border-[#332c20]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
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
        </div>
      </header>

      <main className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d8c8a6_1px,transparent_1px)] opacity-50 [background-size:22px_22px] dark:bg-[radial-gradient(#3a3124_1px,transparent_1px)]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-8 md:py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">
                My Notes
              </h1>
              <p className={cn("mt-2 text-base", mutedText)}>
                A quiet place for everything you wrote down.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => await refetchNotes()}
                disabled={!emailAddress}
                aria-label="Refresh notes"
                title="Refresh notes"
                className={cn(
                  outlineButtonClass,
                  "w-10 px-0 sm:w-auto sm:px-3.5",
                )}
              >
                <RefreshCcwIcon aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={async () => await createNoteAsync()}
                disabled={!emailAddress || createNoteStatus === "pending"}
                aria-label="Create a new note"
                className={cn(
                  primaryButtonClass,
                  "w-10 px-0 sm:w-auto sm:px-4",
                )}
              >
                {createNoteStatus === "pending" ? (
                  <Spinner className="size-4" />
                ) : (
                  <PlusIcon aria-hidden="true" className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {createNoteStatus === "pending" ? "Creating..." : "New note"}
                </span>
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open account menu"
                    disabled={!emailAddress}
                    className="cursor-pointer rounded-full border-2 border-[#d9c8a6] p-0.5 transition-colors hover:border-[#c4931a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#4a3f2d] dark:hover:border-[#f2c14e] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]"
                  >
                    <Avatar className="size-8">
                      <AvatarImage
                        src={getAvatarUrl({ email: emailAddress })}
                        alt=""
                      />
                      <AvatarFallback className="bg-[#f2c14e] text-sm font-semibold text-[#2f2a22]">
                        {user?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 rounded-xl border border-[#e0d1b0] bg-[#fffdf7] p-1.5 text-[#2f2a22] shadow-[0_18px_40px_rgba(78,58,20,0.16)] dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6]"
                >
                  <DropdownMenuLabel className="font-serif text-base font-bold">
                    My account
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-[#e6d7b8] dark:bg-[#3a3124]" />
                  {customerPortal?.link ? (
                    <DropdownMenuItem asChild className={menuItemClass}>
                      <a
                        href={customerPortal.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <DollarSignIcon
                          aria-hidden="true"
                          className="size-4 text-[#7d5508] dark:text-[#f2c14e]"
                        />
                        Manage purchase
                      </a>
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem asChild className={menuItemClass}>
                      <Link to="/auth/checkout">
                        <DollarSignIcon
                          aria-hidden="true"
                          className="size-4 text-[#7d5508] dark:text-[#f2c14e]"
                        />
                        Purchase NotesPal
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className={menuItemClass}
                    onClick={() => navigate({ to: "/profile" })}
                  >
                    <UserIcon
                      aria-hidden="true"
                      className="size-4 text-[#7d5508] dark:text-[#f2c14e]"
                    />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className={menuItemClass}
                    onClick={async () => await authClient.signOut()}
                  >
                    <LogOutIcon
                      aria-hidden="true"
                      className="size-4 text-[#7d5508] dark:text-[#f2c14e]"
                    />
                    Logout
                  </DropdownMenuItem>
                  <ThemeMenuItems />
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mt-8 space-y-6">
            {storeState && !hasActiveSubscription && trialDaysLeft > 0 && (
              <div
                role="status"
                className="flex flex-col gap-4 rounded-2xl border border-[#e6c36c] bg-[#f2c14e]/35 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#5a4a26] dark:bg-[#f2c14e]/10"
              >
                <div>
                  <p className="font-serif text-2xl font-bold">
                    30-day free trial
                  </p>
                  <p className={cn("mt-1 text-sm", mutedText)}>
                    {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"} left.
                    Subscribe for $5/month to keep access after your trial.
                  </p>
                </div>
                <Link
                  to="/auth/checkout"
                  className={cn(primaryButtonClass, "shrink-0")}
                >
                  Subscribe
                </Link>
              </div>
            )}

            {notesStatus === "pending" ? (
              <div
                role="status"
                aria-label="Loading notes"
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <span className="sr-only">Loading notes...</span>
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-52 animate-pulse rounded-xl border border-[#e0d1b0] bg-[#fffdf7] p-6 motion-reduce:animate-none dark:border-[#3a3124] dark:bg-[#201c15]"
                  >
                    <div className="h-5 w-2/5 rounded-md bg-[#e6d7b8] dark:bg-[#3a3124]" />
                    <div className="mt-4 space-y-2.5">
                      <div className="h-3 w-full rounded-md bg-[#efe4cd] dark:bg-[#2f281e]" />
                      <div className="h-3 w-11/12 rounded-md bg-[#efe4cd] dark:bg-[#2f281e]" />
                      <div className="h-3 w-3/4 rounded-md bg-[#efe4cd] dark:bg-[#2f281e]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notesStatus === "error" ? (
              <div
                role="alert"
                className="rounded-2xl border border-[#f0c2bd] bg-[#fef3f2] p-5 dark:border-[#5c2b26] dark:bg-[#2a1917]"
              >
                <p className="font-serif text-2xl font-bold text-[#912018] dark:text-[#fca5a5]">
                  Cannot load notes
                </p>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-base text-[#912018] dark:text-[#fca5a5]">
                    {notesError?.message ?? "Something went wrong."}
                  </p>
                  <Link
                    to="/auth/checkout"
                    className={cn(primaryButtonClass, "shrink-0")}
                  >
                    Subscribe for $5/month
                  </Link>
                </div>
              </div>
            ) : notes.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#d9c8a6] bg-[#fffdf7]/80 px-6 py-16 text-center dark:border-[#3a3124] dark:bg-[#201c15]/80">
                <div className="flex size-12 items-center justify-center rounded-xl bg-[#f2c14e]/35 text-[#8a5f0a] dark:bg-[#f2c14e]/15 dark:text-[#f2c14e]">
                  <NotepadTextIcon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-6"
                  />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-bold">
                  No notes yet
                </h2>
                <p className={cn("mt-1 text-base", mutedText)}>
                  Create your first note to get started.
                </p>
                <button
                  type="button"
                  onClick={async () => await createNoteAsync()}
                  disabled={!emailAddress || createNoteStatus === "pending"}
                  className={cn(primaryButtonClass, "mt-5")}
                >
                  <PlusIcon aria-hidden="true" className="size-4" />
                  Create a note
                </button>
              </div>
            ) : (
              <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
                {notes.map((note) => (
                  <div key={note.id} className="mb-5 break-inside-avoid">
                    <Link
                      to="/note/$noteId"
                      params={{
                        noteId: note.id,
                      }}
                      preload="intent"
                    >
                      <NoteCard
                        key={note.id}
                        note={note}
                        onDelete={async () =>
                          await deleteNoteAsync({ id: note.id })
                        }
                      />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
