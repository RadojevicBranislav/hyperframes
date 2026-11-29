import React from "react";
import type { SceneProps } from "./kit";
import { BioAnthropic, BioTimeline, HookCreds, HookTwoHours, VibeWordsCode } from "./story";
import { ClutterToList, Funnel, HNComments, TristanTube } from "./tube";
import {
  ClaudeCodeDoes,
  ClaudeEffort,
  ClaudeOpus,
  OpusDelegates,
  SplitWork,
  WeeksHours,
} from "./claude";
import {
  CombinedScore,
  EveryoneFirst,
  ExplainLadder,
  LandWater,
  ShareRecipe,
  ShortPrompt,
  makeChapter,
} from "./lessons";

export type { SceneProps };

export type SceneDef = {
  Comp: React.FC<SceneProps>;
  defaultDuration: number;
  defaultCues: number[];
  hasPip: boolean;
  anchorPhrases: string[];
  note: string;
};

const def = (
  Comp: React.FC<SceneProps>,
  defaultDuration: number,
  cues: [number, string][],
  note: string,
  hasPip = true,
): SceneDef => ({
  Comp,
  defaultDuration,
  defaultCues: cues.map((c) => c[0]),
  anchorPhrases: cues.map((c) => c[1]),
  note,
  hasPip,
});

const chapter = (n: number, duration: number, cues: [number, string][], start: number) =>
  def(
    makeChapter(n),
    duration,
    cues,
    `Kartica poglavlja, lekcija ${n}. Puni kadar. Predlog u rezu: frejmovi ${start}-${start + duration}.`,
    false,
  );

export const SCENES: Record<string, SceneDef> = {
  "hook-creds": def(
    HookCreds,
    296,
    [
      [55, "jedan od osnivača OpenAI-a"],
      [163, "vodio veštačku inteligenciju u Tesli"],
      [253, "izmislio je izraz vibe coding"],
    ],
    "Hook: tri kredencijala. Predlog u rezu: frejmovi 0-296.",
  ),
  "hook-2sata": def(
    HookTwoHours,
    123,
    [
      [18, "iznervirao na YouTube"],
      [61, "i napravio svoj"],
      [101, "za dva sata"],
    ],
    "Hook: veliki broj. Predlog u rezu: frejmovi 296-419.",
  ),
  "bio-timeline": def(
    BioTimeline,
    851,
    [
      [66, "rođen je 1986. u Bratislavi"],
      [167, "sa 15 godina se preselio u Kanadu"],
      [229, "doktorirao je na Stanfordu"],
      [333, "2015. među prvim ljudima u OpenAI-u"],
      [451, "2017. ga dovodi Tesla"],
      [713, "početkom 2025. ... vibe coding"],
    ],
    "Biografija do 2025. Sedmi čvor (2026) se ne prikazuje bez sedmog cue-a; za njega je bio-anthropic posle vibe-words-code. Predlog u rezu: frejmovi 419-1270.",
  ),
  "bio-anthropic": def(
    BioAnthropic,
    150,
    [[10, "od maja 2026. radi u Anthropic-u"]],
    "Ista traka; počinje na 2025, jedini cue otkriva 2026. Za povratak posle vibe-words-code. Predlog u rezu: frejmovi 1376-1526.",
  ),
  "vibe-words-code": def(
    VibeWordsCode,
    106,
    [
      [2, "opišeš rečima šta hoćeš"],
      [56, "a AI ti piše kod"],
    ],
    "Primer rečenice i koda je izmišljen (oznaka ilustracija). Predlog u rezu: frejmovi 1270-1376.",
  ),
  "hn-comments": def(
    HNComments,
    163,
    [
      [14, "u komentarima"],
      [54, "ljudi stalno preporučuju dobre snimke"],
      [94, "koji ti mogu mnogo značiti"],
    ],
    "Šematski komentari bez teksta i imena; prave HN snimke ubacuje montažer. Predlog u rezu: frejmovi 2322-2485.",
  ),
  "yt-clutter": def(
    ClutterToList,
    446,
    [
      [31, "dosadio YouTube / više thumbnail-a"],
      [122, "više loših preporuka"],
      [348, "samo videi koje ljudi dele na Hacker News-u"],
    ],
    "Problem pa ideja. Predlog u rezu: frejmovi 2485-2931.",
  ),
  funnel: def(
    Funnel,
    422,
    [
      [3, "43 miliona komentara"],
      [87, "od toga 40 hiljada u kojima se pominje video"],
      [207, "na kraju ima 6454 videa, poređana po temama"],
      [316, "bez naloga i bez prijave"],
    ],
    "43M i 6.454 potvrđeni; 40.000 je približno. U cuts.json piše 6354, a transkript snimka kaže 6454: preslušati. Predlog u rezu: frejmovi 3045-3467.",
  ),
  "claude-code": def(
    ClaudeCodeDoes,
    195,
    [
      [14, "koristio je Claude Code"],
      [33, "aplikaciju u kojoj AI"],
      [153, "može da radi stvari"],
      [170, "na njemu (tvom računaru)"],
    ],
    "Imena fajlova su ilustracija. Predlog u rezu: frejmovi 3610-3805.",
  ),
  "claude-effort": def(
    ClaudeEffort,
    220,
    [
      [6, "preferirani model je Opus 5.5"],
      [80, "sa medium effort"],
      [115, "odnosno sa srednjim trudom"],
    ],
    "NIJE u trenutnom rezu (rečenica o medium effort je isečena). Ako se vrati: tvrdnja nije potvrđena u istraživanju.",
  ),
  "claude-opus": def(
    ClaudeOpus,
    73,
    [[25, "koristio je model Opus 5.5"]],
    "Samo model, bez klizača. Predlog u rezu: frejmovi 3805-3878.",
  ),
  "opus-delegates": def(
    OpusDelegates,
    418,
    [
      [10, "Claude je skinuo komentare i filtrirao ih"],
      [81, "manji i jeftiniji model Sonnet 5.5"],
      [175, "je očistio spam"],
      [245, "opus kao šef, sonnet agenti su radnici"],
    ],
    "UPOZORENJE: Sonnet 5.5 subagenti nisu potvrđeni u istraživanju. Broj agenata je ilustracija. Predlog u rezu: frejmovi 3878-4296.",
  ),
  "split-work": def(
    SplitWork,
    334,
    [
      [37, "Claude napravio sajt"],
      [69, "podesio server"],
      [100, "sredio bezbednost"],
      [178, "Karpati napravio API ključ"],
      [292, "(iznajmio) server"],
      [308, "i kupio domen"],
    ],
    "Dve strane: slojevi (Claude) i tri predmeta (Karpati). Predlog u rezu: frejmovi 4296-4630.",
  ),
  "weeks-hours": def(
    WeeksHours,
    96,
    [
      [13, "ono što je ranije trajalo nedeljama"],
      [48, "sad traje par sati"],
    ],
    "Broj dana i sati je ilustracija. Predlog u rezu: frejmovi 4630-4726.",
  ),
  tristan: def(
    TristanTube,
    268,
    [
      [0, "tri minuta posla"],
      [79, "TristanTube"],
      [127, "oko 47 hiljada videa"],
      [207, "isti recept: nečija dobra lista"],
      [234, "plus Claude"],
    ],
    "3 minuta i ~47.000 potvrđeno u istraživanju. Predlog u rezu: frejmovi 4726-4994.",
  ),
  "chapter-1": chapter(
    1,
    78,
    [
      [0, "Sad da vidimo"],
      [8, "kako on lično koristi AI"],
    ],
    4994,
  ),
  "lesson1-short": def(
    ShortPrompt,
    434,
    [
      [8, "njegovi promptovi, poruke koje šalješ AI-ju"],
      [148, "već postale jako kratke i glupe"],
      [282, "Check Recent Cyber Stuff"],
      [344, "u prevodu: šta ima novo oko bezbednosti"],
    ],
    "Citat 'check recent cyber stuff' potvrđen (HN komentar 1.11.). Predlog u rezu: frejmovi 5072-5506.",
  ),
  "chapter-2": chapter(
    2,
    54,
    [
      [0, "Lekcija 2"],
      [12, "(traži sliku)"],
    ],
    5506,
  ),
  "lesson2-ladder": def(
    ExplainLadder,
    366,
    [
      [46, "traži od modela jednostavan engleski"],
      [82, "kakav se koristi u uputstvima za popravku aviona"],
      [248, "ako to nije dovoljno, traži dijagram"],
      [277, "pa web stranicu"],
      [318, "pa čak i video"],
    ],
    "ASD-STE100 potvrđen u istraživanju. Predlog u rezu: frejmovi 5560-5926.",
  ),
  "chapter-3": chapter(
    3,
    52,
    [
      [0, "Lekcija 3"],
      [22, "ne veruj tabelama"],
    ],
    5926,
  ),
  "lesson3-first": def(
    EveryoneFirst,
    275,
    [
      [3, "svaka firma se hvali da je njen model prvi"],
      [197, "za OpenAI"],
      [217, "za Google Gemini"],
      [252, "i za Claude"],
    ],
    "Testovi A/B/C su ilustracija. Predlog u rezu: frejmovi 5978-6253.",
  ),
  "lesson3-eci": def(
    CombinedScore,
    239,
    [
      [10, "preporučuje Epoch ECI benchmark"],
      [160, "uzima zbirnu ocenu svih testova"],
    ],
    "Bez brojčanih ocena. Predlog u rezu: frejmovi 6253-6492.",
  ),
  "land-water": def(
    LandWater,
    261,
    [
      [4, "pitao je model za mnogo tačaka na planeti"],
      [112, "da li je ovde kopno ili voda"],
      [228, "nacrtao mapu sveta"],
    ],
    "Vizuelni vrhunac, bez PiP-a. Po mogućstvu zadržati 2-3 s posle poslednjeg cue-a. Mapa je ilustracija (Natural Earth), nije izlaz modela. Predlog u rezu: frejmovi 6577-6838.",
    false,
  ),
  "chapter-4": chapter(
    4,
    80,
    [
      [0, "Lekcija 4"],
      [32, "deli recept, ne jelo"],
    ],
    6838,
  ),
  "lesson4-recipe": def(
    ShareRecipe,
    537,
    [
      [3, "(posle kartice) deli recept"],
      [58, "podelio je i podatke"],
      [462, "evo ti GitHub i ovo je ideja"],
      [153, "svako sa svojim AI-jem da napravi svoju verziju"],
    ],
    "Cue 2 (ideja) dolazi posle cue 3 (verzije) jer je tako u rezu; redosled ta dva cue-a je slobodan. Predlog u rezu: frejmovi 6917-7454.",
  ),
};
