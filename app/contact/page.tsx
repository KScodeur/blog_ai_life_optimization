"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Send, CheckCircle2, Mail, Twitter, ShieldQuestion } from "lucide-react";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    // Simulate sending email
    setTimeout(() => {
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 1500);
  };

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
            <ShieldQuestion className="w-3.5 h-3.5" />
            <span>Connect With Us</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Contact the Editors
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-sm sm:text-base">
            Have questions about a blueprint? Discovered an edge case in an AI workflow? Or want to propose a collaboration? Drop us a line below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 pt-4">
          {/* Form Column */}
          <div className="md:col-span-3">
            {status === "success" ? (
              <div className="p-8 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 text-center space-y-4 flex flex-col items-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Blueprint Transmitted!</h3>
                <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed max-w-xs">
                  Thank you for reaching out. An optimized life architect will evaluate your inquiry and reply within 24 hours.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-2 text-xs font-bold text-indigo-650 dark:text-indigo-455 hover:underline cursor-pointer"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-xs font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Alan Turing"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-xs font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="alan@turing.com"
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="subject" className="text-xs font-bold text-zinc-455 dark:text-zinc-500 uppercase tracking-wider">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Feedback on the Zapier Meeting Summarizer blueprint"
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="text-xs font-bold text-zinc-455 dark:text-zinc-500 uppercase tracking-wider">
                    Message
                  </label>
                  <textarea
                    id="message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your question or suggestion in detail..."
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-indigo-650/30 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{status === "submitting" ? "Transmitting..." : "Send Message"}</span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Info Column */}
          <div className="md:col-span-2 space-y-8">
            <div className="p-6 rounded-2xl bg-card border border-zinc-200/60 dark:border-zinc-800/60 space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Direct Channels</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Want to skip the form? Reach out directly via our official community coordinates:
              </p>
              
              <div className="space-y-3 pt-2">
                <a
                  href="mailto:support@optimizedlife.ai"
                  className="flex items-center gap-3 text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-zinc-400" />
                  <span>support@optimizedlife.ai</span>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <Twitter className="w-4 h-4 text-zinc-400" />
                  <span>@OptimizedLifeAI</span>
                </a>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-2">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                Weekly Newsletter
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Join 14,000+ subscribers getting fully optimized prompt instructions and Zapier system blueprints directly in their inbox every Sunday morning.
              </p>
              <Link
                href="/"
                className="inline-flex text-xs font-bold text-indigo-650 hover:underline pt-2 cursor-pointer"
              >
                Go back to Subscribe
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
