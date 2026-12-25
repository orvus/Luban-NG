# Relecture des 42 captures sous Linux

Révision `ad2ae3ff9151`, Electron 15.5.7 en français, rendu logiciel. Référence locale `bafc738c67c3-dirty` avant commit. Le seuil par canal vaut 16, avec un écart maximal de 0,1 % des pixels. Le rapport de comparaison a renvoyé un échec sur une vue. Les contrôles de présence et de lisibilité ciblés passent dans les 42 vues. [Analyse et extraits](../../visual-00g.md).

| Scénario | Vue | Taille | Pixels différents | Contrôle |
| --- | --- | --- | --- | --- |
| laser-flat | setup | 1440 × 900 | 0 | OK |
| laser-flat | setup | 1024 × 720 | 0 | OK |
| laser-flat | process | 1440 × 900 | 0 | OK |
| laser-flat | process | 1024 × 720 | 0 | OK |
| laser-flat | resume | 1440 × 900 | 0 | OK |
| laser-flat | resume | 1024 × 720 | 0 | OK |
| laser-flat | restored | 1440 × 900 | 0 | OK |
| laser-flat | restored | 1024 × 720 | 0 | OK |
| laser-flat | reopened | 1440 × 900 | 0 | OK |
| laser-flat | reopened | 1024 × 720 | 0 | OK |
| laser-rotary | setup | 1440 × 900 | 0 | OK |
| laser-rotary | setup | 1024 × 720 | 0 | OK |
| laser-rotary | error | 1440 × 900 | 0 | OK |
| laser-rotary | error | 1024 × 720 | 0 | OK |
| laser-rotary | process | 1440 × 900 | 0 | OK |
| laser-rotary | process | 1024 × 720 | 0 | OK |
| laser-rotary | resume | 1440 × 900 | 0 | OK |
| laser-rotary | resume | 1024 × 720 | 0 | OK |
| laser-rotary | restored | 1440 × 900 | 0 | OK |
| laser-rotary | restored | 1024 × 720 | 0 | OK |
| laser-rotary | reopened | 1440 × 900 | 0 | OK |
| laser-rotary | reopened | 1024 × 720 | 0 | OK |
| cnc-flat | setup | 1440 × 900 | 0 | OK |
| cnc-flat | setup | 1024 × 720 | 0 | OK |
| cnc-flat | process | 1440 × 900 | 0 | OK |
| cnc-flat | process | 1024 × 720 | 0 | OK |
| cnc-flat | resume | 1440 × 900 | 0 | OK |
| cnc-flat | resume | 1024 × 720 | 0 | OK |
| cnc-flat | restored | 1440 × 900 | 0 | OK |
| cnc-flat | restored | 1024 × 720 | 0 | OK |
| cnc-flat | reopened | 1440 × 900 | 0 | OK |
| cnc-flat | reopened | 1024 × 720 | 0 | OK |
| cnc-rotary | setup | 1440 × 900 | 0 | OK |
| cnc-rotary | setup | 1024 × 720 | 0 | OK |
| cnc-rotary | process | 1440 × 900 | 30552 | Seuil dépassé |
| cnc-rotary | process | 1024 × 720 | 0 | OK |
| cnc-rotary | resume | 1440 × 900 | 0 | OK |
| cnc-rotary | resume | 1024 × 720 | 0 | OK |
| cnc-rotary | restored | 1440 × 900 | 0 | OK |
| cnc-rotary | restored | 1024 × 720 | 0 | OK |
| cnc-rotary | reopened | 1440 × 900 | 0 | OK |
| cnc-rotary | reopened | 1024 × 720 | 0 | OK |
