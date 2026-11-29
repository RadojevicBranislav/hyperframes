# Stil: "AI inženjer / tamni studio" — analiza (Nick Saraev)

Izvor: `Downloads/How The #1 AI Engineer in The World Actually Uses AI - Nick Saraev (1080p).mp4`
1920x1080, 30 fps, 5:23 (9688 frejmova). Referentni kadrovi: `RULES/nick-saraev-ref/`.

## 1. Suština

Neprekidan govor, a slika stalno **dokazuje** ono što se upravo izgovara: pravi screenshot, pravi snimak ili
crno-bela animacija. Govornik skoro nikad ne nestaje: ili je preko celog ekrana, ili je mali prozor desno.
Nema titlova, emojija, boja brenda ni stikera.

## 2. Četiri tipa kadra

| Tip | Šta je                                           | Kadrova | Trajanje | Udeo   | Medijana | Raspon     |
| --- | ------------------------------------------------ | ------- | -------- | ------ | -------- | ---------- |
| A   | Govornik preko celog ekrana                      | 6       | 37 s     | 11.5 % | 5.7 s    | 1.5–14.8 s |
| B   | Snimak (klip o osobi o kojoj se priča) u kartici | 12      | 57 s     | 17.5 % | 4.3 s    | 2.4–7.3 s  |
| C   | Web dokaz u "browser" kartici                    | 16      | 112 s    | 34.6 % | 5.6 s    | 3.4–19.4 s |
| D   | Crno-bela animacija                              | 15      | 117 s    | 36.3 % | 6.8 s    | 3.6–24.5 s |

49 segmenata, prosek 6.6 s, medijana 5.7 s. (Podela je ručna, sa kontaktnih listova na 2 fps; granice ±0.3 s.
Promena stranice unutar istog segmenta nije brojana posebno.)

A se koristi samo za: hook (0.0–1.5), prelaze između poglavlja, lično mišljenje i kraj (poslednjih 15 s).

## 3. Layout (px na 1920x1080)

**Pozadina (B, C, D):** skoro crna sa blagim sjajem gore po sredini: `#1f1f1f` (y=200) → `#191919` (sredina) →
`#141414` (dole), ivice `#101013`–`#151619`.

**PiP govornik:** x 1721, y 387, **182×305** (uspravan), desna margina 17, vertikalno centriran, radius ~14,
meka senka. Stoji **potpuno mirno** i ne učestvuje u prelazima. Isti snimak kao A, isečen na lice + mikrofon.
Nema ga samo u full-screen sekvenci globus → mapa → 12 mapa (151.1–175.6 s).
Zumirana kartica sme da prođe ispod njega.

**Browser kartica (C):** start ≈1238×696, centar x≈870 (pomereno levo zbog PiP-a). Na vrhu tamna traka (~58 px)
sa 3 siva kružića i poljem sa **pravim URL-om**. Stranica je prigušena (bela ≈ `#dedede`/`#d6d6d3`), radius ~20,
meka senka. Sadržaj je očišćen: bez reklama i sidebara.

**Kartica sa snimkom (B):** ≈1330–1400 px širine, centar x≈892, y≈540, radius ~14, senka.

## 4. Pokret

### Web kartica

1. Ulazi mala (1.00×) i stoji ~0.45 s (14 frejmova).
2. Zum **1.00 → ~1.30×** za 1.6–2.6 s, ease-in-out, ka redu koji će biti podvučen (konačno ≈1610×905).
3. Posle toga miruje. Po potrebi se stranica unutar kartice skroluje do pasusa.

### Podvlačenje (potpis stila)

- Crna linija ~5 px, zaobljeni krajevi, par px ispod slova.
- Crta se sleva nadesno (~540 px za ~0.4 s), nastavlja u sledeći red i **ostaje**.
- Podvlači se samo fraza koja se upravo izgovara; duži citat se podvlači u delovima tokom 8–10 s.
- Na dijagramu: ručno crtane elipse oko reči, jedna po jedna.

### Snimak

Spor push-in unutar svog segmenta: +5 % do +11 % (npr. 1330→1483 px za 3.5 s; 1398→1468 px za 5.5 s).

### Prelazi

Dve vrste, bez fade-a, dissolve-a i zum prelaza:

- **Tvrdi rez** (većina; svi ulasci/izlasci govornika preko celog ekrana).
- **Whip sa motion blur-om** (16 mesta): ~0.35–0.45 s. Stari sadržaj ubrzava i izleće (~5 frejmova),
  novi uleće i usporava (~5 frejmova), blur kao niz "duhova" u smeru kretanja. Najčešće vodoravno
  (izlaz ulevo, ulaz zdesna), ponekad dijagonalno sa ~0.17 s prazne pozadine (22.6–23.0).
  Pozadina i PiP stoje.
- Whip mesta (16, s): 22.7, 26.2, 40.7, 49.4, 60.0, 72.9, 93.3, 106.6, 129.8, 140.1, 147.7, 196.9, 209.7, 232.7,
  252.7, 276.2.

## 5. Animacije (tip D)

**Pravila**

- Samo crna, bela i sive. **Jedan beli element = poenta**; ostalo se priguši na ~35 %.
- Naslov: uzak elegantan serif (izgleda kao _Instrument Serif_), ~56 px, bela, x≈160, y≈115–165.
- Podnaslov: sans (izgleda kao _Manrope_), ~24 px, siva `#9a9a9a`. Fajlovi/ključevi u monospace-u.
- Veliki brojevi u istom serifu, uvek **odbrojavaju** (0→16,200; 709×→1,000×).
- Izmišljen prikaz je označen sa "Illustration" (ili "Illustration · no real names").
- Elementi ulaze jedan po jedan, u trenutku kad se pomenu (razmak ~0.2–0.4 s u brzim nabrajanjima):
  padne objekat (blur + fade), pa se pojavi linija i labela.
- Cela scena sporo "diše": push-in nekoliko %, 3D objekti se blago rotiraju.
- Dve forme: **slobodna scena** (3D objekti na pozadini) i **panel** (tamna kartica ≈1475×545, x 153, y 266,
  ispuna `#1c1c1c`→`#262626`, ivica 1 px, radius ~14, velika senka).

**Katalog scena**
| t (s) | Scena | Metafora / mehanika |
|---|---|---|
| 26–31 | Slider Low→Max | klizač stane na "Medium" |
| 32–40 | 4 prekidača (3D) | gase se jedan po jedan, brojač "N of 4 on" |
| 49–56 | STE dijagram | crvene reči zaokružene rukom |
| 60–67 | Kamenčići | slaganje zahteva, "one more" ruši kulu |
| 67–73 | Prompt fajl | kucanje u `{{placeholder}}`, brojač 1/4→4/4, protivrečni redovi blede |
| 79–83 | Subagenti | kuglice lete lukovima do 3 kocke, kocke pobele |
| 106–110 | 1,000× | veliki kvadrat prema tačkici + brojač |
| 130–136 | Tabela benchmarka | redovi ulaze, zatim uokvirena jedna kolona |
| 140–147 | Ledeni breg | vrh, pa se otkriva ispod vode, labele |
| 151–175 | Globus → mapa → 12 mapa | 3D globus, tačke se pune uz brojač, mreža, istaknuta zadnja |
| 197–202 | Levak | 43M → 40,000 → 6,454 |
| 210–218 | Klikeri | 3D staza razvrstava u 4 cevi sa brojačima |
| 233–239 | Stablo delegiranja | linije se crtaju, pa 5 čvorova |
| 253–261 | Drvo | granaju se krošnje, jedna pobeli |
| 269–276 | Stablo fajlova | fajlovi se dodaju, oznaka "new", brojač |
| 301–306 | Slojevi (stack) | ploče padaju jedna na drugu |

## 6. Govornik (tip A)

Siva studijska pozadina sa mekim padom svetla, mikrofon u kadru, prugasta majica, kadar od grudi.
Statična kamera; u pregledanim segmentima nisam našao punch-in zumove niti grafiku preko lica.

## 7. Zvuk

- Integrisano **-14.8 LUFS**, LRA 5.1 LU, true peak +0.1 dBFS.
- Govor skoro bez pauza: samo 5 pauza ≥0.25 s ispod -40 dB u celom videu.
- Glas je praktično mono. U tihim mestima nivo pada i do -75 dBFS, pa nema stalne muzičke podloge.
- Zvuk **nisam slušao**: tihe efekte ispod glasa (whoosh, klik) ne mogu ni potvrditi ni isključiti.

## 7a. Sinhronizacija sa govorom (Whisper small.en)

- 1072 reči, **~200 reči u minutu**.
- **Rez pada tik pred reč:** sledeća reč počinje medijanski ~0.1 s od reza, najčešće posle njega.
  Pravilo: rez 2–5 frejmova pre prve reči nove misli, i usred rečenice.
- **Podvlačenje** kreće kad se fraza izgovara ili do ~1 s ranije ("vibe coding" ~0.0 s, "Anthropic" ~+0.2 s,
  "cyber" i "Don't make any mistakes" ~1 s ranije).
- Nova slika dolazi na novu tvrdnju, ime, broj ili primer, ne na fiksni interval.

## 7b. Struktura scenarija

| t         | Deo                                                                                 | Slika                               |
| --------- | ----------------------------------------------------------------------------------- | ----------------------------------- |
| 0–22 s    | Hook: ko je osoba i zašto je slušati (kredibilitet u nizu), "ja, na primer, slušam" | A 1.5 s, pa brzo B/C                |
| 22–44 s   | Savet 1: alat, model, effort; pravilo "ne dira kod"                                 | tweet → slider → prekidači          |
| 44–60 s   | Savet 2: pojednostavljen engleski                                                   | tweet → STE dijagram                |
| 60–93 s   | Savet 3: kraći promptovi + 2 primera                                                | kamenčići → prompt → HN → subagenti |
| 93–116 s  | Savet 4: slika umesto teksta                                                        | tweet → 1,000×                      |
| 116–148 s | Savet 5: ne veruje benchmarkovima                                                   | HN → Epoch → tabela → ledeni breg   |
| 148–183 s | Priča/test "land or water" (vizuelni vrhunac)                                       | globus → mapa, bez PiP-a            |
| 183–210 s | Savet 6: popravi što te nervira (HackerTube)                                        | blog → A → levak                    |
| 210–239 s | Savet 7: filteri i delegiranje                                                      | klikeri → dokumentacija → stablo    |
| 239–276 s | Savet 8: deli podatke i prompt, ne aplikaciju                                       | drvo → A → fajlovi                  |
| 276–308 s | Savet 9: pristojan prema Claude-u (humor)                                           | tweet → A → stack                   |
| 308–323 s | CTA: komentar, pretplata, pozdrav                                                   | samo A                              |

Obrazac po savetu: **tvrdnja → izvor (screenshot) → objašnjenje (animacija) → čovek u pitanju (klip)**.

## 8. Recept za HyperFrames

- Kompozicija 1920×1080 @30. Slojevi: `bg` (stalan) → `stage` (B/C/D, menja se) → `pip` (stalan, preko svega)
  → `speakerFull` (A, preko svega). Audio je jedna neprekidna traka govornika.
- Komponente: `BrowserCard(url, screenshot, focusRect)`, `Underline(rects[], start, speed)`,
  `FootageCard(src, pushFrom, pushTo)`, `Panel(title, sub)`, `Whip(dir, dur=0.4)`, `CountUp`, `TypeLine`.
- Underline koordinate uzeti iz DOM-a pri hvatanju stranice (`Range.getClientRects()` u Playwright-u),
  a start vezati za Whisper vreme prve reči te fraze.
- Zum: `scale 1→1.3`, `power2.inOut`, `transform-origin` izračunat iz `focusRect`; screenshot hvatati na 2×.
- Whip: izlaz `power3.in` 0.17 s, ulaz `power3.out` 0.2 s; blur preko više poluprovidnih kopija po x
  (deterministički) ili SVG `feGaussianBlur stdDeviation="40 0"`.
- 3D scene: Three.js (low-poly, flat shading, jedno meko svetlo odozgo, senke), sve vezano za seek vreme.
- Odnos kadrova za novi video: ~10 % govornik, ~20 % snimci, ~35 % web dokazi, ~35 % animacije;
  nova slika svakih 4–7 s, a unutar kadra uvek se nešto pomera ili crta.

## 9. Šta treba pripremiti pre montaže

1. Snimak govornika (siva/tamna pozadina, dovoljno margine za uspravni PiP isečak).
2. Za svaku tvrdnju: URL + tačna rečenica za podvlačenje.
3. 3–6 snimaka za B-roll (sa pravom na korišćenje).
4. Spisak ideja koje nemaju dokaz → po jedna metafora za animaciju.

## 10. Ograničenja analize

Programski su obrađeni svi frejmovi (razlika frejm-na-frejm). Okom je pregledan ceo video na 2 fps i izabrani
prelazi/animacije frejm po frejm. Fontovi su prepoznati po izgledu. Dimenzije i vremena su merene sa
kompresovanog snimka (tolerancija nekoliko px / frejmova).
