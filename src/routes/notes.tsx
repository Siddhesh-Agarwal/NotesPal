import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@tanstack/react-store";
import {
  DollarSignIcon,
  LogOutIcon,
  NotepadTextIcon,
  PlusIcon,
  RefreshCcwIcon,
  UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { NoteCard } from "@/components/note";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/components/ui/button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import {
  createNoteFn,
  deleteNoteFn,
  getCustomerPortalFn,
  getNotesFn,
  getUserFn,
} from "@/functions";
import { useIsMobile } from "@/hooks/use-mobile";
import { queryClient } from "@/integrations/query";
import { authClient } from "@/lib/auth-client";
import { getAvatarUrl } from "@/lib/avatar";
import { getRemainingTrialDays } from "@/lib/trial";
import { store } from "@/store";

export const Route = createFileRoute("/notes")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const user = session?.user;
  const storeState = useStore(store);
  const emailAddress = user?.email;
  const navigate = useNavigate();
  const isMobile = useIsMobile();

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

  if (isSessionPending) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-center h-full">
        <div className="flex gap-2 text-foreground items-center">
          <Spinner />
          <span className="text-xl">Checking session...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    navigate({ to: "/auth/sign-in" });
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto h-full">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">My Notes</h1>
          <div className="flex gap-4">
            <ButtonGroup>
              <Button
                size={isMobile ? "icon" : "default"}
                variant="outline"
                onClick={async () => await refetchNotes()}
                disabled={!emailAddress}
              >
                <RefreshCcwIcon />
                <span className="hidden md:inline-flex">Refresh</span>
              </Button>
              <ButtonGroupSeparator />
              <Button
                size={isMobile ? "icon" : "default"}
                variant="outline"
                onClick={async () => await createNoteAsync()}
                disabled={!emailAddress || createNoteStatus === "pending"}
              >
                <PlusIcon size={20} />
                <span className="hidden md:inline-flex">New Note</span>
              </Button>
            </ButtonGroup>
            <DropdownMenu>
              <DropdownMenuTrigger
                className="cursor-pointer"
                disabled={!emailAddress}
              >
                <Avatar className="outline">
                  <AvatarImage src={getAvatarUrl({ email: emailAddress })} />
                  <AvatarFallback>
                    {user?.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {customerPortal?.link ? (
                  <Link to={customerPortal.link} target="_blank">
                    <DropdownMenuItem className="gap-2">
                      <DollarSignIcon />
                      Manage Purchase
                    </DropdownMenuItem>
                  </Link>
                ) : (
                  <Link to="/auth/checkout">
                    <DropdownMenuItem className="gap-2">
                      <DollarSignIcon />
                      Purchase NotesPal
                    </DropdownMenuItem>
                  </Link>
                )}
                <DropdownMenuItem
                  className="gap-2"
                  onClick={() => navigate({ to: "/profile" })}
                >
                  <UserIcon />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  onClick={async () => await authClient.signOut()}
                >
                  <LogOutIcon />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {storeState && !hasActiveSubscription && trialDaysLeft > 0 && (
          <Alert className="mb-6">
            <AlertTitle>30-day free trial</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-4 text-base">
              <span>
                {trialDaysLeft} day{trialDaysLeft === 1 ? "" : "s"} left.
                Subscribe for $5/month to keep access after your trial.
              </span>
              <Link
                to="/auth/checkout"
                className={buttonVariants({ size: "sm" })}
              >
                Subscribe
              </Link>
            </AlertDescription>
          </Alert>
        )}
        {notesStatus === "pending" ? (
          <div className="bg-background flex justify-center items-center h-full">
            <div className="flex gap-2 text-foreground items-center">
              <Spinner />
              <span className="text-xl">Loading...</span>
            </div>
          </div>
        ) : notesStatus === "error" ? (
          <Alert variant={"destructive"}>
            <AlertTitle className="text-2xl">Cannot load notes</AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-4 text-base">
              <span>{notesError.message}</span>
              <Link
                to="/auth/checkout"
                className={buttonVariants({ size: "sm" })}
              >
                Subscribe for $5/month
              </Link>
            </AlertDescription>
          </Alert>
        ) : notes.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <NotepadTextIcon />
              </EmptyMedia>
              <EmptyTitle>No notes yet</EmptyTitle>
              <EmptyDescription className="text-base">
                Create your first note to get started.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="secondary"
                onClick={async () => await createNoteAsync()}
                disabled={!emailAddress || createNoteStatus === "pending"}
              >
                <PlusIcon />
                Create a note
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="columns-xs gap-4 space-y-4">
            {notes.map((note) => (
              <div key={note.id} className="break-inside-avoid mb-4">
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
  );
}
