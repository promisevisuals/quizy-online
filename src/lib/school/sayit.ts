/**
 * Word sets for "Say it right", the pronunciation corner. Syllables are split with "·" and the
 * stressed one is in capitals. `silent` marks letters we write but don't say.
 */
export type SayWord = { w: string; silent?: string };
export type SayGroup = { id: string; name: string; note: string; words: SayWord[]; whole?: boolean; minG?: number };

const W = (...xs: string[]): SayWord[] => xs.map((w) => ({ w }));

export const SAY_GROUPS: SayGroup[] = [
  { id: "short", name: "Short sounds", note: "a, e, i, o, u as in cat, pen, pig", words: W("CAT", "PEN", "PIG", "DOG", "SUN", "BED", "HAT", "CUP", "FISH", "BOX", "MAT", "TEN") },
  { id: "blend", name: "Letters that blend", note: "bl, cr, st, fr, sw…", words: W("BLACK", "CRAB", "STOP", "FROG", "SWIM", "PLATE", "TREE", "DRUM", "SNAKE", "SPOON", "GRASS", "FLAG") },
  { id: "digraph", name: "Two letters, one sound", note: "sh, ch, th, wh, ph, ck, ng", words: W("SHIP", "CHAIR", "THUMB", "WHALE", "PHONE", "DUCK", "KING", "TEETH", "LUNCH", "WHEEL", "SHOE", "THREE") },
  { id: "long", name: "Long sounds", note: "ai, ay, ee, ea, oa, ow, igh, oo", words: W("RAIN", "PLAY", "SEE", "SEA", "BOAT", "SNOW", "NIGHT", "KITE", "MOON", "BLUE", "CAKE", "HOME") },
  { id: "glide", name: "Sliding sounds", note: "oi, oy, ou, ow, air, ear", words: W("COIN", "BOY", "HOUSE", "COW", "CLOUD", "TOY", "HAIR", "BEAR", "NEAR", "EAR", "OUT", "OIL") },
  {
    id: "silent",
    name: "Silent letters",
    note: "Letters we write but don't say",
    words: [
      { w: "KNIFE", silent: "k" }, { w: "KNEE", silent: "k" }, { w: "LAMB", silent: "b" }, { w: "COMB", silent: "b" }, { w: "WRITE", silent: "w" }, { w: "WRONG", silent: "w" },
      { w: "HOUR", silent: "h" }, { w: "LIS·ten", silent: "t" }, { w: "IS·land", silent: "s" }, { w: "CAS·tle", silent: "t" }, { w: "HALF", silent: "l" }, { w: "TALK", silent: "l" },
    ],
  },
  { id: "two", name: "Two beats", note: "Clap twice. Say the big part louder.", words: W("TA·ble", "MON·key", "GAR·den", "PEN·cil", "SIS·ter", "WIN·dow", "BAS·ket", "DOC·tor", "TEA·cher", "HAP·py", "WA·ter", "FA·ther") },
  { id: "three", name: "Three or more beats", note: "Long words, one beat at a time", words: W("ba·NA·na", "EL·e·phant", "com·PU·ter", "BEAU·ti·ful", "um·BREL·la", "to·MA·to", "HOS·pi·tal", "CRO·co·dile", "ni·GE·ri·a", "pine·AP·ple", "BUT·ter·fly", "AN·i·mal") },
  { id: "tricky", name: "Tricky words", note: "We don't say these the way they're spelt", whole: true, words: W("WEDNES·day", "FEB·ru·ar·y", "VEG·e·ta·ble", "LI·brar·y", "CHOC·o·late", "PEO·ple", "FRIEND", "SAID", "be·CAUSE", "e·NOUGH", "COL·our", "AN·swer"), minG: 2 },
  { id: "school", name: "School words", note: "Words from your lessons", words: W("MATH·e·mat·ics", "SCI·ence", "ed·u·CA·tion", "CAL·en·dar", "TEL·e·phone", "DIC·tion·ar·y", "sub·TRAC·tion", "ad·DI·tion", "di·VI·sion", "ge·OG·ra·phy", "en·VI·ron·ment", "COM·mu·ni·ty"), minG: 2 },
  { id: "magice", name: "Magic e", note: "The e at the end is quiet, but it makes the vowel say its name", words: W("CAKE", "BIKE", "HOME", "CUTE", "LAKE", "TIME", "ROPE", "TUBE", "NAME", "FIVE", "NOSE", "FLUTE") },
  { id: "bossyr", name: "Bossy r", note: "ar, or, er, ir, ur: the r changes the sound", words: W("CAR", "STAR", "FORK", "HORSE", "BIRD", "GIRL", "HER", "TURN", "NURSE", "SHIRT", "PARK", "CORN") },
  { id: "soft", name: "Soft c and soft g", note: "c can say s, and g can say j, before e, i or y", words: W("RICE", "ICE", "FACE", "PRICE", "CI·ty", "DANCE", "GI·ant", "GEN·tle", "CAGE", "PAGE", "EN·gine", "OR·ange") },
  { id: "body", name: "My body", note: "Say the names of body parts clearly", words: [...W("HEAD", "SHOUL·der", "STOM·ach", "EL·bow", "AN·kle", "FIN·ger", "MOUTH", "TOOTH", "EYE·brow", "NECK", "CHEEK"), { w: "KNEE", silent: "k" }] },
  { id: "days", name: "Days and months", note: "Big letters show the loud part", words: W("MON·day", "TUES·day", "THURS·day", "FRI·day", "SAT·ur·day", "SUN·day", "JAN·u·ar·y", "AU·gust", "sep·TEM·ber", "oc·TO·ber", "no·VEM·ber", "de·CEM·ber") },
  { id: "numbers", name: "Number words", note: "Teen numbers are loud at the end; tens are loud at the start", words: W("SEV·en", "e·LEV·en", "TWELVE", "thir·TEEN", "THIR·ty", "four·TEEN", "FOR·ty", "fif·TEEN", "FIF·ty", "HUN·dred", "THOU·sand", "MIL·lion") },
];

export const sayParts = (w: string) => w.split("·");
export const sayPlain = (w: string) => {
  const s = w.replace(/·/g, "").toLowerCase();
  return s === "nigeria" ? "Nigeria" : s === "wednesday" ? "Wednesday" : s === "february" ? "February" : s;
};
/** Is this syllable the stressed one? (only meaningful for words with 2+ syllables) */
export const isStressed = (part: string) => part === part.toUpperCase() && /[A-Z]/.test(part);
