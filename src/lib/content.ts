export const TAGLINE = "LEARN • IMAGINE • EXPLORE";

export type Book = { title: string; url: string; emoji: string; cover: string; note: string };
export const BOOKS: Book[] = [
  { title: "Want to Learn English From Today?", url: "https://rzp.io/rzp/EnglishChallenge", emoji: "📘", cover: "oklch(0.91 0.05 295)", note: "Language" },
  { title: "Want to Learn Korean From Today?", url: "https://rzp.io/rzp/koreanChallenge", emoji: "🌸", cover: "oklch(0.91 0.06 350)", note: "Language" },
  { title: "Instagram monetization from Day 1", url: "https://rzp.io/rzp/FfmMXHxd", emoji: "📸", cover: "oklch(0.94 0.07 85)", note: "Results vary. No income is promised." },
  { title: "YT monetization in 30 Days Challenge", url: "https://rzp.io/rzp/YTgrowth", emoji: "▶️", cover: "oklch(0.92 0.05 240)", note: "Results vary. No income is promised." },
  { title: "Anime Wonderlands Kids Printable", url: "https://rzp.io/rzp/AnimeWonderlands", emoji: "🎨", cover: "oklch(0.94 0.06 155)", note: "Printable for kids" },
];

export const CATEGORIES = ["Playgroup", "Nursery", "Junior KG", "Senior KG", "Maths", "English", "EVS", "GK", "Drawing", "Activity Books", "Poems", "Stories"];

export type Question =
  | { t: "mc"; q: string; o: string[]; hi: string; mr: string }
  | { t: "ar"; s: string; hi: string; mr: string }
  | { t: "sp"; s: string; hi: string; mr: string };
export type Level = { n: string; q: Question[] };

const M = (q: string, o: string[], hi: string, mr: string): Question => ({ t: "mc", q, o, hi, mr });
const A = (s: string, hi: string, mr: string): Question => ({ t: "ar", s, hi, mr });
const SP = (s: string): Question => ({ t: "sp", s, hi: "ज़ोर से बोलने का अभ्यास करें।", mr: "मोठ्याने बोलण्याचा सराव करा." });

// Option 0 is always the correct answer; options are shuffled when shown.
export const LEVELS: Level[] = [
  { n: "Hello!", q: [
    M("Which word is a greeting?", ["Hello", "Table", "Green"], "Hello एक अभिवादन है।", "Hello हे अभिवादन आहे."),
    M("Say this in the morning:", ["Good morning", "Good night", "Goodbye"], "सुबह “Good morning” कहते हैं।", "सकाळी “Good morning” म्हणतात."),
    M("Say this before sleeping:", ["Good night", "Good morning", "Hello"], "सोने से पहले “Good night” कहते हैं।", "झोपण्यापूर्वी “Good night” म्हणतात."),
    M("Say this when leaving:", ["Goodbye", "Hello", "Welcome"], "जाते समय “Goodbye” कहते हैं।", "निघताना “Goodbye” म्हणतात."),
    SP("Good morning")] },
  { n: "My name", q: [
    M("What is your ___?", ["name", "run", "blue"], "नाम पूछने के लिए “What is your name?”", "नाव विचारण्यासाठी “What is your name?”"),
    M("My name ___ Riya.", ["is", "are", "am"], "“My name” के साथ “is” आता है।", "“My name” सोबत “is” येते."),
    A("My name is Riya", "वाक्य का क्रम: My name is + नाम।", "वाक्यक्रम: My name is + नाव."),
    M("Best answer to “What is your name?”", ["My name is Riya", "I am fine, thank you", "Good night"], "नाम पूछने पर “My name is …” कहते हैं।", "नाव विचारल्यावर “My name is …” म्हणतात."),
    SP("My name is Riya")] },
  { n: "Nice to meet you", q: [
    M("Nice to ___ you.", ["meet", "eat", "sleep"], "“Nice to meet you” यानी आपसे मिलकर खुशी हुई।", "“Nice to meet you” म्हणजे तुम्हाला भेटून आनंद झाला."),
    M("Nice to meet you. — Nice to meet you ___.", ["too", "two", "tea"], "“too” का मतलब “भी”।", "“too” म्हणजे “सुद्धा”."),
    A("How are you", "हाल पूछने का वाक्य।", "खुशाली विचारण्याचे वाक्य."),
    M("Best answer to “How are you?”", ["I am fine, thank you", "My name is Riya", "Goodbye"], "हाल पूछने पर “I am fine” कहते हैं।", "खुशाली विचारल्यावर “I am fine” म्हणतात."),
    SP("Nice to meet you")] },
  { n: "Polite words", q: [
    M("Say this when you get a gift:", ["Thank you", "Sorry", "Please"], "उपहार मिलने पर “Thank you”।", "भेट मिळाल्यावर “Thank you”."),
    M("Say this when you make a mistake:", ["Sorry", "Welcome", "Hello"], "गलती होने पर “Sorry”।", "चूक झाल्यावर “Sorry”."),
    M("Water, ___.", ["please", "sorry", "night"], "विनम्रता से माँगने पर “please”।", "नम्रपणे मागताना “please”."),
    A("Thank you very much", "“very much” यानी “बहुत”।", "“very much” म्हणजे “खूप”."),
    SP("Thank you very much")] },
  { n: "Introduce yourself", q: [
    A("I am from India", "“from” यानी “से”।", "“from” म्हणजे “चा/पासून”."),
    M("I ___ ten years old.", ["am", "is", "are"], "“I” के साथ “am” आता है।", "“I” सोबत “am” येते."),
    M("Which sentence introduces you?", ["I am Riya. Nice to meet you.", "Good night, table.", "Blue is green."], "अपना परिचय नाम और अभिवादन से देते हैं।", "ओळख नाव आणि अभिवादनाने करतात."),
    M("“Where are you from?” asks about your…", ["place", "age", "food"], "यह आपकी जगह पूछता है।", "हे तुमची जागा विचारते."),
    SP("I am from India")] },
];

/** Levels are shown one unit (5 levels) at a time. */
export const UNIT_SIZE = 5;
export const UNITS = ["Greetings and introductions"];

export function shuffle<T>(a: T[]): T[] {
  return a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
}
