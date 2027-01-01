import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@tanstack/react-store";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Mail,
} from "lucide-react";
import { useEffect } from "react";
import {
  AuthLoading,
  AuthShell,
  authButtonCompactClass,
  authCardClass,
  authMutedClass,
  authOutlineButtonClass,
} from "@/components/auth-shell";
import { getCheckoutSessionFn, getUserFn } from "@/functions";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { store } from "@/store";

export const Route = createFileRoute("/auth/checkout")({
  component: RouteComponent,
});

function RouteComponent() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const user = session?.user;
  const navigate = useNavigate();
  const storeState = useStore(store);

  // Fetch user data to get customerId
  const { isLoading: isLoadingUser } = useQuery({
    queryKey: ["user", user?.id],
    queryFn: () =>
      getUserFn().then((val) => {
        if (!val) {
          throw new Error("Failed to get user");
        }
        store.setState(() => val);
        return val;
      }),
    enabled: !!user?.id,
  });

  // Fetch checkout session
  const {
    data: checkoutData,
    isLoading: isLoadingCheckout,
    error: checkoutError,
  } = useQuery({
    queryKey: ["checkout", user?.id],
    queryFn: () => getCheckoutSessionFn(),
    enabled:
      !!user?.id &&
      !isLoadingUser &&
      (!storeState?.subscribedTill || storeState.subscribedTill <= new Date()),
  });

  useEffect(() => {
    if (isSessionPending) return;

    // Redirect to sign-in if not authenticated
    if (!session) {
      navigate({ to: "/auth/sign-in" });
      return;
    }

    // If user already has an active subscription, redirect to notes
    if (storeState?.subscribedTill && storeState.subscribedTill > new Date()) {
      navigate({ to: "/notes" });
    }
  }, [session, isSessionPending, navigate, storeState?.subscribedTill]);

  // Redirect to checkout URL when available
  useEffect(() => {
    if (checkoutData?.checkout_url) {
      window.location.href = checkoutData.checkout_url;
    }
  }, [checkoutData?.checkout_url]);

  if (isSessionPending || isLoadingUser) {
    return <AuthLoading />;
  }

  if (!session) {
    return null; // Will redirect via useEffect
  }

  return (
    <AuthShell
      sticky="30 days free"
      noteTitle="after the trial"
      noteLines={["$5 / month", "cancel anytime", "invoices by email"]}
    >
      <div
        className={cn(
          authCardClass,
          "flex flex-col items-center p-8 text-center sm:p-10",
        )}
      >
        <div className="inline-flex rounded-full bg-[#f2c14e]/35 p-4 dark:bg-[#f2c14e]/15">
          {isLoadingCheckout ? (
            <Loader2
              aria-hidden="true"
              className="size-9 animate-spin text-[#8a5f0a] motion-reduce:animate-none dark:text-[#f2c14e]"
            />
          ) : checkoutError ? (
            <CreditCard
              aria-hidden="true"
              className="size-9 text-[#b42318] dark:text-[#fca5a5]"
            />
          ) : (
            <CheckCircle2
              aria-hidden="true"
              className="size-9 text-[#8a5f0a] dark:text-[#f2c14e]"
            />
          )}
        </div>

        <h1 className="mt-5 font-serif text-3xl font-bold md:text-4xl">
          {isLoadingCheckout
            ? "Preparing your checkout..."
            : checkoutError
              ? "Something went wrong"
              : "Redirecting to checkout..."}
        </h1>
        <p
          className={cn(
            "mt-3 max-w-md text-base leading-relaxed",
            authMutedClass,
          )}
        >
          {isLoadingCheckout
            ? "We're setting up your subscription checkout. This will only take a moment."
            : checkoutError
              ? "We couldn't create your checkout session. Please try again or contact support if the problem persists."
              : "You'll be redirected to subscribe for $5/month. Your 30-day free trial is included, and Dodo Payments emails your invoice and receipts."}
        </p>

        {checkoutError && (
          <p className="mt-3 max-w-md break-words rounded-xl border border-[#f0c2bd] bg-[#fef3f2] px-3 py-2 font-mono text-xs text-[#912018] dark:border-[#5c2b26] dark:bg-[#2a1917] dark:text-[#fca5a5]">
            {checkoutError instanceof Error
              ? checkoutError.message
              : "Unknown error"}
          </p>
        )}

        {user?.email && (
          <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl border border-[#d9c8a6] bg-[#f7efd8] px-4 py-2 text-sm text-[#2f2a22] dark:border-[#3a3124] dark:bg-[#1f1a13] dark:text-[#f6ecd6]">
            <Mail
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 shrink-0 text-[#8a5f0a] dark:text-[#f2c14e]"
            />
            <span className="truncate">{user.email}</span>
          </div>
        )}

        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:flex-row">
          {checkoutError ? (
            <>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={cn(authButtonCompactClass, "w-full sm:w-auto")}
              >
                Try again
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
              <Link
                to="/notes"
                className={cn(authOutlineButtonClass, "w-full sm:w-auto")}
              >
                Continue to notes
              </Link>
            </>
          ) : (
            <Link
              to="/notes"
              className={cn(authOutlineButtonClass, "w-full sm:w-auto")}
            >
              Skip for now
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>

        <p
          className={cn(
            "mt-6 max-w-sm text-xs leading-relaxed",
            authMutedClass,
          )}
        >
          Your subscription is $5/month after the 30-day free trial. You can
          cancel anytime from your account settings.
        </p>
      </div>
    </AuthShell>
  );
}
