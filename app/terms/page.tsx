import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions d'utilisation | Kernoly Blog",
  description: "Lisez nos conditions d'utilisation pour comprendre vos droits et responsabilités lors de l'utilisation de Kernoly Blog.",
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
          <span>Retour aux plans</span>
        </Link>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Conditions d'utilisation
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
            1. Acceptation des conditions
          </h2>
          <p>
            En accédant et en utilisant Kernoly Blog (le « Service »), vous acceptez d'être lié par ces conditions. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le Service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            2. Propriété intellectuelle
          </h2>
          <p>
            Tout contenu publié sur cette plateforme (plans d'action, workflows IA, articles, images, extraits de code, designs) reste la propriété intellectuelle de Kernoly Blog. Vous disposez d'une licence limitée, personnelle et non exclusive pour consulter et appliquer ces ressources à des fins non commerciales.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            3. Avertissement sur le contenu généré par l'IA
          </h2>
          <p>
            De nombreux guides publiés sont générés ou assistés par intelligence artificielle. Bien que nous nous efforcions d'assurer la qualité :
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Tous les plans sont fournis « tels quels » sans garantie explicite.</li>
            <li>Vous êtes responsable de tester et d'auditer tout workflow ou script avant mise en production.</li>
            <li>Kernoly Blog ne saurait être tenu responsable des erreurs système, pertes ou dommages liés à l'exécution des stratégies proposées.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            4. Comptes utilisateurs et accès
          </h2>
          <p>
            L'accès à l'administration est restreint selon les abonnements et configurations. Tout accès non autorisé au portail d'administration (`/admin`) entraînera la suspension et d'éventuelles actions légales.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            5. Droit applicable
          </h2>
          <p>
            Ces conditions sont régies par la législation applicable localement. Tout litige sera soumis aux tribunaux compétents.
          </p>
        </section>
      </div>
    </div>
  );
}
