/**
 * Bible Stories for King's Bible Quest: illustrated read-along stories, retold simply for children.
 * Pictures are original drawings in /art/kings/stories/<id>/<page>.svg.
 */
export type StoryPage = { text: string; ref: string };
export type Story = {
  id: string;
  title: string;
  tagline: string;
  theme: string;
  ages: string;
  cover: number; // which page picture is the cover
  pages: StoryPage[];
  ending: string;
};

export const STORIES: Story[] = [
  {
    id: "christmas",
    title: "The First Christmas",
    tagline: "God sends the greatest gift of all.",
    theme: "Joy",
    ages: "3+",
    cover: 4,
    pages: [
      {
        text: "In the town of Nazareth lived a young woman named Mary. One day the angel Gabriel came to her. \u201cDo not be afraid, Mary,\u201d he said. \u201cYou will have a baby boy, and you will call Him Jesus. He will be called the Son of God.\u201d",
        ref: "Luke 1:26\u201335",
      },
      {
        text: "Mary was promised in marriage to Joseph, a kind carpenter. The ruler, Caesar Augustus, ordered everyone to go to their own town to be counted. So Mary and Joseph made the long journey to Bethlehem.",
        ref: "Luke 2:1\u20135",
      },
      {
        text: "Bethlehem was full of people. Joseph looked everywhere for a place to stay, but there was no room for them in the inn.",
        ref: "Luke 2:6\u20137",
      },
      {
        text: "So they stayed where the animals slept. There, baby Jesus was born. Mary wrapped Him in cloths and laid Him gently in a manger.",
        ref: "Luke 2:7",
      },
      {
        text: "That night, shepherds were watching their sheep in the fields. Suddenly an angel appeared, shining bright! \u201cDo not be afraid,\u201d said the angel. \u201cI bring you good news of great joy. A Saviour is born!\u201d Then many angels sang, \u201cGlory to God in the highest!\u201d",
        ref: "Luke 2:8\u201314",
      },
      {
        text: "The shepherds hurried to Bethlehem. They found Mary and Joseph, and the baby lying in the manger, just as the angel had said. They told everyone, and went home praising God.",
        ref: "Luke 2:15\u201320",
      },
      {
        text: "Far away in the East, wise men saw a special star in the sky. They knew it meant a new King had been born. So they followed the star.",
        ref: "Matthew 2:1\u20132",
      },
      {
        text: "The star stopped over the house where Jesus was. The wise men were filled with joy! They bowed down and worshipped Him, and gave Him gifts of gold, frankincense and myrrh.",
        ref: "Matthew 2:9\u201311",
      },
    ],
    ending: "Jesus is God\u2019s greatest gift to the whole world. Merry Christmas!",
  },
  {
    id: "creation",
    title: "God Made Everything",
    tagline: "Seven days, one wonderful world.",
    theme: "Wonder",
    ages: "3+",
    cover: 6,
    pages: [
      { text: "In the beginning, there was only darkness and deep water. Then God said, \u201cLet there be light!\u201d And there was light. God saw that the light was good. That was the first day.", ref: "Genesis 1:1\u20135" },
      { text: "On the second day, God made the sky, stretched like a big blue roof over the waters.", ref: "Genesis 1:6\u20138" },
      { text: "On the third day, God gathered the waters into seas, and dry land appeared. He covered the land with grass, flowers and trees full of fruit.", ref: "Genesis 1:9\u201313" },
      { text: "On the fourth day, God put the sun in the sky to light the day, and the moon and stars to light the night.", ref: "Genesis 1:14\u201319" },
      { text: "On the fifth day, God filled the seas with fish and great whales, and filled the sky with birds that sing and fly.", ref: "Genesis 1:20\u201323" },
      { text: "On the sixth day, God made all the animals: lions and giraffes, elephants and rabbits too. Then God made the first man and woman, Adam and Eve, to care for His world. God looked at everything He had made, and it was very good!", ref: "Genesis 1:24\u201331" },
      { text: "On the seventh day, God\u2019s work was finished, so He rested. He blessed the seventh day and made it special.", ref: "Genesis 2:1\u20133" },
    ],
    ending: "God made everything, and He made you too. You are fearfully and wonderfully made!",
  },
  {
    id: "noah",
    title: "Noah and the Big Boat",
    tagline: "God keeps Noah safe through the flood.",
    theme: "Trust",
    ages: "3+",
    cover: 3,
    pages: [
      { text: "Long ago, the people on earth had become very wicked. But Noah loved God and obeyed Him. God told Noah, \u201cBuild a big boat called an ark. A great flood is coming.\u201d", ref: "Genesis 6:5\u201314" },
      { text: "Noah and his family worked hard, cutting wood and hammering, just as God told them. It was a huge boat!", ref: "Genesis 6:14\u201322" },
      { text: "Then the animals came to the ark, two by two: lions and giraffes, elephants and rabbits, birds and sheep. Noah and his family went inside too, and God shut the door.", ref: "Genesis 7:7\u201316" },
      { text: "Then the rain began. It rained for forty days and forty nights, until water covered the whole earth. But the ark floated safely on top.", ref: "Genesis 7:11\u201324" },
      { text: "At last the rain stopped and the water went down. Noah sent out a dove, and it came back with an olive leaf in its beak! Now Noah knew the land was drying.", ref: "Genesis 8:1\u201311" },
      { text: "The ark came to rest on the mountains of Ararat. Noah, his family and all the animals came out onto dry land, and Noah thanked God.", ref: "Genesis 8:4, 15\u201320" },
      { text: "Then God put a beautiful rainbow in the sky. \u201cThis is My promise,\u201d said God. \u201cI will never again flood the whole earth.\u201d", ref: "Genesis 9:12\u201317" },
    ],
    ending: "God always keeps His promises. Every time you see a rainbow, remember His promise!",
  },
];

export const storyArt = (id: string, page: number) => `/art/kings/stories/${id}/${page}.svg`;

const KEY = "kq-stories-read";
export function storiesRead(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Record<string, number>;
  } catch {
    return {};
  }
}
export function markStoryRead(id: string) {
  try {
    const all = storiesRead();
    all[id] = (all[id] ?? 0) + 1;
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode */
  }
}
