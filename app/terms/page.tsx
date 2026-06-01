import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | OptimizedLife AI",
  description: "Read our terms of service to understand your rights and responsibilities when using OptimizedLife AI.",
};

export default function TermsOfService() {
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200/40 dark:border-indigo-900/30">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Legal Framework</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Terms of Service
          </h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Last Updated: June 1, 2026
          </p>
        </div>

        {/* Content Body */}
        <div className="prose prose-zinc dark:prose-invert max-w-none space-y-8 text-zinc-600 dark:text-zinc-300 leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing and using the OptimizedLife AI platform (referred to as the "Service"), you agree to be bound by these Terms of Service. If you do not agree to all of these terms, please do not use the Service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              2. Intellectual Property
            </h2>
            <p>
              All content published on this platform, including but not limited to strategy blueprints, AI workflows, articles, illustrations, software, code snippets, and graphic designs, remains the exclusive intellectual property of OptimizedLife AI. You are granted a limited, personal, non-exclusive license to view and implement these strategies for personal, non-commercial use.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              3. AI-Generated Content Disclaimer
            </h2>
            <p>
              Many of the blueprints and educational resources published on our platform are generated or assisted by artificial intelligence (LLMs). While we strive for accuracy and practical relevance:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>All blueprints are provided "as is" without warranties of any kind.</li>
              <li>You are solely responsible for testing and auditing any AI workflow, script, or business model before implementation.</li>
              <li>OptimizedLife AI shall not be liable for any system errors, lost revenue, data loss, or damages resulting from the execution of the strategies found on the platform.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              4. User Accounts and Platform Access
            </h2>
            <p>
              Platform access is restricted based on subscription models or administration configurations. Any unauthorized access to the admin portal (`/admin`) or attempt to bypass security policies will result in immediate termination of access and potential legal action.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              5. Governing Law
            </h2>
            <p>
              These Terms shall be governed by and defined in accordance with local regulations, without regard to conflict of law principles. Any dispute arising under these Terms shall be subject to the exclusive jurisdiction of the competent local courts.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
