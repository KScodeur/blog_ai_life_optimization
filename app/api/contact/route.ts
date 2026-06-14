import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

// Initialiser le client Resend avec la clé API
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
    try {
        // Récupérer les données du formulaire
        const { name, email, subject, message } = await request.json();

        // Valider les champs requis
        if (!name || !email || !subject || !message) {
            return NextResponse.json(
                { error: "Tous les champs sont requis" },
                { status: 400 }
            );
        }

        // Envoyer l'email via Resend
        const response = await resend.emails.send({
            from: "contact@kernoly.com", // Domaine vérifié dans Resend
            to: process.env.CONTACT_EMAIL || "contact@kernoly.com", // Adresse de réception
            replyTo: email, // Pour pouvoir répondre directement au visiteur
            subject: `[Kernoly Contact] ${subject}`,
            html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2>Nouveau message de contact</h2>
          <p><strong>Nom :</strong> ${name}</p>
          <p><strong>Email :</strong> ${email}</p>
          <p><strong>Sujet :</strong> ${subject}</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;" />
          <p><strong>Message :</strong></p>
          <p>${message.replace(/\n/g, "<br>")}</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;" />
          <p style="color: #999; font-size: 12px;">
            Répondez directement à ${email} pour contacter l'expéditeur.
          </p>
        </div>
      `,
        });

        // Vérifier si l'envoi a réussi
        if (response.error) {
            console.error("Erreur Resend:", response.error);
            return NextResponse.json(
                { error: "Erreur lors de l'envoi du message" },
                { status: 500 }
            );
        }

        // Succès — retourner l'ID d'email
        return NextResponse.json(
            { success: true, messageId: response.data?.id },
            { status: 200 }
        );
    } catch (error) {
        console.error("Erreur serveur:", error);
        return NextResponse.json(
            { error: "Erreur serveur interne" },
            { status: 500 }
        );
    }
}
