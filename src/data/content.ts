// All copy for the page lives here (Hebrew, RTL).
// Facts used: name, city, services, courses (beginners / advanced), WhatsApp, Instagram,
// and the current site's own title. No prices, numbers or claims beyond those.

export const site = {
  name: 'אלמוג דדוש',
  brand: 'אלמוג החלקות שיער',
  latinName: 'Almog Dadush',
  atelier: 'Hair Atelier',
  city: 'פתח תקווה',
  phoneDisplay: '052-621-6264',
  phoneHref: 'tel:+972526216264',
  whatsappNumber: '972526216264',
  instagramUrl: 'https://www.instagram.com/almogdadush/',
  instagramHandle: '@almogdadush',
  title: 'אלמוג החלקות שיער | החלקות שיער מקצועיות, שיקום קראטין וקורסים',
  description:
    'אלמוג דדוש — החלקות שיער מקצועיות, שיקום בקראטין, תוספות שיער וקורסי החלקות למתחילות ולמתקדמות בפתח תקווה. קביעת תור בוואטסאפ.',
};

export const wa = (text: string) =>
  `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const waMessages = {
  general: 'היי אלמוג, הגעתי מהאתר ואשמח לקבוע תור.',
  service: (name: string) => `היי אלמוג, הגעתי מהאתר ואשמח לשמוע פרטים על ${name}.`,
  course: (name: string) => `היי אלמוג, הגעתי מהאתר ואשמח לשמוע פרטים על ה${name}.`,
  question: 'היי אלמוג, יש לי שאלה לגבי הטיפולים.',
};

export const nav = [
  { href: '#services', label: 'טיפולים' },
  { href: '#before-after', label: 'לפני / אחרי' },
  { href: '#academy', label: 'אקדמיה' },
  { href: '#lookbook', label: 'לוקבוק' },
  { href: '#faq', label: 'שאלות' },
];

export const hero = {
  eyebrow: 'פתח תקווה',
  srTitle: 'אלמוג דדוש — החלקות שיער, שיקום בקראטין ותוספות שיער בפתח תקווה',
  words: ['אלמוג', 'דדוש'],
  lead: 'החלקות שיער, שיקום בקראטין ותוספות שיער. שיער חלק, רך ומבריק — שזורם כמו משי.',
  cta: 'לקביעת תור',
  ctaSecondary: 'לטיפולים',
  scroll: 'גללי',
  specialties: ['החלקות שיער', 'שיקום בקראטין', 'תוספות שיער', 'קורסים'],
};

export const manifesto = {
  label: 'Silk',
  text: 'שיער חלק הוא לא רק מראה — זו תחושה. להעביר יד ולהרגיש משי, לקום בבוקר עם שיער שכבר מסודר, ולצאת מהבית בביטחון מלא.',
  signature: 'אלמוג דדוש',
  badge: 'SMOOTH · SILK · SHINE · ALMOG DADUSH · ',
};

export const beforeAfter = {
  label: 'לפני / אחרי',
  title: ['מפריז,', 'למשי.'],
  text: 'גררי את הקו וגלי את ההבדל — מהשיער של הבוקר הקשה, לשיער שזורם בכל תנועה.',
  before: 'לפני',
  after: 'אחרי',
  hint: 'גררי',
  pairs: [
    {
      id: 'pair1',
      tab: 'שיער ארוך',
      altBefore: 'שיער ארוך, יבש ומקורזל לפני החלקה — מבט מאחור',
      altAfter: 'אותו שיער אחרי החלקה — חלק, מבריק וזורם',
    },
    {
      id: 'pair2',
      tab: 'שיער מתולתל',
      altBefore: 'שיער שחור ומתולתל עם נפח לפני החלקה',
      altAfter: 'אותו שיער אחרי החלקה — חלק וישר עם ברק טבעי',
    },
  ],
};

export type Service = {
  id: string;
  no: string;
  title: string;
  latin: string;
  short: string;
  body: string[];
  image: string;
  alt: string;
  cta: string;
  message: string;
  anchor?: string;
};

export const services: { label: string; title: string; intro: string; items: Service[] } = {
  label: 'הטיפולים',
  title: 'ארבעה עולמות,\nמגע אחד.',
  intro: 'כל טיפול נבנה סביב השיער שלך — המרקם, האורך והתחושה שאת רוצה להרגיש בו כל יום.',
  items: [
    {
      id: 'straightening',
      no: '01',
      title: 'החלקות שיער',
      latin: 'Straightening',
      short: 'שיער חלק, מבריק וקל לסירוק — שמרגיש טבעי בכל תנועה.',
      body: [
        'החלקה מקצועית לשיער חלק, רך ומבריק — שזורם, מגיב לתנועה ונראה מטופל גם בלי פן.',
        'הטיפול מותאם לסוג השיער, לאורך ולמצב שלו, כדי שהתוצאה תרגיש נכונה בשבילך.',
      ],
      image: 'svc-straight',
      alt: 'מחליק שיער מקצועי מחליק קווצה של שיער חום ומבריק',
      cta: 'לתיאום החלקה',
      message: 'החלקת שיער',
    },
    {
      id: 'keratin',
      no: '02',
      title: 'שיקום בקראטין',
      latin: 'Keratin Repair',
      short: 'טיפול שמחזיר לשיער רכות, ברק וחיוניות.',
      body: [
        'שיקום בקראטין לשיער שעבר צבע, חום או פשוט צריך חיזוק — כדי שירגיש שוב רך, גמיש ומלא ברק.',
        'טיפול מפנק שמחזיר לשיער את המראה הבריא שלו.',
      ],
      image: 'svc-keratin',
      alt: 'מסרק עץ עובר בעדינות בשיער חלק ובוהק',
      cta: 'לתיאום שיקום',
      message: 'שיקום בקראטין',
    },
    {
      id: 'extensions',
      no: '03',
      title: 'תוספות שיער',
      latin: 'Extensions',
      short: 'אורך ונפח שמשתלבים בשיער שלך — במראה טבעי.',
      body: [
        'תוספות שיער בהתאמה אישית של גוון, אורך ונפח, כדי שהתוצאה תיראה ותרגיש כמו השיער שלך.',
        'הדרך לשיער ארוך ומלא — בלי לחכות.',
      ],
      image: 'svc-extensions',
      alt: 'פסי תוספות שיער בגווני שוקולד, ערמון, קרמל ודבש',
      cta: 'לתיאום תוספות',
      message: 'תוספות שיער',
    },
    {
      id: 'courses',
      no: '04',
      title: 'קורסי החלקות',
      latin: 'Academy',
      short: 'למתחילות ולמתקדמות — ללמוד את המקצוע מקרוב.',
      body: [
        'קורסים מקצועיים בהחלקות שיער: מסלול למתחילות שרוצות להיכנס לתחום, ומסלול למתקדמות שרוצות לדייק טכניקה ולהתמקצע.',
        'כל הפרטים על המסלולים — באקדמיה, ממש כאן למטה.',
      ],
      image: 'academy-hands',
      alt: 'ידיים של מדריכה מכוונות תלמידה בעבודה עם מחליק על בובת אימון',
      cta: 'לפרטים על הקורסים',
      message: 'קורסי ההחלקות',
      anchor: '#academy',
    },
  ],
};

export const academy = {
  label: 'האקדמיה',
  latin: 'The Academy',
  title: 'המקצוע שמאחורי\nהשיער המושלם.',
  lead: 'קורסים מקצועיים בהחלקות שיער — מהיסודות ועד לדיוק של מקצוענית. ללמוד מקרוב, בידיים, עם ליווי אישי.',
  tracks: [
    {
      id: 'beginners',
      roman: 'I',
      latin: 'Foundation',
      title: 'קורס למתחילות',
      text: 'למי שרוצה להיכנס לעולם ההחלקות ולבנות בסיס מקצועי נכון — מהשיער, דרך החומרים ועד לטכניקה.',
      message: 'קורס למתחילות',
    },
    {
      id: 'advanced',
      roman: 'II',
      latin: 'Advanced',
      title: 'קורס למתקדמות',
      text: 'למי שכבר עובדת בתחום ורוצה לדייק טכניקה, לשפר את התוצאות ולהעלות את הרמה המקצועית.',
      message: 'קורס למתקדמות',
    },
  ],
  note: 'מועדים, מבנה הקורס ומחיר — בוואטסאפ.',
  cta: 'לפרטים והרשמה',
};

export const lookbook = {
  label: 'לוקבוק',
  title: 'שיער שזורם\nכמו משי.',
  items: [
    { image: 'look-1', caption: 'משי שחור', alt: 'שיער שחור, חלק ומבריק בתנועה' },
    { image: 'look-2', caption: 'קרמל', alt: 'שיער חלק בגוון קרמל יורד על הכתף' },
    { image: 'look-4', caption: 'ברק', alt: 'תקריב של שיער חלק עם ברק טבעי' },
    { image: 'look-3', caption: 'דבש', alt: 'שיער חלק בגוון דבש מורם בשתי ידיים' },
    { image: 'look-5', caption: 'ערמון', alt: 'שיער חלק בגוון ערמון, מבט מאחור בכיסא עיצוב' },
    { image: 'look-6', caption: 'הכלים', alt: 'מסרק עץ, מחליק ובקבוק סרום על משטח אבן' },
  ],
};

export const instagram = {
  label: 'Instagram',
  text: 'עוד תוצאות, טיפים ורגעים מהעבודה — באינסטגרם.',
  cta: 'לעמוד האינסטגרם',
  images: ['look-4', 'svc-straight', 'look-1', 'svc-extensions', 'look-3', 'pair2-after', 'look-6', 'svc-keratin', 'look-5', 'academy-studio'],
};

// Placeholder quotes by design: real client words will replace them. Nothing here is presented as a real review.
export const testimonials = {
  label: 'מילים חמות',
  title: 'מה הלקוחות מספרות',
  items: [
    {
      quote: 'כאן ייכנס ציטוט אמיתי של לקוחה — במילים שלה, כמו שכתבה בהודעה אחרי הטיפול.',
      name: 'שם הלקוחה',
      meta: 'החלקת שיער',
    },
    {
      quote: 'מקום לביקורת נוספת — על החוויה, על התוצאה ועל איך השיער מרגיש היום.',
      name: 'שם הלקוחה',
      meta: 'שיקום בקראטין',
    },
    {
      quote: 'מקום להמלצה של בוגרת קורס — מה למדה ואיך זה שינה לה את העבודה.',
      name: 'שם הבוגרת',
      meta: 'קורס למתקדמות',
    },
  ],
};

export const faq = {
  label: 'שאלות נפוצות',
  title: 'כל מה שרצית\nלשאול.',
  text: 'לא מצאת תשובה? הכי פשוט לכתוב בוואטסאפ.',
  items: [
    {
      q: 'איך קובעים תור?',
      a: `בוואטסאפ: שלחי הודעה ל־${'052-621-6264'} ונתאם יחד מועד שמתאים לך.`,
    },
    {
      q: 'איפה זה נמצא?',
      a: 'בפתח תקווה. לכל הפרטים — בוואטסאפ.',
    },
    {
      q: 'אילו טיפולים יש?',
      a: 'החלקות שיער, שיקום בקראטין ותוספות שיער. בנוסף יש קורסי החלקות למתחילות ולמתקדמות.',
    },
    {
      q: 'איך יודעים איזה טיפול מתאים לשיער שלי?',
      a: 'הכי פשוט לשאול: שלחי הודעה בוואטסאפ עם כמה מילים על השיער שלך, ונחשוב יחד מה הכי מתאים.',
    },
    {
      q: 'למי מתאימים הקורסים?',
      a: 'יש מסלול למתחילות שרוצות להיכנס לתחום, ומסלול למתקדמות שכבר עובדות ורוצות להתמקצע.',
    },
    {
      q: 'איפה אפשר לראות עבודות?',
      a: 'באינסטגרם @almogdadush — שם מתעדכנות תוצאות, טיפים ורגעים מהעבודה.',
    },
  ],
};

export const finalCta = {
  label: 'קביעת תור',
  title: ['השיער שחלמת עליו', 'מתחיל בהודעה אחת.'],
  cta: 'לקביעת תור בוואטסאפ',
  ring: 'WHATSAPP · BOOK YOUR SILK · ',
};

export const footer = {
  concept: 'קונספט עיצובי. התמונות באתר להמחשה בלבד.',
  a11y: 'הצהרת נגישות',
  rights: `© ${new Date().getFullYear()} אלמוג דדוש`,
};

export const a11yStatement = {
  title: 'הצהרת נגישות',
  paragraphs: [
    'אנחנו רואות חשיבות רבה במתן שירות שוויוני לכל הלקוחות, ופועלות להנגשת האתר בהתאם להנחיות התקן הישראלי ת״י 5568 ברמה AA.',
    'באתר: ניווט מלא במקלדת, קישור לדילוג לתוכן, טקסט חלופי לתמונות, ניגודיות צבעים תקינה, מבנה כותרות היררכי והתאמה להגדרת "הפחתת תנועה" של מערכת ההפעלה.',
    'נתקלת בקושי או בתוכן שאינו נגיש? כתבי לנו בוואטסאפ ל־052-621-6264 ונטפל בהקדם.',
  ],
};
