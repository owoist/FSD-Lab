// External images and videos used across the public pages, with their credits.
// Images are hotlinked from Wikimedia Commons under the licences listed; keep the
// credit line visible wherever an image is shown (the licences require it).

const commons = (path: string) => `https://upload.wikimedia.org/wikipedia/commons/${path}`;
const BY_SA_4 = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

export type Img = {
  src: string;
  alt: string;
  author: string;
  license: { name: string; url?: string };
  source: string;
};

export const IMAGES = {
  rooftopSolar: {
    src: commons(
      "thumb/9/93/Rooftop_Solar_panels_on_homes_in_Mehsana%2C_Gujarat%2C_India_%2830891%29.jpg/1280px-Rooftop_Solar_panels_on_homes_in_Mehsana%2C_Gujarat%2C_India_%2830891%29.jpg",
    ),
    alt: "Solar panels on the rooftops of homes in Mehsana, Gujarat",
    author: "Nizil Shah",
    license: BY_SA_4,
    source:
      "https://commons.wikimedia.org/wiki/File:Rooftop_Solar_panels_on_homes_in_Mehsana,_Gujarat,_India_(30891).jpg",
  },
  eScooter: {
    src: commons(
      "thumb/e/e0/Optima_Plus_%28Hero_Electric%2C_India%29.jpg/1280px-Optima_Plus_%28Hero_Electric%2C_India%29.jpg",
    ),
    alt: "An electric scooter parked on a street in India",
    author: "Viswaprabha",
    license: { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/" },
    source: "https://commons.wikimedia.org/wiki/File:Optima_Plus_(Hero_Electric,_India).jpg",
  },
  ledBulb: {
    src: commons("thumb/d/d6/LED-E27-Light-Bulb-1134.jpg/1280px-LED-E27-Light-Bulb-1134.jpg"),
    alt: "An LED light bulb with its cover off, showing the LED chips inside",
    author: "Loadmaster (David R. Tribble)",
    license: BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:LED-E27-Light-Bulb-1134.jpg",
  },
  solarPump: {
    src: commons("c/c3/Solar_water_pump_and_well.jpg"),
    alt: "A solar-powered water pump beside a well on a farm",
    author: "Shailsh Telang",
    license: BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:Solar_water_pump_and_well.jpg",
  },
  keelingCurve: {
    src: commons(
      "thumb/2/26/Keeling_Curve_up-to-date_-_MLO_record.png/1280px-Keeling_Curve_up-to-date_-_MLO_record.png",
    ),
    alt: "The Keeling Curve: atmospheric CO₂ measured at Mauna Loa rising steadily since 1958",
    author: "Scripps Institution of Oceanography at UC San Diego",
    license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    source: "https://commons.wikimedia.org/wiki/File:Keeling_Curve_up-to-date_-_MLO_record.png",
  },
  thali: {
    src: commons("thumb/2/2f/Vegetarian_thali-MA08.jpg/1280px-Vegetarian_thali-MA08.jpg"),
    alt: "A vegetarian thali with rice, dal, vegetables and roti",
    author: "Rajeeb Dutta",
    license: BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:Vegetarian_thali-MA08.jpg",
  },
  metro: {
    src: commons(
      "thumb/d/d0/Delhi_Metro_train_red_line_at_Shaheed_Sthal_metro_station.jpg/1280px-Delhi_Metro_train_red_line_at_Shaheed_Sthal_metro_station.jpg",
    ),
    alt: "A Delhi Metro train at Shaheed Sthal station",
    author: "Ravi Dwivedi",
    license: BY_SA_4,
    source:
      "https://commons.wikimedia.org/wiki/File:Delhi_Metro_train_red_line_at_Shaheed_Sthal_metro_station.jpg",
  },
  compost: {
    src: commons(
      "thumb/8/8d/Interior_of_a_home_compost_bin_01.jpg/1280px-Interior_of_a_home_compost_bin_01.jpg",
    ),
    alt: "Food scraps breaking down inside a home compost bin",
    author: "M&A",
    license: BY_SA_4,
    source: "https://commons.wikimedia.org/wiki/File:Interior_of_a_home_compost_bin_01.jpg",
  },
} satisfies Record<string, Img>;

export type Video = { id: string; title: string; channel: string };

export const VIDEOS = {
  tooLate: {
    id: "wbR-5mHI6bo",
    title: "Is It Too Late To Stop Climate Change? Well, it's Complicated.",
    channel: "Kurzgesagt – In a Nutshell",
  },
  whoIsResponsible: {
    id: "ipVxxxqwBQw",
    title: "Who Is Responsible For Climate Change? – Who Needs To Fix It?",
    channel: "Kurzgesagt – In a Nutshell",
  },
  solarPanels: {
    id: "xKxrkht7CpY",
    title: "How do solar panels work? - Richard Komp",
    channel: "TED-Ed",
  },
  beef: {
    id: "3lrJYTsKdUM",
    title: "Why beef is the worst food for the climate",
    channel: "Vox",
  },
  airConditioning: {
    id: "fbhLBBcm2Fg",
    title: "The Cruel Irony Of Air Conditioning",
    channel: "MinuteEarth",
  },
  electricCars: {
    id: "Chp9VlSs25c",
    title: "How green are electric cars? | It's Complicated",
    channel: "The Guardian",
  },
} satisfies Record<string, Video>;

// The most relevant explainer for each footprint category.
export const CATEGORY_VIDEOS: Record<string, Video> = {
  electricity: VIDEOS.airConditioning,
  transport: VIDEOS.electricCars,
  food: VIDEOS.beef,
  household: VIDEOS.tooLate,
};
