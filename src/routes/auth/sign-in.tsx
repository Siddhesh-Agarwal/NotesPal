import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogInIcon } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import {
  AuthLoading,
  AuthShell,
  authButtonFullClass,
  authCardClass,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authMutedClass,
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
import { signInSchema } from "@/schema";

export const Route = createFileRoute("/auth/sign-in")({
  component: RouteComponent,
});

type FormSchema = z.infer<typeof signInSchema>;

function RouteComponent() {
  const form = useForm<FormSchema>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const { data: session, isPending } = authClient.useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && session) {
      navigate({ to: "/notes" });
    }
  }, [isPending, session, navigate]);

  async function onSubmit(values: FormSchema) {
    await authClient.signIn.email(
      {
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: () => {
          toast.success("Signed in successfully");
          navigate({ to: "/notes" });
        },
        onError: (ctx) => {
          toast.error("Failed to sign in", {
            description: ctx.error.message,
          });
        },
      },
    );
  }

  if (isPending) {
    return <AuthLoading />;
  }

  if (session) {
    return null;
  }

  return (
    <AuthShell
      sticky="welcome back."
      noteTitle="today's notes"
      noteLines={["weekend list", "sunday plan", "ideas to keep"]}
    >
      <div className={authCardClass}>
        <header>
          <h1 className="font-serif text-3xl font-bold md:text-4xl">
            Welcome back.
          </h1>
          <p className={cn("mt-2 text-base leading-relaxed", authMutedClass)}>
            Sign in to open your notes.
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
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between gap-3">
                    <FormLabel className={authLabelClass}>Password</FormLabel>
                    <Link
                      to="/auth/forgot-password"
                      className={cn("text-xs", authLinkClass)}
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      autoComplete="current-password"
                      className={authInputClass}
                    />
                  </FormControl>
                  <FormMessage className={authErrorClass} />
                </FormItem>
              )}
            />

            <button
              type="submit"
              disabled={form.formState.isSubmitting || !form.formState.isValid}
              className={authButtonFullClass}
            >
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
              <LogInIcon aria-hidden="true" className="size-4" />
            </button>

            <p className={cn("text-center text-sm", authMutedClass)}>
              New to NotesPal?{" "}
              <Link to="/auth/sign-up" className={authLinkClass}>
                Sign up
              </Link>
            </p>
          </form>
        </Form>
      </div>
    </AuthShell>
  );
}
