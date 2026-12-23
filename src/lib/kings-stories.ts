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
  {
    id: "david",
    title: "David and the Giant",
    tagline: "A shepherd boy trusts God against a giant.",
    theme: "Courage",
    ages: "3+",
    cover: 5,
    pages: [
      { text: "David was a shepherd boy from Bethlehem. He looked after his father’s sheep, kept them safe from lions and bears, and loved to sing songs to God.", ref: "1 Samuel 16:11; 17:34–35" },
      { text: "One day, the Philistine army came to fight God’s people. Their champion was a giant named Goliath, as tall as a ceiling! Every day he shouted, “Who will come and fight me?”", ref: "1 Samuel 17:1–10" },
      { text: "All the soldiers were afraid, even King Saul. But David said, “I will fight him. The Lord saved me from the lion and the bear, and He will save me from this giant too.”", ref: "1 Samuel 17:11, 32–37" },
      { text: "David did not take a sword or heavy armour. He went to the stream and chose five smooth stones, and put them in his shepherd’s bag.", ref: "1 Samuel 17:38–40" },
      { text: "Goliath laughed at him. But David said, “You come with a sword and a spear, but I come in the name of the Lord!” He swung his sling, and the stone flew straight to the giant’s forehead.", ref: "1 Samuel 17:45–49" },
      { text: "Down fell Goliath with a great crash! The people of Israel cheered, and everyone knew that the Lord had won the battle.", ref: "1 Samuel 17:49–52" },
    ],
    ending: `With God on your side, you can be brave, even when a problem looks giant-sized!`,
  },
  {
    id: "jonah",
    title: "Jonah and the Big Fish",
    tagline: "God gives Jonah, and a whole city, a second chance.",
    theme: "Second chances",
    ages: "3+",
    cover: 4,
    pages: [
      { text: "God told Jonah, “Go to the great city of Nineveh, and tell the people to stop doing wrong.” But Jonah did not want to go. He ran away and got on a ship sailing the other way.", ref: "Jonah 1:1–3" },
      { text: "Out at sea, God sent a huge storm. The wind howled and the waves crashed. The sailors were very afraid, and each one cried out for help.", ref: "Jonah 1:4–5" },
      { text: "Jonah said, “This storm is my fault. Throw me into the sea, and it will be calm.” So they did, and at once the sea became still.", ref: "Jonah 1:12–15" },
      { text: "Then God sent a big fish to swallow Jonah! Jonah was inside the fish for three days and three nights. There, he prayed and said sorry to God.", ref: "Jonah 1:17; 2:1–9" },
      { text: "God spoke to the fish, and it spat Jonah out onto dry land. God said again, “Go to Nineveh.” And this time, Jonah went!", ref: "Jonah 2:10; 3:1–3" },
      { text: "Jonah told the people of Nineveh God’s message. They were sorry for the wrong things they had done, and turned to God. And God forgave them.", ref: "Jonah 3:4–10" },
    ],
    ending: `God loves everyone, and He gives second chances.`,
  },
  {
    id: "joseph",
    title: "Joseph’s Colourful Coat",
    tagline: "From a deep pit to a palace, God was with Joseph.",
    theme: "Forgiveness",
    ages: "3+",
    cover: 1,
    pages: [
      { text: "Jacob had twelve sons, and he gave his son Joseph a beautiful coat of many colours. Joseph’s older brothers were very jealous.", ref: "Genesis 37:3–4" },
      { text: "One day, the brothers threw Joseph into a deep, empty well. Then they sold him to traders on camels, who took him far away to Egypt.", ref: "Genesis 37:23–28" },
      { text: "In Egypt, Joseph worked hard and trusted God, even when he was put in prison for something he did not do. And God was with Joseph.", ref: "Genesis 39:2–3, 20–23" },
      { text: "One night, Pharaoh, the king of Egypt, had strange dreams. God helped Joseph explain them: “Seven years of plenty are coming, and then seven years of hunger.”", ref: "Genesis 41:1–32" },
      { text: "Pharaoh put Joseph in charge of all Egypt. During the good years, Joseph stored up great piles of grain, so there would be food when the hungry years came.", ref: "Genesis 41:39–49" },
      { text: "When the hungry years came, Joseph’s brothers travelled to Egypt to buy food. Joseph forgave them and hugged them. “God turned it into good,” he said.", ref: "Genesis 45:1–15; 50:20" },
    ],
    ending: `God can turn bad things into good. And forgiving others is a beautiful gift.`,
  },
  {
    id: "daniel",
    title: "Daniel and the Lions",
    tagline: "Daniel keeps praying, and God keeps him safe.",
    theme: "Faithfulness",
    ages: "3+",
    cover: 4,
    pages: [
      { text: "Daniel loved God very much. Every day, three times a day, he knelt by his open window and prayed to God.", ref: "Daniel 6:10" },
      { text: "Some jealous men tricked King Darius into making a new law: for thirty days, anyone who prayed to anyone except the king would be thrown into a den of lions.", ref: "Daniel 6:4–9" },
      { text: "Daniel knew about the law, but he kept on praying to God, just as he always did. The jealous men saw him and ran to tell the king.", ref: "Daniel 6:10–13" },
      { text: "The king was very sad, because he liked Daniel. But he had to keep the law. So Daniel was put into the lions’ den, and a big stone was rolled over the opening.", ref: "Daniel 6:14–17" },
      { text: "That night, God sent His angel to shut the lions’ mouths. The lions did not hurt Daniel at all, not even a scratch!", ref: "Daniel 6:22" },
      { text: "Early in the morning, the king hurried to the den. “Daniel, has your God saved you?” Daniel answered, “Yes! God sent His angel.” The king was overjoyed, and told everyone to honour Daniel’s God.", ref: "Daniel 6:19–27" },
    ],
    ending: `Daniel stayed faithful to God, and God kept him safe.`,
  },
  {
    id: "moses",
    title: "Moses and the Red Sea",
    tagline: "God makes a path through the sea.",
    theme: "Trust",
    ages: "3+",
    cover: 4,
    pages: [
      { text: `God’s people were slaves in Egypt, and they worked very hard. God chose Moses to lead them out of Egypt to a new land He had promised them.`, ref: "Exodus 3:7–10; 12:31–42" },
      { text: `The people walked and walked until they came to the Red Sea. Then they saw Pharaoh’s army with horses and chariots, coming after them!`, ref: "Exodus 14:5–10" },
      { text: `The people were very afraid. But Moses said, “Do not be afraid! Stand still and see how the Lord will save you.” Then Moses stretched out his staff over the sea.`, ref: "Exodus 14:13–16, 21" },
      { text: `All night long, God sent a strong wind. The sea split in two, with a wall of water on each side and a path of dry ground in the middle!`, ref: "Exodus 14:21–22" },
      { text: `All of God’s people walked right through the sea on dry ground: mums and dads, grandparents, children and even their animals. Not one of them got wet feet!`, ref: "Exodus 14:22, 29" },
      { text: `On the other side, the people praised God. Moses’ sister Miriam took her tambourine, and everyone sang and danced. “Sing to the Lord, for He has done great things!”`, ref: "Exodus 15:1, 20–21" },
    ],
    ending: `When the way looks blocked, God can make a way.`,
  },
  {
    id: "esther",
    title: "Esther the Brave Queen",
    tagline: "A young queen speaks up to save her people.",
    theme: "Courage",
    ages: "3+",
    cover: 5,
    pages: [
      { text: `Esther was a young Jewish girl who lived in Persia. Her parents had died, so her kind cousin Mordecai raised her as his own daughter.`, ref: "Esther 2:7" },
      { text: `King Xerxes was looking for a new queen. Out of all the young women in the land, he chose Esther and placed a royal crown on her head.`, ref: "Esther 2:17" },
      { text: `But a proud man named Haman hated Mordecai and all the Jewish people. He tricked the king into making a law to destroy them.`, ref: "Esther 3:5–11" },
      { text: `Mordecai told Esther, “Perhaps you became queen for such a time as this.” Esther asked everyone to pray and fast for three days, and she did too.`, ref: "Esther 4:13–16" },
      { text: `Then Esther went to see the king, even though no one was allowed in without being called. The king was pleased to see her, and held out his golden sceptre. She was safe!`, ref: "Esther 5:1–3" },
      { text: `Esther bravely told the king about Haman’s wicked plan. The king stopped it, and Esther’s people were saved. Everyone celebrated with great joy!`, ref: "Esther 7:3–6; 8:15–17" },
    ],
    ending: `Like Esther, God can use you to do brave and good things.`,
  },
  {
    id: "storm",
    title: "Jesus Calms the Storm",
    tagline: "Even the wind and waves obey Him.",
    theme: "Peace",
    ages: "3+",
    cover: 5,
    pages: [
      { text: `Jesus spent the whole day teaching the crowds by the lake. When evening came, He said to His disciples, “Let us go over to the other side.”`, ref: "Mark 4:35–36" },
      { text: `They got into a boat and set off across the lake. Jesus was very tired, so He lay down at the back of the boat and fell fast asleep on a cushion.`, ref: "Mark 4:38" },
      { text: `Suddenly a fierce storm came! The wind howled, and big waves crashed over the boat, until it was nearly filling with water.`, ref: "Mark 4:37" },
      { text: `The disciples were terrified. They woke Jesus up and cried, “Teacher, don’t you care that we are going to drown?”`, ref: "Mark 4:38" },
      { text: `Jesus stood up. He spoke to the wind and the waves: “Peace! Be still!” At once the wind stopped, and the lake became completely calm.`, ref: "Mark 4:39" },
      { text: `The disciples were amazed. “Who is this?” they asked each other. “Even the wind and the waves obey Him!”`, ref: "Mark 4:40–41" },
    ],
    ending: `When you feel afraid, remember that Jesus is with you. He is stronger than any storm.`,
  },
  {
    id: "sheep",
    title: "The Lost Sheep",
    tagline: "Jesus tells a story about a shepherd who never gives up.",
    theme: "God’s love",
    ages: "3+",
    cover: 5,
    pages: [
      { text: `One day Jesus told a story. “There was once a shepherd who had a hundred sheep. He loved every single one of them.”`, ref: "Luke 15:3–4" },
      { text: `At the end of the day, the shepherd counted his sheep: ninety-seven, ninety-eight, ninety-nine… One sheep was missing!`, ref: "Luke 15:4" },
      { text: `The shepherd left the ninety-nine safe together and went looking for the lost one. He searched over the hills and between the rocks.`, ref: "Luke 15:4" },
      { text: `Then he heard a little “Baa!” There was the lost sheep, caught in a thorny bush. The shepherd had found it!`, ref: "Luke 15:5" },
      { text: `The shepherd was so happy! He lifted the little sheep into his arms and carried it all the way home.`, ref: "Luke 15:5" },
      { text: `He called his friends and neighbours together and said, “Celebrate with me! I have found my lost sheep!” Jesus said that heaven is full of joy like that when one person comes back to God.`, ref: "Luke 15:6–7" },
    ],
    ending: `You are precious to God. He loves you and will always come looking for you.`,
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
