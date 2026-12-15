/**
 * Wonder World: short, surprising, true facts, one card at a time.
 * Each line is "emoji|fact" (general packs) or "emoji|fact|reference" (Bible packs).
 * Facts are chosen to be well established; popular myths are left out or corrected.
 */

export type Fact = { id: string; e: string; t: string; r?: string };
export type Pack = { id: string; name: string; emoji: string; tone: string; blurb: string; facts: Fact[] };

function pack(id: string, name: string, emoji: string, tone: string, blurb: string, lines: string): Pack {
  const facts = lines
    .trim()
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l, i) => {
      const [e = "✨", t = "", r] = l.split("|");
      return { id: `${id}-${i}`, e, t, r };
    });
  return { id, name, emoji, tone, blurb, facts };
}

export const WORLD_PACKS: Pack[] = [
  pack("wonders", "Wonders of the World", "🏛️", "gold", "Great places people built", `
🔺|The Great Pyramid of Giza was the tallest building made by humans for about 3,800 years.
🔺|Of the Seven Wonders of the Ancient World, only the Great Pyramid is still standing.
🧱|The Great Wall of China is not one wall. It is many walls built over about 2,000 years.
🌕|You cannot see the Great Wall of China from the Moon with your eyes. That is a myth: it is far too thin.
🍚|Some parts of the Great Wall were stuck together with a mortar made from sticky rice.
🏜️|Petra, in Jordan, is a whole city carved straight into pink sandstone cliffs.
🪨|At Machu Picchu in Peru, many stones were cut so precisely that they fit together without any cement.
⚡|The Christ the Redeemer statue in Rio de Janeiro is struck by lightning several times every year.
🐍|At the spring and autumn equinoxes, shadows on the pyramid at Chichén Itzá look like a giant snake sliding down the steps.
🏟️|The Colosseum in Rome held about 50,000 people and had a huge cloth roof that sailors pulled across for shade.
💨|The local name for Victoria Falls is Mosi-oa-Tunya: "the smoke that thunders".
🐠|The Great Barrier Reef is the biggest thing ever built by living creatures. Astronauts can see it from space.
🏺|No one has ever found the Hanging Gardens of Babylon. Some historians think they never existed at all.
🗿|Some of the stones at Stonehenge were carried from Wales, about 225 km away, more than 4,000 years ago.
🗽|The Statue of Liberty was shiny copper-brown at first. Air and rain turned it green in about 20 years.
🗼|The Eiffel Tower grows up to about 15 cm taller on hot summer days, because metal expands in the heat.
🛕|Angkor Wat in Cambodia is the largest religious monument on Earth.
🕌|The Great Mosque of Djenné in Mali is the world's largest mud-brick building. Every year the whole town helps re-plaster it.
🌇|The Burj Khalifa in Dubai is so tall that people have watched the sunset at the bottom, then ridden up and watched it set again.
🇸🇩|Sudan has more ancient pyramids than Egypt: over 200 of them, built by the kings of Kush.
🏰|The walls and moats of old Benin City in Nigeria were once among the largest earthworks ever made by people.
🪔|The Taj Mahal took about 20,000 workers and over 20 years to build.
`),
  pack("animals", "Rare & Amazing Animals", "🦎", "green", "Creatures you've never heard of", `
🦎|An axolotl can regrow a lost leg, its tail, and even parts of its heart and brain.
🦓|The okapi of Congo has zebra stripes on its legs, but its closest relative is the giraffe.
🛡️|Pangolins are the only mammals covered in scales. Sadly, they are also the most trafficked mammals in the world.
👏|The shoebill stork can stand perfectly still for hours, then claps its huge beak to "talk".
🐻|Tardigrades, or water bears, are tiny animals that can survive being dried out, frozen, and even sent into space.
👆|The aye-aye of Madagascar taps on trees with a long, thin middle finger to find grubs hiding inside.
🦆|The platypus is a mammal that lays eggs, and its fur glows blue-green under ultraviolet light.
🦄|A narwhal's "horn" is really a tooth that can grow about 3 metres long.
🌸|The pink fairy armadillo is so small it could fit in your hand.
🦌|The saola of Vietnam and Laos was only discovered in 1992. Very few scientists have ever seen one alive.
🦜|The kakapo is a flightless parrot from New Zealand. There are only about 250 left, and every single one has a name.
🐬|The vaquita is the rarest sea mammal in the world. Only around ten are thought to be left.
🐉|A female Komodo dragon can have babies without a father.
🐙|An octopus has three hearts and blue blood.
🦉|An owl cannot move its eyes, so it turns its head instead, up to about 270 degrees.
🐦|Hummingbirds are the only birds that can fly backwards.
🐘|Elephants can "hear" deep rumbles through the ground with their feet.
🦥|A sloth can hold its breath for up to 40 minutes, longer than a dolphin.
🟫|Wombats make cube-shaped poo.
🦦|Sea otters hold hands while they sleep so they don't drift apart.
📸|The lyrebird of Australia can copy almost any sound: other birds, camera clicks, even chainsaws.
⚡|An electric eel can make a shock of more than 600 volts, enough to stun a horse.
🐬|Dolphins have their own special whistles that work like names.
🐦‍⬛|Crows can remember a human face for years, especially someone who was unkind to them.
🐆|A cheetah can reach about 100 km/h in a short sprint, as fast as a car on a highway.
`),
  pack("bugs", "Incredible Insects", "🐞", "red", "Tiny creatures, giant surprises", `
🐜|Scientists think there are about 20 quadrillion ants on Earth: around 2.5 million for every person.
🌌|Dung beetles use the light of the Milky Way to roll their balls in a straight line at night.
🐝|Honeybees dance to tell each other where flowers are. The "waggle dance" shows the direction and distance.
🦋|Butterflies taste with their feet.
✨|A firefly's light makes almost no heat. It is one of the most efficient lights in nature.
🏢|African termite mounds have air tunnels that keep them cool. Architects copied the idea for a building in Zimbabwe.
🦋|Monarch butterflies fly up to 4,000 km to spend the winter in Mexico.
🎯|Dragonflies catch up to 95% of the insects they chase, making them some of the best hunters on Earth.
🪳|A cockroach can live for about a week without its head.
🦟|Mosquitoes are the deadliest animal to humans, because they spread diseases like malaria.
🦟|Only female mosquitoes bite. They need blood to make their eggs.
🪲|The Goliath beetle of Africa is one of the heaviest insects. Its grubs can weigh about 100 grams.
🦗|Some stick insects grow about 60 cm long, as long as two school rulers.
🐞|When a ladybird is scared, it squeezes smelly yellow liquid out of its knees.
🐜|Some ants keep tiny aphids like farmers keep cows, "milking" them for a sweet juice.
🍄|Leafcutter ants don't eat the leaves they carry. They use them to grow fungus gardens for food.
🧵|One silkworm cocoon is made from a single thread that can be about 900 metres long.
🕷️|Weight for weight, spider silk is stronger than steel.
💥|The bombardier beetle sprays a boiling-hot chemical blast at its enemies.
⏳|Some cicadas live underground for 17 years before coming out to sing.
👑|A termite queen can lay thousands of eggs every single day.
🦗|A flea can jump about 100 times its own body length.
🐝|To make one jar of honey, bees visit about two million flowers.
`),
  pack("ocean", "Ocean Secrets", "🌊", "blue", "The deep blue unknown", `
🗺️|More than 80% of the ocean has never been explored by people.
🫧|Tiny ocean plants called phytoplankton make about half of the oxygen we breathe.
⛰️|The Mariana Trench is about 11 km deep. Mount Everest would fit inside with room to spare.
🐋|The blue whale is the biggest animal that has ever lived, bigger than any dinosaur.
❤️|A blue whale's heart can weigh around 180 kg.
🦈|Sharks were swimming in the sea before the first trees grew on land.
⏳|Greenland sharks may live for about 400 years, longer than any other animal with a backbone.
🪼|Jellyfish have no brain, no heart and no bones.
♾️|The "immortal jellyfish" can turn itself back into a baby and start its life again.
⭐|Sea stars have no blood. They pump seawater through their bodies, and have an eye at the tip of each arm.
🥊|The mantis shrimp punches so fast that the water around its claw briefly boils and flashes with light.
🐴|With seahorses, it is the father who carries the babies and gives birth.
🐙|An octopus can taste things with the suckers on its arms.
🐟|Snailfish have been found living more than 8,000 metres below the surface.
🌊|There are lakes and rivers at the bottom of the sea, made of extra-salty water.
🪸|Coral looks like a plant or a rock, but it is really made of tiny animals.
🐠|Clownfish are all born male. The biggest one in a group becomes female.
🐢|Sea turtles swim thousands of kilometres and come back to the beach where they hatched to lay their eggs.
🧂|If the ocean's salt were spread over all the land on Earth, it would be over 150 metres deep.
🔊|Sound travels about four times faster in water than in air.
👀|A box jellyfish has 24 eyes.
📍|Point Nemo is the spot in the ocean farthest from any land. The nearest people are often astronauts flying overhead.
`),
  pack("space", "Space & Stars", "🚀", "violet", "Out of this world", `
🪐|A day on Venus is longer than a year on Venus.
🌅|Venus spins backwards, so the Sun rises in the west there.
🪐|Saturn is so light for its size that it would float, if you could find a bath big enough.
💨|Neptune has the fastest winds in the solar system, about 2,000 km/h.
👣|The astronauts' footprints on the Moon could last millions of years, because there is no wind to blow them away.
☀️|About a million Earths could fit inside the Sun.
⏱️|Sunlight takes about 8 minutes to reach Earth. You always see the Sun as it was 8 minutes ago.
🏖️|Scientists think there are more stars in the universe than grains of sand on all of Earth's beaches.
☿️|A year on Mercury lasts only 88 Earth days.
🌋|Mars has Olympus Mons, a volcano about two and a half times taller than Mount Everest.
🌀|Jupiter's Great Red Spot is a storm bigger than the whole Earth that has lasted for hundreds of years.
📏|Astronauts grow up to about 5 cm taller in space, because their spines stretch without gravity.
🛰️|The International Space Station circles Earth about every 90 minutes, so astronauts see about 16 sunrises a day.
🤫|Space is completely silent. There is no air to carry sound.
🥄|A teaspoon of neutron star would weigh about a billion tonnes.
☄️|Halley's Comet comes back about every 76 years. Its next visit is in 2061.
🔄|Uranus spins on its side, like a ball rolling around the Sun.
🌙|The Moon moves about 3.8 cm farther away from Earth every year.
📱|A modern phone has millions of times more computing power than the computer that guided Apollo 11 to the Moon.
🌍|The Moon has "moonquakes", just like earthquakes on Earth.
🛰️|Nigeria launched its first satellite, NigeriaSat-1, in 2003.
`),
  pack("body", "Your Amazing Body", "🫀", "pink", "The machine you live in", `
🦴|Babies are born with about 300 bones. Some join together, so adults have 206.
👂|The smallest bone in your body is in your ear. It is about the size of a grain of rice.
💓|Your heart beats about 100,000 times every day.
🩸|If all your blood vessels were laid end to end, they would stretch about twice around the Earth.
🍽️|Your stomach makes a new lining every few days, so its own acid doesn't digest it.
😆|You can't tickle yourself, because your brain knows what's coming.
📏|You are about 1 cm taller in the morning than at night. The cushions in your spine squash down during the day.
☝️|No two people have the same fingerprints, not even identical twins.
🧠|Your brain is only about 2% of your weight, but uses about 20% of your energy.
🦠|There are about as many bacteria living in and on you as there are human cells in your body.
🦷|Tooth enamel is the hardest thing in your body.
🦵|Babies' kneecaps are soft cartilage. They turn into bone between about 3 and 5 years old.
💇|Hair grows about 1 cm every month.
💅|Fingernails grow faster than toenails.
🫁|If you could spread out the inside of your lungs, they would cover about half a tennis court.
⏱️|Your blood travels all the way around your body in about one minute.
👁️|You blink about 15 to 20 times a minute, which adds up to thousands of times a day.
🧪|Your stomach acid is strong enough to dissolve some metals.
🦴|Bone, weight for weight, is stronger than steel.
🐣|Goosebumps are left over from when our ancient ancestors had much more hair: fluffing it up kept them warm.
👃|Your nose works with your tongue: without smell, most foods would taste much the same.
`),
  pack("food", "Food Surprises", "🍯", "orange", "What's really on your plate", `
🍯|Honey hardly ever goes bad. Honey found in ancient Egyptian tombs was still safe to eat.
🥜|Peanuts are not nuts. They are legumes, like beans, and grow underground.
🍌|To a botanist, bananas are berries, but strawberries are not.
🥕|Long ago, most carrots were purple or yellow. Orange carrots became popular only a few hundred years ago.
🍠|Nigeria grows about two-thirds of all the yams in the world.
🌿|Nigeria is the world's biggest grower of cassava.
🍫|Chocolate comes from cocoa beans. Côte d'Ivoire, Ghana and Nigeria grow a large share of the world's cocoa.
🥒|A cucumber is about 96% water.
🍎|Apples float because about a quarter of an apple is air.
🍍|A pineapple plant takes about two years to grow one pineapple.
🍅|Tomatoes are fruits, because they grow from flowers and hold seeds.
🥔|Potatoes were the first vegetable ever grown in space, in 1995.
💊|In the 1830s, tomato ketchup was sold as a medicine.
🍓|A strawberry carries about 200 seeds on its outside.
🌰|Each cashew nut grows hanging under a fruit called a cashew apple.
🌸|Vanilla comes from an orchid flower. Most vanilla flowers are pollinated by hand, which is why it is so costly.
🍿|Popcorn pops because the tiny drop of water inside each kernel turns to steam and bursts it open.
🍚|Rice is the main food for more than half the people in the world.
🥑|An avocado only starts to ripen after it has been picked from the tree.
🌶️|Chilli "heat" is not a taste. It tricks the pain sensors in your mouth into feeling burning.
🥜|Kola nuts contain caffeine, and were used in the very first cola drinks.
🟢|Most "wasabi" served in restaurants is really horseradish dyed green.
`),
  pack("plants", "Plants & Trees", "🌳", "leaf", "Green life with secret powers", `
🎋|Some bamboo can grow almost a metre in a single day.
🌳|A big baobab tree can store more than 100,000 litres of water in its trunk.
⏳|Some baobab trees in Africa are more than 2,000 years old.
🌻|Young sunflowers turn to follow the Sun across the sky.
🌺|The biggest single flower in the world, the rafflesia, can be about a metre wide and smells like rotting meat.
🍄|Trees can share food with each other through underground networks of fungus.
🌲|A bristlecone pine in California is about 4,800 years old, one of the oldest living things on Earth.
📏|The tallest tree, a redwood called Hyperion, is about 116 metres tall.
🪤|A Venus flytrap counts: it only snaps shut when an insect touches its hairs twice.
🌿|The "touch-me-not" plant, common in Nigeria, folds up its leaves when you touch it.
🌴|A date palm seed about 2,000 years old was planted and sprouted into a healthy tree.
🌺|The cotton plant is a close cousin of the hibiscus.
🌱|Mosses have no true roots. They soak up water through their leaves.
🌳|A strangler fig starts life high up on another tree, then slowly wraps its roots all around it.
🌵|Welwitschia, from the Namib Desert, grows only two leaves in its whole life, and can live over 1,000 years.
🌧️|The Amazon rainforest helps make its own rain, sending rivers of water vapour into the sky.
🐸|Some pitcher plants are big enough to trap frogs, and even small rats.
🍃|There are more trees on Earth than stars in our galaxy: about 3 trillion.
🌾|Grass is one of the few plants that grows from its base, which is why it keeps growing after it's cut.
`),
  pack("earth", "Earth & Weather", "🌋", "teal", "Our wild planet", `
⚡|A bolt of lightning is about five times hotter than the surface of the Sun.
🧊|Antarctica is the biggest desert in the world. A desert is a place with very little rain or snow.
🏜️|The Sahara is about the size of the whole United States.
🦛|About 6,000 years ago, the Sahara was green, with lakes, hippos and crocodiles.
🌍|Earth is not a perfect ball. It bulges a little around the middle.
🌀|At the equator, the Earth spins at about 1,670 km/h, yet we don't feel it.
🥶|The coldest temperature ever measured was −89.2 °C, in Antarctica.
💧|Falling raindrops are not tear-shaped. They look more like little hamburger buns.
❄️|Every snowflake has six sides.
💥|The 1883 eruption of Krakatoa was so loud it was heard about 4,800 km away.
🌫️|Harmattan dust from the Sahara blows across the Atlantic and helps feed the plants of the Amazon rainforest.
🔥|The centre of the Earth is about as hot as the surface of the Sun.
🏔️|Mount Kilimanjaro has snow on top, even though it stands near the equator.
🌈|Rainbows are really full circles. We only see an arc because the ground gets in the way.
🏊|The Dead Sea is so salty that you float on top of it without trying.
☁️|A fluffy cloud can weigh as much as 100 elephants.
🌍|Africa is slowly splitting apart along the East African Rift. In millions of years a new ocean may form there.
🌡️|Earth's oceans soak up most of the extra heat from global warming.
🌋|There are more volcanoes under the sea than on land.
`),
  pack("tech", "Inventions & Technology", "💡", "indigo", "Clever ideas that changed everything", `
🐛|The first computer "bug" was a real moth, found stuck inside a computer in 1947.
💻|The first message sent over the early internet, in 1969, was "LO". The computer crashed while typing "LOGIN".
🔲|QR codes were invented in Japan in 1994 to keep track of car parts.
🐕|Velcro was invented after a man noticed burrs sticking to his dog's fur.
🫧|Bubble wrap was first meant to be a textured wallpaper.
🍫|The microwave oven was invented after a chocolate bar melted in an engineer's pocket while he worked near radar.
☕|The first webcam was set up at Cambridge University to watch a coffee pot.
✈️|The Wright brothers' first powered flight in 1903 lasted just 12 seconds.
📧|Email existed almost 20 years before the World Wide Web.
🎥|The first video ever posted on YouTube, in 2005, was 19 seconds long, filmed at a zoo.
🇳🇬|Philip Emeagwali, born in Nigeria, won the Gordon Bell Prize for supercomputing in 1989.
☁️|Solar panels still work on cloudy days, just less strongly.
🍞|Before rubber erasers, people rubbed out pencil marks with balls of bread.
⠿|Louis Braille invented his reading system for blind people when he was 15.
💡|Edison's team tested thousands of materials for the light bulb. One of the best was baked bamboo.
📷|The first photograph, taken in 1826, needed the camera to stay still for about 8 hours.
🆘|SOS was chosen as a distress signal because it is quick and easy to send in Morse code.
📱|The first mobile phone call was made in 1973. The phone weighed about a kilogram.
🔋|The word "robot" comes from a Czech word meaning "forced work".
🌐|The World Wide Web was invented in 1989 by Tim Berners-Lee, who gave it away for free.
`),
  pack("africa", "Africa & Nigeria", "🌍", "earth", "Treasures close to home", `
🗣️|More than 500 languages are spoken in Nigeria.
🌍|Africa has 54 countries, more than any other continent.
🏞️|The Nile is about 6,650 km long, often called the longest river in the world.
📅|Ethiopia has its own calendar with 13 months.
💵|Zuma Rock, near Abuja, is pictured on the ₦100 note.
🪨|Olumo Rock in Abeokuta was used as a hiding place and fortress during wars in the 1800s.
🗿|Nok terracotta sculptures from central Nigeria are more than 2,000 years old.
♨️|The Wikki Warm Spring in Yankari stays about 31 °C all year round.
🐒|Gashaka-Gumti is Nigeria's largest national park, home to chimpanzees and rare birds.
🇳🇬|Nigeria's green-white-green flag was designed by a student, Taiwo Akinkunmi, in 1959.
👑|Mansa Musa, king of Mali in the 1300s, is often called the richest person in history.
📜|Timbuktu in Mali was once home to huge libraries of handwritten books.
🌊|Lake Victoria is the largest lake in Africa.
🏔️|Kilimanjaro is the tallest mountain in the world that stands on its own, not in a range.
👶|Africa has the youngest population of any continent.
🪃|The River Niger starts close to the Atlantic in Guinea but flows away from the sea first, in a giant boomerang shape.
🏷️|Nigeria is named after the River Niger. The name was suggested in 1897 by a journalist, Flora Shaw.
🥁|The Yoruba talking drum can copy the rise and fall of spoken words, so it can "speak".
💦|Erin Ijesha (Olumirin) Waterfall in Osun State has seven levels, one above the other.
🦴|The oldest stone tools ever found, about 3.3 million years old, come from Kenya.
🧬|Africa has more human genetic variety than all the other continents put together.
`),
  pack("history", "History's Surprises", "🏺", "brown", "The past is stranger than you think", `
🔺|Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.
🎓|Oxford University is older than the Aztec Empire.
⛑️|Vikings did not wear horned helmets. That idea came from costumes in the 1800s.
⏱️|The shortest war in history, between Britain and Zanzibar in 1896, lasted about 40 minutes.
👷|The Egyptian pyramids were built by paid workers, not slaves. Archaeologists found their villages.
📏|Napoleon was not short. He was about average height for a Frenchman of his time.
💵|Paper money was first used in China about 1,000 years ago.
♟️|Chess began in India about 1,500 years ago.
🟣|In ancient Rome, purple dye came from sea snails and cost so much that only emperors wore purple robes.
👃|Egyptian embalmers removed a mummy's brain through its nose.
🏛️|The first Olympic Games are said to have been held in Greece in 776 BC.
✍️|The earliest writing, in ancient Iraq, was mostly used to keep records of grain and animals.
🍅|For a long time, many people in Europe thought tomatoes were poisonous.
🗺️|For centuries, maps of Africa were drawn with empty middles, because outsiders had not explored inland.
🐎|Ancient Romans had a kind of fast-food stall called a thermopolium, selling hot food on the street.
🔢|The numbers we use today, 0 to 9, came from India and reached Europe through Arab scholars.
🕯️|Before clocks were common, people sometimes told the time with candles marked in hours.
`),
  pack("words", "Words & Languages", "🔤", "plum", "Secrets hiding in words", `
🔤|"Alphabet" comes from alpha and beta, the first two letters of the Greek alphabet.
🅴|E is the most common letter in English.
🦊|"The quick brown fox jumps over the lazy dog" uses every letter of the alphabet.
🎵|Yoruba is a tonal language: the same letters can mean different things depending on whether your voice goes up or down.
🌐|There are about 7,000 languages spoken in the world today.
🗺️|Papua New Guinea has the most languages of any country: over 800.
✒️|Shakespeare was the first known writer to use words like "bedroom" and "eyeball".
👋|"Goodbye" comes from the old phrase "God be with you".
ℹ️|The dot over the letters i and j is called a tittle.
🦛|"Hippopotamus" means "river horse" in Greek.
😅|The longest word in many English dictionaries has 45 letters: pneumonoultramicroscopicsilicovolcanoconiosis, a lung disease.
🤟|Sign language is different in different countries. British and American sign languages are not the same.
🧭|"Safari" is a Swahili word that means "journey".
😀|"Emoji" is a Japanese word: "e" means picture and "moji" means character.
👌|"OK" started as a joke in 1839, short for a misspelling of "all correct": "oll korrect".
🏎️|"Racecar" is a palindrome: it reads the same backwards and forwards.
🏃|The word "run" has hundreds of different meanings in English.
🗣️|Nigerian Pidgin is spoken by tens of millions of people across West Africa.
🌍|Hausa is one of the most widely spoken languages in Africa, with tens of millions of speakers.
`),
  pack("maths", "Numbers & Maths", "🔢", "cyan", "Magic hiding in numbers", `
0️⃣|Using zero as a number came from India.
🃏|Shuffle a deck of cards well, and that exact order has almost certainly never existed before.
🔍|A googol is 1 followed by 100 zeros. The name Google was based on it.
✨|111,111,111 × 111,111,111 = 12,345,678,987,654,321.
9️⃣|Multiply any whole number by 9, add up the digits of the answer, and keep adding: you always end on 9.
🥧|The digits of pi go on forever without repeating. Computers have worked out trillions of them.
🎂|In a group of just 23 people, there's a better than even chance that two share a birthday.
📄|If you could fold a sheet of paper in half 42 times, it would be thick enough to reach the Moon.
🐝|Bees build hexagons because that shape holds the most honey using the least wax.
🌻|The seeds in a sunflower spiral in special numbers called Fibonacci numbers: 21, 34, 55, 89...
🏛️|Roman numerals have no zero.
⏰|A million seconds is about 11 and a half days. A billion seconds is about 32 years.
🟰|The equals sign (=) was invented in 1557 by Robert Recorde, who was tired of writing "is equal to".
🔢|Every odd number has the letter "e" in its English name.
2️⃣|Two is the only even prime number.
🧮|In Yoruba, some numbers are counted by taking away: fifteen is said as "five less than twenty".
🎲|The opposite faces of a dice always add up to 7.
`),
  pack("places", "Rare Places", "🗺️", "rose", "Corners of the world few people see", `
💗|Lake Hillier in Australia is naturally bubble-gum pink.
🌳|Socotra island has dragon's blood trees that grow nowhere else on Earth.
🪞|After rain, the Salar de Uyuni salt flat in Bolivia becomes a giant mirror reflecting the sky.
🔥|A gas crater in Turkmenistan, called the "Door to Hell", has been burning since 1971.
🌈|Caño Cristales in Colombia is called the "river of five colours" because plants in it turn red, yellow, green and blue.
⛰️|Mount Roraima in South America is a flat-topped mountain with cliffs on every side.
⛲|Fly Geyser in Nevada was made by accident when a well was drilled in the 1900s.
🦩|Lake Natron in Tanzania is so salty it can turn dead animals to stone-like statues, yet flamingos nest there.
🟡|The Danakil Depression in Ethiopia is one of the hottest places on Earth, with neon-yellow hot springs.
👁️|The "Eye of the Sahara" in Mauritania is a ring of rock about 40 km wide, easy to spot from space.
✨|In New Zealand's Waitomo Caves, thousands of glow-worms light up the ceiling like stars.
🇻🇦|Vatican City is the smallest country in the world, smaller than many school campuses.
🟢|Spotted Lake in Canada dries into dozens of coloured mineral pools every summer.
🦟|Iceland has no mosquitoes.
🕰️|Russia is so wide that it has 11 time zones.
☀️|In northern Norway, the Sun does not set at all for weeks in summer.
🗿|Many of Easter Island's giant stone heads have bodies buried underground.
`),
];

export const BIBLE_KIDS: Pack[] = [
  pack("k-start", "Bible Basics", "📖", "gold", "How the Bible is put together", `
📚|The Bible is not one book but 66 books: 39 in the Old Testament and 27 in the New Testament.|
📖|The word "Bible" comes from a Greek word meaning "books".|
🌱|The first book, Genesis, means "beginning".|Genesis 1:1
🎵|Psalms is the longest book in the Bible, with 150 chapters.|
💧|The shortest verse in the King James Bible is "Jesus wept."|John 11:35
✍️|The Bible was written by about 40 different writers over more than 1,000 years.|
🔚|The last book of the Bible is Revelation.|
😊|The Bible says a happy heart is like good medicine.|Proverbs 17:22
`),
  pack("k-heroes", "Bible Heroes", "🦸", "red", "Brave people who trusted God", `
🦁|Before he fought Goliath, the shepherd boy David had already fought off a lion and a bear.|1 Samuel 17:34–36
🪨|Goliath was about six cubits and a span tall: nearly 3 metres.|1 Samuel 17:4
🧺|Baby Moses was hidden in a basket in the reeds of the River Nile, while his sister watched.|Exodus 2:3–4
🌳|Zacchaeus was short, so he climbed a sycamore tree to see Jesus.|Luke 19:3–4
👑|Josiah became king when he was only 8 years old.|2 Kings 22:1
🌙|Young Samuel heard God calling his name in the night, and answered, "Speak; for thy servant heareth."|1 Samuel 3:10
🎺|Gideon won a battle with only 300 men.|Judges 7:7
👸|Queen Esther bravely went to the king to save her people.|Esther 4:16
💪|Samson's great strength was linked to his promise never to cut his hair.|Judges 16:17
🧠|When God offered King Solomon anything, Solomon asked for wisdom.|1 Kings 3:9
📝|Solomon wrote 3,000 proverbs and 1,005 songs.|1 Kings 4:32
🤝|Ruth told Naomi, "Whither thou goest, I will go."|Ruth 1:16
`),
  pack("k-miracles", "Amazing Miracles", "✨", "violet", "When God did the impossible", `
🌊|The Red Sea parted and God's people walked through on dry ground.|Exodus 14:22
🍞|Each morning God sent manna. Its name means "What is it?", because no one knew!|Exodus 16:15
🍯|Manna tasted like wafers made with honey.|Exodus 16:31
🎺|The walls of Jericho fell down after the people marched around the city for seven days.|Joshua 6:20
🐦|Ravens brought the prophet Elijah bread and meat every morning and evening.|1 Kings 17:6
🔥|Elijah went up to heaven in a whirlwind, with a chariot of fire.|2 Kings 2:11
🍷|Jesus' first miracle was turning water into wine at a wedding in Cana.|John 2:11
🐟|Jesus fed 5,000 men with five loaves and two fish, and 12 baskets of food were left over.|Matthew 14:20–21
👦|The five loaves and two fish came from a boy in the crowd.|John 6:9
🌬️|Jesus calmed a storm by saying, "Peace, be still."|Mark 4:39
🚶|Peter walked on the water towards Jesus, until he became afraid.|Matthew 14:29–30
💤|A young man called Eutychus fell asleep during a long sermon, fell out of a window, and Paul brought him back to life.|Acts 20:9–10
⛓️|Paul and Silas sang in prison at midnight, and an earthquake opened all the doors.|Acts 16:25–26
🪦|Lazarus had been in his tomb for four days when Jesus raised him to life.|John 11:39–44
`),
  pack("k-animals", "Animals in the Bible", "🐑", "green", "Creatures with a story", `
🫏|A donkey once spoke to a man called Balaam.|Numbers 22:28
🐟|Jonah was inside a great fish for three days and three nights.|Jonah 1:17
🦁|God shut the lions' mouths when Daniel was thrown into their den.|Daniel 6:22
🕊️|Noah sent out a dove, and it came back with an olive leaf.|Genesis 8:11
🐦‍⬛|Before the dove, Noah sent out a raven.|Genesis 8:7
🐍|God turned Moses' staff into a snake.|Exodus 7:10
🦗|John the Baptist ate locusts and wild honey.|Matthew 3:4
🫏|Jesus rode into Jerusalem on a young donkey.|Matthew 21:7
🐑|Jesus called himself the Good Shepherd, who gives his life for the sheep.|John 10:11
🏷️|Adam gave names to all the animals.|Genesis 2:19–20
`),
  pack("k-numbers", "Bible Records", "🔢", "cyan", "Oldest, longest, biggest", `
👴|Methuselah lived 969 years, longer than anyone else in the Bible.|Genesis 5:27
🚢|Noah's ark was 300 cubits long: about one and a half football pitches.|Genesis 6:15
🌧️|It rained for 40 days and 40 nights during the flood.|Genesis 7:12
🌈|God put a rainbow in the sky as a promise never to flood the whole earth again.|Genesis 9:13
👶|Abraham was 100 years old when his son Isaac was born.|Genesis 21:5
😂|Isaac's name means "he laughs", because Sarah laughed for joy.|Genesis 21:6
🧥|Joseph's father gave him a coat of many colours.|Genesis 37:3
👨‍👦|Jacob had 12 sons, and God changed Jacob's name to Israel.|Genesis 32:28
🪨|The Ten Commandments were written on two tablets of stone.|Exodus 31:18
🎣|Four of Jesus' 12 disciples were fishermen: Peter, Andrew, James and John.|Matthew 4:18–21
🌅|God made the world in six days and rested on the seventh.|Genesis 2:2
`),
  pack("k-jesus", "Jesus' Life", "✝️", "rose", "The greatest story", `
⭐|The Bible never says there were three wise men. It names three gifts: gold, frankincense and myrrh.|Matthew 2:11
🍞|Jesus was born in Bethlehem. The name Bethlehem means "house of bread".|Luke 2:4–7
🐄|Baby Jesus was laid in a manger, the box animals eat from.|Luke 2:7
🏛️|When Jesus was 12, he stayed behind in the temple asking the teachers questions.|Luke 2:42–46
🤗|Jesus took little children in his arms and blessed them.|Mark 10:16
🧒|Jesus said the kingdom of God belongs to those who are like little children.|Mark 10:14
🪧|The sign on Jesus' cross was written in three languages: Hebrew, Greek and Latin.|John 19:20
🙏|The Lord's Prayer appears twice in the Bible, in Matthew and in Luke.|Matthew 6:9–13
🕊️|Enoch walked with God, and God took him: the Bible says he did not see death.|Genesis 5:24; Hebrews 11:5
`),
];

export const BIBLE_ADULTS: Pack[] = [
  pack("a-text", "How We Got the Bible", "📜", "gold", "Manuscripts, scholars and printing", `
🗣️|The Bible was written in three languages: Hebrew, Aramaic and Greek.|
📜|Parts of Daniel and Ezra are written in Aramaic, not Hebrew.|Daniel 2:4–7:28
🔢|Chapter divisions were added around 1227 by Stephen Langton; New Testament verse numbers came in 1551 from Robert Estienne.|
🖨️|The Gutenberg Bible, printed around 1455, was the first major book printed with movable metal type in Europe.|
👑|The King James Version was published in 1611 by a team of about 47 scholars.|
🏺|The Dead Sea Scrolls, found from 1947, include a complete Isaiah scroll about 1,000 years older than the copies known before.|
🏛️|The Septuagint, a Greek translation of the Old Testament, was made in Alexandria in the centuries before Christ.|
📚|More than 5,800 Greek manuscripts of the New Testament survive, more than any other ancient text.|
🌐|The complete Bible has been translated into more than 700 languages.|
🇳🇬|Samuel Ajayi Crowther, a Yoruba man freed from slavery, led the Yoruba Bible translation and in 1864 became the first African Anglican bishop.|
🇪🇬|Coptic translations of the Bible were being made in Egypt by around the 3rd century.|
📖|Jewish tradition calls the Hebrew Bible the Tanakh, from Torah (Law), Nevi'im (Prophets) and Ketuvim (Writings).|
🔚|The Hebrew Bible ends with Chronicles, not Malachi.|
📗|Catholic Bibles contain 73 books; the Ethiopian Orthodox canon is the largest, with about 81, including 1 Enoch.|
`),
  pack("a-hidden", "Hidden Details", "🔍", "violet", "Things most readers miss", `
👑|The book of Esther never mentions God by name.|
🔠|Psalm 119 is an acrostic: 22 sections of 8 verses, one for each letter of the Hebrew alphabet, 176 verses in all.|Psalm 119
📏|Psalm 117 is the shortest chapter in the Bible, with just two verses.|Psalm 117
🔠|Chapters 1, 2 and 4 of Lamentations are alphabetic acrostics; chapter 3 is a triple acrostic.|Lamentations 3
📄|Obadiah is the shortest book in the Old Testament, with 21 verses.|Obadiah 1
✍️|By word count, Luke wrote more of the New Testament than any other author, through Luke and Acts.|
🅰️|In the King James Version, Ezra 7:21 contains every letter of the English alphabet except J.|Ezra 7:21
👶|Isaiah's son had the longest name in the Bible: Maher-shalal-hash-baz.|Isaiah 8:3
⏳|By the genealogies, Methuselah died in the very year of the flood.|Genesis 5:25–29; 7:6
🛏️|King Og of Bashan had an iron bed nine cubits long.|Deuteronomy 3:11
🎯|Benjamin had 700 left-handed slingers who could hit a hair and not miss.|Judges 20:16
🏗️|Solomon spent seven years building the temple and thirteen years building his own palace.|1 Kings 6:38; 7:1
⚖️|Goliath's coat of armour weighed 5,000 shekels of bronze, about 57 kg.|1 Samuel 17:5
🐂|Where the King James Version says "unicorn", the Hebrew word re'em probably means a wild ox.|Numbers 23:22
🥚|"Easter" appears once in the King James Version, translating the Greek word for Passover.|Acts 12:4
📜|Jude quotes from the book of 1 Enoch.|Jude 1:14–15
🏛️|Paul quoted Greek poets in his preaching and letters.|Acts 17:28
📏|Saul, Israel's first king, stood head and shoulders taller than everyone else.|1 Samuel 9:2
🌿|Nebuchadnezzar lived for a time eating grass like an ox.|Daniel 4:33
👑|Manasseh reigned 55 years, the longest of any king of Judah.|2 Kings 21:1
`),
  pack("a-words", "Words & Meanings", "🔤", "teal", "What the original words say", `
🙏|"Amen" is a Hebrew word meaning "truly" or "so be it".|
🎶|"Hallelujah" means "Praise Yah", praise the LORD.|
📯|"Gospel" comes from the Old English "god spel": good news, translating the Greek euangelion.|
✝️|"Christ" means "Anointed One", the same meaning as the Hebrew "Messiah".|
🗝️|"Jesus" is the Greek form of Yeshua (Joshua), meaning "the LORD saves".|
🗣️|Jesus spoke Aramaic. Some of his words are kept in the Gospels, like "Talitha cumi" and "Ephphatha".|Mark 5:41; 7:34
⛪|Believers were first called "Christians" in Antioch.|Acts 11:26
🍞|Bethlehem, where Jesus the Bread of Life was born, means "house of bread".|John 6:35
📖|The word "Trinity" doesn't appear in the Bible, though the teaching is drawn from it.|
📜|Matthew 12:40 in the KJV says "whale", but the Greek word means a great sea creature, and Jonah says "great fish".|Jonah 1:17
`),
  pack("a-archaeology", "Archaeology", "⛏️", "brown", "Stones that speak", `
🪨|The Tel Dan Stele, found in 1993, mentions the "House of David", the earliest reference to David outside the Bible.|
🏛️|A stone inscribed with Pontius Pilate's name was found at Caesarea in 1961.|
⚱️|In 1990 a bone box inscribed with the name of the high priest Caiaphas was found in Jerusalem.|
🚇|Hezekiah's tunnel in Jerusalem, dug from both ends to bring water into the city, still exists.|2 Kings 20:20
💧|The Pool of Siloam, where Jesus sent a blind man to wash, was uncovered in 2004.|John 9:7
🌊|The Sea of Galilee is a freshwater lake about 21 km long, lying around 200 metres below sea level.|
⬇️|The shore of the Dead Sea is the lowest point on land on Earth.|
`),
  pack("a-africa", "Africa in the Bible", "🌍", "earth", "Africa's place in the story", `
💼|The Ethiopian treasurer of Queen Candace was among the first recorded converts to Christ after Pentecost.|Acts 8:27–38
✝️|Simon of Cyrene, in North Africa, carried Jesus' cross.|Mark 15:21
👑|The Queen of Sheba travelled to test Solomon with hard questions.|1 Kings 10:1
🏞️|The river Gihon in Eden is said to encircle the land of Cush.|Genesis 2:13
🛐|Among the prophets and teachers at Antioch was Simeon "called Niger".|Acts 13:1
🇪🇬|Jesus spent part of his childhood in Egypt, when his family fled from Herod.|Matthew 2:14
`),
  pack("a-myths", "Myths vs the Bible", "❌", "rose", "Popular sayings the Bible never says", `
🍎|The forbidden fruit is never called an apple.|Genesis 3:6
🧑‍🤝‍🧑|The Bible never says how many wise men came.|Matthew 2:1–11
🙌|"God helps those who help themselves" is not in the Bible.|
🧼|"Cleanliness is next to godliness" is not in the Bible.|
👩|Mary Magdalene is never called a prostitute in the Bible.|Luke 8:2
🐋|The book of Jonah never says "whale". It says "a great fish".|Jonah 1:17
🍏|"Money is the root of all evil" leaves out a word: it is "the love of money".|1 Timothy 6:10
🦁|"The lion shall lie down with the lamb" is a misquote: Isaiah says the wolf with the lamb, and the leopard with the kid.|Isaiah 11:6
`),
  pack("a-scripture", "Scripture Connections", "🔗", "indigo", "How the books talk to each other", `
🛡️|When tempted in the wilderness, Jesus answered three times by quoting Deuteronomy.|Matthew 4:1–11
🎵|The Psalms are the Old Testament book quoted most often in the New Testament.|
🧑‍⚕️|Only Luke records the parables of the Good Samaritan and the Prodigal Son.|Luke 10; 15
👶|Only Matthew and Luke describe the birth of Jesus.|
🏝️|John received the visions of Revelation on the island of Patmos.|Revelation 1:9
🏠|Acts ends with Paul spending two years in Rome in his own rented house, preaching freely.|Acts 28:30–31
⛓️|Paul wrote Ephesians, Philippians, Colossians and Philemon while in chains.|Philippians 1:13
🏙️|Nineveh was "an exceeding great city of three days' journey", with more than 120,000 people.|Jonah 3:3; 4:11
📦|The Ark of the Covenant measured 2½ by 1½ by 1½ cubits, about 1.1 m long.|Exodus 25:10
`),
];

export const countFacts = (packs: Pack[]) => packs.reduce((n, p) => n + p.facts.length, 0);
