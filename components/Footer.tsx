import Link from "next/link";
import { Cpu } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-zinc-550 border-t border-zinc-200 dark:bg-zinc-950 dark:border-zinc-800 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Info Column */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 font-bold text-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
            <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>OptimizedLife AI</span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
            Unlock ultimate efficiency. Learn how to combine modern psychology, money-making strategies, and artificial intelligence to design your perfect life.
          </p>
        </div>

        {/* Categories Column */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4">
            Categories
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/categories/ai-productivity" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                AI Productivity
              </Link>
            </li>
            <li>
              <Link href="/categories/money-making" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Money-Making
              </Link>
            </li>
            <li>
              <Link href="/categories/learning-optimization" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Learning Optimization
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal Column */}
        <div>
          <h4 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4">
            Platform
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/about" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/admin/login" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Editor Login
              </Link>
            </li>
            <li>
              <Link href="/sitemap.xml" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Sitemap
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          © {new Date().getFullYear()} OptimizedLife AI. All rights reserved.
        </p>
        {/* <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Built with Next.js 16 & Supabase.
        </p> */}
      </div>
    </footer>
  );
}
