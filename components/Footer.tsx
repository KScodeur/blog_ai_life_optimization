"use client";

import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  // Traductions désactivées — textes en dur ci-dessous

  return (
    <footer className="w-full bg-zinc-550 border-t border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Info Column */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 font-bold text-lg h-12">
            <Image
              src="/logo_light.png"
              alt="Kernoly"
              width={120}
              height={32}
              className="hidden dark:block h-full w-auto object-contain"
            />
            <Image
              src="/logo.png"
              alt="Kernoly"
              width={120}
              height={32}
              className="dark:hidden block h-full w-auto object-contain"
            />
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
            Kernoly est un blog dédié à l'optimisation de la vie, aux routines pratiques et aux workflows assistés par IA.
          </p>
        </div>

        {/* Categories Column */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4">
            Catégories
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/categories/ai-productivity" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Productivité IA
              </Link>
            </li>
            <li>
              <Link href="/categories/money-making" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Générer des revenus
              </Link>
            </li>
            <li>
              <Link href="/categories/learning-optimization" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Apprentissage optimisé
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal Column */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4">
            Plateforme
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                À propos
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Contact
              </Link>
            </li>

            <li>
              <Link href="/sitemap.xml" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Sitemap
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Conditions d'utilisation
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Politique de confidentialité
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          © {new Date().getFullYear()} Kernoly. Tous droits réservés.
        </p>
        {/* <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Built with Next.js 16 & Supabase.
        </p> */}
      </div>
    </footer>
  );
}
