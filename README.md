# seo-alt-checker

Skill [Claude Code](https://docs.claude.com/en/docs/claude-code) qui audite les balises image (`img`, `Image`) d'un projet web pour repérer les attributs `alt` manquants, vides, génériques ou basés sur le nom de fichier, puis interviewe l'utilisateur sur chaque photo pour rédiger un alt réellement descriptif — jamais deviné à partir du nom de fichier.

## Installation

```bash
git clone https://github.com/AlexisPennel/seo-alt-checker.git ~/.claude/skills/seo-alt-checker
```

## Utilisation

```
/seo-alt-checker
```

Ou en langage naturel : "audite les alt du site" / "corrige les attributs alt manquants".

## Ce que fait le skill

1. Scanne les fichiers `.astro`/`.jsx`/`.tsx`/`.js` du projet (`scripts/scan-images.mjs`) : alt manquant, vide, générique, = nom de fichier, ou trop long
2. Filtre les faux positifs (props transmises par un composant wrapper, `alt=""` décoratif volontaire)
3. Présente le rapport trié par fichier, traitable page par page
4. Interviewe l'utilisateur pour chaque image : ce qu'elle montre, son rôle (décorative/informative/lien), mot-clé cible éventuel
5. Rédige un alt conforme SEO/accessibilité (≤125 caractères, pas de "image de", pas de bourrage de mot-clé), validé par l'utilisateur avant écriture
6. Applique le fix dans le fichier source, sans toucher aux autres attributs

## Structure

```
SKILL.md                            — instructions du skill
scripts/scan-images.mjs             — scanner regex, zéro dépendance
references/alt-text-guidelines.md   — règles de rédaction, bons/mauvais exemples, faux positifs connus
```

---

Fait par [Alexis Pennel](https://github.com/AlexisPennel), développeur web freelance.
