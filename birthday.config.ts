/* ============================================================
   EDIT THIS FILE — everything personal lives here.
   Keep the quotes "..." and the commas at the ends of lines.
   ============================================================ */

const birthday = {
  /* --- Who is it for, who is it from --- */
  herName: "Awura Adwoa Asantewaa Serbeh", // her real name, e.g. "Abena"
  nickname: "Mi Cielo 💓", // what you call her
  fromName: "Mr. Adjei Sikapa Kwame Atuapoma", // how you sign off

  /* --- The date. Before this moment she only sees a countdown. --- */
  // The "+00:00" is the time zone: GMT (Ghana / UK). Nigeria would be "+01:00".
  birthday: "2026-12-18T00:00:00+00:00",
  lockUntilBirthday: true, // false = open any time
  // To test before the 18th: log in at /inbox first, then open the site with ?preview at the end.
  // (Without your inbox login, ?preview does nothing — so she can't skip ahead.)

  /* --- How the link looks when you send it on WhatsApp / Telegram --- */
  linkPreview: {
    name: "Mi Cielo 😘", // name on the preview card; empty = herName. A shorter name looks nicer.
    line: "a little something, made just for you",
  },

  /* --- Daily clues on the countdown page, before her birthday.
         Each one appears on its date and stays. Add as many as you like.
         photo is optional; blur (0–20) hides it a little so it stays a mystery. --- */
  teasers: [
    { date: "2026-11-28", text: "Something is being made for you. Don't ask. (Okay, you can ask. I won't tell.)" },
    { date: "2026-12-01", text: "It has candles. That's all you get today." },
    { date: "2026-12-08", text: "Ten days. I'm already more excited than you.", photo: "/media/photos/looking-away.jpg", blur: 14 },
    { date: "2026-12-14", text: "There's a letter in there. I rewrote it more times than I'll admit." },
    { date: "2026-12-17", text: "Tomorrow. Charge your phone, find a quiet corner, turn the sound on." },
  ] as { date: string; text: string; photo?: string; blur?: number }[],

  /* --- Background music (optional). Put an mp3 in public/media/music. --- */
  music: "/media/music/our-song.mp3", // e.g. "/media/music/our-song.mp3"

  /* --- Number of candles on the 3D cake --- */
  candles: 7,

  /* --- First page after the intro --- */
  hello: {
    title: "Hey, beautiful.",
    text: "I made you something. Not a card, not a text — a little world. Take your time. Tap through slowly.",
  },

  /* --- Playful quiz. Every answer is right; her choice is sent to your inbox. --- */
  quiz: [
    {
      q: "What do you think I love most about you?",
      options: [
        "Your beautiful smile",
        "How you laugh at your own jokes",
        "The way you take care of people",
        "Everything about you",
      ],
      reply: "Trick question. It's all of it — but that smile is up there.",
    },
    {
      q: "If I could plan our perfect day, what would we do?",
      options: [
        "Breakfast in bed, no alarms",
        "A long drive with our playlist",
        "Dinner somewhere beautiful",
        "Literally anything, as long as it's with you",
      ],
      reply: "Noted. Consider it booked. (Yes, all of them.)",
    },
    {
      q: "Do you know how special you are to me?",
      options: ["I have an idea", "Tell me again", "You don't say it enough"],
      reply: "More than I can fit on a screen. Keep going and I'll try.",
    },
  ],

  /* --- Reason cards (she flips them one by one) --- */
  reasons: [
    "The way your whole face changes when you laugh.",
    "You make ordinary days feel like a plan.",
    "You're kind even when nobody is watching.",
    "Your voice is my favourite sound at the end of a long day.",
    "You believe in me louder than I believe in myself.",
    "Because a thousand reasons would still not be enough.",
  ],

  /* --- Photos: put files in public/media/photos, then list them here (jpg, png, webp). --- */
  photos: [
    { src: "/media/photos/black-and-white.jpg", caption: "black & white, all class" },
    { src: "/media/photos/close-up.jpg", caption: "this face" },
    { src: "/media/photos/sunday-best.jpg", caption: "Couples with the best style" },
    { src: "/media/photos/flower-dress.jpg", caption: "mwah, to you" },
    { src: "/media/photos/peace.jpg", caption: "When she's shy to look into your eyes 🤣🤣💔" },
    { src: "/media/photos/knust.jpg", caption: "KNUST girl" },
    { src: "/media/photos/looking-away.jpg", caption: "caught you looking away" },
  ],

  /* --- The night sky, in 3D. Pick a night that matters (the night you met, her birth night).
         lat/lon = where it happened (find them on Google Maps: right-click a place). --- */
  sky: {
    date: "2024-02-14T21:00:00+00:00",
    lat: 5.6037,
    lon: -0.187,
    place: "Accra",
    title: "The sky the night we met.",
  },

  /* --- Videos: put .mp4 files in public/media/videos (or paste a Supabase Storage link). Empty [] skips the page. --- */
  videos: [
    { src: "/media/videos/our-first-date.mp4", caption: "Our first date" },
    { src: "/media/videos/leopard-dress.mp4", caption: "just talking" },
    { src: "/media/videos/pink-bow.mp4", caption: "pretty in pink" },
    { src: "/media/videos/campus-hello.mp4", caption: "campus hello" },
    { src: "/media/videos/black-top.mp4", caption: "that pout" },
    { src: "/media/videos/leopard-top.mp4", caption: "hey you" },
    { src: "/media/videos/me&you.mp4", caption: "Us in the video" },
  ] as { src: string; caption?: string }[],

  /* --- The letter inside the envelope. Each item is a paragraph. --- */
  letter: [
    "Happy birthday, my love.",
    "I wanted to make you something that you could hold onto, even if it lives on a screen. Every page here is a small piece of how I see you.",
    "This year I watched you be brave, be patient, be soft and be strong — sometimes all on the same day. I am so proud of you.",
    "Thank you for choosing me, for your laugh, for your patience with my nonsense, and for making home feel like a person.",
    "Here's to a new year of you. I'll be right here for all of it.",
  ],

  /* --- Wishes she can pick for her new year (her picks go to your inbox) --- */
  wishes: [
    "Peace",
    "Big wins",
    "Good health",
    "Soft mornings",
    "Adventures",
    "Us, always",
  ],

  /* --- Scratch card: the real-life gift. Empty lines [] skips the page. --- */
  gift: {
    title: "One more thing…",
    hint: "scratch the gold",
    reveal: "Dinner.",
    lines: ["Since you won't be available to join me for dinner on Saturday, 19th December", "Bring up a day and where you think we should have it."],
  },

  /* --- "Open when…" letters she can come back to any time after her birthday --- */
  openWhen: [
    { label: "you miss me", text: "Close your eyes. I'm thinking about you right now — I promise, I always am. Call me. Even if it's late." },
    { label: "you can't sleep", text: "Count the things you did right today, not the things you didn't. Then send me a voice note. I like your sleepy voice." },
    { label: "you're having a bad day", text: "Bad days end. You've survived every single one so far. I'm proud of you, and I'm bringing food." },
    { label: "you're angry with me", text: "You're probably right. (Let me finish.) I'm sorry. Let's talk — I'd rather fix it with you than win it against you." },
    { label: "you need a laugh", text: "Remember that time I tried to cook? Exactly. You're welcome." },
    { label: "you doubt yourself", text: "I've watched you do hard things quietly. You are more than enough — and you've always been." },
  ],

  /* --- The page where she can write back to you (text, photo, voice note) --- */
  replyPage: {
    title: "Your turn.",
    prompt:
      "Write me something back. A word, a sentence, a whole page — I'll read every letter.",
  },

  /* --- Last words --- */
  finale: {
    line: "If I could have one wish, I'd use it on you every single time.",
  },
};

export default birthday;
export type BirthdayConfig = typeof birthday;
