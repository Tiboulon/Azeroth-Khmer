# Azeroth Khmer

Apprendre le khmer du niveau A1 au niveau A2 en faisant monter un personnage de WoW Classic du niveau 1 au niveau 60. Les leçons sont des quêtes, les évaluations des combats d'élite, de donjon et de raid.

Version 0.4 : création de personnage (Alliance ou Horde, 8 classes), zone d'écriture en 7 chapitres (tutoriel du jeu), unités A1-0 à A1-3, élites, donjons de faction (Prison, Mortemines / Gouffre de Ragefeu, Kraal de Tranchebauge) et Cavernes des Lamentations, encadrés Humain / Orc, équipement et loot, révision des erreurs, studio d'enregistrement, sauvegarde par code de pierre de foyer, fonctionnement hors ligne.

## Mettre en ligne (GitHub Pages)

1. Crée le dépôt `Azeroth-Khmer` et dépose-y tout le contenu de ce dossier.
2. Dans *Settings → Pages*, choisis la branche `main` et le dossier `/ (root)`.
3. Ouvre l'adresse `https://<compte>.github.io/Azeroth-Khmer/` dans Safari, puis *Partager → Sur l'écran d'accueil*.

L'app doit être servie par un serveur web (GitHub Pages ou `python -m http.server`) : ouverte comme simple fichier, elle ne peut pas charger ses données.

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
index.html, css/, js/       moteur (aucune compilation, modifiable à la main)
data/units/a1-XX.json       une unité = lexique, quêtes, élite, donjon
data/wow/                   classes, objets, donjons
data/script.json            zone d'écriture (exercices générés)
data/translit.json          translittération (option désactivée par défaut)
audio/                      fichiers MP3 générés et leur manifeste
tools/gen_audio.py          génération de l'audio
```

## Types d'exercices

`c` QCM · `g` phrase à trou · `l` écoute · `num` nombres · `dlg` dialogue de PNJ · `p` paires · `o` ordre des mots · `t` saisie · `d` dictée · `s` tri · `e` mot fautif · `sy` assemblage de syllabe.

## Droits

Seuls les noms de lieux, de personnages et de boss viennent de World of Warcraft (© Blizzard Entertainment). Textes, icônes et visuels sont originaux. Polices sous licence SIL OFL (Kantumruy Pro, Moul, Cinzel). Icônes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), licence CC BY 3.0. Le référentiel suit la progression d'Édito A1 et A2 (Didier) sans en reproduire le contenu.
