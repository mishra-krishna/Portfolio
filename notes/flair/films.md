# Film sources

The loops inside the name and the footer words (`site/assets/films.js`). Each is cut from a public-domain film on the Internet Archive, then turned to grey and boosted in contrast. It is re-encoded small (`ffmpeg … -vf "scale=720:-2,format=gray,eq=contrast=1.25" -c:v libx264 -crf 31`), and the page prints it in two tones of the word's own ink.

- `films/krishna.mp4` (the name): fingers on a Linotype keyboard. From *Typesetting: Linotype (Part I)*, 1960, Internet Archive `Typesett1960`, 7:29.2 to 7:33.6. Public domain (Prelinger Archives).
- `films/inference.mp4` (Inference): a row of operators plugging cords at a switchboard. From *The Town and the Telephone*, 1950, Bell System, Internet Archive `Townandt1950`, 2:20.2 to 2:28.5. Public domain (Prelinger Archives).
- `films/craft.mp4` (Craft): a rotary press with paper running through the cylinders. From *Printing*, 1947, Vocational Guidance Films, Internet Archive `Printing1947`, 5:54.2 to 5:58.7. Public domain (Prelinger Archives).
- `films/autonomy.mp4` (Autonomy): Eadweard Muybridge's *Sallie Gardner at a Gallop* (*The Horse in Motion*), 1878, Internet Archive `horseinmotion`, the whole loop. Public domain (published 1878).

## Contact-sheet frames

The four work frames on the homepage are single frames from the same films, run through `scripts/ink_plate.py --width 640 --lo 25 --hi 210` into `plates/work-<slug>.webp`.

- `call-platform`: an operator with a headset, *The Town and the Telephone*, 4:10.8.
- `unfinished-audit`: a man checking a printed sheet, *Printing*, 2:13.5.
- `reading-the-same-ad`: a newsstand wall of magazines, *Typesetting: Linotype*, 1:28.8.
- `redis-slots`: a row of operators at one board, *The Town and the Telephone*, 2:21.5.
