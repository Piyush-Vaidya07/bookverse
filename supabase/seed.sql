-- BOOKVERSE Full Sample Catalog Seed (60 Books across 15 Categories)
-- Run after 001_schema.sql, 002_rls_and_functions.sql, and 003_storage.sql

INSERT INTO public.categories (name, slug, description, image_url, is_active, display_order) VALUES
  ('Fiction', 'fiction', 'Literary masterpieces, contemporary novels, and unforgettable stories.', '/images/categories/fiction.svg', TRUE, 1),
  ('Non-Fiction', 'non-fiction', 'Deep-dive essays, journalism, culture, and true narratives.', '/images/categories/non-fiction.svg', TRUE, 2),
  ('Science', 'science', 'Physics, cosmos, biology, and the wonders of scientific discovery.', '/images/categories/science.svg', TRUE, 3),
  ('Technology', 'technology', 'Software engineering, AI, systems architecture, and digital craft.', '/images/categories/technology.svg', TRUE, 4),
  ('Business', 'business', 'Strategy, leadership, entrepreneurship, and financial wisdom.', '/images/categories/business.svg', TRUE, 5),
  ('History', 'history', 'Civilizations, revolutions, and the stories that shaped our world.', '/images/categories/history.svg', TRUE, 6),
  ('Biography', 'biography', 'Inspiring lives, memoirs, and intimate portraits of remarkable minds.', '/images/categories/biography.svg', TRUE, 7),
  ('Self-Help', 'self-help', 'Mindfulness, habits, productivity, and intentional living.', '/images/categories/self-help.svg', TRUE, 8),
  ('Romance', 'romance', 'Heartfelt love stories, modern relationships, and timeless romance.', '/images/categories/romance.svg', TRUE, 9),
  ('Mystery', 'mystery', 'Gripping thrillers, detective fiction, and page-turning suspense.', '/images/categories/mystery.svg', TRUE, 10),
  ('Fantasy', 'fantasy', 'Epic worlds, magic systems, and mythic adventures.', '/images/categories/fantasy.svg', TRUE, 11),
  ('Education', 'education', 'Competitive prep, pedagogy, study guides, and lifelong learning.', '/images/categories/education.svg', TRUE, 12),
  ('Children''s Books', 'childrens-books', 'Illustrated tales, bedtime classics, and young reader adventures.', '/images/categories/childrens-books.svg', TRUE, 13),
  ('Comics', 'comics', 'Graphic novels, manga collections, and visual storytelling.', '/images/categories/comics.svg', TRUE, 14),
  ('Academic Books', 'academic-books', 'University textbooks, research monographs, and reference volumes.', '/images/categories/academic-books.svg', TRUE, 15)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.authors (name, biography, image_url, is_spotlight) VALUES
  ('Arundhati Sen', 'Award-winning novelist known for lyrical prose exploring memory, heritage, and modern Indian life.', '/images/authors/author-1.svg', TRUE),
  ('Dr. Vikramaditya Rao', 'Astrophysicist and science communicator whose books bridge quantum mechanics and everyday curiosity.', '/images/authors/author-2.svg', FALSE),
  ('Elena Vance', 'Principal systems architect and author of acclaimed guides on distributed engineering and software craftsmanship.', '/images/authors/author-3.svg', FALSE),
  ('Marcus Aurelius Thorne', 'Historian specializing in trade routes, maritime empires, and cultural exchange across centuries.', '/images/authors/author-4.svg', FALSE),
  ('Meera Kapoor', 'Behavioral psychologist and mindfulness coach helping readers cultivate sustainable daily habits.', '/images/authors/author-5.svg', FALSE),
  ('Julian Sterling', 'Bestselling mystery and noir thriller writer with over four million copies sold worldwide.', '/images/authors/author-6.svg', FALSE),
  ('Clara Lindqvist', 'Epic fantasy worldbuilder celebrated for atmospheric magic systems and richly drawn characters.', '/images/authors/author-7.svg', FALSE),
  ('Rohan Deshmukh', 'Venture strategist and founder mentoring emerging startups across South Asia.', '/images/authors/author-8.svg', FALSE),
  ('Sora Takahashi', 'Graphic novelist and illustrator blending architectural minimalism with speculative storytelling.', '/images/authors/author-9.svg', FALSE),
  ('Nadia Al-Mansoor', 'Biographer and literary journalist chronicling trailblazing scientists and artists.', '/images/authors/author-10.svg', FALSE),
  ('Kabir Malhotra', 'Educator and curriculum designer crafting accessible guides to mathematics and computer science.', '/images/authors/author-11.svg', FALSE),
  ('Hannah Brooks', 'Author of beloved contemporary romance and heartwarming small-town fiction.', '/images/authors/author-12.svg', FALSE)
ON CONFLICT DO NOTHING;

WITH cat AS (SELECT id, slug FROM public.categories),
     auth AS (SELECT id, name FROM public.authors)
INSERT INTO public.books (
  title, slug, author_id, category_id, publisher, isbn, description, cover_image,
  original_price, selling_price, stock_quantity, language, pages, edition, publication_date,
  average_rating, total_reviews, sales_count, is_featured, is_bestseller, is_trending, is_active
) VALUES
  (
    'The Cartographer of Monsoon', 'the-cartographer-of-monsoon',
    (SELECT id FROM auth WHERE name = 'Arundhati Sen' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fiction' LIMIT 1),
    'Bookverse Press', '978-93-90123-01-1',
    'Set between coastal Malabar and old Calcutta, a sweeping literary tale of two generations bound by a hand-drawn map and an unspoken promise.',
    '/images/books/book-1.svg',
    699.00, 499.00, 42, 'English', 384, 'Hardcover First Edition', '2026-09-14',
    4.85, 128, 540, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Rivers of Forgotten Silk', 'rivers-of-forgotten-silk',
    (SELECT id FROM auth WHERE name = 'Arundhati Sen' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fiction' LIMIT 1),
    'Bookverse Press', '978-93-90123-17-2',
    'An atmospheric family saga weaving together textile weavers, river ferries, and lost letters across three decades.',
    '/images/books/book-17.svg',
    649.00, 479.00, 32, 'English', 352, 'Paperback', '2026-07-04',
    4.76, 48, 260, TRUE, FALSE, TRUE, TRUE
  ),
  (
    'The Courtyard of Jasmine', 'the-courtyard-of-jasmine',
    (SELECT id FROM auth WHERE name = 'Arundhati Sen' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fiction' LIMIT 1),
    'Bookverse Press', '978-93-90123-25-7',
    'In a quiet ancestral home in Lucknow, three sisters reunite to restore an overgrown courtyard and untangle decades of secrets.',
    '/images/books/book-25.svg',
    599.00, 439.00, 27, 'English', 318, 'Paperback', '2026-08-05',
    4.81, 59, 310, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Monsoon Letters Home', 'monsoon-letters-home',
    (SELECT id FROM auth WHERE name = 'Arundhati Sen' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fiction' LIMIT 1),
    'Bookverse Press', '978-93-90123-26-4',
    'Tender stories of longing, migration, and enduring friendships told through unsent postcards across port cities.',
    '/images/books/book-26.svg',
    549.00, 399.00, 38, 'English', 280, 'Hardcover', '2026-10-01',
    4.74, 41, 225, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'The Architecture of Everyday Rituals', 'the-architecture-of-everyday-rituals',
    (SELECT id FROM auth WHERE name = 'Arundhati Sen' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'non-fiction' LIMIT 1),
    'Bookverse Press', '978-93-90123-15-8',
    'Luminous essays on craft, urban gardens, handwritten letters, and the quiet spaces where human connection thrives.',
    '/images/books/book-15.svg',
    599.00, 459.00, 25, 'English', 264, 'Hardcover', '2026-06-20',
    4.72, 38, 205, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Notes from a Rainy Library', 'notes-from-a-rainy-library',
    (SELECT id FROM auth WHERE name = 'Nadia Al-Mansoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'non-fiction' LIMIT 1),
    'Meridian Non-Fiction', '978-93-90123-27-1',
    'Behind the scenes of historic reading rooms, rare book restorers, and the people who preserve human memory on paper.',
    '/images/books/book-27.svg',
    625.00, 469.00, 30, 'English', 292, 'Hardcover', '2026-09-12',
    4.83, 44, 250, TRUE, FALSE, FALSE, TRUE
  ),
  (
    'The Craft of Slow Thinking', 'the-craft-of-slow-thinking',
    (SELECT id FROM auth WHERE name = 'Meera Kapoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'non-fiction' LIMIT 1),
    'Lotus Mind Press', '978-93-90123-28-8',
    'Why deliberate reflection outperforms hurried reaction in science, journalism, and creative problem solving.',
    '/images/books/book-28.svg',
    525.00, 389.00, 45, 'English', 248, 'Paperback', '2026-08-29',
    4.79, 62, 340, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Roads Made of Paper', 'roads-made-of-paper',
    (SELECT id FROM auth WHERE name = 'Marcus Aurelius Thorne' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'non-fiction' LIMIT 1),
    'Chronicle House', '978-93-90123-29-5',
    'How maps, postal networks, and travelogues transformed isolated villages into an interconnected world.',
    '/images/books/book-29.svg',
    699.00, 519.00, 22, 'English', 344, 'Hardcover', '2026-07-18',
    4.71, 33, 190, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Whispers of the Quantum Loom', 'whispers-of-the-quantum-loom',
    (SELECT id FROM auth WHERE name = 'Dr. Vikramaditya Rao' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'science' LIMIT 1),
    'Cosmos Publishing', '978-93-90123-02-8',
    'An illuminating journey through entanglement, spacetime, and cosmic symmetry written for curious readers with zero jargon.',
    '/images/books/book-2.svg',
    799.00, 599.00, 28, 'English', 312, 'Illustrated Paperback', '2025-11-02',
    4.78, 94, 410, TRUE, TRUE, FALSE, TRUE
  ),
  (
    'Starlight Over Deccan', 'starlight-over-deccan',
    (SELECT id FROM auth WHERE name = 'Dr. Vikramaditya Rao' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'science' LIMIT 1),
    'Cosmos Publishing', '978-93-90123-20-2',
    'From ancient stone observatories to modern radio telescopes, a captivating chronicle of Indian astronomy.',
    '/images/books/book-20.svg',
    749.00, 549.00, 21, 'English', 328, 'Illustrated Hardcover', '2026-04-22',
    4.86, 43, 245, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Physics of the Everyday Cup', 'physics-of-the-everyday-cup',
    (SELECT id FROM auth WHERE name = 'Dr. Vikramaditya Rao' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'science' LIMIT 1),
    'Cosmos Publishing', '978-93-90123-30-1',
    'Thermodynamics, fluid swirls, and acoustic ripples explained through morning chai, raindrops, and ceiling fans.',
    '/images/books/book-30.svg',
    499.00, 369.00, 39, 'English', 236, 'Paperback', '2026-09-25',
    4.84, 51, 285, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Botany of Forgotten Islands', 'botany-of-forgotten-islands',
    (SELECT id FROM auth WHERE name = 'Dr. Vikramaditya Rao' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'science' LIMIT 1),
    'Cosmos Publishing', '978-93-90123-31-8',
    'An illustrated expedition into rare island flora, evolutionary adaptations, and seed conservation.',
    '/images/books/book-31.svg',
    899.00, 679.00, 17, 'English', 360, 'Color Hardcover', '2026-08-10',
    4.88, 39, 210, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Designing Resilient Systems', 'designing-resilient-systems',
    (SELECT id FROM auth WHERE name = 'Elena Vance' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'technology' LIMIT 1),
    'Silicon Craft Books', '978-93-90123-03-5',
    'Practical patterns for fault-tolerant APIs, distributed consensus, observability, and zero-downtime cloud migrations.',
    '/images/books/book-3.svg',
    1299.00, 949.00, 19, 'English', 512, '2nd Revised Edition', '2026-01-18',
    4.92, 165, 620, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Practical AI Engineering in Production', 'practical-ai-engineering-in-production',
    (SELECT id FROM auth WHERE name = 'Elena Vance' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'technology' LIMIT 1),
    'Silicon Craft Books', '978-93-90123-16-5',
    'End-to-end guide to evaluation harnesses, retrieval pipelines, latency budgeting, and reliable agentic workflows.',
    '/images/books/book-16.svg',
    1399.00, 1049.00, 29, 'English', 468, 'First Edition', '2026-08-15',
    4.91, 82, 480, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Clean TypeScript Architecture', 'clean-typescript-architecture',
    (SELECT id FROM auth WHERE name = 'Elena Vance' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'technology' LIMIT 1),
    'Silicon Craft Books', '978-93-90123-32-5',
    'Type-safe domain modeling, full-stack validation with Zod, modular Next.js patterns, and automated testing.',
    '/images/books/book-32.svg',
    999.00, 749.00, 34, 'English', 396, 'Paperback', '2026-10-08',
    4.89, 74, 430, FALSE, TRUE, TRUE, TRUE
  ),
  (
    'Database Internals Demystified', 'database-internals-demystified',
    (SELECT id FROM auth WHERE name = 'Elena Vance' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'technology' LIMIT 1),
    'Silicon Craft Books', '978-93-90123-33-2',
    'B-trees, MVCC, WAL recovery, query planners, and PostgreSQL indexing strategies for backend engineers.',
    '/images/books/book-33.svg',
    1199.00, 899.00, 23, 'English', 448, 'Hardcover', '2026-06-15',
    4.87, 68, 375, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Quiet Compounding', 'quiet-compounding',
    (SELECT id FROM auth WHERE name = 'Rohan Deshmukh' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'business' LIMIT 1),
    'Harborline Business', '978-93-90123-04-2',
    'Why enduring companies grow through patient capital, disciplined execution, and customer obsession rather than hype.',
    '/images/books/book-4.svg',
    599.00, 449.00, 35, 'English', 276, 'Paperback', '2025-07-22',
    4.64, 73, 380, TRUE, FALSE, TRUE, TRUE
  ),
  (
    'Zero to Profitable SaaS', 'zero-to-profitable-saas',
    (SELECT id FROM auth WHERE name = 'Rohan Deshmukh' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'business' LIMIT 1),
    'Harborline Business', '978-93-90123-18-9',
    'A tactical playbook for bootstrapped software founders covering pricing, B2B onboarding, retention, and unit economics.',
    '/images/books/book-18.svg',
    799.00, 589.00, 40, 'English', 310, 'Paperback', '2026-05-19',
    4.81, 64, 340, FALSE, TRUE, TRUE, TRUE
  ),
  (
    'The Margin of Craft', 'the-margin-of-craft',
    (SELECT id FROM auth WHERE name = 'Rohan Deshmukh' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'business' LIMIT 1),
    'Harborline Business', '978-93-90123-34-9',
    'Case studies of independent design studios and family brands that built global loyalty without sacrificing quality.',
    '/images/books/book-34.svg',
    649.00, 479.00, 28, 'English', 288, 'Hardcover', '2026-09-04',
    4.75, 42, 230, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Capital & Character', 'capital-and-character',
    (SELECT id FROM auth WHERE name = 'Rohan Deshmukh' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'business' LIMIT 1),
    'Harborline Business', '978-93-90123-35-6',
    'Decision frameworks for long-term investors, operators, and boards navigating uncertain market cycles.',
    '/images/books/book-35.svg',
    749.00, 549.00, 19, 'English', 332, 'Hardcover', '2026-07-28',
    4.79, 47, 265, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Empires of the Spice Winds', 'empires-of-the-spice-winds',
    (SELECT id FROM auth WHERE name = 'Marcus Aurelius Thorne' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'history' LIMIT 1),
    'Chronicle House', '978-93-90123-05-9',
    'How Indian Ocean mariners, guild merchants, and monsoon routes connected continents centuries before European voyages.',
    '/images/books/book-5.svg',
    899.00, 649.00, 14, 'English', 448, 'Collector Hardcover', '2025-05-09',
    4.8, 61, 290, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Letters to a Young Historian', 'letters-to-a-young-historian',
    (SELECT id FROM auth WHERE name = 'Marcus Aurelius Thorne' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'history' LIMIT 1),
    'Chronicle House', '978-93-90123-23-3',
    'How archives, oral histories, and archaeological fragments come together to illuminate forgotten everyday lives.',
    '/images/books/book-23.svg',
    549.00, 419.00, 16, 'English', 284, 'Hardcover', '2026-02-18',
    4.69, 34, 175, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Citadels of Stone & Monsoon', 'citadels-of-stone-and-monsoon',
    (SELECT id FROM auth WHERE name = 'Marcus Aurelius Thorne' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'history' LIMIT 1),
    'Chronicle House', '978-93-90123-36-3',
    'Architectural marvels, rainwater harvesting systems, and fort towns of medieval Western India.',
    '/images/books/book-36.svg',
    849.00, 629.00, 20, 'English', 412, 'Illustrated Edition', '2026-08-21',
    4.82, 49, 240, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Silk Routes & Silver Coins', 'silk-routes-and-silver-coins',
    (SELECT id FROM auth WHERE name = 'Marcus Aurelius Thorne' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'history' LIMIT 1),
    'Chronicle House', '978-93-90123-37-0',
    'The story of ancient currencies, caravan cities, and cosmopolitan trade across Eurasia.',
    '/images/books/book-37.svg',
    799.00, 599.00, 24, 'English', 390, 'Paperback', '2026-05-14',
    4.73, 37, 195, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Letters from the Observatory', 'letters-from-the-observatory',
    (SELECT id FROM auth WHERE name = 'Nadia Al-Mansoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'biography' LIMIT 1),
    'Meridian Non-Fiction', '978-93-90123-09-7',
    'The untold story of nineteenth-century women astronomers who cataloged half a million stars by hand.',
    '/images/books/book-9.svg',
    649.00, 489.00, 18, 'English', 360, 'Hardcover', '2025-10-19',
    4.75, 52, 215, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Mathematician Who Loved Poetry', 'the-mathematician-who-loved-poetry',
    (SELECT id FROM auth WHERE name = 'Nadia Al-Mansoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'biography' LIMIT 1),
    'Meridian Non-Fiction', '978-93-90123-38-7',
    'An intimate portrait of a polymath who wrote lyrical verse between groundbreaking theorems on number theory.',
    '/images/books/book-38.svg',
    599.00, 449.00, 26, 'English', 324, 'Paperback', '2026-09-09',
    4.86, 58, 270, TRUE, FALSE, FALSE, TRUE
  ),
  (
    'Canvas & Compass', 'canvas-and-compass',
    (SELECT id FROM auth WHERE name = 'Nadia Al-Mansoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'biography' LIMIT 1),
    'Meridian Non-Fiction', '978-93-90123-39-4',
    'Travels and sketchbooks of a botanical illustrator who mapped Himalayan valleys in the 1920s.',
    '/images/books/book-39.svg',
    749.00, 559.00, 15, 'English', 340, 'Hardcover', '2026-06-29',
    4.78, 31, 165, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'A Life in Bookbinding', 'a-life-in-bookbinding',
    (SELECT id FROM auth WHERE name = 'Nadia Al-Mansoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'biography' LIMIT 1),
    'Meridian Non-Fiction', '978-93-90123-40-0',
    'Memoir of a third-generation master bookbinder preserving leather folios and classic editions.',
    '/images/books/book-40.svg',
    549.00, 419.00, 21, 'English', 270, 'Clothbound', '2026-10-12',
    4.82, 40, 210, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Stillness Blueprint', 'the-stillness-blueprint',
    (SELECT id FROM auth WHERE name = 'Meera Kapoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'self-help' LIMIT 1),
    'Lotus Mind Press', '978-93-90123-06-6',
    'Evidence-based rituals for breaking digital overwhelm, reclaiming deep focus, and building joyful morning routines.',
    '/images/books/book-6.svg',
    499.00, 349.00, 60, 'English', 240, 'Paperback', '2026-02-05',
    4.7, 112, 710, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Deep Focus in a Noisy World', 'deep-focus-in-a-noisy-world',
    (SELECT id FROM auth WHERE name = 'Meera Kapoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'self-help' LIMIT 1),
    'Lotus Mind Press', '978-93-90123-22-6',
    'Practical cognitive habits to eliminate context switching, finish meaningful projects, and rest without guilt.',
    '/images/books/book-22.svg',
    499.00, 369.00, 50, 'English', 256, 'Paperback', '2026-03-27',
    4.77, 86, 510, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Gentle Mornings, Sharp Minds', 'gentle-mornings-sharp-minds',
    (SELECT id FROM auth WHERE name = 'Meera Kapoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'self-help' LIMIT 1),
    'Lotus Mind Press', '978-93-90123-41-7',
    'How small sensory anchors, journaling, and unhurried mornings reshape creative stamina.',
    '/images/books/book-41.svg',
    449.00, 329.00, 42, 'English', 216, 'Paperback', '2026-09-18',
    4.74, 53, 305, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Art of Saying Not Yet', 'the-art-of-saying-not-yet',
    (SELECT id FROM auth WHERE name = 'Meera Kapoor' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'self-help' LIMIT 1),
    'Lotus Mind Press', '978-93-90123-42-4',
    'Setting warm boundaries at work and home so you can protect energy for what matters most.',
    '/images/books/book-42.svg',
    475.00, 349.00, 37, 'English', 230, 'Paperback', '2026-07-02',
    4.68, 47, 260, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Tea Leaves & Autumn Rain', 'tea-leaves-and-autumn-rain',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'romance' LIMIT 1),
    'Sunlit Pages', '978-93-90123-10-3',
    'Two rival bookshop owners in a misty hill station discover they have been exchanging anonymous letters inside secondhand novels.',
    '/images/books/book-10.svg',
    450.00, 329.00, 48, 'English', 298, 'Paperback', '2026-02-14',
    4.62, 104, 495, FALSE, TRUE, TRUE, TRUE
  ),
  (
    'Postcards from Pondicherry', 'postcards-from-pondicherry',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'romance' LIMIT 1),
    'Sunlit Pages', '978-93-90123-43-1',
    'A restoration architect and a coastal baker cross paths every morning along a sunlit promenade.',
    '/images/books/book-43.svg',
    449.00, 319.00, 33, 'English', 284, 'Paperback', '2026-08-19',
    4.71, 63, 350, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'The Cinnamon Bookshop', 'the-cinnamon-bookshop',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'romance' LIMIT 1),
    'Sunlit Pages', '978-93-90123-44-8',
    'A heartwarming story of second chances, winter book clubs, and unexpected love above a corner bakery.',
    '/images/books/book-44.svg',
    499.00, 359.00, 40, 'English', 312, 'Paperback', '2026-10-05',
    4.79, 71, 380, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Under the Jacaranda Tree', 'under-the-jacaranda-tree',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'romance' LIMIT 1),
    'Sunlit Pages', '978-93-90123-45-5',
    'Two childhood pen pals reunite ten summers later during a city-wide heritage festival.',
    '/images/books/book-45.svg',
    425.00, 299.00, 29, 'English', 274, 'Paperback', '2026-06-11',
    4.65, 45, 240, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Midnight at Veridian Station', 'midnight-at-veridian-station',
    (SELECT id FROM auth WHERE name = 'Julian Sterling' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'mystery' LIMIT 1),
    'Noir & Co.', '978-93-90123-07-3',
    'When the last winter train halts inside a fog-bound mountain tunnel, Inspector Arjun Verma has four hours to uncover a twenty-year conspiracy.',
    '/images/books/book-7.svg',
    549.00, 399.00, 22, 'English', 336, 'Paperback', '2026-03-11',
    4.68, 89, 430, FALSE, TRUE, TRUE, TRUE
  ),
  (
    'The Clockmaker''s Alibi', 'the-clockmakers-alibi',
    (SELECT id FROM auth WHERE name = 'Julian Sterling' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'mystery' LIMIT 1),
    'Noir & Co.', '978-93-90123-19-6',
    'Every antique pocket watch found at the crime scene stops at 11:42 PM—and only one horologist knows why.',
    '/images/books/book-19.svg',
    599.00, 429.00, 27, 'English', 368, 'Hardcover', '2026-06-08',
    4.74, 57, 315, TRUE, FALSE, FALSE, TRUE
  ),
  (
    'Shadow Over Malabar Pier', 'shadow-over-malabar-pier',
    (SELECT id FROM auth WHERE name = 'Julian Sterling' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'mystery' LIMIT 1),
    'Noir & Co.', '978-93-90123-46-2',
    'A missing shipping ledger and a lighthouse keeper''s diary draw a retired detective back into one last investigation.',
    '/images/books/book-46.svg',
    575.00, 419.00, 24, 'English', 348, 'Paperback', '2026-09-21',
    4.8, 62, 295, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Seventh Manuscript', 'the-seventh-manuscript',
    (SELECT id FROM auth WHERE name = 'Julian Sterling' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'mystery' LIMIT 1),
    'Noir & Co.', '978-93-90123-47-9',
    'When an unpublished thriller manuscript predicts real-world heists, a literary editor races to find the pseudonymous author.',
    '/images/books/book-47.svg',
    625.00, 449.00, 19, 'English', 382, 'Hardcover', '2026-10-14',
    4.83, 54, 330, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Crown of Ash and Cedar', 'crown-of-ash-and-cedar',
    (SELECT id FROM auth WHERE name = 'Clara Lindqvist' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fantasy' LIMIT 1),
    'Mythos Editions', '978-93-90123-08-0',
    'An orphaned scribe awakens an ancient botanical magic as rival kingdoms march toward the glass citadel.',
    '/images/books/book-8.svg',
    749.00, 549.00, 31, 'English', 540, 'Special Sprayed-Edge', '2026-04-01',
    4.88, 143, 590, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Embers of the Jade Dragon', 'embers-of-the-jade-dragon',
    (SELECT id FROM auth WHERE name = 'Clara Lindqvist' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fantasy' LIMIT 1),
    'Mythos Editions', '978-93-90123-21-9',
    'Two exiled sky-navigators forge an unlikely alliance above a fractured archipelago of floating monasteries.',
    '/images/books/book-21.svg',
    799.00, 579.00, 36, 'English', 496, 'Paperback', '2026-09-01',
    4.89, 91, 470, TRUE, TRUE, TRUE, TRUE
  ),
  (
    'Vows of Winter & Iron', 'vows-of-winter-and-iron',
    (SELECT id FROM auth WHERE name = 'Clara Lindqvist' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fantasy' LIMIT 1),
    'Mythos Editions', '978-93-90123-48-6',
    'In a frozen valley where blacksmiths forge runes into steel, a young apprentice guards a dangerous secret.',
    '/images/books/book-48.svg',
    699.00, 519.00, 28, 'English', 464, 'Paperback', '2026-07-20',
    4.82, 68, 360, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Lantern-Keeper''s Oath', 'the-lantern-keepers-oath',
    (SELECT id FROM auth WHERE name = 'Clara Lindqvist' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'fantasy' LIMIT 1),
    'Mythos Editions', '978-93-90123-49-3',
    'Every dusk, the wardens light silver beacons to keep the mist-beasts at bay—until one lantern goes out.',
    '/images/books/book-49.svg',
    725.00, 529.00, 34, 'English', 440, 'Hardcover', '2026-10-10',
    4.85, 57, 340, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Mastering Linear Algebra Visually', 'mastering-linear-algebra-visually',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'education' LIMIT 1),
    'Nalanda Academic', '978-93-90123-14-1',
    'Geometric intuition for vectors, eigenvalues, SVD, and neural network transformations with 200+ diagrams.',
    '/images/books/book-14.svg',
    849.00, 629.00, 3, 'English', 420, '2nd Edition', '2026-01-10',
    4.84, 59, 310, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Calculus Through Stories', 'calculus-through-stories',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'education' LIMIT 1),
    'Nalanda Academic', '978-93-90123-50-9',
    'Derivatives, integrals, and differential equations taught through orbital trajectories and real-world modeling.',
    '/images/books/book-50.svg',
    699.00, 519.00, 25, 'English', 360, 'Paperback', '2026-08-14',
    4.81, 44, 255, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Algorithmic Problem Solving', 'algorithmic-problem-solving',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'education' LIMIT 1),
    'Nalanda Academic', '978-93-90123-51-6',
    'Step-by-step mastery of dynamic programming, graph traversal, and complexity proofs with 150 solved problems.',
    '/images/books/book-51.svg',
    899.00, 669.00, 31, 'English', 480, '2nd Edition', '2026-09-29',
    4.9, 76, 410, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'How to Learn Anything Deeply', 'how-to-learn-anything-deeply',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'education' LIMIT 1),
    'Nalanda Academic', '978-93-90123-52-3',
    'Spaced repetition, active recall, mental models, and deliberate practice for lifelong learners.',
    '/images/books/book-52.svg',
    499.00, 379.00, 47, 'English', 244, 'Paperback', '2026-07-08',
    4.77, 63, 365, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Barnaby Bear''s Moonlit Bakery', 'barnaby-bears-moonlit-bakery',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'childrens-books' LIMIT 1),
    'Acorn Treehouse', '978-93-90123-13-4',
    'A heartwarming illustrated bedtime story about friendship, cinnamon buns, and sharing with forest neighbors.',
    '/images/books/book-13.svg',
    399.00, 299.00, 55, 'English', 48, 'Board Book Illustrated', '2025-12-01',
    4.95, 67, 420, FALSE, TRUE, FALSE, TRUE
  ),
  (
    'Pip the Curious Fox', 'pip-the-curious-fox',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'childrens-books' LIMIT 1),
    'Acorn Treehouse', '978-93-90123-24-0',
    'Follow little Pip across meadow streams and lantern-lit burrows as he learns why every season brings new friends.',
    '/images/books/book-24.svg',
    349.00, 269.00, 44, 'English', 40, 'Picture Hardcover', '2026-07-12',
    4.93, 55, 390, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Milo''s Starlight Telescope', 'milos-starlight-telescope',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'childrens-books' LIMIT 1),
    'Acorn Treehouse', '978-93-90123-53-0',
    'A bedtime adventure through constellations, friendly comets, and the silver moons of Jupiter.',
    '/images/books/book-53.svg',
    375.00, 289.00, 38, 'English', 44, 'Hardcover', '2026-09-07',
    4.89, 41, 270, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'The Cloud Painter''s Paintbrush', 'the-cloud-painters-paintbrush',
    (SELECT id FROM auth WHERE name = 'Hannah Brooks' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'childrens-books' LIMIT 1),
    'Acorn Treehouse', '978-93-90123-54-7',
    'Who paints the sunset skies gold and lavender? Young Tara climbs a rainbow ladder to find out.',
    '/images/books/book-54.svg',
    399.00, 299.00, 46, 'English', 52, 'Illustrated Paperback', '2026-10-02',
    4.91, 48, 310, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Glass City Chronicles Vol. 1', 'glass-city-chronicles-vol-1',
    (SELECT id FROM auth WHERE name = 'Sora Takahashi' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'comics' LIMIT 1),
    'KuroInk Studio', '978-93-90123-11-0',
    'A visually stunning graphic novel set in a vertical rain-swept metropolis where memories are traded in brass vials.',
    '/images/books/book-11.svg',
    699.00, 525.00, 26, 'English', 196, 'Full-Color Graphic Edition', '2026-05-03',
    4.9, 77, 360, TRUE, FALSE, TRUE, TRUE
  ),
  (
    'Glass City Chronicles Vol. 2', 'glass-city-chronicles-vol-2',
    (SELECT id FROM auth WHERE name = 'Sora Takahashi' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'comics' LIMIT 1),
    'KuroInk Studio', '978-93-90123-55-4',
    'The acclaimed sequel dives beneath the submerged train lines where forgotten archivists guard the city''s origins.',
    '/images/books/book-55.svg',
    749.00, 549.00, 24, 'English', 208, 'Full-Color Graphic Edition', '2026-09-20',
    4.92, 61, 340, FALSE, FALSE, TRUE, TRUE
  ),
  (
    'Neon Monsoon Anthology', 'neon-monsoon-anthology',
    (SELECT id FROM auth WHERE name = 'Sora Takahashi' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'comics' LIMIT 1),
    'KuroInk Studio', '978-93-90123-56-1',
    'Twelve short speculative graphic stories celebrating street food, rooftop gardens, and rainy night trams.',
    '/images/books/book-56.svg',
    649.00, 489.00, 29, 'English', 180, 'Paperback', '2026-08-03',
    4.84, 44, 250, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Clockwork Sparrows', 'clockwork-sparrows',
    (SELECT id FROM auth WHERE name = 'Sora Takahashi' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'comics' LIMIT 1),
    'KuroInk Studio', '978-93-90123-57-8',
    'A whimsical steampunk adventure about mechanical birds delivering secret messages across sky-bridges.',
    '/images/books/book-57.svg',
    599.00, 449.00, 33, 'English', 172, 'Hardcover', '2026-06-25',
    4.8, 39, 220, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Foundations of Discrete Thinking', 'foundations-of-discrete-thinking',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'academic-books' LIMIT 1),
    'Nalanda Academic', '978-93-90123-12-7',
    'Rigorous yet intuitive introduction to combinatorics, graph theory, logic, and algorithmic proofs for undergraduate scholars.',
    '/images/books/book-12.svg',
    999.00, 799.00, 4, 'English', 610, '3rd University Edition', '2025-08-01',
    4.58, 41, 185, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Statistical Inference & Reality', 'statistical-inference-and-reality',
    (SELECT id FROM auth WHERE name = 'Kabir Malhotra' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'academic-books' LIMIT 1),
    'Nalanda Academic', '978-93-90123-58-5',
    'Bayesian and frequentist statistical inference, causal graphs, and experimental design for researchers.',
    '/images/books/book-58.svg',
    1149.00, 899.00, 14, 'English', 540, '2nd University Edition', '2026-07-15',
    4.78, 36, 170, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Distributed Consensus Theory', 'distributed-consensus-theory',
    (SELECT id FROM auth WHERE name = 'Elena Vance' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'academic-books' LIMIT 1),
    'Nalanda Academic', '978-93-90123-59-2',
    'Formal proofs and safety invariants behind Paxos, Raft, Byzantine fault tolerance, and replicated state machines.',
    '/images/books/book-59.svg',
    1249.00, 949.00, 5, 'English', 492, 'Research Monograph', '2026-09-10',
    4.91, 49, 210, FALSE, FALSE, FALSE, TRUE
  ),
  (
    'Modern Macroeconomics Handbook', 'modern-macroeconomics-handbook',
    (SELECT id FROM auth WHERE name = 'Rohan Deshmukh' LIMIT 1),
    (SELECT id FROM cat WHERE slug = 'academic-books' LIMIT 1),
    'Nalanda Academic', '978-93-90123-60-8',
    'Monetary policy, emerging market growth, fiscal multipliers, and empirical macroeconomic modeling.',
    '/images/books/book-60.svg',
    1099.00, 849.00, 16, 'English', 520, 'Revised Edition', '2026-05-30',
    4.72, 28, 145, FALSE, FALSE, FALSE, TRUE
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.coupons (code, description, discount_type, discount_value, minimum_purchase, maximum_discount, usage_limit, per_user_limit, is_active) VALUES
  ('BOOKVERSE10', '10% off on orders above ₹499 (max ₹250)', 'percentage', 10.00, 499.00, 250.00, 1000, 3, TRUE),
  ('READMORE150', 'Flat ₹150 off on orders above ₹999', 'fixed', 150.00, 999.00, 150.00, 500, 2, TRUE),
  ('FIRSTREAD', '15% welcome discount for new readers (max ₹300)', 'percentage', 15.00, 399.00, 300.00, NULL, 1, TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.banners (title, subtitle, badge_text, image_url, button_text, button_link, is_active, display_order) VALUES
  ('Discover Your Next Favorite Book', 'Explore thousands of books across genres and find your next great read.', 'Curated Autumn Collection 2026', '/images/banners/hero-banner.svg', 'Explore Books', '/shop', TRUE, 1),
  ('Monsoon Reading Festival — Up to 30% Off', 'Use code BOOKVERSE10 for an extra 10% savings on curated bestsellers and timeless classics.', 'Limited Time Offer', '/images/banners/promo-banner.svg', 'Shop Offers', '/shop?sort=popularity', TRUE, 2)
ON CONFLICT DO NOTHING;

INSERT INTO public.testimonials (customer_name, customer_role, quote, rating, is_active, display_order) VALUES
  ('Ananya Sharma', 'Avid Reader, Bengaluru', 'BOOKVERSE feels like walking into an independent sunlit bookshop. Every hardcover arrived wrapped in craft paper without a single bent corner.', 5, TRUE, 1),
  ('Siddharth Nair', 'Software Architect, Mumbai', 'Their Technology and Science catalog is unmatched. Same-day dispatch and super clean order tracking made my team order effortless.', 5, TRUE, 2),
  ('Priya Deshpande', 'Literature Professor, Pune', 'The curated author spotlights and verified reader reviews led me to three of my favorite novels this year.', 5, TRUE, 3)
ON CONFLICT DO NOTHING;

INSERT INTO public.site_settings (key, value) VALUES
  ('announcement_bar', '{"enabled": true, "text": "Free standard delivery on orders over ₹499 • Use code BOOKVERSE10 for 10% off", "link": "/shop"}'::jsonb),
  ('promo_offer', '{"badge": "Weekend Reading Deal", "title": "Save Extra 10% on Orders Above ₹499", "description": "Apply code BOOKVERSE10 at checkout or flat ₹150 off above ₹999 with READMORE150.", "coupon_code": "BOOKVERSE10", "cta_text": "Shop Bestsellers", "cta_link": "/shop?sort=popularity"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
