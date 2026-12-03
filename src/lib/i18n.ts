export type Locale = "en" | "km" | "fr" | "zh" | "ko";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  km: "ខ្មែរ",
  fr: "Français",
  zh: "中文",
  ko: "한국어",
};

interface Dictionary {
  appName: string;
  tagline: string;
  exploreMap: string;
  templesList: string;
  directions: string;
  from: string;
  to: string;
  myLocation: string;
  getRoute: string;
  walking: string;
  tukTukCar: string;
  bicycle: string;
  viewTemple: string;
  openingHours: string;
  ticketInfo: string;
  visitorTips: string;
  photoGallery: string;
  travelerStories: string;
  writePost: string;
  signIn: string;
  signOut: string;
}

const EN: Dictionary = {
  appName: "Siem Reap Temple Guide",
  tagline: "Interactive Angkor Map, Directions & Traveler Stories",
  exploreMap: "Map",
  templesList: "Temples",
  directions: "Directions",
  from: "From",
  to: "To",
  myLocation: "My Location",
  getRoute: "Show Route",
  walking: "Walking",
  tukTukCar: "Tuk-Tuk / Car",
  bicycle: "Bicycle",
  viewTemple: "View Temple",
  openingHours: "Opening Hours",
  ticketInfo: "Ticket Info",
  visitorTips: "Visitor Tips",
  photoGallery: "Photo Gallery",
  travelerStories: "Traveler Stories & Tips",
  writePost: "Share a Story & Photos",
  signIn: "Sign In",
  signOut: "Sign Out",
};

const KM: Dictionary = {
  ...EN,
  appName: "មគ្គុទ្ទេសក៍ប្រាសាទសៀមរាប",
  tagline: "ផែនទីអង្គរ ទិសដៅ និងរឿងរ៉ាវអ្នកដំណើរ",
  exploreMap: "ផែនទី",
  templesList: "ប្រាសាទ",
  directions: "ទិសដៅ",
  myLocation: "ទីតាំងរបស់ខ្ញុំ",
  getRoute: "បង្ហាញផ្លូវ",
  walking: "ដើរ",
  tukTukCar: "កង់បី / ឡាន",
  bicycle: "កង់",
  viewTemple: "មើលប្រាសាទ",
  openingHours: "ម៉ោងបើក",
  ticketInfo: "សំបុត្រចូលទស្សនា",
  visitorTips: "គន្លឹះសម្រាប់ភ្ញៀវ",
  photoGallery: "វិចិត្រសាលរូបភាព",
  travelerStories: "រឿងរ៉ាវអ្នកដំណើរ",
  writePost: "ចែករំលែករឿងរ៉ាវ",
  signIn: "ចូលគណនី",
  signOut: "ចាកចេញ",
};

const FR: Dictionary = {
  ...EN,
  appName: "Guide des Temples de Siem Reap",
  exploreMap: "Carte",
  templesList: "Temples",
  directions: "Itinéraire",
  myLocation: "Ma position",
  getRoute: "Afficher l'itinéraire",
  walking: "À pied",
  tukTukCar: "Tuk-Tuk / Voiture",
  bicycle: "Vélo",
  viewTemple: "Voir le temple",
  openingHours: "Horaires",
  ticketInfo: "Billets",
  visitorTips: "Conseils",
  photoGallery: "Galerie photos",
  travelerStories: "Récits de voyageurs",
  writePost: "Partager un récit",
  signIn: "Connexion",
  signOut: "Déconnexion",
};

const ZH: Dictionary = {
  ...EN,
  appName: "暹粒吴哥寺庙指南",
  exploreMap: "地图",
  templesList: "寺庙列表",
  directions: "路线导航",
  myLocation: "我的位置",
  getRoute: "查看路线",
  walking: "步行",
  tukTukCar: "突突车 / 汽车",
  bicycle: "骑行",
  viewTemple: "查看寺庙",
  openingHours: "开放时间",
  ticketInfo: "门票信息",
  visitorTips: "游览贴士",
  photoGallery: "照片画廊",
  travelerStories: "游客游记",
  writePost: "发布游记与照片",
  signIn: "登录",
  signOut: "退出",
};

const KO: Dictionary = {
  ...EN,
  appName: "씨엠립 사원 가이드",
  exploreMap: "지도",
  templesList: "사원 목록",
  directions: "길찾기",
  myLocation: "내 위치",
  getRoute: "경로 보기",
  walking: "도보",
  tukTukCar: "툭툭 / 자동차",
  bicycle: "자전거",
  viewTemple: "사원 보기",
  openingHours: "운영 시간",
  ticketInfo: "입장권 안내",
  visitorTips: "방문 팁",
  photoGallery: "사진 갤러리",
  travelerStories: "여행자 이야기",
  writePost: "이야기 & 사진 공유",
  signIn: "로그인",
  signOut: "로그아웃",
};

const DICTIONARIES: Record<Locale, Dictionary> = {
  en: EN,
  km: KM,
  fr: FR,
  zh: ZH,
  ko: KO,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? EN;
}
