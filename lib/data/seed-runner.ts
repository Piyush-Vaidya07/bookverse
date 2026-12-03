import type { SupabaseClient } from "@supabase/supabase-js";

export const SAMPLE_CATEGORIES = [
  { name: "Fiction", slug: "fiction", description: "Literary masterpieces, contemporary novels, and unforgettable stories.", image_url: "/images/categories/fiction.svg", is_active: true, display_order: 1 },
  { name: "Non-Fiction", slug: "non-fiction", description: "Deep-dive essays, journalism, culture, and true narratives.", image_url: "/images/categories/non-fiction.svg", is_active: true, display_order: 2 },
  { name: "Science", slug: "science", description: "Physics, cosmos, biology, and the wonders of scientific discovery.", image_url: "/images/categories/science.svg", is_active: true, display_order: 3 },
  { name: "Technology", slug: "technology", description: "Software engineering, AI, systems architecture, and digital craft.", image_url: "/images/categories/technology.svg", is_active: true, display_order: 4 },
  { name: "Business", slug: "business", description: "Strategy, leadership, entrepreneurship, and financial wisdom.", image_url: "/images/categories/business.svg", is_active: true, display_order: 5 },
  { name: "History", slug: "history", description: "Civilizations, revolutions, and the stories that shaped our world.", image_url: "/images/categories/history.svg", is_active: true, display_order: 6 },
  { name: "Biography", slug: "biography", description: "Inspiring lives, memoirs, and intimate portraits of remarkable minds.", image_url: "/images/categories/biography.svg", is_active: true, display_order: 7 },
  { name: "Self-Help", slug: "self-help", description: "Mindfulness, habits, productivity, and intentional living.", image_url: "/images/categories/self-help.svg", is_active: true, display_order: 8 },
  { name: "Romance", slug: "romance", description: "Heartfelt love stories, modern relationships, and timeless romance.", image_url: "/images/categories/romance.svg", is_active: true, display_order: 9 },
  { name: "Mystery", slug: "mystery", description: "Gripping thrillers, detective fiction, and page-turning suspense.", image_url: "/images/categories/mystery.svg", is_active: true, display_order: 10 },
  { name: "Fantasy", slug: "fantasy", description: "Epic worlds, magic systems, and mythic adventures.", image_url: "/images/categories/fantasy.svg", is_active: true, display_order: 11 },
  { name: "Education", slug: "education", description: "Competitive prep, pedagogy, study guides, and lifelong learning.", image_url: "/images/categories/education.svg", is_active: true, display_order: 12 },
  { name: "Children's Books", slug: "childrens-books", description: "Illustrated tales, bedtime classics, and young reader adventures.", image_url: "/images/categories/childrens-books.svg", is_active: true, display_order: 13 },
  { name: "Comics", slug: "comics", description: "Graphic novels, manga collections, and visual storytelling.", image_url: "/images/categories/comics.svg", is_active: true, display_order: 14 },
  { name: "Academic Books", slug: "academic-books", description: "University textbooks, research monographs, and reference volumes.", image_url: "/images/categories/academic-books.svg", is_active: true, display_order: 15 },
];

export const SAMPLE_AUTHORS = [
  { name: "Arundhati Sen", biography: "Award-winning novelist known for lyrical prose exploring memory, heritage, and modern Indian life.", image_url: "/images/authors/author-1.svg", is_spotlight: true },
  { name: "Dr. Vikramaditya Rao", biography: "Astrophysicist and science communicator whose books bridge quantum mechanics and everyday curiosity.", image_url: "/images/authors/author-2.svg", is_spotlight: false },
  { name: "Elena Vance", biography: "Principal systems architect and author of acclaimed guides on distributed engineering and software craftsmanship.", image_url: "/images/authors/author-3.svg", is_spotlight: false },
  { name: "Marcus Aurelius Thorne", biography: "Historian specializing in trade routes, maritime empires, and cultural exchange across centuries.", image_url: "/images/authors/author-4.svg", is_spotlight: false },
  { name: "Meera Kapoor", biography: "Behavioral psychologist and mindfulness coach helping readers cultivate sustainable daily habits.", image_url: "/images/authors/author-5.svg", is_spotlight: false },
  { name: "Julian Sterling", biography: "Bestselling mystery and noir thriller writer with over four million copies sold worldwide.", image_url: "/images/authors/author-6.svg", is_spotlight: false },
  { name: "Clara Lindqvist", biography: "Epic fantasy worldbuilder celebrated for atmospheric magic systems and richly drawn characters.", image_url: "/images/authors/author-7.svg", is_spotlight: false },
  { name: "Rohan Deshmukh", biography: "Venture strategist and founder mentoring emerging startups across South Asia.", image_url: "/images/authors/author-8.svg", is_spotlight: false },
  { name: "Sora Takahashi", biography: "Graphic novelist and illustrator blending architectural minimalism with speculative storytelling.", image_url: "/images/authors/author-9.svg", is_spotlight: false },
  { name: "Nadia Al-Mansoor", biography: "Biographer and literary journalist chronicling trailblazing scientists and artists.", image_url: "/images/authors/author-10.svg", is_spotlight: false },
  { name: "Kabir Malhotra", biography: "Educator and curriculum designer crafting accessible guides to mathematics and computer science.", image_url: "/images/authors/author-11.svg", is_spotlight: false },
  { name: "Hannah Brooks", biography: "Author of beloved contemporary romance and heartwarming small-town fiction.", image_url: "/images/authors/author-12.svg", is_spotlight: false },
];

export const SAMPLE_BOOKS = [
  // FICTION (4 books)
  { title: "The Cartographer of Monsoon", slug: "the-cartographer-of-monsoon", author: "Arundhati Sen", category: "fiction", publisher: "Bookverse Press", isbn: "978-93-90123-01-1", description: "Set between coastal Malabar and old Calcutta, a sweeping literary tale of two generations bound by a hand-drawn map and an unspoken promise.", cover_image: "/images/books/book-1.svg", original_price: 699, selling_price: 499, stock_quantity: 42, language: "English", pages: 384, edition: "Hardcover First Edition", publication_date: "2026-09-14", average_rating: 4.85, total_reviews: 128, sales_count: 540, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Rivers of Forgotten Silk", slug: "rivers-of-forgotten-silk", author: "Arundhati Sen", category: "fiction", publisher: "Bookverse Press", isbn: "978-93-90123-17-2", description: "An atmospheric family saga weaving together textile weavers, river ferries, and lost letters across three decades.", cover_image: "/images/books/book-17.svg", original_price: 649, selling_price: 479, stock_quantity: 32, language: "English", pages: 352, edition: "Paperback", publication_date: "2026-07-04", average_rating: 4.76, total_reviews: 48, sales_count: 260, is_featured: true, is_bestseller: false, is_trending: true },
  { title: "The Courtyard of Jasmine", slug: "the-courtyard-of-jasmine", author: "Arundhati Sen", category: "fiction", publisher: "Bookverse Press", isbn: "978-93-90123-25-7", description: "In a quiet ancestral home in Lucknow, three sisters reunite to restore an overgrown courtyard and untangle decades of secrets.", cover_image: "/images/books/book-25.svg", original_price: 599, selling_price: 439, stock_quantity: 27, language: "English", pages: 318, edition: "Paperback", publication_date: "2026-08-05", average_rating: 4.81, total_reviews: 59, sales_count: 310, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Monsoon Letters Home", slug: "monsoon-letters-home", author: "Arundhati Sen", category: "fiction", publisher: "Bookverse Press", isbn: "978-93-90123-26-4", description: "Tender stories of longing, migration, and enduring friendships told through unsent postcards across port cities.", cover_image: "/images/books/book-26.svg", original_price: 549, selling_price: 399, stock_quantity: 38, language: "English", pages: 280, edition: "Hardcover", publication_date: "2026-10-01", average_rating: 4.74, total_reviews: 41, sales_count: 225, is_featured: false, is_bestseller: false, is_trending: true },

  // NON-FICTION (4 books)
  { title: "The Architecture of Everyday Rituals", slug: "the-architecture-of-everyday-rituals", author: "Arundhati Sen", category: "non-fiction", publisher: "Bookverse Press", isbn: "978-93-90123-15-8", description: "Luminous essays on craft, urban gardens, handwritten letters, and the quiet spaces where human connection thrives.", cover_image: "/images/books/book-15.svg", original_price: 599, selling_price: 459, stock_quantity: 25, language: "English", pages: 264, edition: "Hardcover", publication_date: "2026-06-20", average_rating: 4.72, total_reviews: 38, sales_count: 205, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Notes from a Rainy Library", slug: "notes-from-a-rainy-library", author: "Nadia Al-Mansoor", category: "non-fiction", publisher: "Meridian Non-Fiction", isbn: "978-93-90123-27-1", description: "Behind the scenes of historic reading rooms, rare book restorers, and the people who preserve human memory on paper.", cover_image: "/images/books/book-27.svg", original_price: 625, selling_price: 469, stock_quantity: 30, language: "English", pages: 292, edition: "Hardcover", publication_date: "2026-09-12", average_rating: 4.83, total_reviews: 44, sales_count: 250, is_featured: true, is_bestseller: false, is_trending: false },
  { title: "The Craft of Slow Thinking", slug: "the-craft-of-slow-thinking", author: "Meera Kapoor", category: "non-fiction", publisher: "Lotus Mind Press", isbn: "978-93-90123-28-8", description: "Why deliberate reflection outperforms hurried reaction in science, journalism, and creative problem solving.", cover_image: "/images/books/book-28.svg", original_price: 525, selling_price: 389, stock_quantity: 45, language: "English", pages: 248, edition: "Paperback", publication_date: "2026-08-29", average_rating: 4.79, total_reviews: 62, sales_count: 340, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Roads Made of Paper", slug: "roads-made-of-paper", author: "Marcus Aurelius Thorne", category: "non-fiction", publisher: "Chronicle House", isbn: "978-93-90123-29-5", description: "How maps, postal networks, and travelogues transformed isolated villages into an interconnected world.", cover_image: "/images/books/book-29.svg", original_price: 699, selling_price: 519, stock_quantity: 22, language: "English", pages: 344, edition: "Hardcover", publication_date: "2026-07-18", average_rating: 4.71, total_reviews: 33, sales_count: 190, is_featured: false, is_bestseller: false, is_trending: false },

  // SCIENCE (4 books)
  { title: "Whispers of the Quantum Loom", slug: "whispers-of-the-quantum-loom", author: "Dr. Vikramaditya Rao", category: "science", publisher: "Cosmos Publishing", isbn: "978-93-90123-02-8", description: "An illuminating journey through entanglement, spacetime, and cosmic symmetry written for curious readers with zero jargon.", cover_image: "/images/books/book-2.svg", original_price: 799, selling_price: 599, stock_quantity: 28, language: "English", pages: 312, edition: "Illustrated Paperback", publication_date: "2025-11-02", average_rating: 4.78, total_reviews: 94, sales_count: 410, is_featured: true, is_bestseller: true, is_trending: false },
  { title: "Starlight Over Deccan", slug: "starlight-over-deccan", author: "Dr. Vikramaditya Rao", category: "science", publisher: "Cosmos Publishing", isbn: "978-93-90123-20-2", description: "From ancient stone observatories to modern radio telescopes, a captivating chronicle of Indian astronomy.", cover_image: "/images/books/book-20.svg", original_price: 749, selling_price: 549, stock_quantity: 21, language: "English", pages: 328, edition: "Illustrated Hardcover", publication_date: "2026-04-22", average_rating: 4.86, total_reviews: 43, sales_count: 245, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "Physics of the Everyday Cup", slug: "physics-of-the-everyday-cup", author: "Dr. Vikramaditya Rao", category: "science", publisher: "Cosmos Publishing", isbn: "978-93-90123-30-1", description: "Thermodynamics, fluid swirls, and acoustic ripples explained through morning chai, raindrops, and ceiling fans.", cover_image: "/images/books/book-30.svg", original_price: 499, selling_price: 369, stock_quantity: 39, language: "English", pages: 236, edition: "Paperback", publication_date: "2026-09-25", average_rating: 4.84, total_reviews: 51, sales_count: 285, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "Botany of Forgotten Islands", slug: "botany-of-forgotten-islands", author: "Dr. Vikramaditya Rao", category: "science", publisher: "Cosmos Publishing", isbn: "978-93-90123-31-8", description: "An illustrated expedition into rare island flora, evolutionary adaptations, and seed conservation.", cover_image: "/images/books/book-31.svg", original_price: 899, selling_price: 679, stock_quantity: 17, language: "English", pages: 360, edition: "Color Hardcover", publication_date: "2026-08-10", average_rating: 4.88, total_reviews: 39, sales_count: 210, is_featured: false, is_bestseller: false, is_trending: false },

  // TECHNOLOGY (4 books)
  { title: "Designing Resilient Systems", slug: "designing-resilient-systems", author: "Elena Vance", category: "technology", publisher: "Silicon Craft Books", isbn: "978-93-90123-03-5", description: "Practical patterns for fault-tolerant APIs, distributed consensus, observability, and zero-downtime cloud migrations.", cover_image: "/images/books/book-3.svg", original_price: 1299, selling_price: 949, stock_quantity: 19, language: "English", pages: 512, edition: "2nd Revised Edition", publication_date: "2026-01-18", average_rating: 4.92, total_reviews: 165, sales_count: 620, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Practical AI Engineering in Production", slug: "practical-ai-engineering-in-production", author: "Elena Vance", category: "technology", publisher: "Silicon Craft Books", isbn: "978-93-90123-16-5", description: "End-to-end guide to evaluation harnesses, retrieval pipelines, latency budgeting, and reliable agentic workflows.", cover_image: "/images/books/book-16.svg", original_price: 1399, selling_price: 1049, stock_quantity: 29, language: "English", pages: 468, edition: "First Edition", publication_date: "2026-08-15", average_rating: 4.91, total_reviews: 82, sales_count: 480, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Clean TypeScript Architecture", slug: "clean-typescript-architecture", author: "Elena Vance", category: "technology", publisher: "Silicon Craft Books", isbn: "978-93-90123-32-5", description: "Type-safe domain modeling, full-stack validation with Zod, modular Next.js patterns, and automated testing.", cover_image: "/images/books/book-32.svg", original_price: 999, selling_price: 749, stock_quantity: 34, language: "English", pages: 396, edition: "Paperback", publication_date: "2026-10-08", average_rating: 4.89, total_reviews: 74, sales_count: 430, is_featured: false, is_bestseller: true, is_trending: true },
  { title: "Database Internals Demystified", slug: "database-internals-demystified", author: "Elena Vance", category: "technology", publisher: "Silicon Craft Books", isbn: "978-93-90123-33-2", description: "B-trees, MVCC, WAL recovery, query planners, and PostgreSQL indexing strategies for backend engineers.", cover_image: "/images/books/book-33.svg", original_price: 1199, selling_price: 899, stock_quantity: 23, language: "English", pages: 448, edition: "Hardcover", publication_date: "2026-06-15", average_rating: 4.87, total_reviews: 68, sales_count: 375, is_featured: false, is_bestseller: false, is_trending: false },

  // BUSINESS (4 books)
  { title: "Quiet Compounding", slug: "quiet-compounding", author: "Rohan Deshmukh", category: "business", publisher: "Harborline Business", isbn: "978-93-90123-04-2", description: "Why enduring companies grow through patient capital, disciplined execution, and customer obsession rather than hype.", cover_image: "/images/books/book-4.svg", original_price: 599, selling_price: 449, stock_quantity: 35, language: "English", pages: 276, edition: "Paperback", publication_date: "2025-07-22", average_rating: 4.64, total_reviews: 73, sales_count: 380, is_featured: true, is_bestseller: false, is_trending: true },
  { title: "Zero to Profitable SaaS", slug: "zero-to-profitable-saas", author: "Rohan Deshmukh", category: "business", publisher: "Harborline Business", isbn: "978-93-90123-18-9", description: "A tactical playbook for bootstrapped software founders covering pricing, B2B onboarding, retention, and unit economics.", cover_image: "/images/books/book-18.svg", original_price: 799, selling_price: 589, stock_quantity: 40, language: "English", pages: 310, edition: "Paperback", publication_date: "2026-05-19", average_rating: 4.81, total_reviews: 64, sales_count: 340, is_featured: false, is_bestseller: true, is_trending: true },
  { title: "The Margin of Craft", slug: "the-margin-of-craft", author: "Rohan Deshmukh", category: "business", publisher: "Harborline Business", isbn: "978-93-90123-34-9", description: "Case studies of independent design studios and family brands that built global loyalty without sacrificing quality.", cover_image: "/images/books/book-34.svg", original_price: 649, selling_price: 479, stock_quantity: 28, language: "English", pages: 288, edition: "Hardcover", publication_date: "2026-09-04", average_rating: 4.75, total_reviews: 42, sales_count: 230, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Capital & Character", slug: "capital-and-character", author: "Rohan Deshmukh", category: "business", publisher: "Harborline Business", isbn: "978-93-90123-35-6", description: "Decision frameworks for long-term investors, operators, and boards navigating uncertain market cycles.", cover_image: "/images/books/book-35.svg", original_price: 749, selling_price: 549, stock_quantity: 19, language: "English", pages: 332, edition: "Hardcover", publication_date: "2026-07-28", average_rating: 4.79, total_reviews: 47, sales_count: 265, is_featured: false, is_bestseller: false, is_trending: false },

  // HISTORY (4 books)
  { title: "Empires of the Spice Winds", slug: "empires-of-the-spice-winds", author: "Marcus Aurelius Thorne", category: "history", publisher: "Chronicle House", isbn: "978-93-90123-05-9", description: "How Indian Ocean mariners, guild merchants, and monsoon routes connected continents centuries before European voyages.", cover_image: "/images/books/book-5.svg", original_price: 899, selling_price: 649, stock_quantity: 14, language: "English", pages: 448, edition: "Collector Hardcover", publication_date: "2025-05-09", average_rating: 4.80, total_reviews: 61, sales_count: 290, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Letters to a Young Historian", slug: "letters-to-a-young-historian", author: "Marcus Aurelius Thorne", category: "history", publisher: "Chronicle House", isbn: "978-93-90123-23-3", description: "How archives, oral histories, and archaeological fragments come together to illuminate forgotten everyday lives.", cover_image: "/images/books/book-23.svg", original_price: 549, selling_price: 419, stock_quantity: 16, language: "English", pages: 284, edition: "Hardcover", publication_date: "2026-02-18", average_rating: 4.69, total_reviews: 34, sales_count: 175, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Citadels of Stone & Monsoon", slug: "citadels-of-stone-and-monsoon", author: "Marcus Aurelius Thorne", category: "history", publisher: "Chronicle House", isbn: "978-93-90123-36-3", description: "Architectural marvels, rainwater harvesting systems, and fort towns of medieval Western India.", cover_image: "/images/books/book-36.svg", original_price: 849, selling_price: 629, stock_quantity: 20, language: "English", pages: 412, edition: "Illustrated Edition", publication_date: "2026-08-21", average_rating: 4.82, total_reviews: 49, sales_count: 240, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Silk Routes & Silver Coins", slug: "silk-routes-and-silver-coins", author: "Marcus Aurelius Thorne", category: "history", publisher: "Chronicle House", isbn: "978-93-90123-37-0", description: "The story of ancient currencies, caravan cities, and cosmopolitan trade across Eurasia.", cover_image: "/images/books/book-37.svg", original_price: 799, selling_price: 599, stock_quantity: 24, language: "English", pages: 390, edition: "Paperback", publication_date: "2026-05-14", average_rating: 4.73, total_reviews: 37, sales_count: 195, is_featured: false, is_bestseller: false, is_trending: false },

  // BIOGRAPHY (4 books)
  { title: "Letters from the Observatory", slug: "letters-from-the-observatory", author: "Nadia Al-Mansoor", category: "biography", publisher: "Meridian Non-Fiction", isbn: "978-93-90123-09-7", description: "The untold story of nineteenth-century women astronomers who cataloged half a million stars by hand.", cover_image: "/images/books/book-9.svg", original_price: 649, selling_price: 489, stock_quantity: 18, language: "English", pages: 360, edition: "Hardcover", publication_date: "2025-10-19", average_rating: 4.75, total_reviews: 52, sales_count: 215, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "The Mathematician Who Loved Poetry", slug: "the-mathematician-who-loved-poetry", author: "Nadia Al-Mansoor", category: "biography", publisher: "Meridian Non-Fiction", isbn: "978-93-90123-38-7", description: "An intimate portrait of a polymath who wrote lyrical verse between groundbreaking theorems on number theory.", cover_image: "/images/books/book-38.svg", original_price: 599, selling_price: 449, stock_quantity: 26, language: "English", pages: 324, edition: "Paperback", publication_date: "2026-09-09", average_rating: 4.86, total_reviews: 58, sales_count: 270, is_featured: true, is_bestseller: false, is_trending: false },
  { title: "Canvas & Compass", slug: "canvas-and-compass", author: "Nadia Al-Mansoor", category: "biography", publisher: "Meridian Non-Fiction", isbn: "978-93-90123-39-4", description: "Travels and sketchbooks of a botanical illustrator who mapped Himalayan valleys in the 1920s.", cover_image: "/images/books/book-39.svg", original_price: 749, selling_price: 559, stock_quantity: 15, language: "English", pages: 340, edition: "Hardcover", publication_date: "2026-06-29", average_rating: 4.78, total_reviews: 31, sales_count: 165, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "A Life in Bookbinding", slug: "a-life-in-bookbinding", author: "Nadia Al-Mansoor", category: "biography", publisher: "Meridian Non-Fiction", isbn: "978-93-90123-40-0", description: "Memoir of a third-generation master bookbinder preserving leather folios and classic editions.", cover_image: "/images/books/book-40.svg", original_price: 549, selling_price: 419, stock_quantity: 21, language: "English", pages: 270, edition: "Clothbound", publication_date: "2026-10-12", average_rating: 4.82, total_reviews: 40, sales_count: 210, is_featured: false, is_bestseller: false, is_trending: false },

  // SELF-HELP (4 books)
  { title: "The Stillness Blueprint", slug: "the-stillness-blueprint", author: "Meera Kapoor", category: "self-help", publisher: "Lotus Mind Press", isbn: "978-93-90123-06-6", description: "Evidence-based rituals for breaking digital overwhelm, reclaiming deep focus, and building joyful morning routines.", cover_image: "/images/books/book-6.svg", original_price: 499, selling_price: 349, stock_quantity: 60, language: "English", pages: 240, edition: "Paperback", publication_date: "2026-02-05", average_rating: 4.70, total_reviews: 112, sales_count: 710, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Deep Focus in a Noisy World", slug: "deep-focus-in-a-noisy-world", author: "Meera Kapoor", category: "self-help", publisher: "Lotus Mind Press", isbn: "978-93-90123-22-6", description: "Practical cognitive habits to eliminate context switching, finish meaningful projects, and rest without guilt.", cover_image: "/images/books/book-22.svg", original_price: 499, selling_price: 369, stock_quantity: 50, language: "English", pages: 256, edition: "Paperback", publication_date: "2026-03-27", average_rating: 4.77, total_reviews: 86, sales_count: 510, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Gentle Mornings, Sharp Minds", slug: "gentle-mornings-sharp-minds", author: "Meera Kapoor", category: "self-help", publisher: "Lotus Mind Press", isbn: "978-93-90123-41-7", description: "How small sensory anchors, journaling, and unhurried mornings reshape creative stamina.", cover_image: "/images/books/book-41.svg", original_price: 449, selling_price: 329, stock_quantity: 42, language: "English", pages: 216, edition: "Paperback", publication_date: "2026-09-18", average_rating: 4.74, total_reviews: 53, sales_count: 305, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "The Art of Saying Not Yet", slug: "the-art-of-saying-not-yet", author: "Meera Kapoor", category: "self-help", publisher: "Lotus Mind Press", isbn: "978-93-90123-42-4", description: "Setting warm boundaries at work and home so you can protect energy for what matters most.", cover_image: "/images/books/book-42.svg", original_price: 475, selling_price: 349, stock_quantity: 37, language: "English", pages: 230, edition: "Paperback", publication_date: "2026-07-02", average_rating: 4.68, total_reviews: 47, sales_count: 260, is_featured: false, is_bestseller: false, is_trending: false },

  // ROMANCE (4 books)
  { title: "Tea Leaves & Autumn Rain", slug: "tea-leaves-and-autumn-rain", author: "Hannah Brooks", category: "romance", publisher: "Sunlit Pages", isbn: "978-93-90123-10-3", description: "Two rival bookshop owners in a misty hill station discover they have been exchanging anonymous letters inside secondhand novels.", cover_image: "/images/books/book-10.svg", original_price: 450, selling_price: 329, stock_quantity: 48, language: "English", pages: 298, edition: "Paperback", publication_date: "2026-02-14", average_rating: 4.62, total_reviews: 104, sales_count: 495, is_featured: false, is_bestseller: true, is_trending: true },
  { title: "Postcards from Pondicherry", slug: "postcards-from-pondicherry", author: "Hannah Brooks", category: "romance", publisher: "Sunlit Pages", isbn: "978-93-90123-43-1", description: "A restoration architect and a coastal baker cross paths every morning along a sunlit promenade.", cover_image: "/images/books/book-43.svg", original_price: 449, selling_price: 319, stock_quantity: 33, language: "English", pages: 284, edition: "Paperback", publication_date: "2026-08-19", average_rating: 4.71, total_reviews: 63, sales_count: 350, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "The Cinnamon Bookshop", slug: "the-cinnamon-bookshop", author: "Hannah Brooks", category: "romance", publisher: "Sunlit Pages", isbn: "978-93-90123-44-8", description: "A heartwarming story of second chances, winter book clubs, and unexpected love above a corner bakery.", cover_image: "/images/books/book-44.svg", original_price: 499, selling_price: 359, stock_quantity: 40, language: "English", pages: 312, edition: "Paperback", publication_date: "2026-10-05", average_rating: 4.79, total_reviews: 71, sales_count: 380, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Under the Jacaranda Tree", slug: "under-the-jacaranda-tree", author: "Hannah Brooks", category: "romance", publisher: "Sunlit Pages", isbn: "978-93-90123-45-5", description: "Two childhood pen pals reunite ten summers later during a city-wide heritage festival.", cover_image: "/images/books/book-45.svg", original_price: 425, selling_price: 299, stock_quantity: 29, language: "English", pages: 274, edition: "Paperback", publication_date: "2026-06-11", average_rating: 4.65, total_reviews: 45, sales_count: 240, is_featured: false, is_bestseller: false, is_trending: false },

  // MYSTERY (4 books)
  { title: "Midnight at Veridian Station", slug: "midnight-at-veridian-station", author: "Julian Sterling", category: "mystery", publisher: "Noir & Co.", isbn: "978-93-90123-07-3", description: "When the last winter train halts inside a fog-bound mountain tunnel, Inspector Arjun Verma has four hours to uncover a twenty-year conspiracy.", cover_image: "/images/books/book-7.svg", original_price: 549, selling_price: 399, stock_quantity: 22, language: "English", pages: 336, edition: "Paperback", publication_date: "2026-03-11", average_rating: 4.68, total_reviews: 89, sales_count: 430, is_featured: false, is_bestseller: true, is_trending: true },
  { title: "The Clockmaker's Alibi", slug: "the-clockmakers-alibi", author: "Julian Sterling", category: "mystery", publisher: "Noir & Co.", isbn: "978-93-90123-19-6", description: "Every antique pocket watch found at the crime scene stops at 11:42 PM—and only one horologist knows why.", cover_image: "/images/books/book-19.svg", original_price: 599, selling_price: 429, stock_quantity: 27, language: "English", pages: 368, edition: "Hardcover", publication_date: "2026-06-08", average_rating: 4.74, total_reviews: 57, sales_count: 315, is_featured: true, is_bestseller: false, is_trending: false },
  { title: "Shadow Over Malabar Pier", slug: "shadow-over-malabar-pier", author: "Julian Sterling", category: "mystery", publisher: "Noir & Co.", isbn: "978-93-90123-46-2", description: "A missing shipping ledger and a lighthouse keeper's diary draw a retired detective back into one last investigation.", cover_image: "/images/books/book-46.svg", original_price: 575, selling_price: 419, stock_quantity: 24, language: "English", pages: 348, edition: "Paperback", publication_date: "2026-09-21", average_rating: 4.80, total_reviews: 62, sales_count: 295, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "The Seventh Manuscript", slug: "the-seventh-manuscript", author: "Julian Sterling", category: "mystery", publisher: "Noir & Co.", isbn: "978-93-90123-47-9", description: "When an unpublished thriller manuscript predicts real-world heists, a literary editor races to find the pseudonymous author.", cover_image: "/images/books/book-47.svg", original_price: 625, selling_price: 449, stock_quantity: 19, language: "English", pages: 382, edition: "Hardcover", publication_date: "2026-10-14", average_rating: 4.83, total_reviews: 54, sales_count: 330, is_featured: false, is_bestseller: false, is_trending: true },

  // FANTASY (4 books)
  { title: "Crown of Ash and Cedar", slug: "crown-of-ash-and-cedar", author: "Clara Lindqvist", category: "fantasy", publisher: "Mythos Editions", isbn: "978-93-90123-08-0", description: "An orphaned scribe awakens an ancient botanical magic as rival kingdoms march toward the glass citadel.", cover_image: "/images/books/book-8.svg", original_price: 749, selling_price: 549, stock_quantity: 31, language: "English", pages: 540, edition: "Special Sprayed-Edge", publication_date: "2026-04-01", average_rating: 4.88, total_reviews: 143, sales_count: 590, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Embers of the Jade Dragon", slug: "embers-of-the-jade-dragon", author: "Clara Lindqvist", category: "fantasy", publisher: "Mythos Editions", isbn: "978-93-90123-21-9", description: "Two exiled sky-navigators forge an unlikely alliance above a fractured archipelago of floating monasteries.", cover_image: "/images/books/book-21.svg", original_price: 799, selling_price: 579, stock_quantity: 36, language: "English", pages: 496, edition: "Paperback", publication_date: "2026-09-01", average_rating: 4.89, total_reviews: 91, sales_count: 470, is_featured: true, is_bestseller: true, is_trending: true },
  { title: "Vows of Winter & Iron", slug: "vows-of-winter-and-iron", author: "Clara Lindqvist", category: "fantasy", publisher: "Mythos Editions", isbn: "978-93-90123-48-6", description: "In a frozen valley where blacksmiths forge runes into steel, a young apprentice guards a dangerous secret.", cover_image: "/images/books/book-48.svg", original_price: 699, selling_price: 519, stock_quantity: 28, language: "English", pages: 464, edition: "Paperback", publication_date: "2026-07-20", average_rating: 4.82, total_reviews: 68, sales_count: 360, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "The Lantern-Keeper's Oath", slug: "the-lantern-keepers-oath", author: "Clara Lindqvist", category: "fantasy", publisher: "Mythos Editions", isbn: "978-93-90123-49-3", description: "Every dusk, the wardens light silver beacons to keep the mist-beasts at bay—until one lantern goes out.", cover_image: "/images/books/book-49.svg", original_price: 725, selling_price: 529, stock_quantity: 34, language: "English", pages: 440, edition: "Hardcover", publication_date: "2026-10-10", average_rating: 4.85, total_reviews: 57, sales_count: 340, is_featured: false, is_bestseller: false, is_trending: true },

  // EDUCATION (4 books)
  { title: "Mastering Linear Algebra Visually", slug: "mastering-linear-algebra-visually", author: "Kabir Malhotra", category: "education", publisher: "Nalanda Academic", isbn: "978-93-90123-14-1", description: "Geometric intuition for vectors, eigenvalues, SVD, and neural network transformations with 200+ diagrams.", cover_image: "/images/books/book-14.svg", original_price: 849, selling_price: 629, stock_quantity: 3, language: "English", pages: 420, edition: "2nd Edition", publication_date: "2026-01-10", average_rating: 4.84, total_reviews: 59, sales_count: 310, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "Calculus Through Stories", slug: "calculus-through-stories", author: "Kabir Malhotra", category: "education", publisher: "Nalanda Academic", isbn: "978-93-90123-50-9", description: "Derivatives, integrals, and differential equations taught through orbital trajectories and real-world modeling.", cover_image: "/images/books/book-50.svg", original_price: 699, selling_price: 519, stock_quantity: 25, language: "English", pages: 360, edition: "Paperback", publication_date: "2026-08-14", average_rating: 4.81, total_reviews: 44, sales_count: 255, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Algorithmic Problem Solving", slug: "algorithmic-problem-solving", author: "Kabir Malhotra", category: "education", publisher: "Nalanda Academic", isbn: "978-93-90123-51-6", description: "Step-by-step mastery of dynamic programming, graph traversal, and complexity proofs with 150 solved problems.", cover_image: "/images/books/book-51.svg", original_price: 899, selling_price: 669, stock_quantity: 31, language: "English", pages: 480, edition: "2nd Edition", publication_date: "2026-09-29", average_rating: 4.90, total_reviews: 76, sales_count: 410, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "How to Learn Anything Deeply", slug: "how-to-learn-anything-deeply", author: "Kabir Malhotra", category: "education", publisher: "Nalanda Academic", isbn: "978-93-90123-52-3", description: "Spaced repetition, active recall, mental models, and deliberate practice for lifelong learners.", cover_image: "/images/books/book-52.svg", original_price: 499, selling_price: 379, stock_quantity: 47, language: "English", pages: 244, edition: "Paperback", publication_date: "2026-07-08", average_rating: 4.77, total_reviews: 63, sales_count: 365, is_featured: false, is_bestseller: false, is_trending: false },

  // CHILDREN'S BOOKS (4 books)
  { title: "Barnaby Bear's Moonlit Bakery", slug: "barnaby-bears-moonlit-bakery", author: "Hannah Brooks", category: "childrens-books", publisher: "Acorn Treehouse", isbn: "978-93-90123-13-4", description: "A heartwarming illustrated bedtime story about friendship, cinnamon buns, and sharing with forest neighbors.", cover_image: "/images/books/book-13.svg", original_price: 399, selling_price: 299, stock_quantity: 55, language: "English", pages: 48, edition: "Board Book Illustrated", publication_date: "2025-12-01", average_rating: 4.95, total_reviews: 67, sales_count: 420, is_featured: false, is_bestseller: true, is_trending: false },
  { title: "Pip the Curious Fox", slug: "pip-the-curious-fox", author: "Hannah Brooks", category: "childrens-books", publisher: "Acorn Treehouse", isbn: "978-93-90123-24-0", description: "Follow little Pip across meadow streams and lantern-lit burrows as he learns why every season brings new friends.", cover_image: "/images/books/book-24.svg", original_price: 349, selling_price: 269, stock_quantity: 44, language: "English", pages: 40, edition: "Picture Hardcover", publication_date: "2026-07-12", average_rating: 4.93, total_reviews: 55, sales_count: 390, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "Milo's Starlight Telescope", slug: "milos-starlight-telescope", author: "Hannah Brooks", category: "childrens-books", publisher: "Acorn Treehouse", isbn: "978-93-90123-53-0", description: "A bedtime adventure through constellations, friendly comets, and the silver moons of Jupiter.", cover_image: "/images/books/book-53.svg", original_price: 375, selling_price: 289, stock_quantity: 38, language: "English", pages: 44, edition: "Hardcover", publication_date: "2026-09-07", average_rating: 4.89, total_reviews: 41, sales_count: 270, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "The Cloud Painter's Paintbrush", slug: "the-cloud-painters-paintbrush", author: "Hannah Brooks", category: "childrens-books", publisher: "Acorn Treehouse", isbn: "978-93-90123-54-7", description: "Who paints the sunset skies gold and lavender? Young Tara climbs a rainbow ladder to find out.", cover_image: "/images/books/book-54.svg", original_price: 399, selling_price: 299, stock_quantity: 46, language: "English", pages: 52, edition: "Illustrated Paperback", publication_date: "2026-10-02", average_rating: 4.91, total_reviews: 48, sales_count: 310, is_featured: false, is_bestseller: false, is_trending: false },

  // COMICS (4 books)
  { title: "Glass City Chronicles Vol. 1", slug: "glass-city-chronicles-vol-1", author: "Sora Takahashi", category: "comics", publisher: "KuroInk Studio", isbn: "978-93-90123-11-0", description: "A visually stunning graphic novel set in a vertical rain-swept metropolis where memories are traded in brass vials.", cover_image: "/images/books/book-11.svg", original_price: 699, selling_price: 525, stock_quantity: 26, language: "English", pages: 196, edition: "Full-Color Graphic Edition", publication_date: "2026-05-03", average_rating: 4.90, total_reviews: 77, sales_count: 360, is_featured: true, is_bestseller: false, is_trending: true },
  { title: "Glass City Chronicles Vol. 2", slug: "glass-city-chronicles-vol-2", author: "Sora Takahashi", category: "comics", publisher: "KuroInk Studio", isbn: "978-93-90123-55-4", description: "The acclaimed sequel dives beneath the submerged train lines where forgotten archivists guard the city's origins.", cover_image: "/images/books/book-55.svg", original_price: 749, selling_price: 549, stock_quantity: 24, language: "English", pages: 208, edition: "Full-Color Graphic Edition", publication_date: "2026-09-20", average_rating: 4.92, total_reviews: 61, sales_count: 340, is_featured: false, is_bestseller: false, is_trending: true },
  { title: "Neon Monsoon Anthology", slug: "neon-monsoon-anthology", author: "Sora Takahashi", category: "comics", publisher: "KuroInk Studio", isbn: "978-93-90123-56-1", description: "Twelve short speculative graphic stories celebrating street food, rooftop gardens, and rainy night trams.", cover_image: "/images/books/book-56.svg", original_price: 649, selling_price: 489, stock_quantity: 29, language: "English", pages: 180, edition: "Paperback", publication_date: "2026-08-03", average_rating: 4.84, total_reviews: 44, sales_count: 250, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Clockwork Sparrows", slug: "clockwork-sparrows", author: "Sora Takahashi", category: "comics", publisher: "KuroInk Studio", isbn: "978-93-90123-57-8", description: "A whimsical steampunk adventure about mechanical birds delivering secret messages across sky-bridges.", cover_image: "/images/books/book-57.svg", original_price: 599, selling_price: 449, stock_quantity: 33, language: "English", pages: 172, edition: "Hardcover", publication_date: "2026-06-25", average_rating: 4.80, total_reviews: 39, sales_count: 220, is_featured: false, is_bestseller: false, is_trending: false },

  // ACADEMIC BOOKS (4 books)
  { title: "Foundations of Discrete Thinking", slug: "foundations-of-discrete-thinking", author: "Kabir Malhotra", category: "academic-books", publisher: "Nalanda Academic", isbn: "978-93-90123-12-7", description: "Rigorous yet intuitive introduction to combinatorics, graph theory, logic, and algorithmic proofs for undergraduate scholars.", cover_image: "/images/books/book-12.svg", original_price: 999, selling_price: 799, stock_quantity: 4, language: "English", pages: 610, edition: "3rd University Edition", publication_date: "2025-08-01", average_rating: 4.58, total_reviews: 41, sales_count: 185, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Statistical Inference & Reality", slug: "statistical-inference-and-reality", author: "Kabir Malhotra", category: "academic-books", publisher: "Nalanda Academic", isbn: "978-93-90123-58-5", description: "Bayesian and frequentist statistical inference, causal graphs, and experimental design for researchers.", cover_image: "/images/books/book-58.svg", original_price: 1149, selling_price: 899, stock_quantity: 14, language: "English", pages: 540, edition: "2nd University Edition", publication_date: "2026-07-15", average_rating: 4.78, total_reviews: 36, sales_count: 170, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Distributed Consensus Theory", slug: "distributed-consensus-theory", author: "Elena Vance", category: "academic-books", publisher: "Nalanda Academic", isbn: "978-93-90123-59-2", description: "Formal proofs and safety invariants behind Paxos, Raft, Byzantine fault tolerance, and replicated state machines.", cover_image: "/images/books/book-59.svg", original_price: 1249, selling_price: 949, stock_quantity: 5, language: "English", pages: 492, edition: "Research Monograph", publication_date: "2026-09-10", average_rating: 4.91, total_reviews: 49, sales_count: 210, is_featured: false, is_bestseller: false, is_trending: false },
  { title: "Modern Macroeconomics Handbook", slug: "modern-macroeconomics-handbook", author: "Rohan Deshmukh", category: "academic-books", publisher: "Nalanda Academic", isbn: "978-93-90123-60-8", description: "Monetary policy, emerging market growth, fiscal multipliers, and empirical macroeconomic modeling.", cover_image: "/images/books/book-60.svg", original_price: 1099, selling_price: 849, stock_quantity: 16, language: "English", pages: 520, edition: "Revised Edition", publication_date: "2026-05-30", average_rating: 4.72, total_reviews: 28, sales_count: 145, is_featured: false, is_bestseller: false, is_trending: false },
];

export async function runSampleSeed(supabase: SupabaseClient) {
  const { error: catErr } = await supabase
    .from("categories")
    .upsert(SAMPLE_CATEGORIES, { onConflict: "slug" });
  if (catErr) throw new Error(catErr.message);

  const { data: catRows } = await supabase.from("categories").select("id, slug");
  const catMap = new Map((catRows ?? []).map((c) => [c.slug, c.id]));

  const { data: existingAuthors } = await supabase.from("authors").select("id, name");
  const existingNames = new Set((existingAuthors ?? []).map((a) => a.name));
  const missingAuthors = SAMPLE_AUTHORS.filter((a) => !existingNames.has(a.name));
  if (missingAuthors.length > 0) {
    const { error: authErr } = await supabase.from("authors").insert(missingAuthors);
    if (authErr) throw new Error(authErr.message);
  }
  const { data: authRows } = await supabase.from("authors").select("id, name");
  const authMap = new Map((authRows ?? []).map((a) => [a.name, a.id]));

  const formattedBooks = SAMPLE_BOOKS.map((b) => ({
    title: b.title,
    slug: b.slug,
    author_id: authMap.get(b.author) ?? null,
    category_id: catMap.get(b.category) ?? null,
    publisher: b.publisher,
    isbn: b.isbn,
    description: b.description,
    cover_image: b.cover_image,
    original_price: b.original_price,
    selling_price: b.selling_price,
    stock_quantity: b.stock_quantity,
    language: b.language,
    pages: b.pages,
    edition: b.edition,
    publication_date: b.publication_date,
    average_rating: b.average_rating,
    total_reviews: b.total_reviews,
    sales_count: b.sales_count,
    is_featured: b.is_featured,
    is_bestseller: b.is_bestseller,
    is_trending: b.is_trending,
    is_active: true,
  }));

  const { error: bookErr } = await supabase
    .from("books")
    .upsert(formattedBooks, { onConflict: "slug" });
  if (bookErr) throw new Error(bookErr.message);

  await supabase.from("coupons").upsert(
    [
      { code: "BOOKVERSE10", description: "10% off on orders above ₹499 (max ₹250)", discount_type: "percentage", discount_value: 10, minimum_purchase: 499, maximum_discount: 250, usage_limit: 1000, per_user_limit: 3, is_active: true },
      { code: "READMORE150", description: "Flat ₹150 off on orders above ₹999", discount_type: "fixed", discount_value: 150, minimum_purchase: 999, maximum_discount: 150, usage_limit: 500, per_user_limit: 2, is_active: true },
      { code: "FIRSTREAD", description: "15% welcome discount for new readers (max ₹300)", discount_type: "percentage", discount_value: 15, minimum_purchase: 399, maximum_discount: 300, usage_limit: null, per_user_limit: 1, is_active: true },
    ],
    { onConflict: "code" }
  );

  const { count: bannerCount } = await supabase
    .from("banners")
    .select("id", { count: "exact", head: true });
  if ((bannerCount ?? 0) === 0) {
    await supabase.from("banners").insert([
      {
        title: "Discover Your Next Favorite Book",
        subtitle: "Explore thousands of books across genres and find your next great read.",
        badge_text: "Curated Autumn Collection 2026",
        image_url: "/images/banners/hero-banner.svg",
        button_text: "Explore Books",
        button_link: "/shop",
        is_active: true,
        display_order: 1,
      },
      {
        title: "Monsoon Reading Festival — Up to 30% Off",
        subtitle: "Use code BOOKVERSE10 for an extra 10% savings on curated bestsellers.",
        badge_text: "Limited Time Offer",
        image_url: "/images/banners/promo-banner.svg",
        button_text: "Shop Offers",
        button_link: "/shop?sort=popularity",
        is_active: true,
        display_order: 2,
      },
    ]);
  }

  const { count: testCount } = await supabase
    .from("testimonials")
    .select("id", { count: "exact", head: true });
  if ((testCount ?? 0) === 0) {
    await supabase.from("testimonials").insert([
      { customer_name: "Ananya Sharma", customer_role: "Avid Reader, Bengaluru", quote: "BOOKVERSE feels like walking into an independent sunlit bookshop. Every hardcover arrived wrapped in craft paper without a single bent corner.", rating: 5, is_active: true, display_order: 1 },
      { customer_name: "Siddharth Nair", customer_role: "Software Architect, Mumbai", quote: "Their Technology and Science catalog is unmatched. Same-day dispatch and super clean order tracking made my team order effortless.", rating: 5, is_active: true, display_order: 2 },
      { customer_name: "Priya Deshpande", customer_role: "Literature Professor, Pune", quote: "The curated author spotlights and verified reader reviews led me to three of my favorite novels this year.", rating: 5, is_active: true, display_order: 3 },
    ]);
  }

  await supabase.from("site_settings").upsert([
    {
      key: "announcement_bar",
      value: {
        enabled: true,
        text: "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off",
        link: "/shop",
      },
    },
    {
      key: "promo_offer",
      value: {
        badge: "Weekend Reading Deal",
        title: "Save Extra 10% on Orders Above ₹499",
        description: "Apply code BOOKVERSE10 at checkout or flat ₹150 off above ₹999 with READMORE150.",
        coupon_code: "BOOKVERSE10",
        cta_text: "Shop Bestsellers",
        cta_link: "/shop?sort=popularity",
      },
    },
  ]);

  return {
    categories: SAMPLE_CATEGORIES.length,
    authors: SAMPLE_AUTHORS.length,
    books: formattedBooks.length,
  };
}
