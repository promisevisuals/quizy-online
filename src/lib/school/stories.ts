/** Short bedtime stories: our own retellings of African folk tales and classic fables, in simple words. */
import { MORE_STORIES } from "./stories2";

export type Story = {
  id: string;
  title: string;
  from: string;
  emoji: string;
  /** Two colours for the cover. */
  sky: [string, string];
  pages: string[];
  lesson: string;
};

const FIRST_STORIES: Story[] = [
  {
    id: "tortoise-feast",
    title: "Tortoise and the Feast in the Sky",
    from: "A folk tale from Nigeria",
    emoji: "🐢",
    sky: ["#3b2a8f", "#1c1458"],
    pages: [
      "Long ago, the birds were invited to a great feast in the sky. Tortoise wanted to go too, but he had no wings.",
      "\"Please lend me a feather each,\" he begged the birds. The kind birds agreed, and soon Tortoise had a coat of colourful feathers.",
      "On the way up, Tortoise said, \"At a feast, everyone takes a new name. My new name is All of You.\" The birds thought this was a fine idea.",
      "When the food arrived, Tortoise asked the hosts, \"Who is this food for?\" They smiled and said, \"For all of you.\" So greedy Tortoise ate almost everything!",
      "The hungry birds were angry. Each one took back its feather, and Tortoise was left with no way home. He jumped, and landed with a crack on the hard ground.",
      "And that, the old people say, is why Tortoise's shell is covered in little cracks to this day.",
    ],
    lesson: "Greed and tricks may win for a moment, but sharing keeps your friends.",
  },
  {
    id: "sun-moon",
    title: "Why the Sun and the Moon Live in the Sky",
    from: "A folk tale from south-east Nigeria",
    emoji: "🌙",
    sky: ["#0f3b66", "#08203d"],
    pages: [
      "Once upon a time, the Sun and the Moon lived on the earth. Their best friend was the Water, and they visited him often.",
      "\"Why don't you ever visit us?\" asked the Sun. \"Your house is too small for my people,\" said the Water. So the Sun and the Moon built a very big house.",
      "The Water came in, with all the fish and the frogs and the crocodiles. Soon the water was up to the window. \"Shall I keep coming in?\" he asked.",
      "\"Yes, come in!\" said the Sun and the Moon politely. The water rose higher and higher, and they had to climb onto the roof.",
      "Still the Water kept coming, until the Sun and the Moon had to float up, up, up into the sky.",
      "They liked it so much up there that they stayed, and they have shone down on us ever since.",
    ],
    lesson: "Be kind and welcoming, even when it is not easy.",
  },
  {
    id: "anansi-wisdom",
    title: "Anansi and the Pot of Wisdom",
    from: "A folk tale from Ghana",
    emoji: "🕷️",
    sky: ["#5b2a1a", "#2c120a"],
    pages: [
      "Anansi the spider was given a clay pot full of all the wisdom in the world. \"If I keep it all,\" he thought, \"I will be the cleverest one of all!\"",
      "He decided to hide the pot at the top of a very tall tree. He tied it to his tummy and began to climb, but the pot kept bumping him and he slipped down.",
      "His little son, Ntikuma, was watching. \"Father,\" he said, \"why don't you tie the pot to your back? Then you can hold the tree.\"",
      "Anansi was so surprised that he dropped the pot. It broke, and the wisdom spilled out and blew away on the wind, into every corner of the world.",
      "That is why everybody has a little bit of wisdom, and nobody has it all.",
    ],
    lesson: "Nobody knows everything. Even a small child can teach us something.",
  },
  {
    id: "lion-mouse",
    title: "The Lion and the Little Mouse",
    from: "A fable by Aesop",
    emoji: "🦁",
    sky: ["#7a4b0c", "#3a2204"],
    pages: [
      "A mighty lion was sleeping under a tree when a little mouse ran across his nose. The lion woke and caught the mouse in his huge paw.",
      "\"Please let me go,\" squeaked the mouse. \"One day I will help you.\" The lion laughed. \"How could a tiny mouse help me?\" But he let her go.",
      "A few days later, the lion was caught in a hunter's net. He roared and pulled, but the ropes only grew tighter.",
      "The little mouse heard him. She ran to the net and nibbled, nibbled, nibbled through the ropes until the lion was free.",
      "\"Thank you, little friend,\" said the lion. \"You were right. Small friends can be great friends.\"",
    ],
    lesson: "Be kind to everyone. Nobody is too small to help.",
  },
  {
    id: "hare-elephant",
    title: "The Clever Hare and the Tug of War",
    from: "A folk tale from West Africa",
    emoji: "🐇",
    sky: ["#1f5a3a", "#0d2a1b"],
    pages: [
      "Elephant and Hippo were always boasting about how strong they were. Little Hare decided to teach them a lesson.",
      "He gave one end of a long rope to Elephant. \"Let us have a tug of war,\" he said. Then he gave the other end to Hippo in the river, and said the same thing.",
      "Elephant pulled. Hippo pulled. Each one thought tiny Hare was on the other end! They pulled all day until they were tired out.",
      "At last they met in the middle and saw each other. They both laughed and laughed at how they had been tricked.",
      "From that day, Elephant and Hippo stopped boasting, and they became good friends.",
    ],
    lesson: "Being clever and humble matters more than being big and strong.",
  },
  {
    id: "ant-grasshopper",
    title: "The Ant and the Grasshopper",
    from: "A fable by Aesop",
    emoji: "🐜",
    sky: ["#4a5a12", "#212905"],
    pages: [
      "All through the rainy season, Ant worked hard, carrying grains of maize to her store. Grasshopper just sang and danced in the sun.",
      "\"Come and play!\" called Grasshopper. \"I am saving food for the dry season,\" said Ant, and she kept on working.",
      "When the dry season came, the fields were bare. Grasshopper was hungry and had nothing to eat.",
      "He went to Ant's house. Kind Ant shared some of her food with him, and said, \"Next year, work first, then play.\"",
      "Grasshopper never forgot. The next rainy season, he worked beside Ant, and sang while he worked.",
    ],
    lesson: "Work hard today, and you will be ready for tomorrow.",
  },
  {
    id: "talking-drum",
    title: "Ada and the Talking Drum",
    from: "A Beacon story",
    emoji: "🥁",
    sky: ["#6b1f4a", "#320b22"],
    pages: [
      "Ada's grandfather had a talking drum. When he played it, it sounded like words: \"Good morning, good morning!\"",
      "Ada tried to play it, but it only went bom, bom, bom. \"It will never talk for me,\" she said sadly.",
      "\"Practise a little every day,\" said Grandfather. So every evening, after her lessons, Ada practised.",
      "Days became weeks. One evening, the drum said, \"Hel-lo, Grand-fa-ther!\" Ada jumped up and down with joy.",
      "At the village festival, Ada played the talking drum for everyone, and they cheered. \"How did you learn?\" they asked. Ada smiled. \"A little every day.\"",
    ],
    lesson: "Practise a little every day, and you can learn anything.",
  },
  {
    id: "stars-baobab",
    title: "The Baobab Who Wanted to Touch the Stars",
    from: "A Beacon story",
    emoji: "🌳",
    sky: ["#16205c", "#070b26"],
    pages: [
      "In a dry, wide land stood a young baobab tree. Every night it looked up at the stars and said, \"One day I will touch you.\"",
      "The wind laughed. \"Trees cannot reach the stars!\" But the baobab kept growing, slowly, slowly, year after year.",
      "It grew wide and tall. It stored water in its trunk for the dry season. Birds built nests in its branches, and children played in its shade.",
      "One night, a little girl climbed into its branches and pointed. \"Look! The stars are sitting on your fingers!\" And it was true: from where she stood, they looked close enough to touch.",
      "The baobab was happy. It had not reached the stars, but it had grown big enough to help everyone around it.",
    ],
    lesson: "Keep growing, and use your gifts to help others.",
  },
];

export const STORIES: Story[] = [...FIRST_STORIES, ...MORE_STORIES];

export const storyById = (id: string) => STORIES.find((s) => s.id === id) ?? null;
