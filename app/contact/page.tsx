"use client";

import Link from "next/link";
import { useState } from "react";
// Texte français en dur — `next-intl` ignoré
import { ArrowLeft, Send, CheckCircle2, Mail, Twitter, ShieldQuestion } from "lucide-react";

export default function ContactPage() {
  // Constantes texte en français
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      // Appeler la route API de contact
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Erreur lors de l'envoi du message");
        return;
      }

      // Succès
      setStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setStatus("error");
      setErrorMessage("Erreur réseau. Veuillez réessayer.");
      console.error("Erreur:", error);
    }
  };

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">
      <div className="max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-16 space-y-12 animate-fade-in">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux plans</span>
          </Link>
        </div>

        <div className="space-y-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50">
            Contactez-nous
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-xl text-sm sm:text-base">
            Vous avez une question, une suggestion ou une proposition de collaboration ? Écrivez-nous et nous répondrons rapidement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 pt-4">
          <div className="md:col-span-3">
            {status === "success" ? (
              <div className="p-8 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 text-center space-y-4 flex flex-col items-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Merci !</h3>
                <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed max-w-xs">
                  Votre message a bien été envoyé. Nous vous répondrons sous peu.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-2 text-xs font-bold text-indigo-650 dark:text-indigo-455 hover:underline cursor-pointer"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : status === "error" ? (
              <div className="p-8 rounded-3xl bg-red-500/5 border border-red-500/20 text-center space-y-4 flex flex-col items-center">
                <ShieldQuestion className="w-12 h-12 text-red-500" />
                <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Erreur</h3>
                <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed max-w-xs">
                  {errorMessage}
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="mt-2 text-xs font-bold text-indigo-650 dark:text-indigo-455 hover:underline cursor-pointer"
                >
                  Réessayer
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-xs font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">
                      Nom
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
                      E-mail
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
                    Sujet
                  </label>
                  <input
                    type="text"
                    id="subject"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Sujet de votre message"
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
                    placeholder="Décrivez votre demande..."
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-card text-foreground placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-indigo-650/30 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{status === "submitting" ? "Envoi..." : "Envoyer"}</span>
                </button>
              </form>
            )}
          </div>

          <div className="md:col-span-2 space-y-8">
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 space-y-4">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Canaux</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Contactez-nous par e-mail ou via nos réseaux sociaux.
              </p>

              <div className="space-y-3 pt-2">
                <a
                  href="mailto:contact@kernoly.com"
                  className="flex items-center gap-3 text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-zinc-400" />
                  <span>contact@kernoly.com</span>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                >
                  <Twitter className="w-4 h-4 text-zinc-400" />
                  <span>@kernoly</span>
                </a>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 space-y-2">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
                Newsletter
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Recevez nos guides pratiques et les dernières publications.
              </p>
              <Link
                href="/"
                className="inline-flex text-xs font-bold text-indigo-650 hover:underline pt-2 cursor-pointer"
              >
                S'inscrire
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
