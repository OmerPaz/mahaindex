import type { UVLevel } from '@/lib/uv';

export type Lang = 'en' | 'he';
export const isLang = (v: string): v is Lang => v === 'en' || v === 'he';

export type ErrorKey = 'locationDenied' | 'fetchFailed';

const pad = (n: number) => String(n).padStart(2, '0');

const en = {
  appName: 'Ma Haindex?',
  currentUV: 'UV index now',
  dailyForecast: 'UV forecast',
  aboutTitle: 'About the UV index',
  levels: {
    low: 'Low',
    moderate: 'Moderate',
    high: 'High',
    veryHigh: 'Very high',
    extreme: 'Extreme',
  } as Record<UVLevel, string>,
  advice: {
    low: 'No protection needed',
    moderate: 'Wear sunscreen SPF 30+',
    high: 'Sunscreen, hat & shade',
    veryHigh: 'Minimize sun exposure',
    extreme: 'Avoid going outdoors',
  } as Record<UVLevel, string>,
  protectionTitle: 'Protect yourself',
  protectionBody: 'Apply SPF 30+ sunscreen, wear a hat, and seek shade.',
  lowUVTitle: 'Low UV all day',
  lowUVBody: 'UV levels are low. Enjoy the outdoors safely.',
  about: [
    {
      title: 'What is the WHO UV Index?',
      body: 'The UV Index (UVI) is an international standard measurement of ultraviolet radiation intensity from the sun. Developed by the World Health Organization, it quantifies the risk of harm from unprotected sun exposure. Values are calculated from solar elevation, ozone levels, cloud cover, and surface reflectivity.',
    },
    {
      title: 'Risk by skin type',
      body: 'Fair skin (Type I–II) burns easily at any UV level. Medium skin (Type III–IV) burns at UV 3+. Olive/dark skin (Type V–VI) burns at UV 6+. All skin types need protection when UV reaches 8 or higher, regardless of how quickly you tan.',
    },
    {
      title: 'UV index health effects',
      body: 'UV 1–2 (Low): Minimal risk. UV 3–5 (Moderate): Wear sunscreen and protective clothing. UV 6–7 (High): Reduce sun exposure 10 AM–4 PM. UV 8–10 (Very High): Unprotected skin can burn quickly — take extra precautions. UV 11+ (Extreme): Avoid outdoor activity during midday; full protection essential.',
    },
  ],
  learnMore: 'Learn more at who.int',
  dataCredit: 'UV data by Open-Meteo.com',
  findingSun: 'Finding your sun…',
  useMyLocation: 'Use my location',
  searchCity: 'Search city…',
  noCities: 'No cities found',
  tryAgain: 'Try again',
  errors: {
    locationDenied: 'Location access denied.\nSearch for a city instead.',
    fetchFailed: 'Could not fetch UV data.\nCheck your connection and try again.',
  } as Record<ErrorKey, string>,
  a11y: {
    search: 'Search city',
    closeSearch: 'Close search',
    darkMode: 'Dark mode',
    lightMode: 'Light mode',
    switchLang: 'עברית',
  },
  langToggleLabel: 'עב',
  dayLetters: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
  formatDate: (d: Date) =>
    d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
  formatHour: (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`,
};

export type Strings = typeof en;

const heWeekdays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const heMonths = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

const he: Strings = {
  appName: 'מה האינדקס?',
  currentUV: 'מדד UV עכשיו',
  dailyForecast: 'תחזית UV',
  aboutTitle: 'על מדד ה-UV',
  levels: {
    low: 'נמוך',
    moderate: 'בינוני',
    high: 'גבוה',
    veryHigh: 'גבוה מאוד',
    extreme: 'קיצוני',
  },
  advice: {
    low: 'אין צורך בהגנה',
    moderate: 'מרחו קרם הגנה SPF 30+',
    high: 'קרם הגנה, כובע וצל',
    veryHigh: 'הפחיתו חשיפה לשמש',
    extreme: 'הימנעו מיציאה החוצה',
  },
  protectionTitle: 'הגנה מהשמש',
  protectionBody: 'מרחו קרם הגנה SPF 30+, חבשו כובע וחפשו צל.',
  lowUVTitle: 'UV נמוך כל היום',
  lowUVBody: 'רמות ה-UV נמוכות. צאו החוצה בבטחה.',
  about: [
    {
      title: 'מהו מדד ה-UV של ארגון הבריאות העולמי?',
      body: 'מדד ה-UV הוא מדידה בינלאומית של עוצמת קרינת האולטרה-סגול מהשמש. פותח על ידי ארגון הבריאות העולמי, הוא מכמת את הסיכון לנזק מחשיפה לשמש ללא הגנה. הערכים מחושבים על סמך גובה השמש, רמות אוזון, כיסוי עננים ורפלקטיביות פני השטח.',
    },
    {
      title: 'סיכון לפי סוג עור',
      body: 'עור בהיר (סוג I–II) נשרף בקלות בכל רמת UV. עור בינוני (סוג III–IV) נשרף ב-UV 3 ומעלה. עור כהה (סוג V–VI) נשרף ב-UV 6 ומעלה. כל סוגי העור זקוקים להגנה כאשר מדד ה-UV מגיע ל-8 ומעלה.',
    },
    {
      title: 'השפעות בריאותיות של מדד ה-UV',
      body: 'UV 1–2 (נמוך): סיכון מינימלי. UV 3–5 (בינוני): מרחו קרם הגנה ולבשו בגדים מגנים. UV 6–7 (גבוה): הפחיתו חשיפה בין 10:00–16:00. UV 8–10 (גבוה מאוד): עור לא מוגן עלול להישרף מהר. UV 11+ (קיצוני): הימנעו מפעילות בחוץ בשעות הצהריים.',
    },
  ],
  learnMore: 'מידע נוסף באתר who.int',
  dataCredit: 'נתוני UV מ-Open-Meteo.com',
  findingSun: 'מחפשים את השמש שלך…',
  useMyLocation: 'השתמש במיקום שלי',
  searchCity: 'חיפוש עיר…',
  noCities: 'לא נמצאו ערים',
  tryAgain: 'נסה שוב',
  errors: {
    locationDenied: 'הגישה למיקום נדחתה.\nאפשר לחפש עיר במקום.',
    fetchFailed: 'לא הצלחנו לטעון נתוני UV.\nבדקו את החיבור ונסו שוב.',
  },
  a11y: {
    search: 'חיפוש עיר',
    closeSearch: 'סגירת חיפוש',
    darkMode: 'מצב כהה',
    lightMode: 'מצב בהיר',
    switchLang: 'English',
  },
  langToggleLabel: 'EN',
  dayLetters: ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'],
  formatDate: d => `יום ${heWeekdays[d.getDay()]}, ${d.getDate()} ב${heMonths[d.getMonth()]}`,
  formatHour: h => `${pad(h)}:00`,
};

export const STRINGS: Record<Lang, Strings> = { en, he };
