"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { login } from "./actions";
import { Cpu, Lock, Mail, Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await login(formData);
      if (result && result.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex-1 w-full min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 py-12">
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e4e4e730_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e730_1px,transparent_1px)] bg-[size:3rem_3rem] dark:bg-[linear-gradient(to_right,#27272a15_1px,transparent_1px),linear-gradient(to_bottom,#27272a15_1px,transparent_1px)] pointer-events-none" />

      <div className="max-w-md w-full relative z-10 space-y-8 animate-slide-up">
        {/* Logo and title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500">
            <Image
              src="/logo.png"
              alt="Kernoly"
              width={32}
              height={32}
              className="hidden dark:block h-8 w-auto object-contain"
            />
            <Image
              src="/logo_light.png"
              alt="Kernoly"
              width={32}
              height={32}
              className="dark:hidden block h-8 w-auto object-contain"
            />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            Kernoly Blog
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Accédez au tableau de bord de génération IA et aux analyses
          </p>
        </div>

        {/* Card */}
        <div className="bg-card border border-zinc-200/60 dark:border-zinc-800/60 rounded-3xl p-8 shadow-xl space-y-6">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Connexion
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 text-red-800 dark:bg-red-950/20 dark:text-red-400 border border-red-200/40 dark:border-red-900/35 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Adresse e-mail
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 w-4 h-4 text-zinc-400" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                Mot de passe
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3 w-4 h-4 text-zinc-400" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold transition-all shadow shadow-indigo-600/35 flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99] mt-6"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Vérification en cours…</span>
                </>
              ) : (
                <span>Se connecter au tableau de bord</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
