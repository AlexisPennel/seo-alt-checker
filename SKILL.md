---
name: seo-alt-checker
description: Audite les balises image (img, Image) d'un projet web pour repérer les attributs alt manquants, vides, génériques ou basés sur le nom de fichier, puis interviewe l'utilisateur sur chaque photo pour rédiger un alt optimisé SEO et l'écrit dans le fichier source. Utiliser quand l'utilisateur demande d'auditer, vérifier, corriger ou générer les attributs alt / alt text des images du site, ou parle d'accessibilité/SEO des images.
---

# SEO Alt Checker

## Overview

Scanne les fichiers `.astro`/`.jsx`/`.tsx`/`.js` d'un projet à la recherche de balises `<img>`/`<Image>` avec un alt manquant, vide, générique ou = nom de fichier. Interviewe l'utilisateur photo par photo pour comprendre ce qu'elle montre, rédige un alt conforme aux règles SEO, applique le fix dans le fichier.

## Workflow

### 1. Scanner le projet

```
node "<chemin-du-skill>/scripts/scan-images.mjs" <racine_projet>
```

Par défaut scanne `.astro,.jsx,.tsx,.js`, exclut `node_modules,dist,.git,.astro,build`. Options : `--ext` et `--exclude` (listes séparées par virgule). Sortie : JSON, un objet par balise problématique (`issue`: `missing`/`empty`/`generic`/`filename`/`too_long`). Les alts déjà corrects (`ok`) ne sont pas listés.

### 2. Filtrer les faux positifs

Le scanner est une heuristique regex, pas un parseur. Avant de traiter un résultat, lire le fichier source autour de la ligne signalée et appliquer **references/alt-text-guidelines.md § Faux positifs** — notamment : props `alt={alt}` transmises par un composant wrapper, images décoratives `alt=""` volontaire avec `aria-hidden`. Ne pas proposer de fix dessus.

### 3. Regrouper et présenter le rapport

Présenter à l'utilisateur la liste triée par fichier : chemin, ligne, `src`, problème détecté. Pas besoin de tout traiter d'un coup — proposer de traiter par page/section si la liste est longue.

### 4. Interviewer pour chaque image à corriger

Pour chaque image retenue, poser (via `AskUserQuestion` si peu de questions, ou en discussion libre) :
- Que montre la photo concrètement ? (sujet, action, contexte)
- Rôle sur la page : décorative, informative, cliquable/lien, contient du texte ?
- Un mot-clé cible existe pour cette page ? (vérifier `docs/seo.md` du projet si présent avant de demander)

Ne pas deviner le contenu d'une image à partir du nom de fichier — toujours demander, sauf si le fichier image est lisible directement (alors le décrire et faire valider par l'utilisateur plutôt que d'interroger à l'aveugle).

### 5. Rédiger l'alt

Appliquer **references/alt-text-guidelines.md** : concis, descriptif, ≤125 caractères, pas de "image de", pas de bourrage de mot-clé. Si l'utilisateur a donné un mot-clé cible, vérifier sa pertinence et son volume avec `mcp__ubersuggest__keyword_metrics` ou `mcp__ubersuggest__keyword_suggestions` avant de l'intégrer — uniquement si l'appel MCP Ubersuggest est disponible dans la session ; sinon proposer l'alt sans validation de volume et le signaler à l'utilisateur.

Proposer l'alt rédigé à l'utilisateur pour validation avant d'écrire.

### 6. Appliquer le fix

Une fois validé, éditer le fichier source (Edit tool) pour poser/remplacer l'attribut `alt`. Ne jamais toucher à d'autres attributs de la balise. Si l'alt vient d'une prop transmise par un composant parent, éditer l'appel du composant, pas le wrapper.

## Resources

- **scripts/scan-images.mjs** — scanner Node, zéro dépendance, détecte les alts problématiques par regex.
- **references/alt-text-guidelines.md** — règles de rédaction SEO/accessibilité, tableau bons/mauvais exemples, cas particuliers (décoratif, lien, texte dans l'image), liste des faux positifs connus du scanner.
