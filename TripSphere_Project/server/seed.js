const Trip = require('./models/Trip');
const User = require('./models/User');

const day = 24 * 60 * 60 * 1000;

function datesFromNow(startInDays, durationInDays) {
  const start = new Date(Date.now() + startInDays * day);
  start.setHours(9, 0, 0, 0);
  const end = new Date(start.getTime() + durationInDays * day);
  return { startDate: start, endDate: end };
}

const TRIPS = [
  {
    title: 'Iceland Ring Road',
    destination: 'Reykjavík, Iceland',
    description:
      'Seven days around the island: black-sand beaches, glacier lagoons, steaming valleys and a sky that refuses to behave. Small group, big landscapes.',
    price: 2450,
    duration: '7 days',
    capacity: 12,
    image: '/images/iceland.svg',
    highlights: [
      'Jökulsárlón glacier lagoon boat ride',
      'Golden Circle and Geysir eruptions',
      'Northern-lights hunt with a local guide',
      'Soak in a wild geothermal river'
    ],
    itinerary:
      'Day 1 — Land at Keflavík, settle into Reykjavík and meet the group over dinner\nDay 2 — Þingvellir, Geysir and Gullfoss on the Golden Circle\nDay 3 — South coast waterfalls and the black sands of Reynisfjara\nDay 4 — Jökulsárlón glacier lagoon and Diamond Beach\nDay 5 — East fjords, fishing villages and puffin cliffs\nDay 6 — Lake Mývatn, Hverir and the northern-lights camp\nDay 7 — Return to Reykjavík and farewell breakfast',
    ...datesFromNow(21, 7)
  },
  {
    title: 'Bali, Slowly',
    destination: 'Ubud, Bali',
    description:
      'Rice terraces at dawn, temple ceremonies, a cooking class with a Balinese family and enough hammock time to forget what day it is.',
    price: 1180,
    duration: '5 days',
    capacity: 10,
    image: '/images/bali.svg',
    highlights: [
      'Sunrise at Mount Batur',
      'Tegallalang rice-terrace walk',
      'Balinese home cooking class',
      'Snorkelling at Blue Lagoon'
    ],
    itinerary:
      'Day 1 — Arrive in Ubud, welcome dinner and market wander\nDay 2 — Rice terraces, water temple and jungle swing\nDay 3 — Sunrise volcano hike and hot springs\nDay 4 — Cooking class and free afternoon by the pool\nDay 5 — Blue Lagoon snorkel and transfer to the airport',
    ...datesFromNow(34, 5)
  },
  {
    title: 'Alps High Traverse',
    destination: 'Chamonix, France',
    description:
      'A guided hut-to-hut traverse under the Mont Blanc massif. Long views, honest climbs and three-course dinners at 2,000 metres.',
    price: 2090,
    duration: '7 days',
    capacity: 8,
    image: '/images/alps.svg',
    highlights: [
      'Guided glacier walk with crampons',
      'Two mountain refuge nights',
      'Lac Blanc sunrise viewpoint',
      'Chamonix valley food tour'
    ],
    itinerary:
      'Day 1 — Meet the guide in Chamonix and gear check\nDay 2 — Lift to Brevent and ridge walk to refuge\nDay 3 — Crossing to Lac Blanc and descent\nDay 4 — Rest day, spa and village wander\nDay 5 — Mer de Glace glacier walk\nDay 6 — Aiguilles Rouges traverse\nDay 7 — Farewell breakfast and departure',
    ...datesFromNow(45, 7)
  },
  {
    title: 'Sahara Star Camp',
    destination: 'Merzouga, Morocco',
    description:
      'Camel caravan at golden hour, dinner under an unbroken sky and a night in a Berber tent camp at the edge of the Erg Chebbi dunes.',
    price: 890,
    duration: '3 days',
    capacity: 14,
    image: '/images/sahara.svg',
    highlights: [
      'Sunset camel trek into the dunes',
      'Berber drumming around the fire',
      'Stargazing with an astronomer',
      'Breakfast on the sand'
    ],
    itinerary:
      'Day 1 — Drive from Marrakech, mint tea and camel trek to camp\nDay 2 — Sunrise on the dunes, oasis villages and desert picnic\nDay 3 — Return drive with a stop in Aït Benhaddou',
    ...datesFromNow(28, 3)
  },
  {
    title: 'Kyoto in Autumn',
    destination: 'Kyoto, Japan',
    description:
      'Momiji season in the old capital: quiet temple gardens before the crowds, a tea ceremony, and lantern-lit dinners along the Kamo river.',
    price: 1740,
    duration: '5 days',
    capacity: 10,
    image: '/images/kyoto.svg',
    highlights: [
      'Fushimi Inari at first light',
      'Tea ceremony in a machiya townhouse',
      'Arashiyama bamboo grove and riverboat',
      'Nishiki market tasting walk'
    ],
    itinerary:
      'Day 1 — Arrive, check in and evening walk through Gion\nDay 2 — Fushimi Inari sunrise and sake district\nDay 3 — Arashiyama, bamboo grove and riverboat\nDay 4 — Tea ceremony, temples and Nishiki market\nDay 5 — Free morning and departure',
    ...datesFromNow(58, 5)
  },
  {
    title: 'Patagonia Ice Fields',
    destination: 'El Calafate, Argentina',
    description:
      'Ten days of big weather and bigger scenery: the Perito Moreno glacier, Fitz Roy trails and estancia nights on the edge of the steppe.',
    price: 3260,
    duration: '10 days',
    capacity: 8,
    image: '/images/patagonia.svg',
    highlights: [
      'Perito Moreno glacier boardwalks',
      'Laguna de los Tres trek to Fitz Roy',
      'Estancia dinner and horse ride',
      'Kayak among icebergs'
    ],
    itinerary:
      'Day 1 — Fly into El Calafate and meet the group\nDay 2 — Perito Moreno glacier and boat crossing\nDay 3 — Transfer to El Chaltén\nDay 4 — Laguna Capri trail\nDay 5 — Laguna de los Tres full-day trek\nDay 6 — Rest day in El Chaltén\nDay 7 — Transfer to an estancia on the steppe\nDay 8 — Horse ride and asado dinner\nDay 9 — Kayak among the icebergs\nDay 10 — Return to El Calafate and depart',
    ...datesFromNow(72, 10)
  }
];

async function seedDatabase() {
  const [tripCount, demoUser] = await Promise.all([
    Trip.estimatedDocumentCount(),
    User.findOne({ email: 'demo@tripsphere.com' })
  ]);

  if (tripCount === 0) {
    await Trip.insertMany(TRIPS);
    console.log(`Seeded ${TRIPS.length} sample trips`);
  }

  if (!demoUser) {
    await User.create({
      name: 'Demo Traveller',
      email: 'demo@tripsphere.com',
      password: 'demo123'
    });
    console.log('Created demo account demo@tripsphere.com / demo123');
  }
}

module.exports = { seedDatabase };
