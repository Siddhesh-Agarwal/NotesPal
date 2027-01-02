import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  PaletteIcon,
  ShieldCheckIcon,
  StickyNote,
  UnlockIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import MarkdownPreview from "@/components/markdown-preview";
import NotFoundPage from "@/components/page/not-found";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { TAPE_COLORS } from "@/data";
import { getNoteFn, getUserFn, updateNoteFn } from "@/functions";
import { queryClient } from "@/integrations/query";
import { authClient } from "@/lib/auth-client";
import {
  createEncryptedNote,
  decryptNote,
  deriveMasterKey,
} from "@/lib/encrypt";
import { cn } from "@/lib/utils";
import type { Note } from "@/types";

export const Route = createFileRoute("/note/$noteId")({
  component: RouteComponent,
});

const formSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof formSchema>;

const mutedText = "text-[#665946] dark:text-[#c9baa0]";
const errorText = "text-sm text-[#b42318] dark:text-[#fca5a5]";

const primaryButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2f2a22] px-4 text-sm font-semibold text-[#fff8e7] shadow-[0_3px_0_#c9a43c] transition-all hover:-translate-y-0.5 hover:bg-[#3d362c] active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:opacity-60 dark:bg-[#f2c14e] dark:text-[#231f18] dark:shadow-[0_3px_0_#8f6f1f] dark:hover:bg-[#f7ce6a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]";

const outlineButtonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#d9c8a6] bg-[#fffdf7] px-3.5 text-sm font-medium text-[#2f2a22] shadow-none transition-colors hover:bg-[#f7efd8] disabled:pointer-events-none disabled:opacity-50 dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6] dark:hover:bg-[#262017] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]";

const inputClass =
  "h-11 rounded-xl border-[#d9c8a6] bg-white px-4 text-base text-[#2f2a22] placeholder:text-[#9a8a70] focus-visible:border-[#b88615] focus-visible:ring-[#f2c14e]/40 dark:border-[#4a3f2d] dark:bg-[#17140f] dark:text-[#f6ecd6] dark:placeholder:text-[#9a8a70] dark:focus-visible:border-[#f2c14e]";

function RouteComponent() {
  const { noteId } = Route.useParams();
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const sessionUser = session?.user;
  const navigate = useNavigate();
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: "" },
  });

  function onSubmit(values: FormValues) {
    handlePasswordSubmit(values.password);
  }

  const [masterKey, setMasterKey] = useState<CryptoKey | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);

  const { data: dbUser, isPending: isUserPending } = useQuery({
    queryKey: ["user", sessionUser?.id],
    queryFn: () => getUserFn(),
    enabled: !!sessionUser?.id,
  });

  const {
    data,
    status: noteStatus,
    error: noteError,
  } = useQuery({
    queryKey: ["note", noteId],
    queryFn: () => getNoteFn({ data: { noteId } }),
    enabled: !!noteId && !!sessionUser?.id,
  });

  const {
    mutate: updateNote,
    isPending: isSaving,
    error: saveError,
  } = useMutation({
    mutationFn: (noteUpdate: {
      content: string;
      tapeColor: string;
      encryptedKey?: string | null;
      iv?: string | null;
    }) => updateNoteFn({ data: { noteId, note: noteUpdate } }),
    onSuccess: () => {
      pendingUpdateRef.current = null;
      queryClient.invalidateQueries({ queryKey: ["note", noteId] }).then(() => {
        toast.success("Note updated");
      });
    },
  });

  const [note, setNote] = useState<Note | null>(null);
  const [isPreview, setIsPreview] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdateRef = useRef<Pick<
    Note,
    "content" | "tapeColor" | "encryptedKey" | "iv"
  > | null>(null);

  const decryptAndSetNote = useCallback(
    async (encryptedNote: Note, key: CryptoKey) => {
      setIsDecrypting(true);
      try {
        if (encryptedNote.encryptedKey === null || encryptedNote.iv === null) {
          throw new Error("Cannot decrypt a note that is not encrypted");
        }
        const decryptedContent = await decryptNote(
          encryptedNote.content,
          encryptedNote.encryptedKey,
          encryptedNote.iv,
          key,
        );
        setNote({ ...encryptedNote, content: decryptedContent });
      } catch (err) {
        console.error(err);
        toast.error("Invalid master password or corrupted note data.");
        setShowPasswordDialog(true);
      } finally {
        setIsDecrypting(false);
      }
    },
    [],
  );

  async function handlePasswordSubmit(password: string) {
    if (!dbUser?.salt || !password) return;

    try {
      setIsDecrypting(true);
      const saltBuffer = new Uint8Array(
        atob(dbUser.salt)
          .split("")
          .map((c) => c.charCodeAt(0)),
      );
      const key = await deriveMasterKey({
        password,
        salt: saltBuffer,
      });
      setMasterKey(key);
      setShowPasswordDialog(false);

      if (data?.encryptedKey && data?.iv) {
        await decryptAndSetNote(data, key);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to derive master key");
    } finally {
      setIsDecrypting(false);
    }
  }

  // Initialize note from query data and decrypt if needed
  useEffect(() => {
    if (data) {
      if (data.encryptedKey && data.iv) {
        if (masterKey) {
          decryptAndSetNote(data, masterKey);
        } else {
          setShowPasswordDialog(true);
          setNote(data); // Set the encrypted note for now
        }
      } else {
        setNote(data);
      }
    }
  }, [data, masterKey, decryptAndSetNote]);

  // Debounced save with 1 second delay
  useEffect(() => {
    if (!note || !data || isDecrypting) return;

    // Don't save if note is still encrypted and we're waiting for password
    if (note.encryptedKey && !masterKey) return;

    // Check if note actually changed
    const hasContentChanged = note.content !== data.content;
    const hasColorChanged = note.tapeColor !== data.tapeColor;
    const isNowEncrypted = !!note.encryptedKey;
    const wasEncrypted = !!data.encryptedKey;

    if (
      !hasContentChanged &&
      !hasColorChanged &&
      isNowEncrypted === wasEncrypted
    ) {
      return;
    }

    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout
    saveTimeoutRef.current = setTimeout(async () => {
      let updatePayload = {
        content: note.content,
        tapeColor: note.tapeColor,
        encryptedKey: note.encryptedKey,
        iv: note.iv,
      };

      if (masterKey && (hasContentChanged || !wasEncrypted)) {
        // Encrypt content before sending to server
        const { encryptedContent, encryptedKey, iv } =
          await createEncryptedNote({
            content: note.content,
            masterKey,
          });
        updatePayload = {
          ...updatePayload,
          content: encryptedContent,
          encryptedKey,
          iv,
        };
      } else if (!masterKey && wasEncrypted) {
        // This shouldn't happen if UI prevents editing without masterKey
        return;
      }

      pendingUpdateRef.current = updatePayload;
      updateNote(updatePayload);
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [note, data, masterKey, isDecrypting, updateNote]);

  // Save on unmount if there's a pending update
  useEffect(() => {
    return () => {
      if (pendingUpdateRef.current) {
        updateNote(pendingUpdateRef.current);
      }
    };
  }, [updateNote]);

  useEffect(() => {
    if (!isSessionPending && !session) {
      navigate({ to: "/auth/sign-in" });
    }
  }, [isSessionPending, session, navigate]);

  function handleContentChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setNote((prev) => (prev ? { ...prev, content: e.target.value } : null));
  }

  function handleColorChange(color: string) {
    setNote((prev) => (prev ? { ...prev, tapeColor: color } : null));
  }

  async function toggleEncryption() {
    if (!masterKey) {
      setShowPasswordDialog(true);
      return;
    }

    if (note?.encryptedKey) {
      // Disable encryption: note is already decrypted in state, just clear keys
      setNote((prev) =>
        prev ? { ...prev, encryptedKey: null, iv: null } : null,
      );
      toast.info(
        "Encryption disabled for this note. It will be saved in plain text.",
      );
    } else {
      // Enable encryption: mark it as encrypted (save will handle the actual encryption)
      setNote((prev) =>
        prev ? { ...prev, encryptedKey: "pending", iv: "pending" } : null,
      );
      toast.success("Encryption enabled for this note.");
    }
  }

  if (isSessionPending || noteStatus === "pending" || isUserPending) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#fff8e7] px-6 dark:bg-[#17140f]">
        <div className={cn("flex items-center gap-3", mutedText)}>
          <Spinner className="size-5" />
          <span>Opening note...</span>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (note === null && noteStatus !== "error") {
    return <NotFoundPage backTo="/notes" />;
  }

  if (noteStatus === "error") {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#fff8e7] px-6 dark:bg-[#17140f]">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-[#f0c2bd] bg-[#fef3f2] p-6 dark:border-[#5c2b26] dark:bg-[#2a1917]"
        >
          <div className="flex items-start gap-3">
            <AlertCircleIcon
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-[#b42318] dark:text-[#fca5a5]"
            />
            <div>
              <p className="font-serif text-2xl font-bold text-[#912018] dark:text-[#fca5a5]">
                Cannot load note
              </p>
              <p className="mt-1 text-sm text-[#912018] dark:text-[#fca5a5]">
                {noteError?.message ?? "Something went wrong."}
              </p>
            </div>
          </div>
          <Link to="/notes" className={cn(outlineButtonClass, "mt-5 w-full")}>
            Back to notes
          </Link>
        </div>
      </div>
    );
  }

  const isEncrypted = !!note?.encryptedKey;
  const isLocked = isEncrypted && !masterKey;

  return (
    <div className="flex min-h-dvh flex-col bg-[#fff8e7] text-[#2f2a22] selection:bg-[#f2c14e] selection:text-[#231f18] dark:bg-[#17140f] dark:text-[#f6ecd6]">
      <header className="border-b border-[#e6d7b8]/80 dark:border-[#332c20]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-6">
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
            to="/notes"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5e5240] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
          >
            <ArrowLeftIcon
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4"
            />
            Back to notes
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(#d8c8a6_1px,transparent_1px)] opacity-50 [background-size:22px_22px] dark:bg-[radial-gradient(#3a3124_1px,transparent_1px)]"
        />

        <div className="relative mx-auto w-full max-w-4xl px-6 py-8 md:py-10">
          <Dialog
            open={showPasswordDialog}
            onOpenChange={setShowPasswordDialog}
          >
            <DialogContent className="rounded-2xl border border-[#e0d1b0] bg-[#fffdf7] text-[#2f2a22] shadow-[0_24px_60px_rgba(35,25,10,0.25)] dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6] sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl font-bold">
                  Enter Master Password
                </DialogTitle>
                <DialogDescription
                  className={cn("text-base leading-relaxed", mutedText)}
                >
                  Your master password is required to encrypt or decrypt this
                  note. It is never sent to our servers.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[#2f2a22] dark:text-[#f6ecd6]">
                          Master Password
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="password"
                            placeholder="Your secret passphrase"
                            autoComplete="current-password"
                            className={inputClass}
                          />
                        </FormControl>
                        <FormMessage className={errorText} />
                      </FormItem>
                    )}
                  />
                  <button
                    type="submit"
                    disabled={isDecrypting || form.formState.isSubmitting}
                    className={cn(primaryButtonClass, "w-full")}
                  >
                    {isDecrypting ? (
                      <Spinner className="size-4" />
                    ) : (
                      <UnlockIcon aria-hidden="true" className="size-4" />
                    )}
                    {isDecrypting ? "Unlocking..." : "Unlock"}
                  </button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {saveError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-3 rounded-2xl border border-[#f0c2bd] bg-[#fef3f2] px-4 py-3 dark:border-[#5c2b26] dark:bg-[#2a1917]"
            >
              <AlertCircleIcon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-[#b42318] dark:text-[#fca5a5]"
              />
              <div>
                <p className="font-semibold text-[#912018] dark:text-[#fca5a5]">
                  Save Failed
                </p>
                <p className="text-sm text-[#912018] dark:text-[#fca5a5]">
                  {saveError.message}
                </p>
              </div>
            </div>
          )}

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isSaving && (
                <span
                  className={cn("flex items-center gap-2 text-sm", mutedText)}
                >
                  <Spinner className="size-4" />
                  Saving...
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleEncryption}
                aria-pressed={isEncrypted}
                aria-label={
                  isEncrypted
                    ? "Disable encryption for this note"
                    : "Enable encryption for this note"
                }
                title={isEncrypted ? "Encryption Enabled" : "Enable Encryption"}
                className={cn(
                  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fff8e7] dark:focus-visible:ring-[#f2c14e] dark:focus-visible:ring-offset-[#17140f]",
                  isEncrypted
                    ? "border-[#2f2a22] bg-[#2f2a22] text-[#fff8e7] hover:bg-[#3d362c] dark:border-[#f2c14e] dark:bg-[#f2c14e] dark:text-[#231f18] dark:hover:bg-[#f7ce6a]"
                    : "border-[#d9c8a6] bg-[#fffdf7] text-[#2f2a22] hover:bg-[#f7efd8] dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#f6ecd6] dark:hover:bg-[#262017]",
                )}
              >
                {isEncrypted ? (
                  <ShieldCheckIcon aria-hidden="true" className="size-4" />
                ) : (
                  <LockIcon aria-hidden="true" className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {isEncrypted ? "Encrypted" : "Encrypt"}
                </span>
              </button>

              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    disabled={isLocked}
                    aria-label="Choose tape color"
                    className={outlineButtonClass}
                  >
                    <PaletteIcon aria-hidden="true" className="size-4" />
                    <span className="hidden sm:inline">Tape color</span>
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full border border-black/15"
                      style={{ backgroundColor: note?.tapeColor }}
                    />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  className="w-auto rounded-xl border border-[#e0d1b0] bg-[#fffdf7] p-3 shadow-[0_18px_40px_rgba(78,58,20,0.16)] dark:border-[#3a3124] dark:bg-[#201c15]"
                >
                  <div className="grid grid-cols-4 gap-2">
                    {TAPE_COLORS.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => handleColorChange(color.value)}
                        title={color.name}
                        aria-label={`${color.name} tape`}
                        className={cn(
                          "size-9 rounded-lg border-2 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4931a] dark:focus-visible:ring-[#f2c14e]",
                          note?.tapeColor === color.value
                            ? "border-[#2f2a22] dark:border-[#f2c14e]"
                            : "border-black/10",
                        )}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                </PopoverContent>
              </Popover>

              <button
                type="button"
                onClick={() => setIsPreview((val) => !val)}
                disabled={isLocked}
                aria-label={
                  isPreview ? "Switch to edit mode" : "Switch to preview mode"
                }
                className={cn(primaryButtonClass, "px-3.5")}
              >
                {isPreview ? (
                  <EyeOffIcon aria-hidden="true" className="size-4" />
                ) : (
                  <EyeIcon aria-hidden="true" className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {isPreview ? "Edit" : "Preview"}
                </span>
              </button>
            </div>
          </div>

          <div
            className="relative min-h-[70vh] rounded-xl border border-[#ddcfb2] bg-[#fffdf7] px-5 pb-8 pt-8 font-serif text-[#2f2a22] shadow-[0_18px_50px_rgba(78,58,20,0.12)] sm:px-8 sm:pt-10 dark:shadow-[0_18px_50px_rgba(0,0,0,0.35)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(transparent, transparent 31px, #eadfc8 31px, #eadfc8 32px)",
            }}
          >
            <div
              aria-hidden="true"
              className="absolute -top-3 left-12 h-6 w-24 -rotate-2 opacity-80"
              style={{ backgroundColor: note?.tapeColor }}
            />
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-0 w-2.5 rounded-l-xl opacity-30"
              style={{ backgroundColor: note?.tapeColor }}
            />

            {isLocked ? (
              <div className="flex min-h-[420px] flex-col items-center justify-center pt-4 text-center text-[#665946]">
                <div className="inline-flex rounded-full bg-[#f2c14e]/35 p-4">
                  <LockIcon
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-9 text-[#8a5f0a]"
                  />
                </div>
                <p className="mt-4 font-serif text-2xl font-bold text-[#2f2a22]">
                  This note is encrypted.
                </p>
                <button
                  type="button"
                  onClick={() => setShowPasswordDialog(true)}
                  className="mt-2 cursor-pointer text-sm font-semibold text-[#7d5508] underline underline-offset-4 hover:no-underline"
                >
                  Unlock with Master Password
                </button>
              </div>
            ) : isPreview ? (
              <MarkdownPreview markdown={note?.content ?? ""} size="md" />
            ) : (
              <Textarea
                value={note?.content ?? ""}
                onChange={handleContentChange}
                className="min-h-[500px] w-full resize-none border-none bg-transparent p-0 font-mono text-base leading-8 text-[#2f2a22] shadow-none outline-none placeholder:text-[#9a8a70] focus-visible:border-none focus-visible:ring-0 md:text-base dark:bg-transparent"
                style={{
                  lineHeight: "32px",
                  minHeight: "500px",
                }}
                placeholder={`# Start writing your note...

Use markdown syntax:
**bold** or __bold__
*italic* or _italic_
\`code\`

# Header 1
## Header 2
### Header 3`}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
