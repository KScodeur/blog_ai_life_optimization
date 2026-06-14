import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Kernoly Blog",
  description: "Lisez notre politique de confidentialité pour comprendre comment nous collectons, utilisons et protégeons vos informations personnelles.",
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
          <span>Retour aux plans</span>
        </Link>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Politique de confidentialité
          </h1>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Dernière mise à jour : 1er juin 2026
          </p>
        </div>
      </div>

      {/* Content Body */}
      <div className="max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-16 prose prose-zinc dark:prose-invert space-y-8 text-zinc-600 dark:text-zinc-300 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            1. Informations collectées
          </h2>
          <p>
            Nous collectons des informations afin d'optimiser votre expérience sur notre plateforme. Les types d'informations collectées incluent :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Données analytiques anonymes</strong> : nous enregistrons les vues d'articles, la durée de lecture active, les sites référents et des user-agents anonymisés. Ces données sont collectées de façon anonyme pour améliorer les temps de lecture et l'optimisation du contenu.</li>
            <li><strong>Identifiants de compte</strong> : e-mails et noms des éditeurs et administrateurs ayant accès au tableau de bord.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            2. Utilisation de vos données
          </h2>
          <p>
            Vos données ne sont ni vendues ni partagées à des fins publicitaires ciblées. Nous utilisons les données collectées uniquement pour :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Analyser quels articles offrent le plus de valeur et d'impact.</li>
            <li>Optimiser les performances serveur et les sitemaps.</li>
            <li>Authentifier et auditer les actions sur le tableau de bord administrateur.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            3. Stockage et sécurité
          </h2>
          <p>
            Toutes les données sont traitées et stockées en toute sécurité dans des bases de données Supabase avec des politiques de sécurité au niveau des lignes activées. Seuls les administrateurs authentifiés ont accès aux journaux internes et aux résumés analytiques.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            4. Cookies
          </h2>
          <p>
            Nous utilisons des cookies opérationnels nécessaires pour gérer les sessions d'authentification administrative. Aucun cookie publicitaire n'est suivi.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            5. Contact
          </h2>
          <p>
            Pour toute question relative à la confidentialité ou au stockage des données, contactez l'équipe éditoriale.
          </p>
        </section>
      </div>
    </div>
  );
}
