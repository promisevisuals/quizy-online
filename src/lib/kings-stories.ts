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
