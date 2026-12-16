# Plate sources

Every picture on the site comes from Wikimedia Commons. Each was processed into a one-ink mask with `scripts/ink_plate.py`. The page credits each one in a caption.

| File | Original | Date | Licence | Commons page |
|---|---|---|---|---|
| `plates/switchboard.webp` | "Telephone operating or switch-room, on Cortlandt St., Metropolitan Telephone and Telegraph Co.", *King's Handbook of New York City*, p. 218 | 1893 | Public domain | File:(King1893NYC) pg218 TELEPHONE OPERATING OR SWITCH-ROOM, METROPLOITAN TELEPHONE AND TELEGRAPH COMPANY.jpg |
| `plates/press.webp` | Applegath and Cowper's printing machine, *The Penny Magazine*, no. 509 | 1833 | Public domain | File:Penny Magazine 1833 509 Applegath and Cowper's Printing Machine.jpg |
| `plates/desk.webp` | *Man aan bureau* (man at a desk), wood engraving, Rijksmuseum RP-P-OB-33.991 | c. 1861 | CC0 | File:Man aan bureau, RP-P-OB-33.991.jpg |
| `plates/census.webp` | The electrical counting machines of the 1890 US census (Hollerith tabulators), cover engraving of *Scientific American* vol. 63 no. 9, artist not credited | 30 August 1890 | Public domain (US, published 1890) | Internet Archive `scientific-american-1890-08-30`, page n0 at 2400px |
| `plates/orion.webp` | Johannes Hevelius, *Orion*, plate for *Uranographia* (in *Prodromus Astronomiae*), hand-coloured engraving; Commons source credits raremaps.com | 1687 (published 1690) | Public domain | File:Johannes Hevelius -- Orion.jpg |
| `plates/fern.webp` | Henry Bradbury, *Polypodium phegopteris*, from *The Ferns of Great Britain and Ireland* (nature print), Cleveland Museum of Art 1993.45 | 1855–56 | CC0 | File:Henry Bradbury - Ferns of Great Britain and Ireland- Polypodium Phegopteris - 1993.45 - Cleveland Museum of Art.tif |

Commands used (the sources are the Commons thumbnails, 1920 px wide; the switch-room is the 1335 px original):

```
python scripts/ink_plate.py king1893.jpg switchboard.webp --width 1600 --crop 74,52,1282,764 --lo 25 --hi 200
python scripts/ink_plate.py press2.jpg   press.webp       --width 1100 --lo 45 --hi 210
python scripts/ink_plate.py desk1.jpg    desk.webp        --width 760  --crop 526,692,1396,1772 --lo 70 --hi 235
python scripts/ink_plate.py sa-1890-08-30-cover.jpg census.webp --width 1600 --crop 1230,2170,3120,3640 --lo 175 --hi 432
python scripts/ink_plate.py hevelius.jpg orion.webp      --width 1400 --crop 85,85,1835,1500 --lo 35 --hi 190
python scripts/ink_plate.py fern1.jpg    fern.webp        --width 900  --crop 90,150,1880,2600 --lo 25 --hi 140
```

The cover's pixel patch (the far end of the switch-room, as the machine read it) is generated from the plate itself:

```
python scripts/pixel_patch.py site/assets/plates/switchboard.webp 624,288,880,448 16 > templates/pixels-switchboard.html
```

Greyscale scans need thresholds on the scale of the distance (up to ~440): --lo 30 --hi 190 floods fine hatching solid.

Numbering on the page: 1 switch-room (cover), 2 census (work), 3 Orion (tools), 4 desk (hinge), 5 press (blog), 6 fern (Pi).
