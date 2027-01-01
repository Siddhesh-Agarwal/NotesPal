import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, Send } from "lucide-react";
import { useState } from "react";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { forgotPasswordSchema } from "@/schema";

export const Route = createFileRoute("/auth/forgot-password")({
  component: RouteComponent,
});

type FormSchema = z.infer<typeof forgotPasswordSchema>;

function RouteComponent() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<FormSchema>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: FormSchema) {
    await authClient.requestPasswordReset(
      {
        email: values.email,
        redirectTo: "/auth/reset-password",
      },
      {
        onSuccess: () => {
          setSentTo(values.email);
        },
        onError: (ctx) => {
          toast.error("Couldn't send reset link", {
            description: ctx.error.message,
          });
        },
      },
    );
  }

  return (
    <AuthShell
      sticky="forgot something?"
      noteTitle="no panic"
      noteLines={[
        "enter your email",
        "check your inbox",
        "choose a new password",
      ]}
    >
      <div className={authCardClass}>
        {sentTo ? (
          <div className="text-center">
            <div className="mx-auto inline-flex rounded-full bg-[#f2c14e]/35 p-4 dark:bg-[#f2c14e]/15">
              <Mail
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-9 text-[#8a5f0a] dark:text-[#f2c14e]"
              />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-bold md:text-4xl">
              Check your inbox.
            </h1>
            <p className={cn("mt-3 text-base leading-relaxed", authMutedClass)}>
              If an account exists for{" "}
              <strong className="font-semibold text-[#2f2a22] dark:text-[#f6ecd6]">
                {sentTo}
              </strong>
              , we sent a link to reset your password. It expires in one hour.
            </p>
            <p className={cn("mt-3 text-sm", authMutedClass)}>
              Didn't get it? Check your spam folder or{" "}
              <button
                type="button"
                onClick={() => setSentTo(null)}
                className={cn("cursor-pointer", authLinkClass)}
              >
                try again
              </button>
              .
            </p>
            <Link
              to="/auth/sign-in"
              className={cn(authOutlineButtonClass, "mt-6 w-full")}
            >
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <header>
              <h1 className="font-serif text-3xl font-bold md:text-4xl">
                Forgot your password?
              </h1>
              <p
                className={cn("mt-2 text-base leading-relaxed", authMutedClass)}
              >
                Enter your email and we'll send you a reset link.
              </p>
            </header>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-5"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className={authLabelClass}>Email</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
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
                    ? "Sending link..."
                    : "Send reset link"}
                  <Send aria-hidden="true" className="size-4" />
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
