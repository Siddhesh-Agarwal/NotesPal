import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  payment_id: string | undefined;
  subscription_id: string | undefined;
  status: string | undefined;
};

export const Route = createFileRoute("/success")({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): Props => {
    return {
      payment_id: search.payment_id?.toString(),
      subscription_id: search.subscription_id?.toString(),
      status: search.status?.toString(),
    };
  },
});

function RouteComponent() {
  const { data: session, isPending: isSessionPending } =
    authClient.useSession();
  const user = session?.user;
  const navigate = useNavigate();
  const { payment_id, subscription_id, status } = Route.useSearch();

  useEffect(() => {
    if (!isSessionPending && !session) {
      navigate({ to: "/" });
    }
  }, [session, navigate, isSessionPending]);

  if (isSessionPending) {
    return (
      <div className="bg-background grid place-items-center h-screen">
        <Spinner />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const reference = subscription_id ?? payment_id;
  const isConfirmed = status === "active" || status === "succeeded";

  return (
    <div className="h-screen bg-background flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-2xl"
      >
        <Card className="flex flex-col items-center gap-6 p-8 text-center">
          <div className="rounded-full bg-green-50 inline-flex p-4">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>

          <CardContent className="p-0">
            <h1 className="text-2xl md:text-3xl font-semibold text-foreground">
              {isConfirmed
                ? "Thanks for subscribing!"
                : "Confirming your subscription..."}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">
              Dodo Payments will email your invoice and receipts to{" "}
              {user?.email ?? "your email"}. If your 30-day free trial is still
              active, you'll receive a reminder before the first $5/month
              charge.
            </p>

            {user?.email && (
              <div className="mt-4 inline-flex items-center gap-3 rounded-full border px-4 py-2 border-border">
                <Mail className="h-4 w-4 opacity-80" />
                <span className="text-sm">{user.email}</span>
                <Badge className="ml-2 bg-green-500 text-white border-none">
                  Confirmed
                </Badge>
              </div>
            )}
            {reference && (
              <div className="mt-4 items-center space-x-2 px-4 py-2">
                <span className="text-sm">
                  {subscription_id ? "Subscription ID:" : "Payment ID:"}
                </span>
                <span className="text-muted-foreground/80 text-sm font-mono">
                  {reference}
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-col sm:flex-row sm:justify-center gap-3">
              <Link
                to="/notes"
                className={cn(buttonVariants(), "inline-flex gap-2")}
              >
                Continue
                <ArrowRight />
              </Link>
            </div>

            <div className="mt-6 text-xs text-muted-foreground">
              <span>
                You can manage or cancel your subscription anytime from your
                account menu.
              </span>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
