# Déploiement sur Infomaniak : dev.gabrielferrara-3dpro.ch

Version de développement en ligne, protégée par mot de passe, sur l'hébergement Web de Gabriel.
L'hébergement Web d'Infomaniak comprend **un seul site Node.js** : le jour de la mise en production,
on rattachera `gabrielferrara-3dpro.ch` à ce même site au lieu d'en créer un deuxième.

Le nouveau site utilise une **copie** de la base de l'ancien site PHP, qui deviendra la base de production.
L'ancien site et sa base ne sont pas touchés.

## 1. Base de données : copier l'existante dans une nouvelle

1. phpMyAdmin → l'ancienne base → Exporter → SQL (structure **et** données). Vérifier que le fichier n'est pas vide
   et le garder hors du serveur : c'est aussi la sauvegarde. Il contient des données de clients : ne jamais le mettre dans Git.
2. Télécharger aussi les fichiers de l'ancien site par SFTP (code et dossier `uploads`).
3. Manager → Bases de données : créer une nouvelle base MariaDB et un utilisateur qui n'a accès qu'à elle.
4. phpMyAdmin → la **nouvelle** base → Importer le fichier exporté.
5. Noter l'hôte, le nom de la nouvelle base, l'utilisateur et le mot de passe.
   🔐 À enregistrer dans Proton Pass.

## 2. Site Node.js (Manager → Hébergement → Ajouter → Projet avec technologies avancées → Node.js)

1. Version de Node.js : 24.15 ou plus récente (à défaut 22.22.3 ou plus). Nuxt refuse les versions plus anciennes.
2. Domaine : sous-domaine `dev` de `gabrielferrara-3dpro.ch`.
3. Méthode personnalisée (pas le projet d'exemple).
4. Activer le certificat SSL (Let's Encrypt) depuis le tableau de bord du site.

## 3. Code (SSH)

**Avant de cloner : tout commiter et pousser**, surtout `server/middleware/site-access.ts`.
Sans ce fichier, la dev serait en ligne sans mot de passe.

Activer l'accès SSH sur l'hébergement, puis se connecter et aller dans le dossier du site.

1. Créer une clé de déploiement (lecture seule) pour le dépôt GitHub :
   ```bash
   ssh-keygen -t ed25519 -C "infomaniak-gabriel-dev" -f ~/.ssh/github_gabriel3dpro -N ""
   cat ~/.ssh/github_gabriel3dpro.pub
   ```
   Coller la clé publique dans GitHub → dépôt `Gabriel3DPro` → Settings → Deploy keys (sans droit d'écriture).
   Ajouter dans `~/.ssh/config` :
   ```
   Host github.com
     IdentityFile ~/.ssh/github_gabriel3dpro
   ```
2. Cloner le dépôt dans le dossier du site :
   ```bash
   git clone git@github.com:colin-reist/Gabriel3DPro.git .
   ```
3. Créer le dossier des fichiers envoyés, **hors du code** (il ne doit pas être effacé par un `git pull`) :
   ```bash
   mkdir -p ~/gabriel-dev-data/uploads
   echo ~/gabriel-dev-data/uploads   # chemin absolu à mettre dans NUXT_UPLOAD_DIR
   ```

## 4. Fichier `gabriel-3dpro/.env` sur le serveur

Jamais commité (il est dans `.gitignore`). Modèle complet : `.env.example`.

```bash
NUXT_DATABASE_URL=mysql://UTILISATEUR:MOT_DE_PASSE@HOTE:3306/NOM_DE_LA_BASE
NUXT_APP_SECRET=   # clé des sessions de l'admin : openssl rand -hex 32
NUXT_SITE_URL=https://new.gabrielferrara-3dpro.ch   # liens des e-mails
NUXT_UPLOAD_DIR=/chemin/absolu/gabriel-dev-data/uploads
NUXT_SITE_ACCESS_USER=gabriel
NUXT_SITE_ACCESS_PASSWORD=   # mot de passe demandé par le navigateur pour voir la dev
# E-mails : laisser vide au début (ils sont alors écrits dans la console)
NUXT_SMTP_HOST=
NUXT_SMTP_PORT=465
NUXT_SMTP_USER=
NUXT_SMTP_PASS=
NUXT_SMTP_FROM=
```

🔐 À enregistrer dans Proton Pass : mot de passe de la base, `NUXT_APP_SECRET`, `NUXT_SITE_ACCESS_PASSWORD`.

## 5. Réglages Node.js du site (tableau de bord du site → Paramètres avancés → Node.js)

| Réglage | Valeur |
|---|---|
| Commande de build | `git pull --ff-only && cd gabriel-3dpro && npm ci && npm run build` |
| Commande d'exécution | `node --env-file=gabriel-3dpro/.env gabriel-3dpro/.output/server/index.mjs` |
| Port d'écoute | `3000` |

⚠️ Sans `git pull`, Infomaniak reconstruit toujours l'ancien code, sans aucune erreur.

Redémarrer le site après chaque changement de réglage.

## 6. Données (une seule fois, après la copie)

Dans phpMyAdmin, ouvrir la **nouvelle** base et importer **uniquement** ces trois scripts de `server/database/init/`, dans l'ordre :

1. `01-extension.sql`
2. `05-demandes-sur-mesure.sql`
3. `06-commandes.sql`

⛔ **Ne jamais lancer `00`, `02`, `03` ni `04` ici** : `00` est l'ancien schéma, les autres sont des données de démo
qui se mélangeraient aux vraies données. Ne pas copier non plus les photos et modèles de démo.

Les commandes et modifications faites sur l'ancien site après la copie restent dans l'ancienne base :
les vérifier et les reprendre le jour de la bascule.

Créer le compte admin :

```bash
npm run admin:create
```

## 7. Mettre à jour la dev

Pousser sur `main`, puis dans le tableau de bord du site : relancer la construction et redémarrer.
La commande de construction fait le `git pull`, installe exactement le `package-lock.json` (`npm ci`) et compile.

## 8. Remplacer l'ancien site (gabrielferrara-3dpro.ch)

Rien n'est supprimé : l'ancien site est déplacé sur `ancien.gabrielferrara-3dpro.ch`, ce qui permet de revenir en arrière.
Ne jamais supprimer le domaine ni sa zone DNS.

1. **Sauvegarder** l'ancienne base, la nouvelle, et les fichiers de l'ancien site.
2. **Préparer** : masquer les produits de test, noter les commandes arrivées sur l'ancien site depuis la copie de la base.
3. **Ancien site** → Domaines : ajouter `ancien.gabrielferrara-3dpro.ch` (avec SSL), le définir comme domaine principal,
   puis délier `gabrielferrara-3dpro.ch` et `www`.
4. **Nouveau site** → Domaines : ajouter `gabrielferrara-3dpro.ch` avec `www`, mise à jour DNS et SSL cochées,
   puis le définir comme domaine principal.
5. **`.env`** : `NUXT_SITE_URL=https://gabrielferrara-3dpro.ch`, `NUXT_SITE_INDEXABLE=true`, `NUXT_SMTP_…` remplis,
   pas de `NUXT_SITE_ACCESS_PASSWORD`. Redémarrer.
   Avec `NUXT_SITE_INDEXABLE=true`, les commandes restent bloquées tant que les CGV sont vides.
6. **Vérifier** : accueil, `www`, `/admin`, `/robots.txt`, `/sitemap.xml`, puis une commande test avec les **deux** e-mails.
7. **Délier `new.gabrielferrara-3dpro.ch`** quand tout marche.

Retour en arrière : faire les étapes 3 et 4 dans l'autre sens.

## En cas de problème

- Site qui ne démarre pas : console d'exécution du site dans le Manager.
- Erreur 500 « NUXT_DATABASE_URL n'est pas configurée » : `.env` absent ou mal placé (il doit être dans `gabriel-3dpro/`).
- Photos introuvables : vérifier `NUXT_UPLOAD_DIR` (chemin absolu) et les droits du dossier.
