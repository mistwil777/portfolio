# Gabarit vidéo portfolio — mode d'emploi

À lire en premier dans chaque nouvelle session vidéo. Tout ce qu'il faut est ici : ne pas réexplorer `atlas-video/` sauf pour s'inspirer d'une scène précise.

## Démarrer une vidéo
1. Copier ce dossier : `cp -r gabarit-video <projet>-video`, puis travailler dedans.
2. Prérequis : `storyboard.md` validé par Wilfried (histoire, répliques, scènes), musique choisie.

## Chaîne de production
| Étape | Fichier / commande | Note |
|---|---|---|
| Texte de la voix | `voix-off-tts.txt`, une réplique par ligne | écrire les noms propres comme ils se prononcent (« Atlasse ») |
| Voix + horaires | `TTS_PYTHON=<python avec edge-tts+truststore> python outils/voix.py` | voix Henri +4 % par défaut ; `--lignes 3,5` pour n'en refaire que certaines. Génère `assets/timing.js`, `assets/timing.json` et met à jour les durées de `index.html` |
| Scènes 3D | `assets/stations/*.js` (copier `exemple.js`), déclarées dans `assets/world.js` | se caler sur `S[k]` = début de la réplique k+1 ; caméra = liste `K` dans `world.js` |
| Photos réelles | `assets/images/*.webp` puis `await kit.photo(url, hauteur, {parent})` | une personne réelle : son accord est requis (acquis pour CNL Sourcing) |
| Bruitages | `cues.py` : `(scène, décalage, fichier, gain dB)` | relatifs aux répliques : ils suivent si la voix change |
| Musique | `assets/audio/musique.mp3` | morceau libre (Openverse) : noter le crédit CC BY |
| Mixage | `python outils/mix.py [--musique-db -10]` | la musique baisse sous la voix ; sortie -16 LUFS |
| Contrôle | `npx hyperframes check` puis `npx hyperframes snapshot . --at …` | une seule planche par étape |
| Rendu | `PRODUCER_PAGE_UNRESPONSIVE_TIMEOUT_MS=240000 npx hyperframes render . -o renders/v1.mp4 --workers 2` (en arrière-plan, ~4 min/90 s) | puis version web : `ffmpeg -i v1.mp4 -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k v1-web.mp4` |

## Briques disponibles (`assets/kit.js`)
`COUL` (fond, ia cyan, code ambre, qualite violet, memoire/acier, rouge, vert, encre) · `ramp lerp pulse easeOutBack clamp prng bruit` ·
`kit` : `M` (matériaux sol/graphite/acier/chrome/sombre/nacre), `neon(c, i)`, `add`, `groupe`, `additif`, `faisceau`, `sprite` (halo), `ecran(w,h,dessiner)` + `userData.maj(état)` (panneau canvas redessiné si l'état change), `cadreHolo`, `texte3D` (titre métal), `etincelles`, `poussiere`, `halo`, `degrade`, `photo`.
Post-traitement (`post.js`) piloté par le retour de `poseAt` : `seuil force exposition grain aberration vignette fondu`. `robot3d.js` : robot d'ATLAS, à n'utiliser que si l'histoire le demande.

## Règles
- Déterminisme : pas de `Math.random` (utiliser `prng`), tout dépend de `t`.
- Aucun code source ni lien vers le code à l'écran.
- Palette graphite / bleu acier + lumières vives par étape ; polices Big Shoulders Display, Work Sans, Libre Caslon Text.
- Économie : Sonnet par défaut, aperçus avant rendu, un seul rendu final après validation.

## Unicité (exigence de Wilfried, 2026-12-21)
Chaque vidéo de chaque projet doit être unique : **palette, décor, forme des éléments, post-traitement ET voix** différents des autres. Ne pas garder le sol graphite/bleu acier + néons + bloom de l'exemple. Voix : choisir une voix edge-tts française non encore utilisée (`--voix`). Déjà prises : ATLAS = Henri ; Argos = Vivienne (ciel étoilé or/indigo, sans sol réfléchissant, sans aberration chromatique). Surcharger `COUL` au début de `world.js` (cf. `argos-video/assets/world.js`).
