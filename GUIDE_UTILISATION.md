# 📘 Guide d'Utilisation - Platforme de Blog IA & Optimisation de Vie

Bienvenue sur la plateforme **OptimizedLife AI** ! Ce guide complet vous explique en détail comment utiliser, configurer et administrer l'ensemble de votre application (portail public, espace d'administration, générateur d'articles par IA et suivi analytique).

---

## 🌐 1. Le Portail Public (Expérience Visiteur)

L'interface publique a été conçue pour offrir une expérience premium, fluide et hautement optimisée pour le référencement (SEO).

### 🔍 Recherche et Filtrage Dynamique
* **Recherche Textuelle** : Permet aux lecteurs de trouver des stratégies spécifiques en tapant des mots-clés dans la barre de recherche (ex: *Zapier, productivité, prompt*).
* **Chips de Catégories** : Permettent de filtrer les articles instantanément par thématique (ex: *AI Productivity*, *Money-Making*, *Learning Optimization*).
* **Article à la Une (Featured)** : Le dernier article publié correspondant aux filtres est mis en avant avec une grande image de couverture, une description détaillée et le temps de lecture estimé.

### 📄 Pages de Lecture des Blueprints (Articles)
Chaque article est un plan d'action ("blueprint") hautement interactif :
* **Barre de Progression** : Une fine ligne dégradée animée apparaît en haut de l'écran lors du défilement pour indiquer la progression de la lecture.
* **Intégration FAQ** : En bas de l'article, des questions-réponses interactives (accordéons) apportent des réponses claires aux questions fréquentes.
* **Partage Facile** : Le bouton **Partager le Blueprint** permet de copier instantanément l'URL de l'article dans le presse-papiers pour le diffuser.
* **Analytics Passifs** : Un tracker enregistre de manière anonyme la durée de lecture réelle et le nombre de sessions pour mesurer l'engagement.

---

## 🔐 2. Le Portail Administration (`/admin`)

C'est l'espace privé de gestion de votre plateforme. Pour y accéder, cliquez sur le bouton **Admin Portal** dans la barre de navigation ou rendez-vous sur `/admin/dashboard`.

### 🔑 Connexion et Sécurité
1. Entrez l'adresse e-mail et le mot de passe configurés dans votre console d'authentification **Supabase**.
2. Une fois connecté, un cookie sécurisé (JWT via `@supabase/ssr`) maintient votre session active.
3. Toutes les routes d'administration sont protégées côté serveur : un utilisateur non connecté ou n'ayant pas le rôle `admin`/`editor` sera automatiquement redirigé vers la page de connexion.

### 📊 Tableau de Bord (Dashboard)
Le tableau de bord centralise la performance de votre blog :
* **Visuels Analytiques** : Graphiques d'évolution des vues, durée moyenne de session et taux de rebond.
* **Classement des Articles** : Liste des blueprints ayant généré le plus de trafic et le meilleur temps de lecture.
* **Statistiques Globales** : Total des articles publiés, brouillons en cours et articles planifiés.

### ✍️ Gestion des Articles (`/admin/posts`)
Vous pouvez créer, éditer, planifier ou supprimer des articles :
* **Statuts de Publication** :
  * `Brouillon (Draft)` : Visible uniquement par l'équipe d'édition dans le portail admin.
  * `Planifié (Scheduled)` : Devient automatiquement public à une date et heure précises (TIMESTAMPTZ).
  * `Publié (Published)` : En ligne immédiatement et référencé sur la page d'accueil et le sitemap.
* **Éditeur Markdown Rich Text** : Rédigez vos articles en Markdown standard. L'application convertit automatiquement vos titres (`##`), listes, citations (`>`) et blocs de code (` ``` `) en HTML moderne et stylisé.
* **Configuration SEO** : Chaque article dispose de champs spécifiques pour le méta-titre, la méta-description et une liste de mots-clés SEO.

### 📂 Gestion des Catégories (`/admin/categories`)
Créez ou modifiez des catégories thématiques :
* **Nom & Slug** : Identifiants URL uniques.
* **Couleur Tailored** : Choisissez parmi des palettes prédéfinies (Emerald, Amber, Indigo, Zinc) pour une identité visuelle harmonieuse.
* **Icône Lucide** : Associez une icône système pertinente (ex: `Cpu` pour la technologie, `Coins` pour la finance, `GraduationCap` pour l'apprentissage).

### 🤖 3. Le Générateur d'Articles par IA (`/admin/generator`)

Cet outil exclusif utilise la puissance de l'IA (OpenAI GPT-4o ou modèle équivalent) pour rédiger en quelques secondes des articles complets, captivants et structurés pour le SEO.

#### 💡 Comment générer un article parfait :
1. **Sujet & Angle** : Entrez le thème principal (ex: *"Comment automatiser son calendrier professionnel avec l'IA"*).
2. **Sélection de la Catégorie** : Choisissez la thématique dans laquelle classer l'article.
3. **Mots-clés SEO Cibles** : Indiquez les expressions sur lesquelles vous souhaitez vous positionner sur Google (ex: *automatisation calendrier, ChatGPT productivité*).
4. **Structure & FAQ** : Indiquez le nombre de sections souhaitées et si vous souhaitez inclure une section FAQ.
5. **Génération** : Cliquez sur **Générer le Blueprint**. L'IA va créer :
   * Un titre percutant.
   * Une méta-description optimisée pour le taux de clic sur Google.
   * L'article complet structuré en Markdown avec des cas pratiques.
   * Des questions fréquentes (FAQ) adaptées.
6. **Relecture et Publication** : Vous pouvez modifier le texte généré directement dans l'éditeur avant d'enregistrer le brouillon ou de le publier immédiatement.

---

## 🛠️ 4. Installation Initiale & Déploiement

Pour déployer la plateforme en production ou en local, suivez ces étapes :

### 1. Configuration de la Base de Données Supabase
1. Créez un projet gratuit ou payant sur [Supabase](https://supabase.com).
2. Ouvrez l'**Éditeur SQL** (*SQL Editor*) dans votre tableau de bord Supabase.
3. Copiez le contenu du fichier [supabase_schema.sql](file:///c:/Users/KScodeur/Documents/SAAS/blog_ai_life_optimization/supabase_schema.sql) du projet, collez-le et cliquez sur **Run**.
   * *Cela configurera les tables `profiles`, `categories`, `posts`, `analytics_events`, activera la sécurité RLS (Row Level Security), insérera les catégories par défaut et déploiera la fonction de compteur de vues.*

### 2. Variables d'Environnement (`.env`)
Créez un fichier `.env.local` (ou configurez vos variables sur Vercel/Netlify) :
```env
# Supabase API (Portail public + Admin)
NEXT_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anonyme-publique

# Supabase Service Role Key (Bypass de la sécurité RLS pour l'administration sécurisée)
SUPABASE_SERVICE_ROLE_KEY=votre-cle-service-role-privee

# Moteur d'IA (OpenAI GPT-4o)
OPENAI_API_KEY=sk-proj-votre-cle-api-openai

# Configuration du site (SEO et Sitemap)
NEXT_PUBLIC_SITE_URL=https://votre-domaine.com
```

### 3. Planification Automatique des Publications (Cron Job)
Pour que les articles au statut `scheduled` (planifiés) passent automatiquement à l'état `published` à l'heure dite :
1. Créez un Cron Job sur une plateforme tierce (comme *Vercel Crons*, *Cron-Job.org* ou *EasyCron*).
2. Configurez-le pour effectuer une requête **GET** ou **POST** toutes les heures sur :
   `https://votre-domaine.com/api/cron/publish`
3. Sécurisez la requête en ajoutant un en-tête d'autorisation ou un secret d'environnement (voir la configuration dans `app/api/cron/publish/route.ts`).

---

## 📈 5. Bonnes Pratiques pour le Référencement (SEO)

* **Images de Couverture** : Utilisez des images légères (format WebP) hébergées sur un CDN ou sur le stockage de Supabase pour conserver un temps de chargement ultra-rapide.
* **Méta-Descriptions** : Rédigez des descriptions accrocheuses de moins de 160 caractères. Le générateur d'IA le fait automatiquement, mais vous pouvez les peaufiner.
* **Sitemap automatique** : L'adresse `/sitemap.ts` génère automatiquement un fichier XML contenant les nouvelles URLs de vos articles à chaque fois que vous publiez. Soumettez cette URL dans votre **Google Search Console** !
