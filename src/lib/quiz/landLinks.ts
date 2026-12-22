/**
 * "Learn more" after a round in Quizy and King's Bible Quest: free, direct links (no sign-up).
 * Videos come from children's education channels; Bible links open the passage (KJV) on BibleGateway.
 */
export type LandLink = { icon: string; title: string; url: string; site: string };

const yt = (title: string, id: string, by = "Dr. Binocs Show"): LandLink => ({ icon: "▶️", title, url: `https://www.youtube.com/watch?v=${id}`, site: `YouTube · ${by}` });
const md = (title: string, page: string): LandLink => ({ icon: "📄", title, url: `https://math-drills.com/${page}.php`, site: "Math-Drills (free)" });
const kr = (title: string, path: string): LandLink => ({ icon: "📄", title, url: `https://www.k12reader.com/${path}/`, site: "K12reader (free)" });
const wiki = (title: string, article: string): LandLink => ({ icon: "🖼️", title, url: `https://en.m.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(article)}`, site: "Wikipedia" });
const bible = (title: string, ref: string): LandLink => ({ icon: "📖", title, url: `https://www.biblegateway.com/passage/?search=${encodeURIComponent(ref)}&version=KJV`, site: "BibleGateway (KJV)" });

export const LAND_LINKS: Record<string, LandLink[]> = {
  // Quizy
  animal: [yt("Animals with superpowers", "ZeJ9rcP4g8w"), wiki("See pictures of animals", "Animal")],
  space: [yt("The solar system", "w36yxLgwUOc"), wiki("Read about the solar system", "Solar System")],
  ocean: [yt("The water bodies of our planet", "bNWuQD7QHBc"), wiki("Read about the ocean", "Ocean")],
  number: [md("Number sense worksheets", "numbersense"), md("Maths word problems", "mathwordproblems")],
  science: [yt("Energy", "Q0LBegPWzrg"), yt("States of matter", "JKGmQ3Vyp-4", "Happy Learning")],
  body: [yt("Parts of the body", "jd3bWUAa9qM"), yt("The five senses", "q1xNuU7gaAQ")],
  africa: [wiki("See pictures and read about Africa", "Africa"), wiki("Read about Nigeria", "Nigeria")],
  tech: [yt("Parts of a computer", "3QCgr6IpuvA", "Computer basics for children"), wiki("Read about inventions", "Invention")],
  logic: [md("Patterning worksheets", "patterning")],
  spelling: [kr("Spelling worksheets", "spelling-worksheets"), kr("Phonics worksheets", "subject/vocabulary/phonetics")],
  world: [wiki("See a map of the continents", "Continent")],
  sports: [wiki("Read about the Super Eagles", "Nigeria national football team"), wiki("Read about the Olympic Games", "Olympic Games")],
  news: [wiki("Read about Nigeria today", "Nigeria"), wiki("Read about the United Nations", "United Nations")],
  // King's Bible Quest
  creation: [bible("Read Genesis 1", "Genesis 1")],
  patriarchs: [bible("Read the call of Abraham (Genesis 12)", "Genesis 12"), bible("Read Joseph's story (Genesis 37)", "Genesis 37")],
  exodus: [bible("Read the burning bush (Exodus 3)", "Exodus 3"), bible("Read the Red Sea crossing (Exodus 14)", "Exodus 14")],
  kings: [bible("Read David and Goliath (1 Samuel 17)", "1 Samuel 17")],
  prophets: [bible("Read Daniel in the lions' den (Daniel 6)", "Daniel 6"), bible("Read Jonah (Jonah 1)", "Jonah 1")],
  psalms: [bible("Read Psalm 23", "Psalm 23"), bible("Read Proverbs 3", "Proverbs 3")],
  jesus: [bible("Read Luke 2", "Luke 2")],
  miracles: [bible("Read the feeding of the five thousand (John 6)", "John 6")],
  parables: [bible("Read the lost sheep and the lost son (Luke 15)", "Luke 15"), bible("Read the Good Samaritan (Luke 10)", "Luke 10:25-37")],
  cross: [bible("Read the resurrection (Luke 24)", "Luke 24")],
  church: [bible("Read Acts 2", "Acts 2")],
  women: [bible("Read Ruth 1", "Ruth 1"), bible("Read Esther 4", "Esther 4")],
  verses: [bible("Read John 3:16", "John 3:16"), bible("Read Psalm 119:105", "Psalm 119:105")],
  animals: [bible("Read Noah's ark (Genesis 6–8)", "Genesis 6-8")],
  christmas: [bible("Read the Christmas story (Luke 2)", "Luke 2:1-20"), bible("Read about the wise men (Matthew 2)", "Matthew 2")],
  easter: [bible("Read the Easter story (Matthew 28)", "Matthew 28")],
  families: [bible("Read Joseph and his brothers (Genesis 37)", "Genesis 37")],
  books: [wiki("Read about the books of the Bible", "Books of the Bible")],
  whosaid: [bible("Read the Sermon on the Mount (Matthew 5)", "Matthew 5"), bible("Read Joshua's promise (Joshua 24)", "Joshua 24:14-15")],
  whywhen: [wiki("See a timeline of Bible events", "Chronology of the Bible"), bible("Read Ecclesiastes 3: a time for everything", "Ecclesiastes 3:1-8")],
};
