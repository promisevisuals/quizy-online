/**
 * Science and Social Studies questions, grouped by theme. A week's topic is matched to themes by the
 * pattern after "#"; lines are "question|right answer|wrong|wrong|wrong". "<" before the pattern marks
 * themes for the youngest learners (nursery), ">" for Year 3 work and up.
 */
import { type SQ, mc, pick, shuffle } from "./core";

const SCIENCE = `
#<myself|my body|parts of the body|human body|body
Which part of the body do we use to see?|Eyes|Ears|Nose|Legs
Which part do we use to walk?|Legs|Eyes|Ears|Hair
How many fingers are on one hand?|5|3|10|8
Which part of the body do we use to hear?|Ears|Eyes|Mouth|Hands
What covers the outside of our body?|Skin|Hair|Teeth|Bones
Where is your nose?|On your face|On your leg|On your back|On your hand
#sense|sight|hearing|smell|taste|touch|eye|ear|nose|tongue|skin
How many senses do we have?|5|3|7|10
We smell with our…|nose|ears|eyes|feet
We taste food with our…|tongue|nose|ears|skin
We feel hot and cold with our…|skin|eyes|hair|teeth
We see colours with our…|eyes|ears|nose|tongue
Which sense tells you that a drum is loud?|Hearing|Taste|Smell|Sight
Which sense tells you sugar is sweet?|Taste|Hearing|Sight|Touch
#<fruit|food|vegetable
Which of these is a fruit?|Mango|Yam|Rice|Bread
Which fruit is yellow when ripe?|Banana|Watermelon inside|Lime|Avocado
Which of these is a vegetable?|Spinach (green)|Orange|Mango|Pineapple
Fruits are good for us because they…|keep us healthy|make us sleepy|are hard|are hot
#insect
How many legs does an insect have?|6|4|8|2
Which of these is an insect?|Butterfly|Spider|Goat|Lizard
Which insect makes honey?|Bee|Housefly|Mosquito|Ant
Which insect can spread malaria?|Mosquito|Butterfly|Bee|Ladybird
Which insect lives in a large group and carries food?|Ant|Butterfly|Dragonfly|Grasshopper
The body of an insect has how many parts?|3|2|5|1
#air|wind
Can we see air?|No|Yes|Only at night|Only in rain
Which of these needs air to live?|All living things|Only birds|Only fish|Only plants
What do we call moving air?|Wind|Rain|Smoke|Steam
Which of these is filled with air?|A balloon|A stone|A book|A spoon
Which thing is moved by wind?|A kite|A table|A house|A tree trunk
Air is made of different…|gases|stones|liquids|metals
We breathe in a gas called…|oxygen|smoke|steam|carbon
#water|rain|river|float|sink
Where does rain come from?|Clouds|The ground|Trees|The sun
Which of these is a source of water?|A river|A chair|A road|A tree
Which of these floats on water?|A cork|A stone|A key|A nail
Which of these sinks in water?|A stone|A leaf|A plastic ball|A feather
We should drink water that is…|clean|dirty|from a puddle|salty
Water that falls from clouds is called…|rain|wind|soil|steam
We use water for…|drinking, cooking and washing|making stones|building roads|nothing
#states of water|states and changes|changes of state|matter|melt|freez|evapor
Ice is water in which state?|Solid|Liquid|Gas|Plasma
When ice is heated it…|melts|freezes|evaporates|grows
When water is heated a lot it becomes…|steam|ice|soil|oil
Turning a liquid into a solid is called…|freezing|melting|boiling|evaporation
Matter is anything that has weight and…|takes up space|is alive|is hot|is a liquid
Which is a gas?|Steam|Ice|Wood|Milk
Water vapour turning back into water is called…|condensation|melting|freezing|burning
#water cycle|weather instruments|cloud
The water cycle starts when the sun heats water and it…|evaporates|freezes|sinks|melts
Clouds are made of tiny…|water droplets|stones|feathers|insects
Which instrument measures temperature?|Thermometer|Rain gauge|Wind vane|Ruler
Which instrument measures rainfall?|Rain gauge|Thermometer|Barometer|Clock
A wind vane shows the…|direction of the wind|amount of rain|time|heat
#weather|climate|season|changes in nature
What is the weather like when the sun is shining?|Sunny|Rainy|Windy|Snowy
Which two seasons does Nigeria have?|Rainy and dry|Summer and winter|Spring and autumn|Snow and ice
The cold, dusty wind in Nigeria around December is called…|Harmattan|Monsoon|Typhoon|Breeze
What should you carry on a rainy day?|An umbrella|Sunglasses only|A fan|A kite
The weather of a place over many years is its…|climate|day|wind|rain
Cutting down too many trees can lead to…|climate change|more rain only|cleaner air|more animals
#soil|stone|rock|erosion
Which type of soil holds the most water?|Clay soil|Sandy soil|Gravel|Stones
Which soil is best for farming?|Loamy soil|Sandy soil|Clay only|Rocky soil
Soil is made from broken…|rocks and dead plants|glass|plastic|metal
Washing away of top soil by rain or wind is called…|erosion|eruption|evaporation|digestion
Planting trees helps to…|stop soil erosion|cause erosion|make soil salty|kill worms
Which animal makes soil better by digging?|Earthworm|Lion|Fish|Eagle
Sand is used to make…|glass and blocks|paper|cloth|bread
#living|non-living|plant|animal|life cycle|habitat|growth|developmental
Which of these is a living thing?|A goat|A stone|A chair|A car
Which of these is non-living?|A table|A tree|A dog|A baby
Living things need food, water and…|air|plastic|stones|paint
Plants make their food using…|sunlight|darkness|stones|sand
Which part of a plant takes in water from the soil?|Roots|Flowers|Fruits|Leaves
A baby frog is called a…|tadpole|calf|kid|chick
A butterfly comes from a…|caterpillar|tadpole|chick|fish
A young goat is called a…|kid|cub|puppy|calf
Where does a fish live?|In water|In a tree|In a desert|In a nest
Animals that eat only plants are called…|herbivores|carnivores|omnivores|insects
Animals with backbones are called…|vertebrates|invertebrates|insects|plants
#pet|domestic|wild|animal movement|animals and their sounds
Which of these is a wild animal?|Lion|Goat|Hen|Cat
Which of these is a pet?|Cat|Lion|Crocodile|Snake
How does a fish move?|It swims|It flies|It hops|It crawls
How does a bird move?|It flies|It swims only|It crawls|It slithers
How does a snake move?|It slithers|It flies|It hops|It runs on legs
Which animal gives us milk?|Cow|Lion|Snake|Fish
#colour
What colour is grass?|Green|Red|Blue|Black
What colour is a ripe tomato?|Red|Green|Blue|Purple
Which is a primary colour?|Blue|Green|Orange|Purple
Red and yellow make…|orange|green|purple|blue
Blue and yellow make…|green|orange|brown|pink
Red and blue make…|purple|green|yellow|orange
#light|shadow|reflection|refraction|transparent|opaque|translucent
What is our main source of light?|The sun|The moon|A stone|Water
A shadow forms when light is…|blocked|bright|wet|hot
Which material is transparent?|Clear glass|Wood|Stone|Cardboard
A mirror works by…|reflecting light|making light|absorbing sound|heating water
Which of these is opaque?|A brick wall|Clear water|Window glass|Air
A straw in water looks bent because of…|refraction|reflection|magnetism|friction
#sound|vibration
Sound is made when things…|vibrate|melt|grow|sleep
Which of these makes a loud sound?|A drum|A feather|A leaf|A cloth
We hear sound with our…|ears|eyes|nose|skin
Sound travels fastest through…|solids|air|empty space|nothing
#heat|temperature
Which of these gives heat?|Fire|Ice|Water|Leaves
We measure temperature with a…|thermometer|ruler|scale|clock
Heat moves through a metal spoon by…|conduction|reflection|evaporation|digestion
Which of these is a good conductor of heat?|Iron|Wood|Plastic|Rubber
#magnet
A magnet attracts objects made of…|iron|wood|plastic|paper
Which of these will a magnet pick up?|A pin|A rubber band|A pencil|A cloth
The two ends of a magnet are called…|poles|corners|sides|heads
Like poles of magnets…|repel (push away)|attract|stick forever|melt
#force|push|pull|motion|friction
Opening a door is an example of a…|push or pull|sound|light|smell
A force that slows a moving ball is…|friction|magnetism|light|heat
Gravity pulls things…|down to the earth|up to the sky|sideways|nowhere
Kicking a ball is a…|push|pull|sound|melt
#simple machine|tool|lever|pulley|inclined|work
Which is a simple machine?|A lever|A computer|A radio|A car engine
A see-saw is an example of a…|lever|pulley|wheel|screw
Which machine is used to lift water from a well?|Pulley|Lever|Wedge|Screw
A ramp used to push a load up is an…|inclined plane|axle|pulley|wedge
A pair of scissors is made of two…|levers|pulleys|ramps|wheels
Simple machines help us to…|do work more easily|sleep|eat|read
#energy|electric|circuit|renewable|solar
Which is a source of energy?|The sun|A stone|A book|A spoon
Which energy source will never run out?|Sunlight|Petrol|Coal|Kerosene
A complete path for electricity is called a…|circuit|socket|bulb|wire
We should never touch a socket with…|wet hands|dry hands|gloves|a smile
A battery stores…|chemical energy|water|air|sound
A fan changes electrical energy into…|movement (kinetic) energy|light only|food|water
#material|hard|soft|rough|smooth|mixture|separat
Which material is hard?|Stone|Cotton wool|Sponge|Pillow
Which material is soft?|Cotton wool|Stone|Iron|Glass
Which surface is rough?|Sandpaper|Glass|A mirror|Paper
Separating sand from water can be done by…|filtering|boiling|freezing|melting
Salt in water can be separated by…|evaporation|filtering with a net|magnet|sieving
Which is a mixture?|Garri and sugar|Pure water|Gold|Salt
#health|hygiene|clean|teeth|mouth|disease|sanitation|waste|pollution|fitness|exercise
How many times should you brush your teeth each day?|At least twice|Once a week|Never|Once a month
We should wash our hands…|before eating and after the toilet|only on Sunday|never|after eating only
Which disease is spread by mosquitoes?|Malaria|Cold|Toothache|Cough
Dirty water can cause…|cholera|strong bones|good sight|growth
Where should we put rubbish?|In a dustbin|On the road|In the river|Under the bed
Smoke from cars and factories causes…|air pollution|clean air|rain|good health
Sleeping under a treated net prevents…|malaria|toothache|hunger|cold
#food|nutrient|diet|digest
Which food gives us energy?|Rice (carbohydrate)|Water|Salt|Pepper
Which food helps us grow (body building)?|Beans (protein)|Sugar|Oil|Salt
Fruits and vegetables give us…|vitamins|plastic|stones|petrol
Eating different classes of food is called a…|balanced diet|fast|snack|feast
Digestion begins in the…|mouth|feet|lungs|eyes
#circulat|blood|heart|respirat|lung|skelet|bone|excret|kidney|reproduction
The heart pumps…|blood|air|food|water only
We breathe with our…|lungs|heart|stomach|kidneys
The bones of the body together are called the…|skeleton|muscles|skin|blood
The skull protects the…|brain|heart|stomach|legs
The kidneys help to remove…|waste from the blood|food|air|bones
Babies grow inside their mother's…|womb|stomach|heart|lungs
#computer|technology|internet|programming|word processing|presentation|storage|virus|input|output|hardware|software|information|data|communication
Which part of the computer shows pictures?|Monitor|Keyboard|Mouse|Printer
Which is an input device?|Keyboard|Monitor|Printer|Speaker
Which is an output device?|Printer|Mouse|Keyboard|Scanner
A program used to type letters is a…|word processor|game|virus|calculator
On the internet, you should never share your…|password|favourite colour|school subject|smile
A harmful program that damages a computer is a…|virus|mouse|game|keyboard
A flash drive is used to…|store files|cook food|print pages|take photos
Which device is used to make phone calls?|Mobile phone|Television|Radio|Fan
#solar system|earth|planet|moon|day and night|revolution|rotation
Which is the closest star to the earth?|The sun|The moon|Mars|Venus
How many planets are in our solar system?|8|5|10|12
Day and night happen because the earth…|rotates (spins)|stops|is flat|is hot
The earth goes round the sun in about…|365 days|7 days|30 days|24 hours
Which planet do we live on?|Earth|Mars|Jupiter|Saturn
The moon goes round the…|earth|sun only|stars|clouds
#transport|vehicle|road|communication|building
Which is a means of air transport?|Aeroplane|Canoe|Bicycle|Train
Which travels on water?|Ship|Lorry|Okada|Train
Which is a means of communication?|Telephone|Bucket|Chair|Shoe
Before crossing the road, we look…|left, right, then left again|up only|down|behind
Buildings made of mud and thatch are found mostly in…|villages|space|the sea|deserts only
#environment|conservation|natural resource|sustainable|recycl|climate
Which of these is a natural resource?|Crude oil|Plastic chair|Television|Car
Planting trees is good for the…|environment|road|dustbin|market
Using things again is called…|recycling|burning|wasting|dumping
Cutting down forests without replanting is called…|deforestation|farming|recycling|conservation
Which is a renewable resource?|Trees|Coal|Crude oil|Gold
#measurement|measuring|length|mass|time
We measure length with a…|ruler or tape|thermometer|scale|clock
We measure mass with a…|weighing scale|ruler|thermometer|cup
We measure time with a…|clock|ruler|thermometer|scale
How many minutes are in one hour?|60|100|24|30
#<my school|classroom|greeting|my family|our country
Where do we go to learn?|School|Market|Hospital|Farm
Who teaches us in class?|The teacher|The driver|The cook|The doctor
What do we say to greet someone in the morning?|Good morning|Good night|Goodbye|Sorry
Which of these do we find in a classroom?|A chalkboard|A cooker|A bed|A car
Who are the members of your family?|Father, mother, brothers and sisters|Teachers only|Strangers|Shopkeepers
What is the name of our country?|Nigeria|Ghana|Kenya|Egypt
#shape|construction
How many sides does a triangle have?|3|4|5|6
Which shape is round?|Circle|Square|Triangle|Rectangle
A box is shaped like a…|cuboid|sphere|cone|circle
Which material can be folded to make shapes?|Paper|Stone|Glass|Iron
Which tool is used to cut wood?|Saw|Spoon|Comb|Pen
Which shape has 4 equal sides?|Square|Triangle|Circle|Oval
#safety|safe
What number do you call for an emergency in Nigeria?|112|123|999 only|000
Medicine should be given by…|a doctor or parent|a stranger|a friend|anyone
You should not play with…|matches and fire|books|balls|toys
If you smell gas at home, you should…|tell an adult and open windows|light a match|ignore it|close all windows
`;

const SOCIAL = `
#<finger|tidy|dress|button|pack|fold|pour|belonging
What do we do with our toys after playing?|Put them away|Throw them|Hide them in the kitchen|Break them
Before going out we should…|dress neatly|stay dirty|wear wet clothes|go barefoot always
Where do we keep our books?|In our school bag|On the floor|In the rain|In the pot
We should fold our clothes and…|keep them tidy|throw them away|sleep on them|wet them
#wash|clean|hygiene|toilet|teeth|mouth|eyes|footwear|illness|health
When should you wash your hands?|After using the toilet|Only on Sunday|Never|Only at night
What do we use to brush our teeth?|Toothbrush and toothpaste|Soap only|A comb|A spoon
After using the toilet, we should…|flush and wash our hands|run away|eat food|touch our face
When you are sick, you should…|tell a parent or teacher|hide it|go and play|eat sweets
We should bathe…|every day|once a month|only on holidays|never
To care for your eyes, do not…|rub them with dirty hands|sleep at night|eat carrots|blink
#table manners|snack|clearing|food|breakfast|eating|nutrient|vegetable|fruit
Before eating, we should…|wash our hands|play with sand|run around|shout
It is good manners to eat with your mouth…|closed|wide open|full of talk|upside down
The first meal of the day is…|breakfast|lunch|dinner|supper
Which is a healthy snack?|A fruit|Too many sweets|Soft drink every hour|Chewing gum only
Which of these is a vegetable?|Ugu (pumpkin leaf)|Mango|Orange|Banana
Which of these is a fruit?|Pawpaw|Onion|Spinach|Yam
We should wash fruits before eating to remove…|dirt and germs|taste|colour|seeds
Food helps us to…|grow and stay healthy|sleep forever|become weak|cry
#safety|first aid|safe|danger|child protection|trafficking|stranger|drug|healthy choices|life skills
If a stranger offers you sweets, you should…|say no and tell an adult|follow them|eat them|keep it secret
A first aid box is used for…|treating small injuries|keeping toys|storing food|cooking
Medicine should be given only by…|a doctor, nurse or parent|a friend|a stranger|a classmate
If someone touches you in a bad way, you should…|tell a trusted adult|keep it secret|laugh|do nothing
Taking drugs without a doctor's advice is…|dangerous|healthy|clever|fun
If someone promises you a job far away without your parents, you should…|tell your parents at once|go quietly|pack your bag|give them your phone
Which number do you call in an emergency in Nigeria?|112|555|0|101
#road safety|transport
Where should we cross the road?|At the zebra crossing|Anywhere|Between cars|At a bend
What does a red traffic light mean?|Stop|Go|Run|Dance
What does a green traffic light mean?|Go|Stop|Sleep|Turn back
Which of these is land transport?|Bus|Ship|Aeroplane|Canoe
Which carries goods by sea?|Ship|Bicycle|Lorry|Train
Passengers in a car should wear a…|seat belt|cap only|scarf|crown
#communication
Which is a modern means of communication?|Mobile phone|Talking drum|Town crier|Smoke signal
Which is a traditional means of communication?|Talking drum|Email|Television|Text message
We send a letter through the…|post office|hospital|market|bank
#festival|religio|religion|tolerance
Christians celebrate Christmas to remember the birth of…|Jesus Christ|Prophet Muhammad|Moses|Abraham
Muslims celebrate Eid-el-Fitr after the fast of…|Ramadan|Lent|Easter|Christmas
Respecting other people's religion is called religious…|tolerance|fighting|hatred|selfishness
Christians worship in a…|church|mosque|market|bank
Muslims worship in a…|mosque|church|school|hospital
#family|parent|marriage|parenthood
Who is the head of a family?|The father (or a parent)|The baby|The visitor|The teacher
Your father's mother is your…|grandmother|sister|aunt|cousin
Your mother's brother is your…|uncle|nephew|grandfather|son
A family with father, mother and children only is a…|nuclear family|extended family|class|village
A family that includes grandparents, uncles and aunts is an…|extended family|nuclear family|army|club
Good family members…|love and help one another|fight every day|tell lies|steal
Marriage is the union of a man and a woman as…|husband and wife|brother and sister|teacher and pupil|friends only
Responsible parents provide food, shelter and…|education|weapons|drugs|nothing
Bride price is paid in a…|traditional marriage|market|school|football match
#culture|custom|tradition|language|dress
Culture is the total way of…|life of a people|eating only|sleeping|driving
Which is a Nigerian language?|Hausa|French|Spanish|German
Which of these is part of culture?|Food, dress and language|Rain|Air|Sunlight
In Yoruba culture, a younger person greets an elder by…|bowing or kneeling|shouting|waving only|turning away
Agbada and buba are examples of traditional…|dress|food|music|houses
Tuwo shinkafa is a food popular among the…|Hausa|French|Chinese|English
Which foreign culture affects how many young people dress?|Western culture|Bird culture|Rain culture|Soil culture
#nigeria|national|symbol|unity|diversity|people|country
What is the capital of Nigeria?|Abuja|Lagos|Kano|Ibadan
What are the colours of the Nigerian flag?|Green, white, green|Red, white, blue|Green and yellow|Black and gold
Nigeria became independent in…|1960|1914|1999|1963
How many states are in Nigeria?|36|30|20|50
The animal on the Nigerian coat of arms is the…|eagle|lion|elephant|goat
Nigeria's currency is the…|naira|dollar|cedi|pound
Our motto is "Unity and Faith, Peace and…|Progress"|Money"|Football"|Food"
Which ethnic groups are the largest in Nigeria?|Hausa, Yoruba and Igbo|English and French|Zulu and Xhosa|Akan and Ewe
#value|moral|honest|integrity|cooperat|respect|good citizen|citizenship|responsib|rights|social justice|equality
Telling the truth is called…|honesty|stealing|cheating|lying
Which is a good moral value?|Respect for elders|Stealing|Lying|Cheating
Working together to do something is called…|cooperation|fighting|cheating|laziness
A good citizen should…|obey the laws|break the laws|destroy property|cheat others
Every child has a right to…|education|be beaten|work in a factory|stay hungry
Which is a duty of a citizen?|Paying tax|Stealing|Lying|Fighting
Treating everyone fairly is called…|social justice|injustice|cheating|bullying
Cheating in an exam is an example of…|bad morals|good morals|honesty|hard work
#leader|leadership|followership|mobiliz|community|helper|occupation
Who leads a school?|The head teacher|The gatekeeper|A pupil|A visitor
Who is the leader of a state in Nigeria?|The governor|The president|The chairman|The king of England
Who leads Nigeria?|The president|A governor|A teacher|A doctor
A good leader should be…|honest and fair|selfish|lazy|rude
Who helps us when there is a fire?|Firefighters|Farmers|Tailors|Drivers
Who treats sick people?|A doctor|A carpenter|A barber|A farmer
Who grows food crops?|A farmer|A pilot|A banker|A mechanic
A good follower should…|obey and support good leaders|cause trouble|disobey rules|be lazy
#democracy|government|election|vote
In a democracy, leaders are chosen by…|voting|force|money only|fighting
The minimum voting age in Nigeria is…|18 years|10 years|25 years|5 years
The three arms of government are the executive, legislature and…|judiciary|army|police|market
Laws are made by the…|legislature|judiciary|police|army
#conflict|peace
A disagreement between people is a…|conflict|party|game|song
We can settle quarrels by…|talking peacefully|fighting|insulting|shouting
#environment|waste|water in our community|caring for
Where should rubbish go?|In the dustbin|In the gutter|On the road|In the river
Blocked drains can cause…|flooding|good health|sunshine|wind
Sanitation helps to keep our environment…|clean|dirty|smelly|noisy
#needs|wants|money|trade|wage|income|employ|labour|goods|made|globali|international
Food, clothing and shelter are our basic…|needs|wants|toys|games
A toy is an example of a…|want|need|shelter|food
Money earned from work is called…|income|tax|loan|gift
A person who has no job but is looking for one is…|unemployed|employed|retired|a student
Goods made in Nigeria are called…|Nigerian-made goods|foreign goods|free goods|old goods
Buying Nigerian-made goods helps…|our economy grow|other countries only|nobody|prices rise
Workers join together in a…|trade union|market|club for children|church
The United Nations helps countries to keep…|peace|wars|secrets|animals
#exercise|fitness
Exercise helps our body to stay…|strong and healthy|weak|sick|tired always
Which is a good exercise?|Skipping|Sleeping all day|Watching TV|Eating sweets
`;

type Theme = { re: RegExp; level: "<" | ">" | ""; qs: [string, string, string[]][] };
function parse(src: string): Theme[] {
  const themes: Theme[] = [];
  for (const line of src.split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("#")) {
      const lv = line[1] === "<" || line[1] === ">" ? (line[1] as "<" | ">") : "";
      themes.push({ re: new RegExp(line.slice(lv ? 2 : 1), "i"), level: lv, qs: [] });
      continue;
    }
    const [q, r, ...w] = line.split("|");
    themes.at(-1)?.qs.push([q!, r!, w]);
  }
  return themes;
}
const BANK = { science: parse(SCIENCE), social: parse(SOCIAL) };

export function factQuestions(subject: "science" | "social", g: number, topics: string[], n: number): SQ[] {
  const themes = BANK[subject];
  let pool = themes.filter((t) => topics.some((tp) => t.re.test(tp)));
  if (!pool.length) {
    // Unmatched topic (e.g. a revision week): mix themes suited to this level.
    pool = themes.filter((t) => (g <= 1 ? t.level !== ">" : t.level !== "<"));
  }
  const items = shuffle(pool.flatMap((t) => t.qs));
  // Top up from same-level themes so a lesson always has enough questions.
  if (items.length < n) {
    const extra = shuffle(themes.filter((t) => !pool.includes(t) && (g <= 1 ? t.level === "<" || t.level === "" : t.level !== "<")).flatMap((t) => t.qs));
    items.push(...extra.slice(0, n - items.length));
  }
  return items.slice(0, n).map(([q, r, w]) => mc(q, r, w));
}

/** A themed question pool for a subject, used by revision rounds. */
export function hasFacts(subject: string) {
  return subject === "science" || subject === "social";
}
export const anyFact = (subject: "science" | "social") => pick(BANK[subject]);
