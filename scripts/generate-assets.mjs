import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const ensureDir = (dir) => fs.mkdirSync(path.join(root, dir), { recursive: true });

ensureDir("public/images/books");
ensureDir("public/images/categories");
ensureDir("public/images/authors");
ensureDir("public/images/banners");

const books = [
  { id: 1, title: "The Cartographer of Monsoon", author: "Arundhati Sen", bg1: "#5B4636", bg2: "#8C6B50", accent: "#E9A23B", tag: "FICTION" },
  { id: 2, title: "Whispers of the Quantum Loom", author: "Dr. Vikramaditya Rao", bg1: "#1E2D3D", bg2: "#3A5A78", accent: "#E9A23B", tag: "SCIENCE" },
  { id: 3, title: "Designing Resilient Systems", author: "Elena Vance", bg1: "#2A363B", bg2: "#4B626B", accent: "#E9A23B", tag: "TECHNOLOGY" },
  { id: 4, title: "Quiet Compounding", author: "Rohan Deshmukh", bg1: "#3D4F40", bg2: "#607B64", accent: "#E9A23B", tag: "BUSINESS" },
  { id: 5, title: "Empires of the Spice Winds", author: "Marcus Aurelius Thorne", bg1: "#6A3428", bg2: "#995342", accent: "#D9C3A5", tag: "HISTORY" },
  { id: 6, title: "The Stillness Blueprint", author: "Meera Kapoor", bg1: "#705D4B", bg2: "#A68E77", accent: "#FAF8F5", tag: "SELF-HELP" },
  { id: 7, title: "Midnight at Veridian Station", author: "Julian Sterling", bg1: "#1D1E2C", bg2: "#3B3E59", accent: "#E9A23B", tag: "MYSTERY" },
  { id: 8, title: "Crown of Ash and Cedar", author: "Clara Lindqvist", bg1: "#4B354D", bg2: "#755478", accent: "#E9A23B", tag: "FANTASY" },
  { id: 9, title: "Letters from the Observatory", author: "Nadia Al-Mansoor", bg1: "#293F4A", bg2: "#4B6E80", accent: "#D9C3A5", tag: "BIOGRAPHY" },
  { id: 10, title: "Tea Leaves & Autumn Rain", author: "Hannah Brooks", bg1: "#854D46", bg2: "#B8756C", accent: "#FAF8F5", tag: "ROMANCE" },
  { id: 11, title: "Glass City Chronicles Vol. 1", author: "Sora Takahashi", bg1: "#242424", bg2: "#484848", accent: "#E9A23B", tag: "COMICS" },
  { id: 12, title: "Foundations of Discrete Thinking", author: "Kabir Malhotra", bg1: "#3B4252", bg2: "#5E6B85", accent: "#E9A23B", tag: "ACADEMIC" },
  { id: 13, title: "Barnaby Bear's Moonlit Bakery", author: "Hannah Brooks", bg1: "#8A5E3B", bg2: "#C28A5B", accent: "#FAF8F5", tag: "CHILDREN" },
  { id: 14, title: "Mastering Linear Algebra Visually", author: "Kabir Malhotra", bg1: "#2E4756", bg2: "#4D738A", accent: "#E9A23B", tag: "EDUCATION" },
  { id: 15, title: "The Architecture of Everyday Rituals", author: "Arundhati Sen", bg1: "#5B4636", bg2: "#91735B", accent: "#D9C3A5", tag: "NON-FICTION" },
  { id: 16, title: "Practical AI Engineering in Production", author: "Elena Vance", bg1: "#22303C", bg2: "#3B5266", accent: "#E9A23B", tag: "TECHNOLOGY" },
  { id: 17, title: "Rivers of Forgotten Silk", author: "Arundhati Sen", bg1: "#6B4226", bg2: "#A06943", accent: "#FAF8F5", tag: "FICTION" },
  { id: 18, title: "Zero to Profitable SaaS", author: "Rohan Deshmukh", bg1: "#254441", bg2: "#43AA8B", accent: "#FAF8F5", tag: "BUSINESS" },
  { id: 19, title: "The Clockmaker's Alibi", author: "Julian Sterling", bg1: "#1B1B2F", bg2: "#323254", accent: "#E9A23B", tag: "MYSTERY" },
  { id: 20, title: "Starlight Over Deccan", author: "Dr. Vikramaditya Rao", bg1: "#102542", bg2: "#274C77", accent: "#E9A23B", tag: "SCIENCE" },
  { id: 21, title: "Embers of the Jade Dragon", author: "Clara Lindqvist", bg1: "#3C1E33", bg2: "#6B385C", accent: "#E9A23B", tag: "FANTASY" },
  { id: 22, title: "Deep Focus in a Noisy World", author: "Meera Kapoor", bg1: "#5C5346", bg2: "#8C7F6D", accent: "#FAF8F5", tag: "SELF-HELP" },
  { id: 23, title: "Letters to a Young Historian", author: "Marcus Aurelius Thorne", bg1: "#5E3023", bg2: "#895737", accent: "#D9C3A5", tag: "HISTORY" },
  { id: 24, title: "Pip the Curious Fox", author: "Hannah Brooks", bg1: "#9E5327", bg2: "#D97D43", accent: "#FAF8F5", tag: "CHILDREN" },
  { id: 25, title: "The Courtyard of Jasmine", author: "Arundhati Sen", bg1: "#4E3629", bg2: "#7E5B48", accent: "#E9A23B", tag: "FICTION" },
  { id: 26, title: "Monsoon Letters Home", author: "Arundhati Sen", bg1: "#3D2B1F", bg2: "#6F4E37", accent: "#D9C3A5", tag: "FICTION" },
  { id: 27, title: "Notes from a Rainy Library", author: "Nadia Al-Mansoor", bg1: "#354F52", bg2: "#52796F", accent: "#FAF8F5", tag: "NON-FICTION" },
  { id: 28, title: "The Craft of Slow Thinking", author: "Meera Kapoor", bg1: "#4A403A", bg2: "#7D6E64", accent: "#E9A23B", tag: "NON-FICTION" },
  { id: 29, title: "Roads Made of Paper", author: "Marcus Aurelius Thorne", bg1: "#582F0E", bg2: "#7F4F24", accent: "#FAF8F5", tag: "NON-FICTION" },
  { id: 30, title: "Physics of the Everyday Cup", author: "Dr. Vikramaditya Rao", bg1: "#1D3557", bg2: "#457B9D", accent: "#FAF8F5", tag: "SCIENCE" },
  { id: 31, title: "Botany of Forgotten Islands", author: "Dr. Vikramaditya Rao", bg1: "#2D6A4F", bg2: "#52B788", accent: "#FAF8F5", tag: "SCIENCE" },
  { id: 32, title: "Clean TypeScript Architecture", author: "Elena Vance", bg1: "#1E293B", bg2: "#334155", accent: "#E9A23B", tag: "TECHNOLOGY" },
  { id: 33, title: "Database Internals Demystified", author: "Elena Vance", bg1: "#0F172A", bg2: "#1E293B", accent: "#E9A23B", tag: "TECHNOLOGY" },
  { id: 34, title: "The Margin of Craft", author: "Rohan Deshmukh", bg1: "#283618", bg2: "#606C38", accent: "#FAF8F5", tag: "BUSINESS" },
  { id: 35, title: "Capital & Character", author: "Rohan Deshmukh", bg1: "#344E41", bg2: "#588157", accent: "#D9C3A5", tag: "BUSINESS" },
  { id: 36, title: "Citadels of Stone & Monsoon", author: "Marcus Aurelius Thorne", bg1: "#6B2D26", bg2: "#9B4D42", accent: "#E9A23B", tag: "HISTORY" },
  { id: 37, title: "Silk Routes & Silver Coins", author: "Marcus Aurelius Thorne", bg1: "#5C3A21", bg2: "#8F5E38", accent: "#D9C3A5", tag: "HISTORY" },
  { id: 38, title: "The Mathematician Who Loved Poetry", author: "Nadia Al-Mansoor", bg1: "#2B2D42", bg2: "#555B7E", accent: "#E9A23B", tag: "BIOGRAPHY" },
  { id: 39, title: "Canvas & Compass", author: "Nadia Al-Mansoor", bg1: "#3D405B", bg2: "#696E96", accent: "#FAF8F5", tag: "BIOGRAPHY" },
  { id: 40, title: "A Life in Bookbinding", author: "Nadia Al-Mansoor", bg1: "#5B4636", bg2: "#8C6B50", accent: "#FAF8F5", tag: "BIOGRAPHY" },
  { id: 41, title: "Gentle Mornings, Sharp Minds", author: "Meera Kapoor", bg1: "#6D597A", bg2: "#9A7AA0", accent: "#FAF8F5", tag: "SELF-HELP" },
  { id: 42, title: "The Art of Saying Not Yet", author: "Meera Kapoor", bg1: "#4A5759", bg2: "#738689", accent: "#FAF8F5", tag: "SELF-HELP" },
  { id: 43, title: "Postcards from Pondicherry", author: "Hannah Brooks", bg1: "#9E4747", bg2: "#C96E6E", accent: "#FAF8F5", tag: "ROMANCE" },
  { id: 44, title: "The Cinnamon Bookshop", author: "Hannah Brooks", bg1: "#7F4F24", bg2: "#B07D4F", accent: "#FAF8F5", tag: "ROMANCE" },
  { id: 45, title: "Under the Jacaranda Tree", author: "Hannah Brooks", bg1: "#6A3E52", bg2: "#99617A", accent: "#FAF8F5", tag: "ROMANCE" },
  { id: 46, title: "Shadow Over Malabar Pier", author: "Julian Sterling", bg1: "#14213D", bg2: "#2C4373", accent: "#E9A23B", tag: "MYSTERY" },
  { id: 47, title: "The Seventh Manuscript", author: "Julian Sterling", bg1: "#2B1B17", bg2: "#593830", accent: "#E9A23B", tag: "MYSTERY" },
  { id: 48, title: "Vows of Winter & Iron", author: "Clara Lindqvist", bg1: "#22223B", bg2: "#4A4E69", accent: "#E9A23B", tag: "FANTASY" },
  { id: 49, title: "The Lantern-Keeper's Oath", author: "Clara Lindqvist", bg1: "#3A2D4C", bg2: "#634E7F", accent: "#E9A23B", tag: "FANTASY" },
  { id: 50, title: "Calculus Through Stories", author: "Kabir Malhotra", bg1: "#1B4332", bg2: "#40916C", accent: "#FAF8F5", tag: "EDUCATION" },
  { id: 51, title: "Algorithmic Problem Solving", author: "Kabir Malhotra", bg1: "#264653", bg2: "#2A9D8F", accent: "#FAF8F5", tag: "EDUCATION" },
  { id: 52, title: "How to Learn Anything Deeply", author: "Kabir Malhotra", bg1: "#3D5A80", bg2: "#5C7FA8", accent: "#FAF8F5", tag: "EDUCATION" },
  { id: 53, title: "Milo's Starlight Telescope", author: "Hannah Brooks", bg1: "#2C3E50", bg2: "#4CA1AF", accent: "#FAF8F5", tag: "CHILDREN" },
  { id: 54, title: "The Cloud Painter's Paintbrush", author: "Hannah Brooks", bg1: "#B5651D", bg2: "#E9A23B", accent: "#FAF8F5", tag: "CHILDREN" },
  { id: 55, title: "Glass City Chronicles Vol. 2", author: "Sora Takahashi", bg1: "#1A1A1A", bg2: "#3D3D3D", accent: "#E9A23B", tag: "COMICS" },
  { id: 56, title: "Neon Monsoon Anthology", author: "Sora Takahashi", bg1: "#2B2D42", bg2: "#5B5F97", accent: "#E9A23B", tag: "COMICS" },
  { id: 57, title: "Clockwork Sparrows", author: "Sora Takahashi", bg1: "#3D348B", bg2: "#7678ED", accent: "#FAF8F5", tag: "COMICS" },
  { id: 58, title: "Statistical Inference & Reality", author: "Kabir Malhotra", bg1: "#2B3A67", bg2: "#496A81", accent: "#E9A23B", tag: "ACADEMIC" },
  { id: 59, title: "Distributed Consensus Theory", author: "Elena Vance", bg1: "#1D2D44", bg2: "#3E5C76", accent: "#E9A23B", tag: "ACADEMIC" },
  { id: 60, title: "Modern Macroeconomics Handbook", author: "Rohan Deshmukh", bg1: "#333D29", bg2: "#656D4A", accent: "#FAF8F5", tag: "ACADEMIC" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const wrapLines = (text, maxChars = 18) => {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + " " + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
};

for (const b of books) {
  const lines = wrapLines(b.title, 17);
  const titleSvg = lines
    .map(
      (line, idx) =>
        `<text x="200" y="${210 + idx * 42}" text-anchor="middle" fill="#FAF8F5" font-family="Georgia, serif" font-size="28" font-weight="700">${esc(line)}</text>`
    )
    .join("\n  ");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="580" viewBox="0 0 400 580">
  <defs>
    <linearGradient id="g${b.id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${b.bg1}"/>
      <stop offset="100%" stop-color="${b.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="400" height="580" rx="12" fill="url(#g${b.id})"/>
  <rect x="20" y="20" width="360" height="540" rx="8" fill="none" stroke="${b.accent}" stroke-opacity="0.45" stroke-width="1.5"/>
  <rect x="0" y="0" width="16" height="580" fill="#000000" fill-opacity="0.18"/>
  <circle cx="200" cy="115" r="36" fill="${b.accent}" fill-opacity="0.18" stroke="${b.accent}" stroke-width="1.5"/>
  <path d="M186 105 L200 96 L214 105 L214 128 L200 120 L186 128 Z" fill="${b.accent}"/>
  <text x="200" y="172" text-anchor="middle" fill="${b.accent}" font-family="sans-serif" font-size="12" font-weight="700" letter-spacing="3">${esc(b.tag)}</text>
  ${titleSvg}
  <line x1="130" y1="420" x2="270" y2="420" stroke="${b.accent}" stroke-opacity="0.6" stroke-width="1.5"/>
  <text x="200" y="458" text-anchor="middle" fill="#FAF8F5" fill-opacity="0.9" font-family="sans-serif" font-size="16" font-weight="500">${esc(b.author)}</text>
  <text x="200" y="530" text-anchor="middle" fill="${b.accent}" font-family="Georgia, serif" font-size="12" letter-spacing="4">BOOKVERSE EDITION</text>
</svg>`;
  fs.writeFileSync(path.join(root, `public/images/books/book-${b.id}.svg`), svg);
}

console.log(`Generated ${books.length} BOOKVERSE SVG book covers successfully.`);
