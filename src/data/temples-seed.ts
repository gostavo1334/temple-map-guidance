import type { Temple, TempleImage } from "@/types/database";

export interface SeedTemple extends Temple {
  gallery: Omit<TempleImage, "temple_id">[];
}

export const SEED_TEMPLES: SeedTemple[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    name: "Angkor Wat",
    slug: "angkor-wat",
    short_description:
      "The largest religious monument in the world and the iconic symbol of Cambodia, famed for its five lotus-bud towers and sunrise reflections.",
    history:
      "Built in the early 12th century under King Suryavarman II as a Hindu temple dedicated to Vishnu, Angkor Wat gradually transformed into a Buddhist temple toward the end of the 12th century. Its moat, outer wall, and concentric galleries represent the mythical Mount Meru and the surrounding cosmic oceans.",
    latitude: 13.412469,
    longitude: 103.866986,
    opening_hours: "05:00 – 17:30 daily (Bakan tower opens 07:30)",
    ticket_info: "Angkor Pass required ($37 / 1-day, $62 / 3-day, $72 / 7-day)",
    tips: "Arrive by 05:15 for sunrise at the northern reflecting pond. Shoulders and knees must be covered to climb the upper Bakan sanctuary.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Ankor_Wat_temple.jpg/1280px-Ankor_Wat_temple.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111101",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Ankor_Wat_temple.jpg/1280px-Ankor_Wat_temple.jpg",
        caption: "Angkor Wat reflecting in the northern pond",
        sort_order: 1,
      },
      {
        id: "22222222-1111-4111-8111-111111111102",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Angkor_Wat_bas_relief.jpg/1280px-Angkor_Wat_bas_relief.jpg",
        caption: "Intricate bas-reliefs along the outer gallery",
        sort_order: 2,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    name: "Bayon",
    slug: "bayon",
    short_description:
      "At the heart of Angkor Thom, Bayon is famous for over 200 serene stone faces carved into its 54 gothic towers.",
    history:
      "Constructed in the late 12th to early 13th century as the state temple of King Jayavarman VII, Bayon sits at the exact center of the walled city of Angkor Thom. Its outer galleries depict both historical battles and everyday Khmer life.",
    latitude: 13.44126,
    longitude: 103.85877,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Visit early morning (07:30–09:00) or late afternoon for warm side-lighting on the carved stone faces and fewer tour groups.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg/1280px-Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111103",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg/1280px-Bayon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_42.jpg",
        caption: "Smiling stone faces of Bayon",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    name: "Ta Prohm",
    slug: "ta-prohm",
    short_description:
      "The atmospheric jungle temple where giant silk-cotton and strangler fig tree roots weave through mossy sandstone ruins.",
    history:
      "Founded by King Jayavarman VII in 1186 as a Mahayana Buddhist monastery and university dedicated to his mother, Ta Prohm was left largely in its overgrown state by conservationists to show how the jungle reclaimed Angkor.",
    latitude: 13.43479,
    longitude: 103.88918,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Enter from the West Gate and exit East (or vice versa) so your tuk-tuk can meet you at the opposite side. Great shade even at midday.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Ta_Prohm_%28III%29.jpg/1280px-Ta_Prohm_%28III%29.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111104",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Ta_Prohm_%28III%29.jpg/1280px-Ta_Prohm_%28III%29.jpg",
        caption: "Tree roots cascading over Ta Prohm's sanctuary walls",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    name: "Banteay Srei",
    slug: "banteay-srei",
    short_description:
      "Known as the 'Citadel of Women', celebrated for its finely detailed pink sandstone carvings.",
    history:
      "Consecrated in 967 AD during the reign of Rajendravarman II, Banteay Srei is unique because it was built by a royal counselor rather than a king. Its miniature scale and hard pink sandstone allowed artisans to carve extraordinary three-dimensional reliefs.",
    latitude: 13.59889,
    longitude: 103.96306,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Located ~35 km northeast of Siem Reap (about 45–60 min by tuk-tuk). Morning light makes the pink sandstone glow.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Banteay_Srei_%28II%29.jpg/1280px-Banteay_Srei_%28II%29.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111105",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Banteay_Srei_%28II%29.jpg/1280px-Banteay_Srei_%28II%29.jpg",
        caption: "Pink sandstone pediments at Banteay Srei",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    name: "Preah Khan",
    slug: "preah-khan",
    short_description:
      "A sprawling monastic complex with long vaulted corridors, mossy courtyards, and a rare two-story columned pavilion.",
    history:
      "Built in 1191 by Jayavarman VII on the site of his victory over the Cham invaders, Preah Khan ('Sacred Sword') served as both a Buddhist university and a city of over 100,000 officials and servants.",
    latitude: 13.46194,
    longitude: 103.87194,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Start on the Grand Circuit early; the long central corridor offers dramatic perspective photos.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Preah_Khan_01.jpg/1280px-Preah_Khan_01.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111106",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Preah_Khan_01.jpg/1280px-Preah_Khan_01.jpg",
        caption: "Causeway and entrance to Preah Khan",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    name: "Ta Keo",
    slug: "ta-keo",
    short_description:
      "An imposing, unfinished sandstone pyramid rising in five steep tiers above the surrounding forest.",
    history:
      "Begun around 975 AD by Jayavarman V, Ta Keo was the first Angkorian monument built entirely of sandstone. Construction stopped abruptly—traditionally said to be after lightning struck the temple—leaving its surfaces largely uncarved.",
    latitude: 13.44472,
    longitude: 103.88194,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "The stairs are very steep—use the wooden handrails and wear sturdy shoes.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Ta_Keo%2C_Angkor%2C_Camboya%2C_2013-08-17%2C_DD_03.jpg/1280px-Ta_Keo%2C_Angkor%2C_Camboya%2C_2013-08-17%2C_DD_03.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111107",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Ta_Keo%2C_Angkor%2C_Camboya%2C_2013-08-17%2C_DD_03.jpg/1280px-Ta_Keo%2C_Angkor%2C_Camboya%2C_2013-08-17%2C_DD_03.jpg",
        caption: "Steep sandstone tiers of Ta Keo",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    name: "Baphuon",
    slug: "baphuon",
    short_description:
      "A grand three-tiered temple-mountain in Angkor Thom featuring an elevated sandstone walkway and a giant reclining Buddha.",
    history:
      "Built in the mid-11th century under Udayadityavarman II as a temple dedicated to Shiva, Baphuon was later converted to a Theravada Buddhist temple in the 15th century, when a 70-meter reclining Buddha was built into its western face.",
    latitude: 13.44361,
    longitude: 103.85611,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Modest dress (shoulders and knees covered) is enforced at the base before climbing.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Baphuon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_05.jpg/1280px-Baphuon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_05.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111108",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Baphuon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_05.jpg/1280px-Baphuon%2C_Angkor_Thom%2C_Camboya%2C_2013-08-17%2C_DD_05.jpg",
        caption: "Elevated causeway leading to Baphuon",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    name: "Phnom Bakheng",
    slug: "phnom-bakheng",
    short_description:
      "A hilltop temple overlooking the Angkor jungle and Angkor Wat, famous as a classic sunset viewpoint.",
    history:
      "Built at the end of the 9th century by King Yasovarman I, Phnom Bakheng predates Angkor Wat by more than two centuries and stood at the center of the first Angkorian capital, Yasodharapura.",
    latitude: 13.42389,
    longitude: 103.85611,
    opening_hours: "05:00 – 19:00 daily",
    ticket_info: "Angkor Pass required",
    tips: "Summit capacity is capped at 300 visitors at a time—start the 20-minute uphill walk by 16:15 for sunset.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Phnom_Bakheng_01.jpg/1280px-Phnom_Bakheng_01.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111109",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Phnom_Bakheng_01.jpg/1280px-Phnom_Bakheng_01.jpg",
        caption: "Phnom Bakheng hilltop sanctuary",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    name: "Pre Rup",
    slug: "pre-rup",
    short_description:
      "A warm-toned brick and laterite temple-mountain offering sweeping views over the eastern Angkor plain.",
    history:
      "Dedicated in 961 AD by King Rajendravarman II, Pre Rup ('Turn the Body') is associated with ancient royal funerary rituals and showcases classic 10th-century Khmer brick architecture.",
    latitude: 13.43444,
    longitude: 103.92083,
    opening_hours: "05:00 – 19:00 daily",
    ticket_info: "Angkor Pass required",
    tips: "A quieter, atmospheric alternative to Phnom Bakheng for sunset.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Pre_Rup%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_13.jpg/1280px-Pre_Rup%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_13.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111110",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Pre_Rup%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_13.jpg/1280px-Pre_Rup%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_13.jpg",
        caption: "Brick towers of Pre Rup",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    name: "Neak Pean",
    slug: "neak-pean",
    short_description:
      "A serene island temple set in the middle of the Jayatataka Baray reservoir, reached via a long wooden boardwalk.",
    history:
      "Built during Jayavarman VII's reign in the late 12th century, Neak Pean ('Coiled Serpents') was designed as a sacred healing sanctuary symbolizing Lake Anavatapta in the Himalayas.",
    latitude: 13.46361,
    longitude: 103.89472,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Most photogenic during or right after the rainy season (Aug–Nov) when the surrounding reservoir is full.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Neak_Pean%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_03.jpg/1280px-Neak_Pean%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_03.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111111",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Neak_Pean%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_03.jpg/1280px-Neak_Pean%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_03.jpg",
        caption: "Neak Pean central shrine in the water basin",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Banteay Kdei",
    slug: "banteay-kdei",
    short_description:
      "A peaceful, maze-like Buddhist monastery near Srah Srang with quiet sandstone galleries and dancing apsara carvings.",
    history:
      "Constructed in the late 12th to early 13th century under Jayavarman VII in the Bayon style, Banteay Kdei ('Citadel of Chambers') is smaller and less crowded than nearby Ta Prohm.",
    latitude: 13.43028,
    longitude: 103.89806,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "Pair with a sunrise stop across the road at Srah Srang reservoir.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Banteay_Kdei%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_04.jpg/1280px-Banteay_Kdei%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_04.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111112",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Banteay_Kdei%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_04.jpg/1280px-Banteay_Kdei%2C_Angkor%2C_Camboya%2C_2013-08-16%2C_DD_04.jpg",
        caption: "Quiet sandstone doorway in Banteay Kdei",
        sort_order: 1,
      },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111112",
    name: "Beng Mealea",
    slug: "beng-mealea",
    short_description:
      "A dramatic, unrestored jungle temple ~60 km east of Siem Reap with collapsed galleries and elevated wooden walkways.",
    history:
      "Built in the early 12th century under Suryavarman II on a similar floor plan to Angkor Wat, Beng Mealea was largely consumed by the forest, offering an Indiana Jones-style exploration experience.",
    latitude: 13.47556,
    longitude: 104.23778,
    opening_hours: "07:30 – 17:30 daily",
    ticket_info: "Angkor Pass required",
    tips: "About 1.5 hours from Siem Reap by car or tuk-tuk; great to combine with Koh Ker or Banteay Srei.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Beng_Mealea_01.jpg/1280px-Beng_Mealea_01.jpg",
    gallery: [
      {
        id: "22222222-1111-4111-8111-111111111113",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Beng_Mealea_01.jpg/1280px-Beng_Mealea_01.jpg",
        caption: "Moss-covered ruins of Beng Mealea",
        sort_order: 1,
      },
    ],
  },
];

export const SEED_ACTIVITIES: SeedTemple[] = [
  {
    id: "33333333-1111-4111-8111-111111111101",
    name: "Pub Street & Night Markets",
    slug: "pub-street-siem-reap",
    category: "activity",
    short_description:
      "Siem Reap's lively evening hub filled with Khmer restaurants, street food stalls, rooftop bars, and bustling night markets.",
    history:
      "Centered along Street 08 in the heart of Siem Reap, Pub Street grew from a handful of local eateries in the late 1990s into Cambodia's most famous pedestrian night district.",
    latitude: 13.35472,
    longitude: 103.85483,
    opening_hours: "17:00 – 02:00 daily (pedestrian zone after 17:00)",
    ticket_info: "Free entry",
    tips: "Walk across the river bridge to the Angkor Night Market for handmade silk scarves, spices, and quieter craft stalls.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Pub_Street%2C_Siem_Reap.jpg/1280px-Pub_Street%2C_Siem_Reap.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111101",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Pub_Street%2C_Siem_Reap.jpg/1280px-Pub_Street%2C_Siem_Reap.jpg",
        caption: "Neon lights along Pub Street in Siem Reap",
        sort_order: 1,
      },
    ],
  },
  {
    id: "33333333-1111-4111-8111-111111111102",
    name: "Phare, The Cambodian Circus",
    slug: "phare-cambodian-circus",
    category: "activity",
    short_description:
      "High-energy live theater blending acrobatics, dance, live music, and modern Cambodian storytelling—all supporting arts education.",
    history:
      "Performers are graduates of Phare Ponleu Selpak, a non-profit arts school founded in Battambang in 1994 by former refugees to empower Cambodian youth through visual and performing arts.",
    latitude: 13.35048,
    longitude: 103.84692,
    opening_hours: "Shows nightly at 20:00 (doors open 19:00)",
    ticket_info: "From $18 – $38 per seat (book ahead in high season)",
    tips: "Arrive 45 minutes early to browse the artisan boutique and grab street-food snacks at the circus café.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Phare_The_Cambodian_Circus.jpg/1280px-Phare_The_Cambodian_Circus.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111102",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Phare_The_Cambodian_Circus.jpg/1280px-Phare_The_Cambodian_Circus.jpg",
        caption: "Live performance under the Phare big top",
        sort_order: 1,
      },
    ],
  },
  {
    id: "33333333-1111-4111-8111-111111111103",
    name: "Kampong Phluk Floating Village",
    slug: "kampong-phluk-floating-village",
    category: "activity",
    short_description:
      "A remarkable stilted fishing community and flooded mangrove forest on the edge of Tonle Sap Lake.",
    history:
      "Built on towering wooden stilts up to 10 meters high to adapt to Tonle Sap Lake's dramatic seasonal rise and fall, Kampong Phluk is home to three traditional fishing villages.",
    latitude: 13.19556,
    longitude: 103.97222,
    opening_hours: "07:00 – 17:30 daily",
    ticket_info: "Boat & community ticket ~$20–$25 per person",
    tips: "Best visited from August to January when water levels are high and you can paddle through the flooded forest by rowboat.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Kompong_Phluk_stilted_houses.jpg/1280px-Kompong_Phluk_stilted_houses.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111103",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Kompong_Phluk_stilted_houses.jpg/1280px-Kompong_Phluk_stilted_houses.jpg",
        caption: "Stilted houses of Kampong Phluk on Tonle Sap",
        sort_order: 1,
      },
    ],
  },
  {
    id: "33333333-1111-4111-8111-111111111104",
    name: "Angkor National Museum",
    slug: "angkor-national-museum",
    category: "activity",
    short_description:
      "Air-conditioned museum showcasing Khmer statues, the Gallery of 1,000 Buddhas, and the history of the Angkor Empire.",
    history:
      "Opened in 2007, the museum curates authentic sandstone and bronze artifacts from across the Angkor period, offering rich context before or after touring the temples.",
    latitude: 13.36464,
    longitude: 103.85994,
    opening_hours: "08:30 – 18:00 daily",
    ticket_info: "$12 admission (audio guide optional $5)",
    tips: "Great midday escape from the heat—pair with a morning visit to Angkor Wat.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Angkor_National_Museum_2014.jpg/1280px-Angkor_National_Museum_2014.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111104",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Angkor_National_Museum_2014.jpg/1280px-Angkor_National_Museum_2014.jpg",
        caption: "Angkor National Museum entrance in Siem Reap",
        sort_order: 1,
      },
    ],
  },
  {
    id: "33333333-1111-4111-8111-111111111105",
    name: "Old Market (Psar Chas)",
    slug: "old-market-psar-chas",
    category: "activity",
    short_description:
      "Siem Reap's historic central market packed with fresh tropical fruit, Kampot pepper, local noodle stalls, and souvenirs.",
    history:
      "Located right next to the Siem Reap River since the French colonial era, Psar Chas serves both local shoppers in the morning and travelers throughout the day.",
    latitude: 13.35361,
    longitude: 103.85611,
    opening_hours: "07:00 – 20:00 daily",
    ticket_info: "Free entry",
    tips: "Visit the inner food section around 08:00 for authentic Khmer breakfast like num banh chok (rice noodles).",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Psar_Chas_Siem_Reap.jpg/1280px-Psar_Chas_Siem_Reap.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111105",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Psar_Chas_Siem_Reap.jpg/1280px-Psar_Chas_Siem_Reap.jpg",
        caption: "Bustling lanes of Psar Chas (Old Market)",
        sort_order: 1,
      },
    ],
  },
  {
    id: "33333333-1111-4111-8111-111111111106",
    name: "Phnom Kulen Waterfall",
    slug: "phnom-kulen-waterfall",
    category: "activity",
    short_description:
      "Sacred mountain national park with a two-tier swimming waterfall, a giant reclining Buddha, and the River of 1,000 Lingas.",
    history:
      "Phnom Kulen is revered as the birthplace of the Khmer Empire, where King Jayavarman II proclaimed independence in 802 AD.",
    latitude: 13.56667,
    longitude: 104.10556,
    opening_hours: "07:00 – 17:00 daily (uphill road one-way before 11:30)",
    ticket_info: "Phnom Kulen National Park pass ($20, separate from Angkor Pass)",
    tips: "Bring swimwear and a towel! Leave Siem Reap by 08:00 to beat the one-way uphill road schedule.",
    cover_image_url:
      "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Phnom_Kulen_Waterfall.jpg/1280px-Phnom_Kulen_Waterfall.jpg",
    gallery: [
      {
        id: "44444444-1111-4111-8111-111111111106",
        image_url:
          "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5d/Phnom_Kulen_Waterfall.jpg/1280px-Phnom_Kulen_Waterfall.jpg",
        caption: "Swimming waterfall at Phnom Kulen National Park",
        sort_order: 1,
      },
    ],
  },
];

export const SEED_ALL_PLACES: SeedTemple[] = [
  ...SEED_TEMPLES.map((t) => ({ ...t, category: "temple" as const })),
  ...SEED_ACTIVITIES,
];
