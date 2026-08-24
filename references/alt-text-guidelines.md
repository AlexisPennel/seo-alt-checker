# Règles alt text SEO — checklist de rédaction

## Format
- 1 phrase courte, descriptive, **125 caractères max** (limite lecteurs d'écran).
- Pas de préfixe "image de", "photo de", "illustration de" — le lecteur d'écran annonce déjà "image".
- Décrire ce qui est visible ET pertinent pour le contexte de la page (pas une description exhaustive de la photo).
- Pas de bourrage de mot-clé (keyword stuffing) — un mot-clé naturel max, seulement s'il correspond vraiment à ce qui est visible.
- Minuscule sauf noms propres, pas de point final.
- En français, cohérent avec le ton du site (voir `docs/brand.md` du projet si dispo).

## Cas particuliers
- **Image décorative** (fond, séparateur, pattern sans info) → `alt=""` (pas d'attribut manquant, une chaîne vide explicite) + idéalement `aria-hidden="true"` ou `role="presentation"`.
- **Image = lien/bouton** (ex: logo qui renvoie à l'accueil) → alt décrit la destination/action, pas juste l'image ("Retour à l'accueil — Alexis Pennel" pas "Logo").
- **Image contenant du texte** (bannière, capture) → l'alt doit reprendre le texte affiché s'il est informatif.
- **Photo de personne/client/équipe** → nom + contexte si pertinent ("Alexis Pennel, développeur web freelance, travaillant sur un écran de code").
- **Avant/après, capture produit** → décrire l'état montré et ce qu'il prouve.

## Mauvais alt fréquents (à corriger)
| Mauvais | Pourquoi | Bon exemple |
|---|---|---|
| `alt="image"` / `alt="photo"` | générique, aucune info | `alt="Interface du dashboard client montrant les statistiques de trafic mensuel"` |
| `alt="hero-image-final-v2"` | nom de fichier brut | décrire le contenu réel de l'image |
| `alt=""` sur image porteuse de sens | prive lecteurs d'écran et SEO d'info | rédiger un alt descriptif |
| alt de 300 caractères façon paragraphe | dilue le signal, mauvaise UX lecteur d'écran | condenser à l'essentiel, ≤125 caractères |
| `alt="mots clés, mots clés, mots clés"` | keyword stuffing, pénalisé par Google | phrase naturelle, un mot-clé pertinent max |

## Intégration mot-clé (si pertinent)
- N'ajouter un mot-clé que s'il décrit fidèlement l'image — jamais forcé.
- Utiliser `mcp__ubersuggest__keyword_suggestions` ou `mcp__ubersuggest__keyword_metrics` pour vérifier qu'un terme candidat a du volume de recherche avant de l'intégrer, seulement quand la page cible déjà ce mot-clé (voir `docs/seo.md` du projet).
- Ne jamais sacrifier la description réelle de l'image au profit du mot-clé.

## Faux positifs du scanner à ignorer
Le script `scan-images.mjs` est heuristique. Avant de proposer une correction, vérifier le contexte réel du code :
- `alt={alt}`, `alt={altText}` etc. = **prop transmise** depuis un composant wrapper (ex: `ResponsiveImage.astro`) — la vraie valeur est fixée par l'appelant, pas ici. Remonter à l'appel du composant pour juger.
- `alt=""` avec `aria-hidden="true"` ou image clairement décorative (fond, séparateur) = **correct**, ne pas signaler.
- `src` dynamique non résolu (variable, expression) — le scanner ne peut pas suivre la valeur ; demander le contexte à l'utilisateur si besoin.
