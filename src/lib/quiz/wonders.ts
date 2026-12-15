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
🗼|The Leaning Tower of Pisa began to lean while it was still being built, because the ground under it is soft.
🏗️|Engineers carefully straightened the Leaning Tower of Pisa a little between 1990 and 2001 so it would not fall over.
🔔|Big Ben is really the name of the great bell inside the London clock tower. The tower itself is called the Elizabeth Tower.
🗿|Each face carved on Mount Rushmore in the USA is about 18 metres tall.
🎭|The roof of the Sydney Opera House is covered with more than a million tiles.
🚢|The Panama Canal lifts ships about 26 metres up using water locks, then lowers them back down on the other side.
🌉|The Golden Gate Bridge is painted a colour called "International Orange" so ships can see it in the fog.
🏛️|The columns of the Parthenon in Athens bulge very slightly in the middle, so that from far away they look perfectly straight.
🪖|China's Terracotta Army has more than 8,000 clay soldiers, and their faces were made to look different from one another.
🏯|The Forbidden City in Beijing has about 980 buildings.
🦁|The Great Sphinx of Egypt was carved out of one huge piece of solid rock.
👃|The Great Sphinx has been missing its nose for hundreds of years.
⛪|Hagia Sophia in Istanbul was the largest cathedral in the world for nearly 1,000 years.
🛶|Venice in Italy is built on more than 100 small islands, joined by about 400 bridges.
🏗️|In the 1960s, the temples of Abu Simbel in Egypt were cut into giant blocks and moved uphill to save them from a new lake.
☀️|Twice a year, sunlight shines deep inside the Abu Simbel temple and lights up the statues at the back.
✍️|The walls of the Alhambra palace in Spain are covered in patterns made from Arabic writing and geometry.
⛪|In Lalibela, Ethiopia, 11 churches were carved downwards into solid rock about 800 years ago.
🧱|The stone walls of Great Zimbabwe were built without any mortar, and some are about 11 metres tall.
🏠|The country Zimbabwe is named after Great Zimbabwe. The name means "houses of stone".
🧘|The Leshan Giant Buddha in China is 71 metres tall and carved straight into a cliff.
✝️|The outstretched arms of the Christ the Redeemer statue measure about 28 metres from hand to hand.
🗽|The Statue of Liberty's full name is "Liberty Enlightening the World".
🗼|The Eiffel Tower was only meant to stand for 20 years before being taken down.
🎨|The Eiffel Tower is repainted about every seven years, using around 60 tonnes of paint.
🔺|The Great Pyramid was once covered in smooth white limestone that shone brightly in the sun.
🧱|The Great Pyramid is made of about 2.3 million stone blocks.
🕌|The Hassan II Mosque in Casablanca, Morocco, has a minaret about 210 metres tall.
🕌|The four towers around the Taj Mahal lean slightly outwards, so in an earthquake they would fall away from the tomb.
🪜|The Chand Baori stepwell in India has about 3,500 steps leading down to the water.
⛰️|Machu Picchu became famous around the world only in 1911, although local farmers had always known about it.
🏙️|The Petronas Towers in Malaysia were the tallest buildings in the world from 1998 to 2004.
🚇|The Channel Tunnel between England and France runs about 38 km under the sea.
🌉|The Third Mainland Bridge in Lagos, about 11.8 km long, was once the longest bridge in Africa.
🌉|The Second Niger Bridge, which opened in 2022, is about 1.6 km long.
🏞️|Sukur in Adamawa State was the first cultural landscape in Africa to be named a UNESCO World Heritage Site, in 1999.
🌳|The Osun-Osogbo Sacred Grove, a forest full of shrines and sculptures, is a UNESCO World Heritage Site.
🌊|The Great Wall of China, if all its sections are added up, is more than 20,000 km long.
🏛️|The Pantheon in Rome has a concrete dome nearly 2,000 years old, still the largest unreinforced concrete dome in the world.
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
👅|A giraffe's tongue is about 50 cm long and dark purple.
🦒|Giraffes have seven bones in their necks, the same number as you.
🦩|A group of flamingos is called a flamboyance.
🦐|Flamingos are pink because of the tiny shrimp and algae they eat.
🐻‍❄️|Polar bears have black skin under their thick, white-looking fur.
🦓|No two zebras have exactly the same stripes.
🦛|Hippos can't really swim. They walk or bounce along the bottom of the river.
🧴|Hippos make their own reddish oily "sunscreen" that protects their skin.
🐫|A camel's hump stores fat, not water.
🦤|An ostrich's eye is bigger than its brain.
🏃|Ostriches are the fastest birds on land, running at about 70 km/h.
🦅|A diving peregrine falcon can go faster than 300 km/h, making it the fastest animal on Earth.
🦘|Kangaroos can't easily walk backwards.
🐨|Koalas can sleep for up to 20 hours a day.
🦇|Bats are the only mammals that can truly fly.
🐸|The wood frog can freeze almost solid in winter and thaw back to life in spring.
🦎|Chameleons change colour mostly to show their mood and control their temperature, not just to hide.
👅|A chameleon's tongue can be longer than its whole body.
🦍|Gorillas share about 98% of our DNA.
🐒|Chimpanzees use sticks as tools to fish termites out of their mounds.
🐄|A cow's stomach has four parts.
🐧|Some penguins give a smooth pebble to the penguin they want as a partner.
🥚|Emperor penguin dads balance the egg on their feet to keep it warm for about two months, through the Antarctic winter.
🐘|An elephant's trunk has about 40,000 muscles.
🐀|Rats make laughing sounds when they are tickled. The sounds are too high for us to hear.
🐴|Horses can sleep standing up.
🐌|A garden snail has thousands of tiny teeth on its tongue.
🐶|Every dog has a unique nose print, just like your fingerprint.
🦁|A lion's roar can be heard about 8 km away.
🐊|Crocodiles cannot stick out their tongues.
🦉|A group of owls is called a parliament.
🐦|A woodpecker's long tongue wraps around the back of its skull.
🕊️|The wandering albatross has the longest wings of any bird, up to about 3.5 metres from tip to tip.
✈️|The Arctic tern flies from the Arctic to the Antarctic and back every year, the longest migration of any animal.
🛫|A bar-tailed godwit once flew about 13,500 km without stopping, from Alaska to Australia.
🐦|The red-billed quelea of Africa is the most common wild bird on Earth.
🐀|Naked mole-rats can live for more than 30 years and almost never get cancer.
💓|The tiny Etruscan shrew's heart can beat more than 1,000 times a minute.
🐼|Giant pandas spend about 12 hours a day eating bamboo.
🦊|The red panda was called "panda" first. The giant panda got the name later.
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
👀|Honeybees have five eyes: two big ones and three tiny ones on top of their heads.
🍯|In her whole life, one worker honeybee makes only about a twelfth of a teaspoon of honey.
🐝|A honeybee's wings beat about 200 times a second. That's what makes the buzz.
🏔️|In tests, bumblebees could fly in air as thin as the air above Mount Everest.
🐜|Ants have no lungs. They breathe through tiny holes along their bodies.
💪|An ant can carry many times its own body weight.
🐜|Driver ants in Africa march in columns of millions, eating any small creature in their path.
🦶|Houseflies taste food with their feet.
🎞️|Flies see the world in "slow motion" compared to us, which is why they're so hard to swat.
💨|Mosquitoes find you by smelling the carbon dioxide you breathe out.
🦋|Some adult moths, like the luna moth, have no mouth at all and never eat.
🦋|The Atlas moth's wings can measure about 25 cm across.
✨|Butterfly wings are covered in thousands of tiny coloured scales.
💪|A caterpillar has thousands of muscles in its little body.
🍽️|Some caterpillars grow to about a thousand times heavier than when they hatched.
🫗|Inside its chrysalis, a caterpillar breaks down into a kind of soup before rebuilding itself as a butterfly.
🙏|A praying mantis can turn its head 180 degrees to look over its shoulder.
👂|Grasshoppers have ears on their bellies.
🦗|Crickets have ears on their front legs.
🌡️|You can estimate the temperature by counting how fast a cricket chirps: they chirp faster when it's warmer.
🌪️|A desert locust swarm can contain billions of insects and travel more than 100 km in a day.
🍃|A desert locust eats about its own weight in food every day.
💧|Water striders walk on water using tiny water-repelling hairs on their legs.
🪽|Long ago, giant dragonfly-like insects had wings about 70 cm across.
👁️|Dragonflies can see almost all the way around themselves.
💨|A cockroach can hold its breath for about 40 minutes.
👑|An ant queen can live for nearly 30 years.
🕷️|Spiders are not insects. Insects have six legs and spiders have eight.
🎈|Some baby spiders "fly" by letting out silk threads that catch the wind and carry them far away.
👀|Jumping spiders have eight eyes and can see in colour.
💡|Scorpions glow blue-green under ultraviolet light.
⏳|Some female tarantulas live for more than 20 years.
🐛|Most millipedes have far fewer than 1,000 legs, but one species found in 2021 has 1,306.
🔢|Centipedes always have an odd number of pairs of legs.
🏋️|One kind of dung beetle can pull more than 1,000 times its own weight, making it one of the strongest animals for its size.
🧵|People in China began making silk from silkworms about 5,000 years ago.
🌍|More than half of all the kinds of living things scientists have named are insects.
☀️|Butterflies need the sun to warm them up before they can fly.
💡|Each kind of firefly flashes its own special pattern, like a secret code.
🪡|Weaver ants sew leaves together into nests, using silk from their own babies.
🧑|Honeybees can learn to recognise human faces.
⏱️|Adult mayflies live for a day or less.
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
🌍|The ocean covers about 71% of Earth's surface.
🌊|The Pacific Ocean is bigger than all the land on Earth put together.
📏|The ocean is on average about 3.7 km deep.
⛰️|The longest mountain range on Earth is under the sea: the mid-ocean ridge, about 65,000 km long.
🌑|Below about 1,000 metres, the ocean is pitch black. No sunlight reaches that deep.
💡|About three-quarters of deep-sea animals can make their own light.
🎣|Anglerfish dangle a glowing lure in front of their mouths to catch prey in the dark.
👁️|The giant squid has the biggest eyes of any animal, about the size of a dinner plate.
🦈|The whale shark is the biggest fish in the world, growing longer than a bus.
🦐|Even though it's huge, the whale shark eats tiny plankton and small fish.
🦴|Sharks have no bones. Their skeletons are made of cartilage, like your ears.
🏊|Some sharks must keep swimming all the time, or they can't breathe.
🦷|A shark can lose and regrow thousands of teeth in its life.
⚡|Sharks can sense the tiny electric signals made by other animals' muscles.
😴|Dolphins sleep with one half of their brain at a time, so they can keep breathing.
🐋|Sperm whales take short naps floating straight up and down in the water.
🎶|Humpback whales sing long songs that can last about 20 minutes, and repeat them for hours.
🐬|Killer whales, or orcas, are actually the biggest kind of dolphin.
🎨|An octopus can change its colour and skin texture in a fraction of a second.
🕳️|An octopus can squeeze through any gap bigger than its hard beak.
☠️|A pufferfish carries a poison far stronger than cyanide.
🏖️|Many white sand beaches are made partly from parrotfish poo: they crunch coral and leave sand behind.
🛌|Some parrotfish sleep inside a bubble of slime they make around themselves.
🪸|Coral reefs cover less than 1% of the ocean floor, but about a quarter of all sea creatures live on them.
🥒|Sea cucumbers breathe through their bottoms.
⭐|A sea star can grow back an arm it has lost.
🦞|Lobsters taste with their legs and chew food with teeth in their stomachs.
🐚|Hermit crabs sometimes line up from biggest to smallest to swap shells.
🐟|Flying fish can glide through the air for about 200 metres.
🌙|Ocean tides are caused mostly by the Moon pulling on the water.
📏|The Bay of Fundy in Canada has the highest tides on Earth, rising about 16 metres.
🧊|About 90% of an iceberg is hidden under the water.
🧂|The sea is salty because rivers have carried tiny amounts of salt from rocks into it for millions of years.
💧|Only about 3% of Earth's water is fresh water.
📍|The point where the equator meets the zero-degree line of longitude is in the Gulf of Guinea, off the coast of West Africa.
🐢|Leatherback turtles can dive more than 1,000 metres deep.
🐢|For many sea turtles, warmer sand makes more baby girls and cooler sand makes more boys.
🧠|Manta rays have the biggest brains for their size of any fish.
🐚|A barnacle glues its head to a rock and kicks food into its mouth with its feet.
⏳|A clam found near Iceland was about 507 years old.
🐟|Mudskippers are fish that walk on land with their fins. They live in mangroves, including along Nigeria's coast.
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
☀️|The Sun is a star. It's only an average-sized one.
✨|Stars twinkle because of Earth's moving air. Planets usually shine steadily.
🌟|After the Sun, the nearest star is Proxima Centauri, about 4.2 light-years away.
📏|One light-year, the distance light travels in a year, is about 9.5 trillion km.
🌌|Our galaxy, the Milky Way, has somewhere between 100 and 400 billion stars.
💥|In about 4.5 billion years, the Milky Way will crash into the Andromeda galaxy.
👀|On a clear, dark night, you can see the Andromeda galaxy with your eyes. Its light is 2.5 million years old.
🔭|There are hundreds of billions of galaxies in the universe we can see.
🌍|Earth is the only planet in our solar system not named after a god from old stories.
🪐|Saturn has more known moons than any other planet: well over a hundred.
🧊|Saturn's rings are made mostly of ice, and in many places they are only about 10 metres thick.
🟠|Jupiter is so big that all the other planets could fit inside it.
⏱️|A day on Jupiter lasts less than 10 hours.
🔥|Mercury is closest to the Sun, but Venus is the hottest planet, because its thick air traps heat.
💡|Venus is the brightest planet in our sky. It's often called the morning star or evening star.
🌪️|Dust storms on Mars can cover the whole planet.
🌅|Sunsets on Mars look blue.
🌑|Mars has two small moons called Phobos and Deimos.
🧊|Pluto was renamed a "dwarf planet" in 2006.
💗|Pluto has a big heart-shaped plain of ice.
🌑|The Moon has no air, so its sky is black even during the day.
🌕|We always see the same side of the Moon.
👨‍🚀|Twelve people have walked on the Moon, all between 1969 and 1972.
🐕|The first animal to orbit the Earth was a dog called Laika, in 1957.
🚀|Yuri Gagarin became the first person in space in 1961.
👩‍🚀|Valentina Tereshkova became the first woman in space in 1963.
🛰️|Voyager 1, launched in 1977, is the farthest human-made object, beyond the edge of our solar system.
☄️|A comet's tail always points away from the Sun.
🌠|A "shooting star" is not a star at all. It's a tiny piece of space dust burning up in our air.
⚖️|The Sun holds about 99.8% of all the mass in our solar system.
🔥|The centre of the Sun is about 15 million °C.
🕳️|A black hole's gravity is so strong that not even light can escape it.
📸|The first photo of a black hole was shown to the world in 2019.
⚽|The International Space Station is about as big as a football pitch.
💧|Astronauts on the space station drink water recycled from their sweat and even urine.
⚖️|On the Moon you would weigh about one-sixth of what you weigh on Earth.
🔴|In about 5 billion years, the Sun will swell up into a red giant.
📅|Earth is closest to the Sun in early January.
🌗|Earth's seasons are caused by its tilt, not by how close it is to the Sun.
📏|The edge of space is usually said to be 100 km above our heads.
✨|The light from some faraway galaxies left them before Earth even existed.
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
💪|Your body has about 600 muscles.
😬|Your jaw muscle can press harder than any other muscle in your body.
🧥|Your skin is the biggest organ of your body.
🔄|Your outer skin replaces itself about every month.
🩸|A grown-up has about 5 litres of blood.
🔴|Each red blood cell lives for about 120 days.
🏭|Your body makes millions of new red blood cells every second.
❤️|Your heart pumps about 7,500 litres of blood every day.
🫁|Your left lung is a little smaller than your right, to make room for your heart.
🌬️|You breathe about 20,000 times a day.
🧠|Your brain has about 86 billion nerve cells.
⚡|Messages can zoom along your nerves at more than 400 km/h.
🧠|Your brain itself cannot feel pain.
😴|While you sleep, your brain sorts and stores what you learned that day.
🌈|Your eyes can tell apart about a million different colours.
👁️|Each eye has a blind spot, but your brain fills in the gap so you never notice.
💨|The clear front of your eye has no blood vessels. It takes oxygen straight from the air.
⚖️|Tiny tubes of liquid in your inner ear help you keep your balance.
👂|Earwax is useful: it cleans and protects your ears.
👅|You have thousands of taste buds, and they replace themselves every week or two.
💧|You make about a litre of spit every day.
📏|Your small intestine is about 6 metres long, coiled up inside you.
♻️|Your liver can grow back if part of it is removed.
🫘|Your kidneys clean all of your blood many times every day.
🦴|Your bones are alive. Your whole skeleton is slowly rebuilt about every 10 years.
🖐️|More than half of your bones are in your hands and feet.
🦵|Your thigh bone is the longest and strongest bone in your body.
💇|You have about 100,000 hairs on your head.
💦|Sweat has no smell. The smell comes from bacteria living on your skin.
😂|Laughing is catching: hearing someone laugh makes you more likely to laugh too.
✋|Your fingers have no muscles inside them. Muscles in your arm pull them with long tendons.
💧|Your body is about 60% water.
⚡|Your heart has its own electrical system that tells it when to beat.
🦴|The hyoid bone in your throat is the only bone not joined to any other bone.
🦶|Your feet have about 250,000 sweat glands between them.
💓|Your heart started beating months before you were born.
🧬|The DNA in just one of your cells would be about 2 metres long if you stretched it out.
😊|Dimples are often caused by a muscle in the cheek that is split into two.
🤧|Sneezing helps your body push out dust and germs from your nose.
👶|A newborn baby can't cry real tears for the first few weeks.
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
🍚|Jollof rice is cooked across West Africa, and each country has its own special style.
🌿|Garri is made from cassava that is peeled, grated, left to ferment and then roasted.
⚠️|Raw cassava contains chemicals that can turn into cyanide, which is why it must be processed before eating.
🍌|Plantains are a kind of banana that is usually cooked before eating.
🍈|Egusi soup is made from the ground seeds of a type of melon.
🌶️|Yaji, the spice on suya, contains ground peanuts, pepper and other spices.
🔴|Red palm oil gets its colour from beta-carotene, which the body turns into vitamin A.
🥭|Ogbono soup is made from the seeds of the African bush mango.
🥤|Tiger nuts, used to make kunun aya, are not nuts. They are small tubers that grow underground.
🌳|Moringa leaves are so full of vitamins that the moringa is often called the "miracle tree".
🔺|In the 1960s, huge pyramids of groundnut sacks in Kano were a famous sight.
🥛|Most adults in the world can't fully digest the sugar in milk.
🥕|Eating carrots won't give you night vision. That was a wartime story, though vitamin A does help your eyes.
☕|Coffee beans are the seeds of a small red fruit called a coffee cherry.
🇪🇹|Coffee first came from the highlands of Ethiopia.
🍵|After water, tea is the most popular drink in the world.
🌿|Black, green and white tea all come from the same plant.
🍫|For most of history, chocolate was a drink, not something you ate.
🤍|White chocolate contains cocoa butter but no cocoa solids.
🪙|The Aztecs once used cocoa beans as money.
🫑|Many bell peppers start green and turn yellow or red as they ripen.
🌶️|Some chilli peppers are hundreds of times hotter than a jalapeño.
🍋|Lemons usually float in water, but limes usually sink.
🍉|A watermelon is about 92% water.
😢|Onions make you cry because cutting them releases a gas that stings your eyes.
🍚|There are more than 40,000 varieties of rice.
🧂|Salt was once so valuable that it was traded like money.
🎋|Sugarcane is a giant grass.
🌽|An ear of corn almost always has an even number of rows.
🌽|Each strand of corn silk leads to one kernel of corn.
🎃|Botanists count pumpkins as a kind of berry.
🫐|Ripe cranberries bounce.
🍞|Bread rises because yeast makes tiny bubbles of gas in the dough.
🥣|Yoghurt is made by friendly bacteria that turn milk thick and tangy.
🍄|Mushrooms are not plants. They belong to a different group of living things called fungi.
☀️|Mushrooms make vitamin D when they are put in sunlight.
🥚|Whether an egg is brown or white depends on the breed of the hen.
🍍|Pineapple contains an enzyme that breaks down protein, which is why it can make your tongue tingle.
🍏|There are more than 7,500 kinds of apple.
🍊|In hot countries, ripe oranges can stay green on the outside.
🌴|People have been growing dates for more than 6,000 years.
🥜|Cashews are never sold in their shells, because the shell contains an oil that burns skin.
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
🌞|Plants make their own food from sunlight, water and air. This is called photosynthesis.
🍃|Leaves look green because of chlorophyll, which reflects green light.
🍂|The yellow and orange colours of autumn leaves were there all along, hidden by the green.
🌳|A wild fig tree in South Africa has roots that reach about 120 metres down into a cave.
🥥|Coconuts can float across oceans and sprout on faraway beaches.
🌴|The coco de mer palm has the biggest seed in the world, weighing up to about 25 kg.
🌸|Orchids have the smallest seeds, as fine as dust.
🌺|There are more than 25,000 kinds of orchid.
🌿|Mistletoe steals water and food from the tree it grows on.
🌵|A cactus's spines are actually leaves.
🌵|The giant saguaro cactus can live for more than 150 years.
🌻|The tallest sunflower ever recorded was about 9 metres tall.
🐝|Many flowers have patterns that only show up in ultraviolet light, which bees can see but we can't.
🍌|Banana plants are not trees. They are giant herbs.
🫘|Beans and peas make the soil richer, thanks to helpful bacteria in their roots.
🦟|Neem trees, common in northern Nigeria, contain natural chemicals that keep insects away.
🌴|The oil palm first came from West Africa.
🧴|Shea butter comes from the nuts of the shea tree, which grows wild across the African savanna.
🌳|Iroko trees can grow about 50 metres tall and live for hundreds of years.
🌷|The cup-shaped flowers of the African tulip tree hold rainwater that birds drink.
☁️|The seed pods of the kapok tree are full of soft fluff that people use to stuff pillows.
🪷|The giant Amazon water lily has leaves up to about 3 metres wide.
🟢|The smallest flowering plant, a kind of duckweed, is smaller than a grain of rice.
📢|When giraffes nibble an acacia tree, it can release a gas that warns nearby acacias to make their leaves taste bitter.
🐜|Some acacia trees have ant bodyguards that live in their thorns and chase away hungry animals.
☀️|Plants bend towards the light as they grow.
⬇️|Roots know which way is down, because they can sense gravity.
🌾|Rice, wheat and maize give people about half of all the energy they eat.
🧵|Cotton fibres grow around the seeds inside the cotton boll.
🩹|The gel inside aloe vera leaves is used to soothe burns.
💊|Quinine, an old malaria medicine, came from the bark of the cinchona tree.
💊|The main ingredient of aspirin was first found in willow bark.
🛞|Natural rubber comes from the milky sap of the rubber tree.
🍾|Cork comes from the bark of the cork oak, which grows back after it is stripped.
🍄|A honey fungus in Oregon, USA, spreads underground across about 9 square km. It may be the largest living thing on Earth.
🌳|Pando, a forest of aspen trees in Utah, is really one single tree joined by its roots.
🍌|A ripe banana gives off a gas that makes other fruit near it ripen faster.
❄️|Seeds from all over the world are stored in a vault inside a frozen mountain in the Arctic, in case crops are ever lost.
🫚|Ginger and turmeric are not roots but underground stems.
🥔|Potatoes are swollen underground stems too.
🧅|An onion is made of layers of thick leaves.
🥦|When you eat broccoli or cauliflower, you are eating flower buds.
💧|Lotus leaves stay clean because water rolls off them and carries the dirt away.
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
🌍|Earth is about 4.5 billion years old.
💅|Earth's surface is broken into huge plates that move about as fast as your fingernails grow.
🐚|There are fossil sea shells at the top of Mount Everest, because the rock was once under the sea.
⛰️|Mount Everest is 8,849 metres high.
🌋|Measured from its base on the sea floor, Mauna Kea in Hawaii is taller than Mount Everest.
⛰️|Chappal Waddi, on the Mambilla Plateau, is the highest point in Nigeria at about 2,419 metres.
🏜️|Only about a quarter of the Sahara is sand dunes. Most of it is rock and gravel.
🥶|Deserts can be freezing cold at night, because there are no clouds to hold in the heat.
☂️|Parts of the Atacama Desert in Chile have never had rain recorded.
⚡|Lightning strikes somewhere on Earth about 40 to 50 times every second.
🔊|Thunder is the sound of air bursting outwards as lightning heats it.
⏱️|Count the seconds between lightning and thunder: every 3 seconds means the storm is about 1 km away.
🧊|Some hailstones grow as big as grapefruits.
👃|The lovely smell of rain on dry ground comes from oils and tiny soil bacteria. It's called petrichor.
🌫️|Fog is simply a cloud that touches the ground.
🧊|Antarctica holds about 70% of the world's fresh water, frozen as ice.
🌊|If all the ice on Earth melted, the sea would rise by about 70 metres.
🏔️|Glaciers move like very slow rivers of ice.
🔥|Iceland has volcanoes hidden under its glaciers.
🌋|There are about 1,350 volcanoes on land that could still erupt.
🌋|Mount Cameroon, near Nigeria's border, is one of the most active volcanoes in Africa.
📳|Thousands of earthquakes happen every day, but most are too small to feel.
🦇|In caves, stalactites hang down from the ceiling and stalagmites grow up from the floor.
💎|Diamonds are made of carbon, the same stuff as pencil lead, squeezed deep underground.
✨|Gold is so soft it can be beaten into sheets thinner than paper.
🏞️|The Niger is the third-longest river in Africa.
🌊|The Congo River is the deepest river in the world, more than 220 metres deep in places.
💦|The Amazon carries more water than any other river on Earth.
🏞️|Lake Chad has shrunk by about 90% since the 1960s.
🏞️|Lake Baikal in Russia is the deepest and oldest lake in the world.
💦|Angel Falls in Venezuela is the tallest waterfall, almost a kilometre high.
🌳|Rainforests cover only about 6% of Earth's land, but more than half of all land animals and plants live in them.
🧲|Earth's magnetic field protects us from the Sun's harmful particles and makes the northern and southern lights.
🔄|Earth's magnetic north and south poles have swapped places many times in the past.
🌬️|The air you breathe is about 78% nitrogen and 21% oxygen.
🛡️|The ozone layer, high in the sky, blocks much of the Sun's harmful ultraviolet light.
🌈|A rainbow always appears on the opposite side of the sky from the Sun.
🌫️|In Nigeria, Harmattan usually blows from about November to March.
🕛|Near the equator, day and night are each about 12 hours long all year round.
🦠|A handful of healthy soil holds more tiny living things than there are people on Earth.
🕳️|The deepest hole ever dug, in Russia, goes down about 12 km.
🌍|Earth is the only planet known to have moving plates on its surface.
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
🖥️|The first computers were so big they filled whole rooms.
⚖️|ENIAC, one of the first electronic computers, weighed about 27 tonnes.
🖱️|The first computer mouse, made in the 1960s, was a wooden box with wheels.
🎄|The first text message, sent in 1992, said "Merry Christmas".
🌐|The world's first website is still online at info.cern.ch.
📧|The @ sign was first used in email addresses in 1971.
🦷|Bluetooth is named after a Viking king, Harald Bluetooth, who united warring tribes, just as Bluetooth connects devices.
⌨️|The QWERTY keyboard layout was designed for typewriters in the 1870s.
🏖️|The barcode was inspired by Morse code dots and dashes drawn in the sand.
🍬|The first product ever scanned with a barcode, in 1974, was a packet of chewing gum.
🛰️|To find where you are, a GPS receiver needs signals from at least four satellites.
⏰|GPS satellites have to adjust their clocks using Einstein's theory of relativity, or maps would drift kilometres a day.
👆|Most phone touch screens work by sensing the tiny electric charge in your finger.
📷|The first digital camera, built in 1975, took 23 seconds to save one black-and-white photo.
🔋|The scientists who invented lithium-ion batteries won the Nobel Prize in Chemistry in 2019.
🖨️|About 1,000 years ago, Bi Sheng in China invented printing with movable letters.
📜|Paper was invented in China about 2,000 years ago.
🧭|The magnetic compass was invented in China.
🛞|The wheel was invented about 5,500 years ago, and was first used for making pottery.
☎️|Alexander Graham Bell was given a patent for the telephone in 1876.
📻|In 1901, Marconi sent the first radio signal across the Atlantic Ocean.
🎾|One of the first video games, made in 1958, was a simple tennis game.
🚦|The first electric traffic lights were set up in 1914 in Cleveland, USA.
🩺|The first stethoscope, invented in 1816, was a rolled-up tube of paper.
🦴|X-rays were discovered by accident in 1895.
🧫|Penicillin, the first antibiotic, was discovered in 1928 when mould grew on a dish by accident.
💉|The first vaccine, against smallpox, was made in 1796.
🎉|In 1980, smallpox became the first human disease ever wiped out from the world.
🏠|Giant 3D printers can now print the walls of a house.
🚁|In 2021, a tiny helicopter called Ingenuity made the first powered flight on another planet: Mars.
🌊|Most of the internet's traffic between countries travels through cables laid on the sea floor.
🇳🇬|Undersea internet cables connect Nigeria to the world, landing on the coast near Lagos.
📲|M-Pesa, started in Kenya in 2007, lets people send money with a simple phone message.
🚗|Electric cars were on the roads more than 100 years ago.
🚗|Karl Benz built the first practical petrol-powered car in 1885.
👩‍💻|Ada Lovelace is often called the first computer programmer. She wrote her program in the 1840s.
0️⃣|Computers store everything, from photos to songs, as just 0s and 1s.
🔢|A byte is made of 8 bits.
🥫|Unwanted junk email is called "spam" because of a comedy sketch.
😀|The first set of emoji was designed in Japan in 1999 by Shigetaka Kurita.
🤖|CAPTCHA puzzles help websites tell real people from computer robots.
☀️|In about an hour and a half, enough sunlight reaches Earth to power the whole world for a year.
📺|Nigeria's WNTV in Ibadan, opened in 1959, was the first television station in Africa.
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
🗺️|Africa is so big that the USA, China, India and most of Europe could all fit inside it at the same time.
👥|Nigeria has more people than any other country in Africa.
🗺️|Nigeria has 36 states and the Federal Capital Territory, Abuja.
🏛️|Abuja became Nigeria's capital in 1991, taking over from Lagos.
🌊|"Lagos" means "lakes" in Portuguese.
🎉|Nigeria became independent on 1 October 1960, and a republic in 1963.
🐎|On Nigeria's coat of arms, the two horses stand for dignity and the eagle stands for strength.
〽️|The white "Y" on Nigeria's coat of arms stands for the rivers Niger and Benue meeting.
🏞️|The Niger and Benue rivers meet at Lokoja in Kogi State.
⚡|The Kainji Dam on the River Niger is one of Nigeria's biggest sources of electricity.
🎬|Nollywood makes so many films that it is one of the biggest film industries in the world.
🐎|At Durbar festivals in northern Nigeria, horsemen in colourful robes ride in grand parades.
🐟|At the Argungu Fishing Festival in Kebbi State, thousands of fishermen jump into the river to catch fish by hand.
🎊|The Calabar Carnival is often called "Africa's biggest street party".
⛰️|The Obudu Mountain Resort sits about 1,500 metres up, where it can be cool enough to need a jumper.
🪜|To reach the top of the Idanre Hills in Ondo State, you climb more than 600 steps.
🦍|The Cross River gorilla is one of the rarest apes on Earth. Only about 300 live, on the Nigeria–Cameroon border.
🐒|Drill monkeys, among Africa's most endangered primates, live in the forests of Cross River.
🏜️|The Sahara is the largest hot desert in the world.
🏃|Kenya and Ethiopia produce many of the world's best long-distance runners.
🐘|Africa is home to the largest land animal (the elephant), the tallest (the giraffe) and the fastest (the cheetah).
🐃|More than a million wildebeest travel together across the Serengeti every year in a great migration.
🦎|About 90% of the wildlife in Madagascar lives nowhere else on Earth.
🐠|Lake Malawi has more kinds of fish than any other lake in the world.
⛰️|Mount Kilimanjaro is about 5,895 metres high, the tallest mountain in Africa.
💦|Victoria Falls is about twice as tall as Niagara Falls.
🏞️|The Okavango River never reaches the sea. It spreads out into a huge green delta in the Kalahari Desert.
🎓|The University of al-Qarawiyyin in Fez, Morocco, founded in 859, is often called the oldest university still running.
🏛️|South Africa has three capital cities.
✊|Nelson Mandela spent 27 years in prison before becoming South Africa's president.
🌳|Wangari Maathai of Kenya, whose movement planted tens of millions of trees, was the first African woman to win the Nobel Peace Prize.
📚|Wole Soyinka became the first African to win the Nobel Prize in Literature, in 1986.
📖|Chinua Achebe's novel "Things Fall Apart" has been translated into more than 50 languages.
🇬🇭|In 1957, Ghana became the first country south of the Sahara to win independence from colonial rule.
🦤|Ostriches live wild only in Africa.
🗿|The famous Benin Bronzes are mostly made of brass, not bronze.
🗿|The beautiful bronze heads of Ife were made between about 800 and 600 years ago.
🗣️|About 2,000 languages are spoken in Africa, close to a third of all the world's languages.
🍵|Kenya is one of the biggest exporters of tea in the world.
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
📅|The ancient Egyptians made a calendar with 365 days in a year.
📜|Ancient Egyptians wrote on papyrus, a kind of paper made from river reeds.
🪨|Egyptian hieroglyphs were decoded with the help of the Rosetta Stone, found in 1799.
👑|Tutankhamun became pharaoh when he was about 9 years old.
⚱️|Tutankhamun's tomb was found almost untouched in 1922, full of treasure.
🐈|Ancient Egyptians kept cats, dogs and even monkeys as pets.
📚|The Library of Alexandria in Egypt was one of the greatest libraries of the ancient world.
📅|The month of July is named after Julius Caesar.
📅|August is named after the Roman emperor Augustus.
🔢|September, October, November and December mean 7th, 8th, 9th and 10th months in Latin, because the Roman year once began in March.
🛣️|Roman roads were built so well that some are still used today.
🏃|The marathon race is named after a story of a messenger who ran from the town of Marathon to Athens.
🧨|Gunpowder was invented in China more than 1,000 years ago.
🐫|The Silk Road was a network of trade routes linking China with the Middle East and Europe.
☠️|In the 1300s, a plague called the Black Death killed about a third of the people in Europe.
⛵|Christopher Columbus reached the Americas in 1492.
🌍|Magellan's expedition was the first to sail all the way around the world, from 1519 to 1522.
⛓️|About 12.5 million Africans were taken across the Atlantic in the slave trade.
🗺️|In 1914, the northern and southern parts of Nigeria were joined into one country.
🕌|The Sokoto Caliphate was founded in the early 1800s by Usman dan Fodio.
👑|Queen Amina of Zazzau, in today's Zaria, was a warrior queen in the 1500s who built walls around her towns.
🌍|In Yoruba tradition, Ile-Ife is the place where the world began.
👑|The Kingdom of Benin lasted for about 700 years.
🐎|The Oyo Empire was famous for its powerful army of horsemen.
🏺|The bronzes of Igbo-Ukwu, about 1,100 years old, are among the oldest bronze castings in West Africa.
🌍|More than 2,000 years ago, a Greek scholar called Eratosthenes measured the size of the Earth quite accurately using shadows.
🚢|The Titanic sank in 1912 on its very first voyage.
🏅|The first modern Olympic Games were held in Athens in 1896.
🗳️|In 1893, New Zealand became the first country where women could vote in national elections.
🧱|The Berlin Wall, which divided the city of Berlin, came down in 1989.
0️⃣|The ancient Maya of Central America used a symbol for zero.
👑|King Louis XIV of France reigned for 72 years.
📏|The Hundred Years' War actually lasted 116 years.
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
🇬🇧|English is Nigeria's official language.
🗣️|Hausa, Yoruba and Igbo are the three biggest languages in Nigeria.
🙏|In Igbo, "Chukwu" means God: from "Chi" (spirit) and "ukwu" (great).
👶|Yoruba names often tell a story: "Babatunde" means "father has returned".
👯|In Yoruba, "Taiwo" is the name for the first-born twin. It means "the one who tasted the world first".
👋|"Sannu" means hello in Hausa.
👋|"Kedu" is a common Igbo greeting meaning "how are you?".
🌅|"Ẹ kú àárọ̀" means good morning in Yoruba.
😄|In Nigerian Pidgin, "How far?" is a friendly way of saying "How are you?".
🍚|The word "jollof" comes from the Wolof people of Senegal.
🍌|The English word "banana" came from a West African language.
🥬|The word "okra" comes from the Igbo language.
🍠|The word "yam" comes from West African languages.
🧴|"Shampoo" comes from a Hindi word meaning "to press" or massage.
🍅|"Ketchup" may come from a word for a fish sauce in Southeast Asia.
🛌|"Pyjamas" comes from Persian and Hindi words for leg clothing.
➗|"Algebra" comes from the Arabic word "al-jabr".
☕|"Coffee" comes from the Arabic word "qahwa".
🇨🇳|Mandarin Chinese has more native speakers than any other language.
🌍|Counting people who learn it as a second language, English is spoken by more people than any other language.
🏃|"Go!" is one of the shortest complete sentences in English.
🔤|"Uncopyrightable" is a 15-letter word in which no letter is repeated.
💪|"Strengths" has nine letters but only one vowel.
🧍|"Queue" still sounds the same if you take away its last four letters.
🥁|"Rhythm" has no a, e, i, o or u.
↔️|Arabic and Hebrew are written from right to left.
🇯🇵|Japanese is written using three writing systems mixed together.
🀄|To read a Chinese newspaper, you need to know about 3,000 characters.
🌺|The Hawaiian alphabet has only 13 letters.
🔠|The Khmer alphabet of Cambodia has 74 letters, the most of any alphabet.
✍️|For centuries, Hausa was written in Arabic letters, a script called Ajami.
🔣|Nsibidi is an ancient system of symbols that was used in south-eastern Nigeria.
😗|On La Gomera, one of the Canary Islands, people can "talk" across valleys in a whistled language.
☎️|"Hello" became a common greeting after the telephone was invented.
📰|"News" does not come from North, East, West and South. It simply means new things.
🐭|"Muscle" comes from the Latin for "little mouse", because a moving muscle looks like a mouse under the skin.
🌼|"Daisy" comes from "day's eye", because the flower opens in the morning.
⭐|"Disaster" means "bad star", from an old belief that stars caused bad luck.
🙂|The word "nice" once meant "foolish".
👧|Hundreds of years ago, "girl" meant any young child, boy or girl.
🥇|"The" is the most common word in English.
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
🚫|You can multiply by zero, but you can never divide by zero.
1️⃣|The number 1 is not a prime number.
♾️|There is no biggest prime number. Euclid proved more than 2,000 years ago that they go on forever.
🔢|The largest prime number known has more than 41 million digits.
⭕|A circle has 360 degrees, a tradition that goes back to the ancient Babylonians, who counted in sixties.
⏰|There are 60 minutes in an hour because of that same Babylonian way of counting in sixties.
🥧|Pi Day is celebrated on 14 March, because the date can be written 3/14.
🔁|12321 is a palindrome number: it reads the same forwards and backwards.
🔲|In a 3×3 magic square using the numbers 1 to 9, every row, column and diagonal adds up to 15.
🌀|In the Fibonacci sequence, each number is the sum of the two before: 1, 1, 2, 3, 5, 8, 13...
✨|The "golden ratio" is about 1.618, and it appears in shells, flowers and famous buildings.
6️⃣|6 is a "perfect number": 1 + 2 + 3 = 6, and those are all the numbers that divide into it. The next one is 28.
➕|Add up every number from 1 to 100 and you get 5,050.
3️⃣|If the digits of a number add up to a multiple of 3, the number can be divided by 3.
🟥|Add odd numbers in order and you always get square numbers: 1 + 3 + 5 = 9, and 1 + 3 + 5 + 7 = 16.
📦|A dozen is 12, a "baker's dozen" is 13, and a "gross" is 144.
🤯|A googolplex is 10 raised to the power of a googol, far too big to write out even if you filled the universe with paper.
♾️|Infinity is not a number but an idea. And some infinities are bigger than others.
🔺|The three angles of any triangle on a flat surface always add up to 180 degrees.
🫧|Bubbles are round because a sphere holds the most air inside for the least skin.
🧮|People have used the abacus to do sums for thousands of years.
➕|The + and − signs were first printed in a book in Germany in 1489.
✖️|The × sign for multiplying was first used in 1631.
🏺|Ancient Egyptians wrote fractions with a 1 on top, like ½ and ⅓.
🦴|The Ishango bone from Congo, about 20,000 years old, has notches that may be one of the oldest records of counting.
🖐️|Many peoples, including the Yoruba and the Maya, counted in twenties, using fingers and toes.
🇫🇷|In French, the number 80 is "quatre-vingts", which means "four twenties".
🪙|Each coin toss is 50/50, no matter how many heads came before.
🔄|142857 × 2 = 285714, and × 3 = 428571: the same digits, going round in a circle.
➗|1 ÷ 7 = 0.142857142857... and the pattern repeats forever.
🟦|Every whole number can be made by adding together at most four square numbers.
💾|2 multiplied by itself 10 times is 1,024, which is why computer memory comes in sizes like 1,024.
❄️|The Koch snowflake is a shape with an endless edge that still fits inside a small space.
📓|Srinivasa Ramanujan from India taught himself much of his maths, and his notebooks still inspire mathematicians today.
📐|Hypatia of Alexandria, who lived about 1,600 years ago, is one of the first women mathematicians we know about.
💻|The word "algorithm" comes from the name of the Persian mathematician al-Khwarizmi.
➰|A Möbius strip is a loop with only one side. You can make one with a strip of paper and a half twist.
🗺️|Four colours are always enough to colour any map so that no two neighbouring countries share a colour.
4️⃣|"Four" is the only number in English with exactly as many letters as its value.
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
🌋|The Erta Ale volcano in Ethiopia has had a bubbling lava lake for decades.
🌳|In Namibia's Deadvlei, dead trees hundreds of years old still stand, because it's too dry for them to rot.
🏜️|The dunes of the Namib Desert are among the tallest in the world, some over 300 metres high.
🚢|Namibia's Skeleton Coast is dotted with old shipwrecks.
💙|Almost the whole town of Chefchaouen in Morocco is painted blue.
💗|Lake Retba in Senegal is pink, thanks to tiny algae that love salty water.
🍫|The Chocolate Hills in the Philippines turn brown in the dry season.
🗿|Zhangjiajie in China has hundreds of tall stone pillars rising out of the forest.
🤍|Pamukkale in Turkey has white terraces of warm mineral pools.
⬡|The Giant's Causeway in Northern Ireland has about 40,000 rock columns, many of them six-sided.
🖤|Iceland has black sand beaches made from volcanic rock.
⛲|The Old Faithful geyser in Yellowstone, USA, shoots water into the air about every hour or two.
💙|The Marble Caves in Chile have swirling blue walls carved by waves.
⛰️|Mount Thor in Canada has the world's tallest straight-down cliff, about 1,250 metres.
🏝️|Ha Long Bay in Vietnam has about 1,600 limestone islands.
🏠|In Cappadocia, Turkey, people carved homes and whole underground cities into soft rock.
🕳️|The underground city of Derinkuyu could hide thousands of people deep below the ground.
🌡️|In Coober Pedy, Australia, many people live underground to escape the heat.
🥶|Oymyakon in Russia is one of the coldest towns on Earth, with temperatures recorded below −67 °C.
☔|Mawsynram in India is one of the wettest places on Earth, with about 11 metres of rain a year.
🔥|Death Valley in the USA is one of the hottest places on Earth.
🪨|Uluru, a giant rock in Australia, seems to glow red and orange at sunrise and sunset.
⬇️|The shore of the Dead Sea lies about 430 metres below sea level.
🏝️|Tristan da Cunha is the most remote island where people live, about 2,400 km from the next inhabited place.
🏙️|Monaco is the most crowded country in the world.
🧊|Greenland is the biggest island in the world.
🛶|Lake Titicaca, between Peru and Bolivia, lies about 3,800 metres above sea level.
🏙️|La Paz in Bolivia is one of the highest capital cities, about 3,600 metres up.
🌍|Because Earth bulges at the equator, the top of Mount Chimborazo in Ecuador is the farthest point from Earth's centre.
🐢|Giant tortoises of the Galápagos Islands can live for more than 100 years.
🌊|Lake Volta in Ghana is one of the largest man-made lakes in the world.
🏘️|In Mali, the Dogon people built villages into the Bandiagara cliffs.
♨️|At Ikogosi in Ekiti State, a warm spring and a cold spring meet and flow side by side.
🍵|The Mambilla Plateau in Taraba State is cool enough to grow tea.
🌳|The Lekki Conservation Centre in Lagos has one of the longest canopy walkways in Africa, about 400 metres long.
🏰|Kajuru Castle in Kaduna State is a European-style castle built in the 1980s.
💦|Assop Falls on the Jos Plateau tumbles over rocks in a green valley.
🌤️|Jos is cooler than most of Nigeria because it sits about 1,200 metres above sea level.
`),
];

export const BIBLE_KIDS: Pack[] = [
  pack("k-start", "Bible Basics & Records", "📖", "gold", "Oldest, longest, first and last", `
📚|The Bible is not one book but 66 books: 39 in the Old Testament and 27 in the New Testament.|
📖|The word "Bible" comes from a Greek word meaning "books".|
🌱|The first book, Genesis, means "beginning".|Genesis 1:1
🎵|Psalms is the longest book in the Bible, with 150 chapters.|
💧|The shortest verse in the King James Bible is "Jesus wept."|John 11:35
✍️|The Bible was written by about 40 different writers over more than 1,000 years.|
🔚|The last book of the Bible is Revelation.|
😊|The Bible says a happy heart is like good medicine.|Proverbs 17:22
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
✡️|Most of the Old Testament was first written in Hebrew.|
🏛️|The New Testament was first written in Greek.|
📑|The Bible has 1,189 chapters.|
📜|The first five books of the Bible are called the Law, or the Torah.|
✝️|There are four Gospels: Matthew, Mark, Luke and John.|
📯|"Gospel" means "good news".|
🎵|Psalm 119 is the longest chapter in the Bible, with 176 verses.|Psalm 119
🌸|The Bible begins in a garden and ends in a beautiful city.|Genesis 2:8; Revelation 21:2
🌍|The very first verse says: "In the beginning God created the heaven and the earth."|Genesis 1:1
🙏|The last word of the King James Bible is "Amen."|Revelation 22:21
💡|On the first day of creation, God made light.|Genesis 1:3
🌞|On the fourth day, God made the sun, the moon and the stars.|Genesis 1:16–19
👫|On the sixth day, God made the animals and the first people.|Genesis 1:24–27
🐫|Before his troubles, Job had 7,000 sheep and 3,000 camels. At the end God gave him twice as much.|Job 1:3; 42:12
👴|Moses lived to be 120 years old.|Deuteronomy 34:7
⛰️|Moses was on Mount Sinai for 40 days and 40 nights.|Exodus 24:18
🏜️|The Israelites wandered in the wilderness for 40 years.|Numbers 14:33
🍽️|Jesus fasted for 40 days in the wilderness.|Matthew 4:2
1️⃣2️⃣|There were 12 tribes of Israel and 12 apostles of Jesus.|
🐸|God sent 10 plagues on Egypt. The second one filled the land with frogs.|Exodus 8:6
🩸|In the first plague, the water of the River Nile turned to blood.|Exodus 7:20
🌑|In the ninth plague, thick darkness covered Egypt for three days.|Exodus 10:22
🚢|Noah was 600 years old when the flood came.|Genesis 7:6
⛰️|Noah's ark came to rest on the mountains of Ararat.|Genesis 8:4
👨‍👦‍👦|Noah had three sons: Shem, Ham and Japheth.|Genesis 6:10
🪨|The Ten Commandments are written out in Exodus 20 and again in Deuteronomy 5.|Exodus 20:1–17
❤️|"Honour thy father and mother" is the first commandment with a promise.|Ephesians 6:2
🤝|The Golden Rule: treat other people the way you want them to treat you.|Matthew 7:12
🐑|Psalm 23 begins, "The LORD is my shepherd; I shall not want."|Psalm 23:1
💝|"For God so loved the world, that he gave his only begotten Son."|John 3:16
🎺|Psalm 150 calls for praise with trumpets, harps, timbrels and cymbals.|Psalm 150:3–5
💗|The Bible says love is patient and kind.|1 Corinthians 13:4
🍇|The fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control.|Galatians 5:22–23
⭐|God told Abraham to count the stars: his family would be as many as that.|Genesis 15:5
🗼|At the tower of Babel, God mixed up people's languages.|Genesis 11:9
👶|The Bible says children are a gift from the LORD.|Psalm 127:3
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
🍎|Adam and Eve were the first man and woman.|Genesis 2:22
🐑|Abel kept sheep and his brother Cain was a farmer.|Genesis 4:2
🧳|Abraham left his home when God called him, even though he didn't know where he was going.|Hebrews 11:8
😂|Sarah laughed when she heard she would have a baby in her old age.|Genesis 18:12
👶|Isaac and Rebekah had twin boys, Esau and Jacob.|Genesis 25:24
🦶|When the twins were born, Jacob was holding on to Esau's heel.|Genesis 25:26
🪜|Jacob dreamed of a ladder reaching to heaven, with angels going up and down.|Genesis 28:12
💍|Jacob worked seven years to marry Rachel, and they "seemed unto him but a few days".|Genesis 29:20
🪙|Joseph's brothers sold him for 20 pieces of silver.|Genesis 37:28
🐄|Joseph explained Pharaoh's dream of seven fat cows and seven thin cows.|Genesis 41:25–27
👑|Joseph became the most powerful man in Egypt after Pharaoh.|Genesis 41:41
🔥|Moses saw a bush that was on fire but did not burn up.|Exodus 3:2
🗣️|Moses' brother Aaron spoke for him.|Exodus 4:14–16
🚶|Joshua led the people into the Promised Land after Moses.|Joshua 1:2
🌾|Rahab hid two spies on her roof under stalks of flax.|Joshua 2:6
⚖️|Deborah was a prophetess and a judge who led Israel.|Judges 4:4
🐑|Gideon asked God for a sign with a sheep's fleece, wet one night and dry the next.|Judges 6:37–40
🦁|Samson killed a lion with his bare hands.|Judges 14:6
🙏|Hannah prayed for a son, and God gave her Samuel.|1 Samuel 1:20
🎶|Young David played the harp to calm King Saul.|1 Samuel 16:23
🤝|David and Jonathan were the best of friends.|1 Samuel 18:1
🪨|David chose five smooth stones from a stream before he faced Goliath.|1 Samuel 17:40
✍️|King David wrote many of the Psalms.|
🔥|Elisha asked for a double portion of Elijah's spirit.|2 Kings 2:9
🌊|Naaman was healed after washing seven times in the River Jordan.|2 Kings 5:14
🥗|Daniel and his friends ate vegetables and drank water, and they looked healthier than everyone else.|Daniel 1:12–15
🔥|Shadrach, Meshach and Abednego walked out of a fiery furnace without even the smell of smoke on them.|Daniel 3:27
👀|The king saw a fourth person walking with them in the fire.|Daniel 3:25
🧱|Nehemiah and the people rebuilt the walls of Jerusalem in 52 days.|Nehemiah 6:15
⛵|Jonah tried to run away from God on a ship going to Tarshish.|Jonah 1:3
👼|The angel Gabriel visited Mary in Nazareth.|Luke 1:26–27
💧|John the Baptist baptised Jesus in the River Jordan.|Matthew 3:13
🪨|Jesus gave Simon the name Peter, which means "rock".|John 1:42
💰|Matthew was a tax collector before he followed Jesus.|Matthew 9:9
👂|Mary sat at Jesus' feet to listen, while her sister Martha was busy serving.|Luke 10:39–40
✉️|Paul used to be called Saul.|Acts 13:9
💡|Saul was blinded by a bright light on the road to Damascus, and could not see for three days.|Acts 9:3–9
🐍|After a shipwreck, Paul was bitten by a snake but was not harmed.|Acts 28:3–5
⛺|Paul made tents for a living.|Acts 18:3
👵|Timothy learned faith from his grandmother Lois and his mother Eunice.|2 Timothy 1:5
🟣|Lydia was a businesswoman who sold purple cloth.|Acts 16:14
🧵|Dorcas was known for making clothes for the poor.|Acts 9:39
✝️|Stephen was the first follower of Jesus to die for his faith.|Acts 7:59–60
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
☀️|God made the sun stand still in the sky for about a whole day for Joshua.|Joshua 10:13
🪨|Water gushed out of a rock when Moses struck it.|Exodus 17:6
🐍|A bronze snake on a pole healed people who had been bitten by snakes.|Numbers 21:9
🌸|Aaron's wooden staff budded, blossomed and grew almonds overnight.|Numbers 17:8
🌊|The River Jordan stopped flowing so Israel could cross on dry ground.|Joshua 3:16
🔥|Fire fell from heaven on Elijah's altar, even though it was soaked with water.|1 Kings 18:38
🫙|A poor widow's flour and oil did not run out for many days.|1 Kings 17:16
👦|Elijah prayed and the widow's son came back to life.|1 Kings 17:22
🪓|Elisha made an iron axe head float on the water.|2 Kings 6:6
🫗|Elisha filled a widow's empty jars with oil until there were no more jars.|2 Kings 4:6
🍞|Elisha fed 100 men with 20 small loaves, and there was food left over.|2 Kings 4:42–44
☀️|The shadow on King Hezekiah's sundial went backwards ten steps.|2 Kings 20:11
✋|A hand appeared and wrote on the wall at King Belshazzar's feast.|Daniel 5:5
🙏|Jesus healed ten men with leprosy, but only one came back to say thank you.|Luke 17:15–17
🏠|Four friends lowered a sick man through a roof so Jesus could heal him.|Mark 2:4
👁️|Jesus healed a blind man with mud, then told him to wash in a pool.|John 9:6–7
👧|Jesus brought Jairus's 12-year-old daughter back to life.|Mark 5:42
🌊|Jesus walked on the water to his disciples at night.|Matthew 14:25
🍞|Jesus also fed 4,000 people with seven loaves and a few small fish.|Matthew 15:34–38
🐟|Peter found a coin in a fish's mouth to pay the temple tax.|Matthew 17:27
👗|A sick woman was healed when she touched the edge of Jesus' clothes.|Mark 5:27–29
✋|Jesus healed a man's withered hand.|Mark 3:5
👂|Jesus healed a servant's ear that was cut off in the garden.|Luke 22:51
🎣|Jesus' disciples caught so many fish that their nets began to break.|Luke 5:6
🐟|After Jesus rose, the disciples caught exactly 153 big fish.|John 21:11
✨|Jesus rose from the dead on the third day.|1 Corinthians 15:4
☁️|Jesus was taken up into heaven, and a cloud hid him from sight.|Acts 1:9
🔥|At Pentecost, tongues like fire rested on the disciples.|Acts 2:3
🗣️|At Pentecost, the disciples spoke in languages they had never learned.|Acts 2:4
🚶|Peter healed a lame man at the temple gate called Beautiful.|Acts 3:2–8
🌑|People laid the sick in the streets, hoping Peter's shadow might fall on them as he passed.|Acts 5:15
⛓️|An angel woke Peter in prison, and the chains fell off his hands.|Acts 12:7
🙏|Peter prayed, and Dorcas came back to life.|Acts 9:40
✨|Moses' face shone after he had been talking with God.|Exodus 34:29
☁️|A pillar of cloud by day and a pillar of fire by night led Israel through the desert.|Exodus 13:21
🐦|God sent quails so the people had meat in the wilderness.|Exodus 16:13
👦|Jesus raised a widow's only son at the town of Nain.|Luke 7:14–15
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
🏡|Jesus grew up in the town of Nazareth.|Matthew 2:23
🪚|Joseph, who raised Jesus, was a carpenter, and Jesus was called a carpenter too.|Mark 6:3
🐑|Shepherds were the first to hear the news of Jesus' birth, from angels in the night.|Luke 2:8–11
👴|Old Simeon and Anna recognised baby Jesus in the temple.|Luke 2:25–38
🇪🇬|Jesus' family fled to Egypt to keep him safe.|Matthew 2:14
🎂|Jesus was about 30 years old when he began his ministry.|Luke 3:23
🕊️|At Jesus' baptism, a voice from heaven said, "This is my beloved Son."|Matthew 3:17
⛰️|Jesus taught the Sermon on the Mount.|Matthew 5:1–2
🕊️|"Blessed are the peacemakers: for they shall be called the children of God."|Matthew 5:9
💡|Jesus said, "Ye are the light of the world."|Matthew 5:14
❤️|Jesus taught people to love their enemies.|Matthew 5:44
🐦|Jesus said not to worry: God feeds the birds and dresses the flowers.|Matthew 6:26–28
🐑|In one story, a shepherd leaves 99 sheep to find the one that is lost.|Luke 15:4
🪙|In another story, a woman searches her whole house for one lost coin.|Luke 15:8
🏃|In the story of the lost son, the father ran to hug him when he came home.|Luke 15:20
🩹|The Good Samaritan stopped to help a hurt stranger.|Luke 10:33–34
🌱|In the parable of the sower, seeds fall on four kinds of ground.|Matthew 13:3–8
🌳|Jesus said the kingdom of heaven is like a tiny mustard seed that grows into a big tree.|Matthew 13:31–32
🏠|The wise man built his house on the rock.|Matthew 7:24
🪔|Jesus told a story about ten young women waiting with lamps for a wedding.|Matthew 25:1
💰|In the parable of the talents, servants were rewarded for using what they were given.|Matthew 25:21
🦶|Jesus washed his disciples' feet.|John 13:5
💡|Jesus said, "I am the light of the world."|John 8:12
🍞|Jesus said, "I am the bread of life."|John 6:35
🛤️|Jesus said, "I am the way, the truth, and the life."|John 14:6
🍇|Jesus said, "I am the vine, ye are the branches."|John 15:5
🌅|Jesus said, "I am the resurrection, and the life."|John 11:25
🙏|Jesus taught the Lord's Prayer when his disciples asked him how to pray.|Luke 11:1–2
🌄|Jesus often got up very early, before daylight, to pray alone.|Mark 1:35
😴|Jesus was asleep in the boat when the storm came.|Mark 4:38
🌴|Crowds waved palm branches when Jesus rode into Jerusalem.|John 12:13
📣|The crowds shouted "Hosanna!" as Jesus came into Jerusalem.|Matthew 21:9
🍷|At the Last Supper, Jesus shared bread and wine with his disciples.|Matthew 26:26–28
🌿|Jesus prayed in the garden of Gethsemane.|Matthew 26:36
🐓|Peter said three times that he didn't know Jesus, before the rooster crowed.|Matthew 26:75
🪨|Jesus' tomb was closed with a great stone.|Matthew 27:60
👩|Mary Magdalene was the first person to see Jesus after he rose.|Mark 16:9
📅|After he rose, Jesus appeared to his followers over 40 days.|Acts 1:3
🔥|After he rose, Jesus cooked breakfast of fish and bread for his disciples on the beach.|John 21:9–13
✋|Jesus invited doubting Thomas to touch his hands.|John 20:27
❤️|Jesus said the greatest commandments are to love God and to love your neighbour.|Matthew 22:37–39
📜|In his hometown synagogue, Jesus read from the scroll of Isaiah.|Luke 4:16–21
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
📜|Old Testament books were first written on scrolls made of animal skin or papyrus.|
🧩|The oldest known piece of the New Testament, the Rylands papyrus, is a scrap of John 18 from the 2nd century.|John 18:31–33
📕|Codex Sinaiticus, from the 4th century, is the oldest complete copy of the New Testament.|
📗|Codex Vaticanus is another great Bible manuscript from the 4th century.|
🏛️|Jerome translated the Bible into Latin around AD 400. His version, the Vulgate, was the main Bible of Western Europe for about 1,000 years.|
✍️|John Wycliffe's followers made the first complete Bible in English, in the 1380s, copied by hand.|
🖨️|William Tyndale printed the first New Testament in English translated from Greek, in 1526.|
🔥|Tyndale was executed in 1536. His last words are reported as: "Lord, open the King of England's eyes."|
🔗|Most of the King James New Testament's wording comes from Tyndale's earlier translation.|
🔢|The Geneva Bible of 1560 was the first English Bible with numbered verses throughout.|
🎭|The Geneva Bible was the Bible quoted by Shakespeare and carried to America by the Pilgrims.|
📋|In AD 367, Athanasius of Alexandria listed the 27 books of the New Testament we have today.|
🇩🇪|Martin Luther translated the New Testament into German in about 11 weeks, in 1521–22.|
🔤|Hebrew was first written without vowels. Scribes called the Masoretes added vowel marks between about AD 600 and 1000.|
📘|The Aleppo Codex, from the 10th century, is one of the most important Hebrew Bible manuscripts.|
7️⃣0️⃣|"Septuagint" means "seventy", from a story that about 70 scholars translated it.|
📚|Early Christians loved the codex, the book with pages, much earlier than most other people did.|
🤝|"Testament" means covenant: the Old and New Testaments are the old and new covenants.|Jeremiah 31:31; Hebrews 8:8
🌎|The first Bible printed in America, in 1663, was in the Massachusett language of Native Americans.|
👣|Mary Jones, a Welsh girl, walked about 40 km to buy a Bible. Her story inspired the founding of the Bible Society in 1804.|
🇳🇬|The complete Bible in Yoruba was published in 1884.|
🇳🇬|The Union Igbo Bible was published in 1913.|
🏆|The Bible is the best-selling book of all time, with billions of copies.|
🏺|The Dead Sea Scrolls contain parts of every Old Testament book except Esther.|
🐐|The first Dead Sea Scrolls were found in 1947 by a young Bedouin shepherd in a cave near Qumran.|
🥈|Two tiny silver scrolls found in Jerusalem, from about 600 BC, contain the priestly blessing. They're the oldest known Bible text.|Numbers 6:24–26
🔴|The first "red letter" Bible, printing Jesus' words in red, was published in 1899.|
📖|Ezra read the Law aloud to the people from early morning until midday.|Nehemiah 8:3
🧮|Jewish scribes counted letters and words to make sure each new copy was exact.|
🌍|Parts of the Bible have been translated into more than 3,000 languages.|
🗂️|The Hebrew Bible and the Protestant Old Testament contain the same books, arranged in a different order.|
🔢|The Gutenberg Bible is also called the 42-line Bible, because most pages have 42 lines in each column.|
📚|About 49 copies of the Gutenberg Bible still survive today.|
⚠️|A 1631 printing of the King James Bible left out "not" in "Thou shalt not commit adultery". It became known as the Wicked Bible, and the printers were fined.|Exodus 20:14
📖|The first King James Bible of 1611 included the books of the Apocrypha, placed between the Old and New Testaments.|
🏡|Jerome lived in Bethlehem while he worked on his Latin translation of the Bible.|
✍️|Samuel Ajayi Crowther also wrote one of the first grammars and dictionaries of the Yoruba language.|
🤟|A complete Bible in American Sign Language, recorded on video, was finished in 2020.|
`),
  pack("a-hidden", "Hidden Details & Records", "🔍", "violet", "Things most readers miss", `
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
✋|Ehud the judge was left-handed and hid his dagger on his right thigh.|Judges 3:15–16
🌳|Absalom's long hair caught in an oak tree as he rode under it.|2 Samuel 18:9
⚖️|When Absalom cut his hair once a year, it weighed 200 shekels.|2 Samuel 14:26
🐂|King Jeroboam set up two golden calves, at Bethel and at Dan.|1 Kings 12:28–29
💰|The gold that came to Solomon in one year weighed 666 talents.|1 Kings 10:14
🛌|Ezekiel lay on his left side for 390 days as a sign.|Ezekiel 4:5
🦴|Ezekiel saw a vision of a valley full of dry bones that came to life.|Ezekiel 37:1–10
🦶|Isaiah walked barefoot for three years as a sign.|Isaiah 20:3
🕳️|Jeremiah was lowered into a muddy cistern and sank into the mud.|Jeremiah 38:6
🏡|During the siege of Jerusalem, Jeremiah bought a field as a sign of hope.|Jeremiah 32:9
🔥|King Jehoiakim burned Jeremiah's scroll piece by piece, so Baruch wrote it all out again.|Jeremiah 36:23, 32
🗿|Nebuchadnezzar's golden image was 60 cubits high.|Daniel 3:1
✍️|The writing on the wall read "MENE, MENE, TEKEL, UPHARSIN".|Daniel 5:25
🧂|Lot's wife looked back and became a pillar of salt.|Genesis 19:26
🍲|Esau sold his birthright for bread and a bowl of lentil stew.|Genesis 25:34
💎|The high priest's breastplate held 12 precious stones, one for each tribe of Israel.|Exodus 28:21
🕎|The golden lampstand of the tabernacle had seven branches.|Exodus 25:31–32
🎺|Every 50th year was a Year of Jubilee, when land returned to its families.|Leviticus 25:10–11
🔔|Leviticus 25:10, "Proclaim liberty throughout all the land", is engraved on America's Liberty Bell.|Leviticus 25:10
⛺|Jael defeated the commander Sisera with a tent peg.|Judges 4:21
🌙|King Saul secretly visited a medium at Endor.|1 Samuel 28:7
📦|Uzzah reached out to steady the ark of God and died.|2 Samuel 6:6–7
🏇|Jehu was known for driving his chariot "furiously".|2 Kings 9:20
🔤|In the King James Version, 1 Chronicles 1:25 is just three names: "Eber, Peleg, Reu."|1 Chronicles 1:25
📏|In the King James Version, Esther 8:9 is the longest verse in the Bible.|Esther 8:9
✉️|Philemon is a short personal letter about Onesimus, a runaway slave who became a believer.|Philemon 1:10–16
📄|Obadiah, Philemon, 2 John, 3 John and Jude each have only one chapter.|
🔚|In English Bibles, the Old Testament ends with the word "curse"; the New Testament ends with "Amen".|Malachi 4:6; Revelation 22:21
🏹|Nimrod is called "a mighty hunter before the LORD".|Genesis 10:9
⚒️|Tubal-cain is the first metalworker named in the Bible.|Genesis 4:22
🎻|Jubal is called the father of all who play the harp and the organ.|Genesis 4:21
💤|Eutychus fell asleep during a long sermon and fell out of a third-floor window.|Acts 20:9
🌳|Zacchaeus climbed a sycamore tree; Jesus called him by name and invited himself to his house.|Luke 19:5
🐓|Only Mark records that the rooster crowed twice.|Mark 14:72
🏺|Jesus' first sign at Cana used six stone water jars holding about 20 to 30 gallons each.|John 2:6
`),
  pack("a-words", "Words, Names & Meanings", "🔤", "teal", "What the original words and names say", `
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
🌱|The name Adam is linked to the Hebrew word "adamah", meaning ground or earth.|Genesis 2:7
💚|Eve's name means "living", because she was the mother of all living.|Genesis 3:20
👨‍👩‍👧‍👦|Abraham means "father of many nations".|Genesis 17:5
💪|Israel means "he strives with God".|Genesis 32:28
🌊|Pharaoh's daughter named Moses because she "drew him out of the water".|Exodus 2:10
🙏|Hannah named Samuel because she had asked him of the LORD.|1 Samuel 1:20
🤗|Immanuel means "God with us".|Matthew 1:23
🏠|Bethel means "house of God".|Genesis 28:19
🕊️|The name Jerusalem has long been understood to include the word for peace, "shalom".|
💀|Golgotha means "the place of a skull".|Matthew 27:33
🫒|Gethsemane means "oil press".|
👨‍🏫|"Rabbi" means teacher.|John 1:38
👨‍👧|"Abba" is the Aramaic word for father, used by Jesus in prayer.|Mark 14:36
🙌|"Maranatha" is Aramaic for "Our Lord, come".|1 Corinthians 16:22
⏸️|"Selah" appears 71 times in the Psalms. No one is sure what it means: perhaps "pause".|
🛌|"Sabbath" comes from a Hebrew word meaning to stop or rest.|
🚪|Passover is named after the night the LORD passed over the houses marked with blood.|Exodus 12:13
5️⃣0️⃣|"Pentecost" means "fiftieth", because it came 50 days after Passover.|
📨|"Apostle" means "one who is sent".|
🎓|"Disciple" means learner or student.|
🏛️|The Greek word for church, "ekklesia", means an assembly of people called out.|
🆘|"Hosanna" means "save, we pray".|
⚔️|"Satan" means "adversary" or accuser.|
🗣️|"Devil" comes from the Greek "diabolos", meaning slanderer.|
📬|"Angel" means messenger.|
💬|Barnabas means "son of encouragement".|Acts 4:36
🦌|Dorcas and Tabitha both mean "gazelle", one in Greek and one in Aramaic.|Acts 9:36
👯|Thomas and Didymus both mean "twin".|John 11:16
⚡|Jesus nicknamed James and John "Boanerges": sons of thunder.|Mark 3:17
😢|On the cross, Jesus cried words from Psalm 22: "My God, my God, why hast thou forsaken me?"|Matthew 27:46; Psalm 22:1
🚫|Ichabod means "the glory is departed".|1 Samuel 4:21
👀|Mizpah: "The LORD watch between me and thee, when we are absent one from another."|Genesis 31:49
🪨|Ebenezer means "stone of help": "Hitherto hath the LORD helped us."|1 Samuel 7:12
🐏|Jehovah-jireh means "the LORD will provide".|Genesis 22:14
🚩|Jehovah-nissi means "the LORD is my banner".|Exodus 17:15
🕊️|Jehovah-shalom means "the LORD is peace".|Judges 6:24
⛰️|"El Shaddai" is usually translated "God Almighty".|Genesis 17:1
🔥|From the burning bush, God called himself "I AM THAT I AM".|Exodus 3:14
🔠|Alpha and Omega are the first and last letters of the Greek alphabet.|Revelation 1:8
⚖️|A talent was a huge weight of silver or gold, about 30 kg.|
📏|A cubit was the length from the elbow to the fingertip, about 45 cm.|
🪙|A denarius, translated "penny" in the KJV, was a day's wage for a labourer.|Matthew 20:2
💵|"Mammon" means wealth or riches.|Matthew 6:24
↔️|"Pharisee" probably means "separated one".|
`),
  pack("a-archaeology", "Places, Africa & Archaeology", "⛏️", "brown", "Stones, lands and Africa in the story", `
🪨|The Tel Dan Stele, found in 1993, mentions the "House of David", the earliest reference to David outside the Bible.|
🏛️|A stone inscribed with Pontius Pilate's name was found at Caesarea in 1961.|
⚱️|In 1990 a bone box inscribed with the name of the high priest Caiaphas was found in Jerusalem.|
🚇|Hezekiah's tunnel in Jerusalem, dug from both ends to bring water into the city, still exists.|2 Kings 20:20
💧|The Pool of Siloam, where Jesus sent a blind man to wash, was uncovered in 2004.|John 9:7
🌊|The Sea of Galilee is a freshwater lake about 21 km long, lying around 200 metres below sea level.|
⬇️|The shore of the Dead Sea is the lowest point on land on Earth.|
💼|The Ethiopian treasurer of Queen Candace was among the first recorded converts to Christ after Pentecost.|Acts 8:27–38
✝️|Simon of Cyrene, in North Africa, carried Jesus' cross.|Mark 15:21
👑|The Queen of Sheba travelled to test Solomon with hard questions.|1 Kings 10:1
🏞️|The river Gihon in Eden is said to encircle the land of Cush.|Genesis 2:13
🛐|Among the prophets and teachers at Antioch was Simeon "called Niger".|Acts 13:1
🇪🇬|Jesus spent part of his childhood in Egypt, when his family fled from Herod.|Matthew 2:14
💍|Moses married a Cushite woman.|Numbers 12:1
🪢|Ebed-melech, an Ethiopian official, rescued Jeremiah from the muddy cistern with ropes and old rags.|Jeremiah 38:7–13
👑|Tirhakah, king of Cush, is named in the Bible. He was the Nubian pharaoh Taharqa.|2 Kings 19:9
💍|Joseph married Asenath, an Egyptian.|Genesis 41:45
🎙️|Apollos, a gifted preacher who knew the Scriptures well, came from Alexandria in Egypt.|Acts 18:24
🌍|At Pentecost, the crowd included people from Egypt and from Libya near Cyrene.|Acts 2:10
⛪|Lucius of Cyrene was one of the leaders of the church at Antioch.|Acts 13:1
🏺|Hagar, Abraham's servant and mother of Ishmael, was Egyptian.|Genesis 16:1
⏳|Israel lived in Egypt for 430 years.|Exodus 12:40
🗺️|Bethlehem is only about 9 km south of Jerusalem.|
❓|Nazareth was so small that Nathanael asked, "Can there any good thing come out of Nazareth?"|John 1:46
🎣|Capernaum, by the Sea of Galilee, became Jesus' home base.|Matthew 4:13
🏛️|The ruins of a synagogue still stand at Capernaum, built over an older one from Jesus' day.|
🌊|The Jordan River flows from the Sea of Galilee down into the Dead Sea.|
⛰️|No one knows for certain where Mount Sinai is. Tradition places it at Jebel Musa in Egypt.|
🧱|Jericho is one of the oldest cities in the world.|
🕍|The Western Wall in Jerusalem is part of the platform of Herod's temple.|
🔥|The temple was destroyed by the Romans in AD 70, as Jesus had foretold.|Matthew 24:2
🏰|Masada, the desert fortress, was built by Herod the Great.|
🏺|Ur, Abraham's hometown, has been excavated in southern Iraq.|Genesis 11:31
🦁|Babylon's blue Ishtar Gate, covered in lions and dragons, has been rebuilt in a museum in Berlin.|
🏚️|The ruins of Nineveh lie near the city of Mosul in Iraq.|Jonah 3:3
🛢️|The Cyrus Cylinder records Cyrus letting captive peoples go home, matching the decree in Ezra.|Ezra 1:1–4
🪨|The Mesha Stele, or Moabite Stone, mentions Omri, king of Israel.|2 Kings 3:4
🚇|An inscription found in Hezekiah's tunnel describes the two digging teams meeting in the middle.|2 Kings 20:20
🪨|The Merneptah Stele, from about 1208 BC, has the oldest known mention of "Israel" outside the Bible.|
🙇|The Black Obelisk shows Jehu, king of Israel, bowing before the Assyrian king.|
🐦|Sennacherib boasted that he shut up Hezekiah in Jerusalem "like a bird in a cage", but he never took the city.|2 Kings 19:32–36
🛡️|Stone carvings of the Assyrian siege of Lachish are on display in the British Museum.|2 Kings 18:14
🏛️|An inscription in Corinth names an Erastus, perhaps the city official Paul mentions.|Romans 16:23
📅|An inscription at Delphi helps date Gallio's time in Corinth, and so Paul's visit there.|Acts 18:12
🎭|The theatre at Ephesus, where a riot broke out over Paul, held about 25,000 people.|Acts 19:29
🗺️|All seven churches in Revelation were in what is now Turkey.|Revelation 1:11
🏙️|Damascus, where Paul was converted, is one of the oldest cities still lived in.|Acts 9:3
🚤|A fishing boat from the time of Jesus was found in the mud of the Sea of Galilee in 1986.|
⛰️|Mount Ararat in Turkey rises about 5,137 metres high.|Genesis 8:4
🏛️|Archaeologists have uncovered the Pool of Bethesda in Jerusalem, where John describes "five porches".|John 5:2
⚓|Caesarea, where Paul was held for two years, was a grand port city built by Herod the Great.|Acts 24:27
`),
  pack("a-myths", "Myths & Connections", "🔗", "rose", "Sayings the Bible never says, and how its books link up", `
🍎|The forbidden fruit is never called an apple.|Genesis 3:6
🧑‍🤝‍🧑|The Bible never says how many wise men came.|Matthew 2:1–11
🙌|"God helps those who help themselves" is not in the Bible.|
🧼|"Cleanliness is next to godliness" is not in the Bible.|
👩|Mary Magdalene is never called a prostitute in the Bible.|Luke 8:2
🐋|The book of Jonah never says "whale". It says "a great fish".|Jonah 1:17
🍏|"Money is the root of all evil" leaves out a word: it is "the love of money".|1 Timothy 6:10
🦁|"The lion shall lie down with the lamb" is a misquote: Isaiah says the wolf with the lamb, and the leopard with the kid.|Isaiah 11:6
🛡️|When tempted in the wilderness, Jesus answered three times by quoting Deuteronomy.|Matthew 4:1–11
🎵|The Psalms are the Old Testament book quoted most often in the New Testament.|
🧑‍⚕️|Only Luke records the parables of the Good Samaritan and the Prodigal Son.|Luke 10; 15
👶|Only Matthew and Luke describe the birth of Jesus.|
🏝️|John received the visions of Revelation on the island of Patmos.|Revelation 1:9
🏠|Acts ends with Paul spending two years in Rome in his own rented house, preaching freely.|Acts 28:30–31
⛓️|Paul wrote Ephesians, Philippians, Colossians and Philemon while in chains.|Philippians 1:13
🏙️|Nineveh was "an exceeding great city of three days' journey", with more than 120,000 people.|Jonah 3:3; 4:11
📦|The Ark of the Covenant measured 2½ by 1½ by 1½ cubits, about 1.1 m long.|Exodus 25:10
🪵|"Spare the rod, spoil the child" is not a Bible verse; Proverbs says "He that spareth his rod hateth his son."|Proverbs 13:24
⏳|"This too shall pass" is not in the Bible.|
📉|"Pride comes before a fall" shortens Proverbs: "Pride goeth before destruction, and an haughty spirit before a fall."|Proverbs 16:18
😈|The Bible never describes Satan with horns and a pitchfork.|
😇|The Bible never says angels have halos.|
👑|The Bible doesn't give names to the wise men. The names came centuries later.|Matthew 2:1
📅|The Bible doesn't say Jesus was born on 25 December.|
🐄|Not every animal went into the ark two by two: Noah took seven pairs of every clean animal.|Genesis 7:2
🪨|Moses broke the first stone tablets; God gave him a second set.|Exodus 32:19; 34:1
🏋️|"God won't give you more than you can handle" is not a verse; 1 Corinthians 10:13 is about temptation.|1 Corinthians 10:13
💬|"Hate the sin, love the sinner" is not a Bible verse.|
👨‍👩‍👧‍👦|The Bible names Jesus' brothers: James, Joses, Juda and Simon.|Mark 6:3
✝️|Isaiah wrote, "He was wounded for our transgressions, he was bruised for our iniquities."|Isaiah 53:5
🍞|Micah foretold that the ruler of Israel would come out of Bethlehem.|Micah 5:2; Matthew 2:6
🫏|Zechariah foretold a king coming "lowly, and riding upon an ass".|Zechariah 9:9; Matthew 21:5
🪙|Thirty pieces of silver appear in Zechariah, centuries before Judas.|Zechariah 11:12–13; Matthew 27:9
🐟|Jesus compared Jonah's three days in the fish to his own three days in the earth.|Matthew 12:40
🐍|Jesus compared the bronze serpent lifted up by Moses to himself being lifted up.|John 3:14
👑|Melchizedek, the priest-king, appears in Genesis, Psalms and Hebrews.|Genesis 14:18; Psalm 110:4; Hebrews 7:1
🏛️|Hebrews 11 lists heroes of faith, from Abel to the prophets.|Hebrews 11
🔁|"The just shall live by faith" from Habakkuk is quoted three times in the New Testament.|Habakkuk 2:4; Romans 1:17
🌳|The tree of life appears in the Bible's first book and its last.|Genesis 2:9; Revelation 22:2
🔥|At Pentecost, Peter quoted the prophet Joel: "I will pour out my spirit upon all flesh."|Joel 2:28; Acts 2:16–17
📜|"Love thy neighbour as thyself" first appears in Leviticus.|Leviticus 19:18
🌅|John's Gospel opens with "In the beginning", the same words as Genesis.|John 1:1; Genesis 1:1
🧱|"The stone which the builders refused" from Psalm 118 is quoted by Jesus.|Psalm 118:22; Matthew 21:42
☁️|Jesus took the title "Son of man" from Daniel's vision.|Daniel 7:13; Mark 14:62
📢|Jesus called the Shema, "Hear, O Israel", the first of all the commandments.|Deuteronomy 6:4–5; Mark 12:29–30
❓|In Athens, Paul spoke about an altar inscribed "TO THE UNKNOWN GOD".|Acts 17:23
📖|Psalm 110:1 is quoted or alluded to in the New Testament more than any other Old Testament verse.|Psalm 110:1
🤝|Paul quotes Genesis to show Abraham believed God, and it was counted to him as righteousness.|Genesis 15:6; Romans 4:3
🍷|Jesus said he had longed to eat the Passover with his disciples before he suffered.|Luke 22:15
🫏|The Bible never says Mary rode a donkey to Bethlehem.|Luke 2:4–5
🌀|"God moves in a mysterious way" is a line from a hymn by William Cowper, not a Bible verse.|
`),
];

export const countFacts = (packs: Pack[]) => packs.reduce((n, p) => n + p.facts.length, 0);
