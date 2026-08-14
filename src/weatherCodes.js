// WMO Weather interpretation codes -> 한국어 설명 + 이모지
const WEATHER_CODE_MAP = {
  0: { text: "맑음", icon: "☀️" },
  1: { text: "대체로 맑음", icon: "🌤️" },
  2: { text: "구름 조금", icon: "⛅" },
  3: { text: "흐림", icon: "☁️" },
  45: { text: "안개", icon: "🌫️" },
  48: { text: "짙은 안개", icon: "🌫️" },
  51: { text: "가벼운 이슬비", icon: "🌦️" },
  53: { text: "이슬비", icon: "🌦️" },
  55: { text: "강한 이슬비", icon: "🌦️" },
  56: { text: "언 이슬비", icon: "🌧️" },
  57: { text: "강한 언 이슬비", icon: "🌧️" },
  61: { text: "가벼운 비", icon: "🌧️" },
  63: { text: "비", icon: "🌧️" },
  65: { text: "강한 비", icon: "🌧️" },
  66: { text: "언 비", icon: "🌧️" },
  67: { text: "강한 언 비", icon: "🌧️" },
  71: { text: "가벼운 눈", icon: "🌨️" },
  73: { text: "눈", icon: "🌨️" },
  75: { text: "강한 눈", icon: "❄️" },
  77: { text: "진눈깨비", icon: "🌨️" },
  80: { text: "가벼운 소나기", icon: "🌦️" },
  81: { text: "소나기", icon: "🌦️" },
  82: { text: "강한 소나기", icon: "⛈️" },
  85: { text: "가벼운 소낙눈", icon: "🌨️" },
  86: { text: "강한 소낙눈", icon: "🌨️" },
  95: { text: "뇌우", icon: "⛈️" },
  96: { text: "뇌우(우박 동반)", icon: "⛈️" },
  99: { text: "강한 뇌우(우박 동반)", icon: "⛈️" },
};

export function describeWeatherCode(code) {
  return WEATHER_CODE_MAP[code] ?? { text: "알 수 없음", icon: "❓" };
}
