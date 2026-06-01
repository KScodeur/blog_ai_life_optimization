import Link from "next/link";
import { ArrowLeft, Sparkles, Cpu, Coins, GraduationCap } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | OptimizedLife AI",
  description: "Learn about the mission, values, and core pillars of OptimizedLife AI.",
};

export default function AboutPage() {
  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden py-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-200/50 dark:border-zinc-800/40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-background to-background">
        <div className="max-w-4xl mx-auto text-center space-y-6 animate-slide-up">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to blueprints</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200/40 dark:border-indigo-900/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Mission</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-650 dark:from-zinc-50 dark:via-zinc-150 dark:to-zinc-300 bg-clip-text text-transparent">
            Re-engineering Daily Life.<br className="hidden sm:inline" /> Powered by Intelligence.
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
            OptimizedLife AI is an active laboratory dedicated to exploring the intersection of productivity frameworks, accelerated learning methodologies, and AI workflows.
          </p>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            The Three Pillars of Life Optimization
          </h2>
          <p className="text-sm text-zinc-500 max-w-lg mx-auto">
            We focus on key leverage points where artificial intelligence and modern psychology yields the highest compound return.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
          {/* Pillar 1 */}
          <div className="flex flex-col p-6 rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 space-y-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-450 border border-emerald-250/20 w-fit">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              AI Productivity
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              We design autonomous workflows utilizing tools like ChatGPT, Zapier, and Python scripts to eliminate repetitive tasks, giving you back 10 to 15 hours every single week.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="flex flex-col p-6 rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 space-y-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-450 border border-amber-250/20 w-fit">
              <Coins className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Money-Making
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              We build, validate, and launch small digital systems, side hustles, and micro-SaaS templates enabled by no-code builders and generative artificial intelligence.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="flex flex-col p-6 rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 space-y-4 hover:shadow-lg transition-shadow">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-450 border border-indigo-250/20 w-fit">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Learning Optimization
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              We deconstruct learning curves through prompt systems, active recall generators, and interactive Socratic bots to help you master hard technical concepts in half the time.
            </p>
          </div>
        </div>

        {/* Philosophy */}
        <div className="bg-card border border-zinc-200/50 dark:border-zinc-800/60 rounded-3xl p-8 max-w-3xl mx-auto space-y-4 text-center mt-12">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Our Philosophy: Practical Executable Science
          </h3>
          <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed">
            We avoid standard "theory-only" motivational speaking. Every post we publish is designed as a strict, step-by-step actionable blueprint. We write the prompts, map the automation webhooks, and compile the setup instructions so you can execute immediately.
          </p>
        </div>
      </section>
    </div>
  );
}
