/**
 * King's Bible Quest: one classic, public-domain painting per section, served by Wikimedia Commons.
 * If a painting can't load (offline, blocked), the section falls back to its own drawn scene.
 */
export type Painting = { file: string; title: string; artist: string; year: string; section: string; focus?: string };

export const PAINTINGS: Record<string, Painting> = {
  creation: { file: "Aivazovsky_Chaos_1841.jpg", title: "Chaos (The Creation)", artist: "Ivan Aivazovsky", year: "1841", section: "Creation" },
  patriarchs: { file: "José_de_Ribera_-_Jacob's_Dream_-_WGA19383.jpg", title: "Jacob's Dream", artist: "José de Ribera", year: "1639", section: "The Patriarchs", focus: "30% 60%" },
  exodus: { file: "Crossing_Red_Sea_Aivazovsky.jpg", title: "Passage of the Jews through the Red Sea", artist: "Ivan Aivazovsky", year: "1891", section: "The Exodus" },
  kings: { file: "Claude_Lorrain_008.jpg", title: "The Embarkation of the Queen of Sheba", artist: "Claude Lorrain", year: "1648", section: "Kings" },
  prophets: { file: "Daniel_in_the_Lions'_Den,_by_Briton_Rivière.jpg", title: "Daniel in the Lions' Den", artist: "Briton Rivière", year: "1872", section: "Prophets" },
  psalms: { file: "King_David,_the_King_of_Israel.jpg", title: "King David Playing the Harp", artist: "Gerard van Honthorst", year: "1622", section: "Psalms", focus: "50% 30%" },
  jesus: { file: "Bloch-SermonOnTheMount.jpg", title: "The Sermon on the Mount", artist: "Carl Bloch", year: "1877", section: "Jesus" },
  miracles: { file: "Rembrandt_Christ_in_the_Storm_on_the_Lake_of_Galilee.jpg", title: "The Storm on the Sea of Galilee", artist: "Rembrandt", year: "1633", section: "Miracles", focus: "50% 35%" },
  parables: { file: "Rembrandt_Harmensz_van_Rijn_-_Return_of_the_Prodigal_Son_-_Google_Art_Project.jpg", title: "The Return of the Prodigal Son", artist: "Rembrandt", year: "c. 1668", section: "Parables", focus: "30% 45%" },
  cross: { file: "Saintestombeau_W-A_Bouguereau.png", title: "The Holy Women at the Tomb", artist: "William-Adolphe Bouguereau", year: "1890", section: "The Cross", focus: "50% 35%" },
  church: { file: "V&A_-_Raphael,_St_Paul_Preaching_in_Athens_(1515).jpg", title: "St Paul Preaching in Athens", artist: "Raphael", year: "1515", section: "The Church" },
  women: { file: "Julius_Schnorr_von_Carolsfeld-_Ruth_im_Feld_des_Boaz.jpg", title: "Ruth in Boaz's Field", artist: "Julius Schnorr von Carolsfeld", year: "1828", section: "Women of the Bible" },
  whosaid: { file: "Rembrandt_-_Moses_with_the_Ten_Commandments_-_Google_Art_Project.jpg", title: "Moses with the Ten Commandments", artist: "Rembrandt", year: "1659", section: "Who Said It?", focus: "50% 25%" },
  books: { file: "Gerard_Dou_005.jpg", title: "Old Woman Reading", artist: "Gerrit Dou", year: "c. 1631", section: "Books of the Bible", focus: "50% 55%" },
  verses: { file: "Hunt_Light_of_the_World.jpg", title: "The Light of the World", artist: "William Holman Hunt", year: "1853", section: "Memory Verses", focus: "50% 30%" },
  christmas: { file: "Gerard_van_Honthorst_-_Adoration_of_the_Shepherds_(1622).jpg", title: "Adoration of the Shepherds", artist: "Gerard van Honthorst", year: "1622", section: "Christmas Story" },
  easter: { file: "TheResurrectionOfChrist.jpg", title: "The Resurrection of Christ", artist: "Carl Bloch", year: "1875", section: "Easter Story", focus: "50% 30%" },
  families: { file: "JvFuhrichJosephRachel.jpg", title: "Jacob Encountering Rachel with her Father's Herds", artist: "Joseph von Führich", year: "1836", section: "Bible Families" },
  whywhen: { file: "Probably_Valentin_de_Boulogne_-_Saint_Paul_Writing_His_Epistles_-_Google_Art_Project.jpg", title: "Saint Paul Writing His Epistles", artist: "Valentin de Boulogne", year: "c. 1620", section: "Why, When & Where", focus: "50% 30%" },
  animals: { file: "Jan_van_Kessel_II_-_Noah's_Family_Assembling_Animals_before_the_Ark_-_Walters_371998.jpg", title: "Noah's Family Assembling Animals before the Ark", artist: "Jan van Kessel II", year: "c. 1660", section: "Animals" },
};

/** Wikimedia serves a resized copy of any Commons file through Special:FilePath. */
export function paintingUrl(id: string, width = 800) {
  const p = PAINTINGS[id];
  if (!p) return "";
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(p.file)}?width=${width}`;
}

/** The drawn scene that stands in when a painting can't load. */
const DRAWN_STANDIN: Record<string, string> = { christmas: "jesus", easter: "cross", families: "women", whywhen: "books" };
export function sceneFallback(id: string) {
  const drawn = DRAWN_STANDIN[id] ?? (PAINTINGS[id] ? id : "books");
  return `/art/kings/scenes/${drawn}.svg`;
}
