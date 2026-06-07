import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Sparkles,
  BarChart3,
  Globe,
  LogOut,
  Cpu,
  User
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const supabase = await createClient();

  // Get current session
  const { data: { user } } = await supabase.auth.getUser();

  // We are in layout, need to see if we're on the login page path.
  // Wait! In Server Layouts, we don't have direct path access, but we can verify if the user exists.
  // If not user, we will redirect, BUT we should not redirect if they are already trying to access login page.
  // Since Next.js has separate route matching, let's look at how we prevent redirect loops.
  // The login route lives at /admin/login. Since layouts wrap pages, a layout inside /admin/ wraps /admin/login too!
  // To avoid wrapping /admin/login, we can place the login route outside of this layout by grouping, OR
  // we can check if the route is /admin/login by grouping this layout under a route group like (admin)/admin/
  // OR we can make it so that if user is on /admin/login, we return just children without layout!
  // Wait, let's think: is there a simpler way?
  // Yes! In Next.js, we can group routes using parentheses. For example:
  // - app/admin/login/page.tsx (login screen, no sidebar)
  // - app/admin/(dashboard)/layout.tsx (sidebar + auth check)
  // - app/admin/(dashboard)/dashboard/page.tsx
  // - app/admin/(dashboard)/posts/page.tsx
  // But wait, in our plan, we outlined pages directly under app/admin/ (e.g. app/admin/dashboard/page.tsx, app/admin/posts/page.tsx).
  // Can we just inspect the user inside the page, or check inside this layout and ignore redirect if user is loading /admin/login?
  // Since server components don't have access to the current request path, how do we distinguish?
  // Actually, we can check headers!
  // Let's import `headers` from `next/headers`. In Next.js, `headers()` returns the headers promise.
  // We can look at `x-url` or similar, but by default Next.js doesn't set `x-url` unless we add it in middleware/proxy.
  // Wait! A cleaner way is:
  // Since `app/admin/login/page.tsx` is the login page, let's check: if user is NOT logged in, we check if they can access.
  // But wait, if we redirect to `/admin/login`, and `/admin/login` is wrapped by this layout, it will check auth and redirect again, causing a loop!
  // What if we don't redirect in layout, but instead export an AuthCheck component or redirect in each individual page?
  // Yes! Redirecting inside each admin page (dashboard, posts, categories, generator) is extremely simple, robust, has ZERO risk of layout redirect loops, and is very clean!
  // Or, we can just check if user is null, and if user is null we display ONLY the children (which would render the login page if it's the active route, or we can check inside the dashboard pages).
  // Wait, let's look at another very smart trick:
  // If user is null:
  // We can simply render `children` directly without the admin wrapper/sidebar!
  // That means if they land on `/admin/login` and are not logged in, they see the login form directly.
  // If they land on `/admin/dashboard` and are not logged in, they would see... wait, they shouldn't see the dashboard!
  // So inside the dashboard pages, we redirect to `/admin/login`.
  // Let's combine:
  // 1. In `app/admin/layout.tsx`: If user is logged in, we render the sidebar layout. If not logged in, we render just `children` directly.
  // 2. In each dashboard page (e.g. `app/admin/dashboard/page.tsx`): If user is NOT logged in, we redirect to `/admin/login`.
  // This is a 100% bulletproof, simple, and elegant design that requires no route grouping adjustments!

  const isLoggedIn = !!user;

  if (!isLoggedIn) {
    return <>{children}</>;
  }

  // Fetch profile to get role and name
  let profile = { full_name: "Editor", email: user.email, role: "editor" };
  try {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    if (data) {
      profile = data;
    }
  } catch (err) {
    // Ignore profile fetch failure, default to editor
  }

  const navLinks = [
    { href: "/admin/dashboard", label: "Tableau de bord", icon: <LayoutDashboard className="w-4 h-4" /> },
    { href: "/admin/posts", label: "Gérer les articles", icon: <FileText className="w-4 h-4" /> },
    { href: "/admin/categories", label: "Catégories", icon: <FolderKanban className="w-4 h-4" /> },
    { href: "/admin/generator", label: "Générateur IA", icon: <Sparkles className="w-4 h-4" /> },
    { href: "/admin/analytics", label: "Statistiques", icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="flex-1 w-full min-h-screen flex bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-200/60 dark:border-zinc-800/60 bg-card flex flex-col fixed h-screen z-20">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-zinc-200/50 dark:border-zinc-800/40">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <Image
              src="/logo_light.png"
              alt="Kernoly"
              width={24}
              height={24}
              className="hidden dark:block"
            />
            <Image
              src="/logo.png"
              alt="Kernoly"
              width={24}
              height={24}
              className="dark:hidden"
            />
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">Kernoly Blog</span>
          </Link>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
            >
              {link.icon}
              <span>{link.label}</span>
            </Link>
          ))}

          <hr className="my-4 border-zinc-200 dark:border-zinc-800" />

          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <Globe className="w-4 h-4" />
            <span>Visiter le site</span>
          </Link>
        </nav>

        {/* User profile details and logout */}
        <div className="p-4 border-t border-zinc-200/50 dark:border-zinc-800/40 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              <User className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                {profile.full_name}
              </p>
              <p className="text-xs text-zinc-500 truncate uppercase font-semibold tracking-wider">
                {profile.role}
              </p>
            </div>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-650 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20 transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Se déconnecter</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <main className="flex-1 p-8 md:p-12 max-w-6xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
