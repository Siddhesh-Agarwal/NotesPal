import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import {
  AuthShell,
  authButtonFullClass,
  authCardClass,
  authCheckboxClass,
  authErrorClass,
  authInputClass,
  authLabelClass,
  authLinkClass,
  authMutedClass,
} from "@/components/auth-shell";
import { Checkbox } from "@/components/ui/checkbox";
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
import { signupFormSchema } from "@/schema";

export const Route = createFileRoute("/auth/sign-up")({
  component: RouteComponent,
});

type SignupFormSchema = z.infer<typeof signupFormSchema>;

function RouteComponent() {
  const navigate = useNavigate();
  const signupForm = useForm<SignupFormSchema>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      termsAccepted: false,
    },
  });

  async function onSubmitSignUpForm(data: SignupFormSchema) {
    await authClient.signUp.email(
      {
        email: data.email,
        password: data.password,
        name: `${data.firstName} ${data.lastName}`,
      },
      {
        onSuccess: () => {
          toast.success("Signed up. Your 30-day free trial has started.");
          navigate({ to: "/notes" });
        },
        onError: (ctx) => {
          toast.error("Failed to sign up", {
            description: ctx.error.message,
          });
        },
      },
    );
  }

  return (
    <AuthShell
      sticky="fresh page."
      noteTitle="first note ideas"
      noteLines={["start anywhere", "lock it if you like", "find it anywhere"]}
    >
      <div className={authCardClass}>
        <header>
          <h1 className="font-serif text-3xl font-bold md:text-4xl">
            Create your account.
          </h1>
          <p className={cn("mt-2 text-base leading-relaxed", authMutedClass)}>
            Start with 30 days free. No card needed.
          </p>
        </header>

        <Form {...signupForm}>
          <form
            onSubmit={signupForm.handleSubmit(onSubmitSignUpForm)}
            className="mt-6 space-y-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={signupForm.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={authLabelClass}>First name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Maya"
                        autoComplete="given-name"
                        className={authInputClass}
                      />
                    </FormControl>
                    <FormMessage className={authErrorClass} />
                  </FormItem>
                )}
              />
              <FormField
                control={signupForm.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={authLabelClass}>Last name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Kulkarni"
                        autoComplete="family-name"
                        className={authInputClass}
                      />
                    </FormControl>
                    <FormMessage className={authErrorClass} />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={signupForm.control}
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
              control={signupForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={authLabelClass}>Password</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      autoComplete="new-password"
                      className={authInputClass}
                    />
                  </FormControl>
                  <FormDescription className={cn("text-xs", authMutedClass)}>
                    At least 8 characters.
                  </FormDescription>
                  <FormMessage className={authErrorClass} />
                </FormItem>
              )}
            />

            <FormField
              control={signupForm.control}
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

            <FormField
              control={signupForm.control}
              name="termsAccepted"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-start gap-3">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className={cn("mt-0.5", authCheckboxClass)}
                      />
                    </FormControl>
                    <FormLabel
                      className={cn("font-normal leading-snug", authMutedClass)}
                    >
                      I agree to the{" "}
                      <Link
                        to="/terms-and-conditions"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={authLinkClass}
                      >
                        Terms &amp; Conditions
                      </Link>
                    </FormLabel>
                  </div>
                  <FormMessage className={authErrorClass} />
                </FormItem>
              )}
            />

            <button
              type="submit"
              disabled={
                signupForm.formState.isSubmitting ||
                !signupForm.formState.isValid
              }
              className={authButtonFullClass}
            >
              {signupForm.formState.isSubmitting
                ? "Creating account..."
                : "Create account"}
              <UserPlus aria-hidden="true" className="size-4" />
            </button>

            <p className={cn("text-center text-sm", authMutedClass)}>
              Already have an account?{" "}
              <Link to="/auth/sign-in" className={authLinkClass}>
                Sign in
              </Link>
            </p>
          </form>
        </Form>
      </div>
    </AuthShell>
  );
}
