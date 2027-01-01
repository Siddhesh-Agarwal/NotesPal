import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import {
  AuthShell,
  authButtonFullClass,
  authCardClass,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authMutedClass,
  authOutlineButtonClass,
} from "@/components/auth-shell";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { resetPasswordSchema } from "@/schema";

type ResetSearch = {
  token?: string;
  error?: string;
};

export const Route = createFileRoute("/auth/reset-password")({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): ResetSearch => ({
    token: typeof search.token === "string" ? search.token : undefined,
    error: typeof search.error === "string" ? search.error : undefined,
  }),
});

type FormSchema = z.infer<typeof resetPasswordSchema>;

function RouteComponent() {
  const { token, error } = Route.useSearch();
  const navigate = useNavigate();
  const form = useForm<FormSchema>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: FormSchema) {
    if (!token) return;

    await authClient.resetPassword(
      {
        newPassword: values.newPassword,
        token,
      },
      {
        onSuccess: () => {
          toast.success("Password reset. Sign in with your new password.");
          navigate({ to: "/auth/sign-in" });
        },
        onError: (ctx) => {
          toast.error("Couldn't reset password", {
            description: ctx.error.message,
          });
        },
      },
    );
  }

  const linkInvalid = Boolean(error) || !token;

  return (
    <AuthShell
      sticky="almost there."
      noteTitle="new password"
      noteLines={["8+ characters", "confirm it once", "back to your notes"]}
    >
      <div className={authCardClass}>
        {linkInvalid ? (
          <div className="text-center">
            <div className="mx-auto inline-flex rounded-full bg-[#f2c14e]/35 p-4 dark:bg-[#f2c14e]/15">
              <LockKeyhole
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-9 text-[#8a5f0a] dark:text-[#f2c14e]"
              />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-bold md:text-4xl">
              This link doesn't work.
            </h1>
            <p className={cn("mt-3 text-base leading-relaxed", authMutedClass)}>
              It may have expired or already been used. Request a fresh reset
              link to try again.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link to="/auth/forgot-password" className={authButtonFullClass}>
                Request a new link
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                to="/auth/sign-in"
                className={cn(authOutlineButtonClass, "w-full")}
              >
                Back to sign in
              </Link>
            </div>
          </div>
        ) : (
          <>
            <header>
              <h1 className="font-serif text-3xl font-bold md:text-4xl">
                Choose a new password.
              </h1>
              <p
                className={cn("mt-2 text-base leading-relaxed", authMutedClass)}
              >
                Make it at least 8 characters. You'll use it to sign in next.
              </p>
            </header>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-5"
              >
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={authLabelClass}>
                        New password
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          autoComplete="new-password"
                          className={authInputClass}
                        />
                      </FormControl>
                      <FormDescription
                        className={cn("text-xs", authMutedClass)}
                      >
                        At least 8 characters.
                      </FormDescription>
                      <FormMessage className={authErrorClass} />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={authLabelClass}>
                        Confirm password
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          autoComplete="new-password"
                          className={authInputClass}
                        />
                      </FormControl>
                      <FormMessage className={authErrorClass} />
                    </FormItem>
                  )}
                />

                <button
                  type="submit"
                  disabled={
                    form.formState.isSubmitting || !form.formState.isValid
                  }
                  className={authButtonFullClass}
                >
                  {form.formState.isSubmitting
                    ? "Resetting password..."
                    : "Reset password"}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>

                <p className={cn("text-center text-sm", authMutedClass)}>
                  Remembered it?{" "}
                  <Link to="/auth/sign-in" className={authLinkClass}>
                    Sign in
                  </Link>
                </p>
              </form>
            </Form>
          </>
        )}
      </div>
    </AuthShell>
  );
}
