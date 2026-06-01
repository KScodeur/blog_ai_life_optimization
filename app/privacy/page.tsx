import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | OptimizedLife AI",
  description: "Read our privacy policy to understand how we collect, use, and protect your personal information at OptimizedLife AI.",
};

export default function PrivacyPolicy() {
  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      <div className="max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-16 space-y-12 animate-fade-in">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to blueprints</span>
        </Link>

        {/* Header Section */}
        <div className="space-y-4 border-b border-zinc-200/50 dark:border-zinc-800/40 pb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200/40 dark:border-emerald-900/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Privacy Policy
          </h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Last Updated: June 1, 2026
          </p>
        </div>

        {/* Content Body */}
        <div className="prose prose-zinc dark:prose-invert max-w-none space-y-8 text-zinc-600 dark:text-zinc-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              1. Information We Collect
            </h2>
            <p>
              We collect information to optimize your experience on our platform. The types of information we collect include:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Anonymous Analytical Data</strong>: We record post views, active reading session durations, referrer sites, and anonymized browser user-agents. This data is collected fully anonymously to improve reading times and content optimization.</li>
              <li><strong>Account Credentials</strong>: E-mails and names for editors and admins accessing the administrative dashboard.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              2. How We Use Your Information
            </h2>
            <p>
              Your data is never sold, traded, or used for targeted ads. We use the collected data solely to:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Analyze which articles provide the highest value and optimization.</li>
              <li>Optimize our server rendering speeds and sitemaps.</li>
              <li>Authenticate and audit admin dashboard actions.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              3. Data Storage & Security
            </h2>
            <p>
              All data is securely handled and processed inside **Supabase** databases with enabled Row Level Security (RLS) policies. Only authenticated administrators have authorized access to internal post management logs and global analytical summaries.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              4. Cookies
            </h2>
            <p>
              We use necessary operational cookies to handle administrative authentication sessions. No advertising cookies are tracked.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              5. Contact Us
            </h2>
            <p>
              If you have any questions or feedback regarding your privacy or data storage, please feel free to reach out to the platform editor team.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
