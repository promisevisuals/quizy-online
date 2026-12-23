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
  /** A little-known story most children have never heard. */
  rare?: boolean;
  /** Short lessons shown at the end of the story. */
  lessons?: string[];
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
    lessons: [`Jesus is God’s greatest gift to us.`, `God keeps His promises, just as the angel said.`, `Like the shepherds, we can tell others the good news.`],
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
    lessons: [`God made everything, and it was very good.`, `You are made by God, and He loves you.`, `We should take care of God’s world and His animals.`],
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
    lessons: [`Obey God, even when others laugh or don’t understand.`, `God keeps us safe through hard times.`, `God always keeps His promises.`],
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
    lessons: [`Trust God when problems look giant-sized.`, `God can use children to do great things.`, `Courage comes from knowing God is with you.`],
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
    lessons: [`Running away from God never works.`, `Saying sorry to God brings a fresh start.`, `God loves everyone, even people we find hard to love.`],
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
    lessons: [`God is with us even when life is unfair.`, `Jealousy hurts families.`, `Forgiving others is a beautiful gift.`],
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
    lessons: [`Keep praying, even when it’s hard.`, `Stay faithful to God, even if others don’t.`, `God can protect us in scary places.`],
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
    lessons: [`When the way looks blocked, God can make a way.`, `Don’t be afraid; God fights for His people.`, `Always thank and praise God for what He does.`],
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
    lessons: [`God puts us where we are for a reason.`, `Pray before big decisions.`, `Speak up bravely for what is right.`],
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
    lessons: [`Jesus is with us in every storm.`, `Jesus is stronger than anything we fear.`, `We can talk to Jesus when we are afraid.`],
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
    lessons: [`Every single person matters to God.`, `God never gives up on us.`, `Heaven celebrates when someone comes back to God.`],
  },
  {
    id: "jericho",
    title: "The Walls of Jericho",
    tagline: "God’s people march, shout, and the walls come tumbling down.",
    theme: "Obedience",
    ages: "3+",
    cover: 6,
    pages: [
      { text: `After Moses, God chose Joshua to lead His people into the land He had promised them. But in the way stood Jericho, a city with huge, strong walls.`, ref: "Joshua 1:1–2; 6:1" },
      { text: `God gave Joshua a very unusual plan. “March around the city once a day for six days. Let the priests carry the ark and blow trumpets made from rams’ horns.”`, ref: "Joshua 6:2–4" },
      { text: `So every day, the priests blew their horns and carried the golden ark, and all the people marched quietly around the city walls. Then they went back to camp.`, ref: "Joshua 6:8–14" },
      { text: `On the seventh day, they got up early and marched around the city not once, but seven times!`, ref: "Joshua 6:15" },
      { text: `Then the priests blew a long blast on their horns, and Joshua said, “Shout! For the Lord has given you the city!” And all the people gave a mighty shout!`, ref: "Joshua 6:16, 20" },
      { text: `And the great walls of Jericho came tumbling down flat! God’s people had trusted His plan, and God did what no army could do.`, ref: "Joshua 6:20" },
    ],
    ending: `God’s plans may seem strange, but they always work.`,
    lessons: [`Obey God, even when His plan seems unusual.`, `Be patient; God’s timing is perfect.`, `God can do what we could never do on our own.`],
  },
  {
    id: "donkey",
    title: "The Donkey Who Talked",
    tagline: "A donkey sees an angel that her master cannot see.",
    theme: "Listening to God",
    ages: "3+",
    cover: 5,
    rare: true,
    pages: [
      { text: `A king named Balak wanted a man called Balaam to put a curse on God’s people. Balaam saddled his donkey and set off to see the king, even though God was not pleased.`, ref: "Numbers 22:4–22" },
      { text: `On the road, an angel of the Lord stood in the way, shining bright. Balaam could not see him, but his donkey could! So she turned off the road into a field.`, ref: "Numbers 22:22–23" },
      { text: `Next, the path went between two vineyard walls. When the donkey saw the angel again, she squeezed against the wall and squashed Balaam’s foot. Ouch!`, ref: "Numbers 22:24–25" },
      { text: `Then the path became so narrow there was nowhere to turn. When the donkey saw the angel, she lay down right there in the road. Balaam was very angry and hit her with his stick.`, ref: "Numbers 22:26–27" },
      { text: `Then God made the donkey talk! “What have I done to you, that you hit me three times?” she asked. Balaam was so surprised, he answered her back!`, ref: "Numbers 22:28–30" },
      { text: `Then God opened Balaam’s eyes, and he saw the angel too. Balaam was sorry. And instead of a curse, he spoke words of blessing over God’s people.`, ref: "Numbers 22:31–35; 23:11–12" },
    ],
    ending: `God can use anything, even a donkey, to help us listen to Him.`,
    lessons: [`When God says stop, listen and stop.`, `Be kind to animals; God cares for them.`, `God can turn a curse into a blessing.`],
  },
  {
    id: "axe",
    title: "The Axe Head That Floated",
    tagline: "A borrowed axe head is lost in the river, and God cares.",
    theme: "God cares",
    ages: "3+",
    cover: 5,
    rare: true,
    pages: [
      { text: `The prophet Elisha had a group of students who learned about God together. One day they said, “Our meeting place is too small. Let’s go to the Jordan River and build a bigger one.”`, ref: "2 Kings 6:1–2" },
      { text: `So they went down to the river and began chopping down trees. Elisha went with them.`, ref: "2 Kings 6:3–4" },
      { text: `As one man was chopping, the iron axe head flew off the handle and fell into the river with a SPLASH!`, ref: "2 Kings 6:5" },
      { text: `“Oh no, master!” he cried. “It was borrowed!” In those days, iron tools were very precious and hard to replace.`, ref: "2 Kings 6:5" },
      { text: `Elisha asked, “Where did it fall?” The man showed him the place. Elisha cut a stick and threw it into the water, and the heavy iron axe head floated up to the top!`, ref: "2 Kings 6:6" },
      { text: `“Pick it up,” said Elisha. So the man reached out his hand and took it. Now he could give back what he had borrowed!`, ref: "2 Kings 6:7" },
    ],
    ending: `No problem is too small for God to care about.`,
    lessons: [`God cares about small problems, not only big ones.`, `Take good care of things you borrow.`, `Be honest and ask for help when something goes wrong.`],
  },
  {
    id: "naaman",
    title: "Naaman and the Little Servant Girl",
    tagline: "A brave girl’s words lead a great commander to God.",
    theme: "Kindness",
    ages: "3+",
    cover: 6,
    rare: true,
    pages: [
      { text: `Naaman was the great commander of the army of Aram. He was brave and important, but he had a skin disease called leprosy, and no one could make him well.`, ref: "2 Kings 5:1" },
      { text: `In Naaman’s house there was a little servant girl who had been taken from Israel. She said kindly to Naaman’s wife, “If only my master would go to the prophet in Israel! He would heal him.”`, ref: "2 Kings 5:2–3" },
      { text: `So Naaman travelled to Israel with horses, chariots and gifts, and stopped at the house of the prophet Elisha. Elisha sent out a messenger: “Go and wash seven times in the Jordan River.”`, ref: "2 Kings 5:9–10" },
      { text: `Naaman was angry. “The rivers back home are better than this muddy river!” But his servants said, “If the prophet had asked you to do something hard, wouldn’t you have done it? Just go and wash!”`, ref: "2 Kings 5:11–13" },
      { text: `So Naaman went down into the Jordan River and dipped himself under the water: one, two, three, four, five, six… seven times!`, ref: "2 Kings 5:14" },
      { text: `His skin became clean and new, like a young child’s! Naaman said, “Now I know that there is no God in all the world except in Israel.”`, ref: "2 Kings 5:14–15" },
    ],
    ending: `God can use even a child to bring someone to Him.`,
    lessons: [`Your words can change someone’s life, even if you are young.`, `Be kind, even to people who are hard on you.`, `Obey God, even in simple things; pride gets in the way.`],
  },
  {
    id: "ruth",
    title: "Ruth and Naomi",
    tagline: "A loyal friend who would not leave.",
    theme: "Loyalty",
    ages: "3+",
    cover: 3,
    pages: [
      { text: `Naomi lived in the land of Moab with her family. Sadly, her husband and both her sons died. Naomi decided to go home to Bethlehem, and her daughters-in-law, Ruth and Orpah, began to go with her.`, ref: "Ruth 1:1–7" },
      { text: `Naomi told them to go back to their own families. Orpah kissed her goodbye, but Ruth held on to her and said, “Where you go, I will go. Your people will be my people, and your God will be my God.”`, ref: "Ruth 1:8–18" },
      { text: `Naomi and Ruth arrived in Bethlehem at the start of the barley harvest. They had no food, so Ruth went to the fields to pick up the leftover grain the workers dropped.`, ref: "Ruth 1:22; 2:2–3" },
      { text: `The field belonged to a kind man named Boaz. He heard how Ruth had looked after Naomi, and he told his workers, “Let her gather freely, and leave extra grain for her on purpose!”`, ref: "Ruth 2:4–16" },
      { text: `That evening, Ruth came home with a big basket of grain. “Who was so kind to you?” Naomi asked. When she heard it was Boaz, a relative of their family, Naomi praised God.`, ref: "Ruth 2:17–20" },
      { text: `Boaz married Ruth, and they had a baby boy named Obed. Naomi held the baby with great joy. Many years later, Obed’s grandson became King David!`, ref: "Ruth 4:13–17" },
    ],
    ending: `God sees loyal hearts, and He blesses them in surprising ways.`,
    lessons: [`Be a loyal friend, especially in hard times.`, `Hard work and kindness go together.`, `God cares for people who have lost a lot.`],
  },
  {
    id: "samaritan",
    title: "The Good Samaritan",
    tagline: "Who is my neighbour? Jesus tells a story.",
    theme: "Kindness",
    ages: "3+",
    cover: 5,
    pages: [
      { text: `A man asked Jesus, “Who is my neighbour?” So Jesus told a story.`, ref: "Luke 10:29–30" },
      { text: `“A man was travelling on the road from Jerusalem to Jericho. Robbers attacked him, took his things, and left him hurt by the side of the road.”`, ref: "Luke 10:30" },
      { text: `“A priest came walking down that road. When he saw the hurt man, he crossed over to the other side and kept going.”`, ref: "Luke 10:31" },
      { text: `“Then a Levite, who helped in the temple, came by. He looked at the man, but he also passed by on the other side.”`, ref: "Luke 10:32" },
      { text: `“Then a Samaritan came along. Samaritans and Jews were not friends. But when he saw the man, he felt sorry for him. He cleaned and bandaged his wounds and put him on his own donkey.”`, ref: "Luke 10:33–34" },
      { text: `“He took him to an inn and looked after him. The next day he paid the innkeeper and said, ‘Take care of him. If it costs more, I will pay when I come back.’” Jesus said, “Go and do the same.”`, ref: "Luke 10:35–37" },
    ],
    ending: `Being a good neighbour means helping anyone who needs it.`,
    lessons: [`Everyone is our neighbour, even people who are different from us.`, `Don’t walk past someone who needs help.`, `Kindness is shown by what we do, not only what we say.`],
  },
  {
    id: "zacchaeus",
    title: "Zacchaeus Climbs a Tree",
    tagline: "A short man, a tall tree and a changed heart.",
    theme: "A new start",
    ages: "3+",
    cover: 3,
    pages: [
      { text: `Zacchaeus was a tax collector in Jericho. He was very rich, because he took more money from people than he should have. Nobody liked him.`, ref: "Luke 19:1–2" },
      { text: `One day, Jesus came to Jericho, and big crowds filled the street. Zacchaeus wanted to see Jesus, but he was very short, and he could not see over the people.`, ref: "Luke 19:3" },
      { text: `So Zacchaeus ran ahead and climbed up a sycamore tree. Now he could see everything!`, ref: "Luke 19:4" },
      { text: `When Jesus reached the tree, He stopped and looked up. “Zacchaeus, come down quickly! I must stay at your house today.” Zacchaeus hurried down, full of joy.`, ref: "Luke 19:5–6" },
      { text: `Some people grumbled, “Jesus is visiting a sinner!” But at dinner, Zacchaeus’s heart was changed by Jesus’ love.`, ref: "Luke 19:7" },
      { text: `Zacchaeus stood up and said, “I will give half of what I own to the poor. And if I cheated anyone, I will pay them back four times as much!” Jesus said, “Today salvation has come to this house.”`, ref: "Luke 19:8–10" },
    ],
    ending: `Jesus came to look for lost people and give them a brand new start.`,
    lessons: [`No one is too small or too bad for Jesus to love.`, `When Jesus changes our hearts, we want to make things right.`, `Being honest and generous makes Jesus glad.`],
  },
  {
    id: "ravens",
    title: "Elijah and the Ravens",
    tagline: "God sends birds with breakfast and dinner.",
    theme: "God provides",
    ages: "3+",
    cover: 4,
    rare: true,
    pages: [
      { text: `Elijah was a prophet of God. King Ahab did many wrong things, so Elijah told him, “There will be no rain or dew in the land until I say so.”`, ref: "1 Kings 17:1" },
      { text: `And it stopped raining. The ground became dry and cracked, plants dried up, and food became hard to find.`, ref: "1 Kings 17:7; 18:2" },
      { text: `God told Elijah, “Go and hide by the Kerith Brook. You can drink from the brook.”`, ref: "1 Kings 17:2–4" },
      { text: `Then God said, “I have told the ravens to feed you there.” And every morning, big black ravens flew in, carrying bread and meat in their beaks!`, ref: "1 Kings 17:4–6" },
      { text: `And every evening, the ravens came again with bread and meat. Elijah ate, drank water from the brook, and thanked God.`, ref: "1 Kings 17:6" },
      { text: `Day after day, God kept Elijah safe and fed, in a place where there seemed to be nothing at all.`, ref: "1 Kings 17:5–6" },
    ],
    ending: `God knows what we need, and He can provide in the most surprising ways.`,
    lessons: [`God takes care of His children.`, `Obey God, even when you don’t understand His plan.`, `Say thank you to God for your food every day.`],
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
