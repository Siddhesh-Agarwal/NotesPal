import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, StickyNote } from "lucide-react";

export const Route = createFileRoute("/terms-and-conditions")({
  component: RouteComponent,
});

const sections = [
  { id: "eligibility", label: "1. Eligibility" },
  { id: "account-registration", label: "2. Account Registration" },
  { id: "subscription-and-payment", label: "3. Subscription and Payment" },
  {
    id: "data-storage-and-encryption",
    label: "4. Data Storage and Encryption",
  },
  { id: "data-sync-and-access", label: "5. Data Sync and Access" },
  { id: "acceptable-use", label: "6. Acceptable Use" },
  { id: "intellectual-property", label: "7. Intellectual Property" },
  { id: "disclaimer-of-warranties", label: "8. Disclaimer of Warranties" },
  { id: "limitation-of-liability", label: "9. Limitation of Liability" },
  { id: "termination", label: "10. Termination" },
  { id: "changes-to-these-terms", label: "11. Changes to These Terms" },
  { id: "contact-us", label: "12. Contact Us" },
];

function RouteComponent() {
  return (
    <div className="min-h-dvh bg-[#fff8e7] text-[#2f2a22] selection:bg-[#f2c14e] selection:text-[#231f18] dark:bg-[#17140f] dark:text-[#f6ecd6]">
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

      <main
        aria-labelledby="title"
        className="mx-auto max-w-5xl px-6 pb-20 pt-10 md:pt-14"
      >
        <div className="max-w-3xl">
          <h1
            id="title"
            className="font-serif text-4xl font-bold leading-tight md:text-5xl"
          >
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm text-[#665946] dark:text-[#c9baa0]">
            <strong className="font-semibold text-[#2f2a22] dark:text-[#f6ecd6]">
              Last updated:
            </strong>{" "}
            October 31, 2025
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <nav
            aria-label="On this page"
            className="hidden lg:sticky lg:top-8 lg:block"
          >
            <p className="font-serif text-lg font-bold">On this page</p>
            <ol className="mt-3 space-y-2 border-l border-[#e0d1b0] pl-4 text-sm dark:border-[#3a3124]">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block text-[#665946] transition-colors hover:text-[#2f2a22] dark:text-[#c9baa0] dark:hover:text-[#f6ecd6]"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="prose prose-neutral max-w-none rounded-2xl border border-[#e0d1b0] bg-[#fffdf7] p-6 text-[#4d4232] shadow-[0_18px_50px_rgba(78,58,20,0.08)] md:p-10 dark:border-[#3a3124] dark:bg-[#201c15] dark:text-[#d9ccb6] dark:prose-invert prose-headings:font-serif prose-headings:font-bold prose-headings:text-[#2f2a22] prose-h2:mt-9 prose-h2:text-2xl prose-h2:leading-snug prose-p:leading-relaxed prose-strong:text-[#2f2a22] prose-a:text-[#a97712] prose-a:no-underline hover:prose-a:underline prose-li:marker:text-[#c4931a] dark:prose-headings:text-[#f6ecd6] dark:prose-strong:text-[#f6ecd6] dark:prose-a:text-[#f2c14e] dark:prose-li:marker:text-[#f2c14e] md:prose-h2:text-3xl">
            <header>
              <p>
                Welcome to <strong>NotesPal</strong>, operated and owned by{" "}
                <strong>Siddhesh Agarwal</strong> (“we,” “our,” or “us”). These
                Terms and Conditions (“Terms”) govern your access to and use of
                the NotesPal application, website, and related services
                (collectively, the “Service”). By creating an account or using
                NotesPal, you agree to be bound by these Terms.
              </p>
            </header>

            <section id="eligibility" className="scroll-mt-8">
              <h2>1. Eligibility</h2>
              <p>
                You must be at least 13 years old (or the legal age in your
                country) to use NotesPal. By using the Service, you confirm that
                you meet this requirement and have the legal capacity to agree
                to these Terms.
              </p>
            </section>

            <section id="account-registration" className="scroll-mt-8">
              <h2>2. Account Registration</h2>
              <p>
                NotesPal uses <strong>Clerk</strong> as its authentication
                provider. You must create an account using a valid email address
                or another supported login method via Clerk. We store limited
                account information, specifically your{" "}
                <strong>name and email</strong>, to enable encryption and
                synchronization of your notes across devices.
              </p>
              <p>
                You are responsible for maintaining the confidentiality of your
                credentials and for all activity that occurs under your account.
                We may suspend or terminate accounts that violate these Terms or
                engage in unauthorized activity.
              </p>
            </section>

            <section id="subscription-and-payment" className="scroll-mt-8">
              <h2>3. Subscription and Payment</h2>
              <p>
                NotesPal starts every customer with a{" "}
                <strong>30-day free trial</strong>. After the trial ends,
                NotesPal costs <strong>$5 per month</strong> to continue. All
                payments and invoices are securely handled and emailed by{" "}
                <strong>Dodo Payments</strong>. Subscriptions automatically
                renew monthly unless canceled before the renewal date.
              </p>
              <p>
                We reserve the right to change the subscription price, with
                advance notice provided via email or within the app.
              </p>
            </section>

            <section id="data-storage-and-encryption" className="scroll-mt-8">
              <h2>4. Data Storage and Encryption</h2>
              <p>
                Your notes and related data are stored on{" "}
                <strong>Cloudflare D1</strong>, a third-party cloud database.
                NotesPal uses <strong>end-to-end encryption</strong> for note
                content, meaning your notes are encrypted before storage and
                cannot be read by us or by Cloudflare. However, we may process
                encrypted metadata (e.g., timestamps, sync markers) to enable
                global access and synchronization.
              </p>
              <p>
                Your email address may be used as part of the encryption key
                mechanism to ensure secure access across devices. By using
                NotesPal, you consent to this data handling and encryption
                process.
              </p>
            </section>

            <section id="data-sync-and-access" className="scroll-mt-8">
              <h2>5. Data Sync and Access</h2>
              <p>
                To allow global access to your notes, NotesPal synchronizes your
                encrypted data across our servers. We do <strong>not</strong>{" "}
                sell, rent, or share your personal information or note contents
                with third parties beyond the necessary integration with Clerk,
                Dodopayments, and Cloudflare.
              </p>
              <p>
                You are responsible for maintaining a secure password and
                protecting your devices from unauthorized access.
              </p>
            </section>

            <section id="acceptable-use" className="scroll-mt-8">
              <h2>6. Acceptable Use</h2>
              <p>You agree not to use NotesPal for:</p>
              <ul>
                <li>Uploading illegal, harmful, or infringing content;</li>
                <li>Attempting to access or disrupt another user’s data;</li>
                <li>
                  Reverse engineering, copying, or redistributing the app
                  without permission.
                </li>
              </ul>
              <p>
                Violation of these terms may result in account suspension or
                legal action.
              </p>
            </section>

            <section id="intellectual-property" className="scroll-mt-8">
              <h2>7. Intellectual Property</h2>
              <p>
                All rights, trademarks, and content related to NotesPal
                (excluding user-created content) are owned by{" "}
                <strong>Siddhesh Agarwal</strong>. You may not copy, modify, or
                distribute NotesPal’s software or design without prior written
                consent.
              </p>
            </section>

            <section id="disclaimer-of-warranties" className="scroll-mt-8">
              <h2>8. Disclaimer of Warranties</h2>
              <p>
                NotesPal is provided on an <strong>“as is”</strong> and{" "}
                <strong>“as available”</strong> basis. We do not guarantee
                uninterrupted access, error-free performance, or absolute
                security of stored data. While we employ strong encryption and
                reputable third-party providers (Clerk, Dodopayments,
                Cloudflare), no system is completely immune to vulnerabilities.
              </p>
              <p>Use the Service at your own risk.</p>
            </section>

            <section id="limitation-of-liability" className="scroll-mt-8">
              <h2>9. Limitation of Liability</h2>
              <p>
                To the fullest extent permitted by law,{" "}
                <strong>Siddhesh Agarwal</strong> shall not be liable for any
                indirect, incidental, or consequential damages resulting from
                your use of or inability to use NotesPal.
              </p>
            </section>

            <section id="termination" className="scroll-mt-8">
              <h2>10. Termination</h2>
              <p>
                You may delete your account at any time. Upon deletion, your
                data will be removed from active systems immediately.
              </p>
              <p>
                We reserve the right to suspend or terminate accounts that
                violate these Terms or pose a risk to our infrastructure or
                other users.
              </p>
            </section>

            <section id="changes-to-these-terms" className="scroll-mt-8">
              <h2>11. Changes to These Terms</h2>
              <p>
                We may update these Terms from time to time. Updates will be
                posted within the app or at{" "}
                <a href="https://siddhesh.cc" target="_blank" rel="noopener">
                  siddhesh.cc
                </a>
                . Continued use after an update constitutes acceptance of the
                revised Terms.
              </p>
            </section>

            <section id="contact-us" className="scroll-mt-8">
              <h2>12. Contact Us</h2>
              <p>For questions, support, or legal inquiries, reach out to:</p>
              <p>
                <strong>Siddhesh Agarwal</strong>
              </p>
              <ul>
                <li>
                  Email:{" "}
                  <a href="mailto:siddhesh.agarwal@gmail.com">
                    siddhesh.agarwal@gmail.com
                  </a>
                </li>
                <li>
                  Website:{" "}
                  <a
                    href="https://siddhesh.cc"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    siddhesh.cc
                  </a>
                </li>
              </ul>
            </section>
          </article>
        </div>
      </main>
    </div>
  );
}
