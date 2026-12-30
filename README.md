# Azeroth Khmer

Apprendre le khmer du niveau A1 au niveau A2 en faisant monter un personnage de WoW Classic du niveau 1 au niveau 60. Les leçons sont des quêtes, les évaluations des combats d'élite, de donjon et de raid.

Leçons d'écriture (alphabet complet), unités A1-0 à A1-9, 48 quêtes-tâches (approche actionnelle), élites, 11 donjons, champs de bataille, Bastion et recrues, équipement façon WoW, studio d'enregistrement, sauvegarde par code de pierre de foyer, fonctionnement hors ligne. Historique des versions : [CHANGELOG.md](CHANGELOG.md).

## Mettre en ligne (GitHub Pages)

1. Crée le dépôt `Azeroth-Khmer` et dépose-y tout le contenu de ce dossier.
2. Dans *Settings → Pages*, choisis la branche `main` et le dossier `/ (root)`.
3. Ouvre l'adresse `https://<compte>.github.io/Azeroth-Khmer/` dans Safari, puis *Partager → Sur l'écran d'accueil*.

L'app doit être servie par un serveur web (GitHub Pages ou `python -m http.server`) : ouverte comme simple fichier, elle ne peut pas charger ses données.

## Publier une mise à jour

1. Ajoute l'entrée de la nouvelle version en tête de `data/changelog.json` (`v`, `date`, `title`, `items`).
2. Lance `python tools/changelog.py` : il régénère `CHANGELOG.md` et met la version du service worker (`sw.js`) à jour.
3. Lance `node tools/build.mjs` (une fois avant, `npm i --no-save esbuild@0.28.2`) : il prépare `dist/` et la liste de `sw.js`. Si tu l'oublies, GitHub le fait à ta place après l'envoi (`.github/workflows/build.yml`).
4. Publie (commit + push). L'app s'ouvre depuis le téléphone, télécharge la nouvelle version derrière et la propose. Ensuite, l'app affiche une fois les nouveautés (Options → Nouveautés pour tout l'historique).

## Générer l'audio

Les voix neuronales khmères de Microsoft (Sreymom et Piseth) sont utilisées sans compte, via le module `edge-tts`.

1. Installe Python depuis python.org (coche « Add Python to PATH »).
2. Dans le dossier du dépôt :
   ```
   pip install edge-tts
   python tools/gen_audio.py
   ```
3. Le script crée les fichiers `audio/*.mp3` et met à jour `audio/manifest.json`. Il ne génère que ce qui manque : relance-le après chaque nouvelle unité.
4. Publie (commit + push).

Un mot mal prononcé se régénère avec `python tools/gen_audio.py --force "texte khmer"`. Avec une clé Azure Speech, ajoute `--azure` (voir l'en-tête du script).

## Structure

```
index.html, css/, js/       moteur (sur http://localhost, lu tel quel : rien à construire pour travailler)
dist/                       version servie en ligne, construite par tools/build.mjs : ne pas modifier à la main
data/units/a1-XX.json       une unité = lexique, quêtes, élite, donjon
data/wow/                   classes, objets, donjons
data/script.json            zone d'écriture (exercices générés)
data/grammar.json           points de grammaire (fiches du grimoire, une par quête qui introduit une structure)
data/translit.json          translittération (option désactivée par défaut)
audio/                      fichiers MP3 générés et leur manifeste
tools/gen_audio.py          génération de l'audio
data/changelog.json         journal des mises à jour (source de CHANGELOG.md)
tools/changelog.py          régénère CHANGELOG.md et la version de sw.js
tools/build.mjs             construit dist/ et la liste des fichiers de sw.js
tools/check_data.py         contrôle les données avant une mise en ligne (classements, ៗ, textes khmers)
```

## Types d'exercices

`c` QCM · `g` phrase à trou · `l` écoute · `num` nombres · `dlg` dialogue de PNJ · `p` paires · `o` ordre des mots · `t` saisie · `d` dictée · `s` tri · `e` mot fautif · `sy` assemblage de syllabe.

## Droits

Seuls les noms de lieux, de personnages et de boss viennent de World of Warcraft (© Blizzard Entertainment). Textes, icônes et visuels sont originaux. Polices sous licence SIL OFL (Kantumruy Pro, Battambang, Almendra, Cinzel). Icônes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), licence CC BY 3.0. Le référentiel suit la progression d'Édito A1 et A2 (Didier) sans en reproduire le contenu.

## Relecture du khmer

`relecture.html` : page à part, ouverte à plusieurs relecteurs du khmer, en français ou en anglais, sans compte. Les textes sont rangés en 15 sujets par `python3 tools/relecture.py`, à relancer après tout changement de texte. Traductions anglaises : `tools/relecture_en.json` (sens français → anglais). Les remarques partent dans un tableau Google par le script `tools/relecture_sheet/Code.gs`, dont l'adresse se met dans `LINK`, en haut de la page ; sans adresse, elles partent par message.

Translittérations (`data/translit.json`) : une partie est dérivée du lexique de prononciation khmer de Google ([language-resources](https://github.com/google/language-resources), CC BY 4.0), adaptée au système de l'app.
