/** Three quick questions for each Bible story. `ok` is the index of the right answer. */
export type StoryQ = { q: string; a: string[]; ok: number };

export const STORY_QUIZ: Record<string, StoryQ[]> = {
  christmas: [
    { q: "Which angel visited Mary?", a: ["Michael", "Gabriel", "Raphael"], ok: 1 },
    { q: "Where did Mary lay baby Jesus?", a: ["In a manger", "In a basket", "In a boat"], ok: 0 },
    { q: "What did the wise men follow?", a: ["A river", "A rainbow", "A special star"], ok: 2 },
  ],
  creation: [
    { q: "What did God make on the very first day?", a: ["Animals", "Light", "The moon"], ok: 1 },
    { q: "On which day did God make people?", a: ["The sixth day", "The second day", "The fourth day"], ok: 0 },
    { q: "What did God do on the seventh day?", a: ["Made the sea", "Made the birds", "He rested"], ok: 2 },
  ],
  noah: [
    { q: "What did God tell Noah to build?", a: ["A tower", "An ark", "A house"], ok: 1 },
    { q: "How did the animals come to the ark?", a: ["Two by two", "One at a time", "Ten by ten"], ok: 0 },
    { q: "What did God put in the sky as a promise?", a: ["A star", "A cloud", "A rainbow"], ok: 2 },
  ],
  david: [
    { q: "What was David’s job before he fought Goliath?", a: ["Fisherman", "Shepherd", "Carpenter"], ok: 1 },
    { q: "How many smooth stones did David choose?", a: ["Five", "Three", "Ten"], ok: 0 },
    { q: "What did David use to throw the stone?", a: ["A bow", "His hand", "A sling"], ok: 2 },
  ],
  jonah: [
    { q: "Where did God tell Jonah to go?", a: ["Egypt", "Nineveh", "Jericho"], ok: 1 },
    { q: "What swallowed Jonah?", a: ["A big fish", "A lion", "A whale shark"], ok: 0 },
    { q: "How long was Jonah inside the fish?", a: ["One hour", "Seven days", "Three days and three nights"], ok: 2 },
  ],
  joseph: [
    { q: "What special gift did Jacob give Joseph?", a: ["A sword", "A coat of many colours", "A crown"], ok: 1 },
    { q: "Which country was Joseph taken to?", a: ["Egypt", "Babylon", "Persia"], ok: 0 },
    { q: "What did Joseph do when his brothers came to Egypt?", a: ["Sent them to prison", "Sent them away hungry", "Forgave them"], ok: 2 },
  ],
  daniel: [
    { q: "How many times a day did Daniel pray?", a: ["Once", "Three times", "Ten times"], ok: 1 },
    { q: "Who shut the lions’ mouths?", a: ["An angel God sent", "The king", "Daniel’s friends"], ok: 0 },
    { q: "What was the king’s name?", a: ["Pharaoh", "Saul", "Darius"], ok: 2 },
  ],
  moses: [
    { q: "Who chased God’s people to the Red Sea?", a: ["The Romans", "Pharaoh’s army", "The Philistines"], ok: 1 },
    { q: "What did Moses stretch out over the sea?", a: ["His staff", "A flag", "A rope"], ok: 0 },
    { q: "Who played a tambourine and sang after they crossed?", a: ["Esther", "Ruth", "Miriam"], ok: 2 },
  ],
  esther: [
    { q: "Who raised Esther like a daughter?", a: ["Haman", "Mordecai", "The king"], ok: 1 },
    { q: "What did the king hold out to Esther?", a: ["A golden sceptre", "A sword", "A crown"], ok: 0 },
    { q: "What did Esther do before going to the king?", a: ["Ran away", "Had a party", "Prayed and fasted"], ok: 2 },
  ],
  storm: [
    { q: "What was Jesus doing when the storm began?", a: ["Fishing", "Sleeping", "Rowing"], ok: 1 },
    { q: "What did Jesus say to the wind and waves?", a: ["“Peace! Be still!”", "“Go away!”", "“Hurry up!”"], ok: 0 },
    { q: "What happened after Jesus spoke?", a: ["It rained harder", "The boat sank", "Everything became calm"], ok: 2 },
  ],
  sheep: [
    { q: "How many sheep did the shepherd have?", a: ["Ten", "One hundred", "Twelve"], ok: 1 },
    { q: "How many sheep were lost?", a: ["One", "Ninety-nine", "Five"], ok: 0 },
    { q: "What did the shepherd do when he found it?", a: ["Left it there", "Sold it", "Carried it home and celebrated"], ok: 2 },
  ],
  jericho: [
    { q: "Who led God’s people to Jericho?", a: ["Moses", "Joshua", "David"], ok: 1 },
    { q: "How many times did they march around on the seventh day?", a: ["Seven times", "Once", "Twelve times"], ok: 0 },
    { q: "What happened when the people shouted?", a: ["It rained", "The gates opened slowly", "The walls fell down flat"], ok: 2 },
  ],
  donkey: [
    { q: "Who could see the angel first?", a: ["Balaam", "The donkey", "The king"], ok: 1 },
    { q: "What did God make the donkey do?", a: ["Talk", "Fly", "Sing"], ok: 0 },
    { q: "What did Balaam do in the end?", a: ["Cursed God’s people", "Ran away", "Blessed God’s people"], ok: 2 },
  ],
  axe: [
    { q: "Where did the axe head fall?", a: ["Into a well", "Into the Jordan River", "Into a fire"], ok: 1 },
    { q: "Why was the man so worried?", a: ["The axe was borrowed", "He hurt his foot", "It was raining"], ok: 0 },
    { q: "What did Elisha throw into the water?", a: ["A stone", "A coin", "A stick"], ok: 2 },
  ],
  naaman: [
    { q: "Who told Naaman about the prophet in Israel?", a: ["The king", "A little servant girl", "A soldier"], ok: 1 },
    { q: "How many times did Naaman wash in the Jordan?", a: ["Seven", "Three", "Ten"], ok: 0 },
    { q: "What happened to Naaman’s skin?", a: ["It turned blue", "It stayed the same", "It became clean like a child’s"], ok: 2 },
  ],
  ruth: [
    { q: "What did Ruth say to Naomi?", a: ["“Goodbye forever”", "“Where you go, I will go”", "“I want to go home”"], ok: 1 },
    { q: "What did Ruth gather in the fields?", a: ["Grain", "Flowers", "Stones"], ok: 0 },
    { q: "Whose field did Ruth work in?", a: ["Pharaoh’s", "Goliath’s", "Boaz’s"], ok: 2 },
  ],
  samaritan: [
    { q: "Who stopped to help the hurt man?", a: ["The priest", "The Samaritan", "The Levite"], ok: 1 },
    { q: "Where did the Samaritan take him?", a: ["To an inn", "To the temple", "To the river"], ok: 0 },
    { q: "Who is our neighbour, according to Jesus?", a: ["Only our friends", "Only people next door", "Anyone who needs help"], ok: 2 },
  ],
  zacchaeus: [
    { q: "Why did Zacchaeus climb a tree?", a: ["To pick fruit", "He was too short to see Jesus", "To hide from Jesus"], ok: 1 },
    { q: "Where did Jesus say He would stay?", a: ["At Zacchaeus’s house", "At the temple", "In the tree"], ok: 0 },
    { q: "What did Zacchaeus promise to do?", a: ["Climb higher", "Collect more taxes", "Give to the poor and pay people back"], ok: 2 },
  ],
  ravens: [
    { q: "Where did God send Elijah to hide?", a: ["To a palace", "To the Kerith Brook", "To the sea"], ok: 1 },
    { q: "Which birds brought Elijah food?", a: ["Ravens", "Doves", "Eagles"], ok: 0 },
    { q: "What did the ravens bring?", a: ["Fish and fruit", "Honey and milk", "Bread and meat"], ok: 2 },
  ],
  easter: [
    { q: "What did Jesus ride into Jerusalem?", a: ["A horse", "A donkey", "A camel"], ok: 1 },
    { q: "What did the angel say about Jesus?", a: ["“He is risen!”", "“He is sleeping.”", "“He went home.”"], ok: 0 },
    { q: "What was in front of the tomb?", a: ["A gate", "A tree", "A huge stone"], ok: 2 },
  ],
  midwives: [
    { q: "What were the brave midwives called?", a: ["Ruth and Naomi", "Shiphrah and Puah", "Mary and Martha"], ok: 1 },
    { q: "Who did the midwives respect more than the king?", a: ["God", "The soldiers", "Their neighbours"], ok: 0 },
    { q: "What did God give the midwives?", a: ["Gold", "A palace", "Families of their own"], ok: 2 },
  ],
  rhoda: [
    { q: "Who opened the prison gate for Peter?", a: ["A soldier", "An angel", "King Herod"], ok: 1 },
    { q: "What did Rhoda forget to do?", a: ["Open the door", "Say thank you", "Light the lamp"], ok: 0 },
    { q: "What were Peter’s friends doing?", a: ["Sleeping", "Eating", "Praying"], ok: 2 },
  ],
  eutychus: [
    { q: "Where was Eutychus sitting?", a: ["On the roof", "In the window", "By the door"], ok: 1 },
    { q: "Who hugged Eutychus and said he was alive?", a: ["Paul", "Peter", "Moses"], ok: 0 },
    { q: "Until when did they talk?", a: ["Lunchtime", "Midnight only", "The sun came up"], ok: 2 },
  ],
};
