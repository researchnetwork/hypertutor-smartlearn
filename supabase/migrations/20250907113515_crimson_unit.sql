/*
  # Seed HyperTutor with sample data

  1. Sample Data
    - 3 subjects: Biology, Physics, History
    - 3 lessons: Human Heart, Solar System, Pyramids of Giza
    - 3 quizzes with multiple choice questions
    - Sample badge definitions
*/

-- Insert subjects
INSERT INTO subjects (name, description, color, icon) VALUES
  ('Biology', 'Explore the fascinating world of living organisms, from microscopic cells to complex ecosystems.', '#10B981', 'microscope'),
  ('Physics', 'Discover the fundamental laws that govern our universe, from quantum mechanics to astrophysics.', '#3B82F6', 'atom'),
  ('History', 'Journey through time and explore the events, cultures, and civilizations that shaped our world.', '#F59E0B', 'clock');

-- Insert lessons
INSERT INTO lessons (subject_id, title, description, ai_explanation, model_3d_url, video_url, difficulty, duration_minutes) VALUES
  (
    (SELECT id FROM subjects WHERE name = 'Biology'),
    'The Human Heart',
    'Learn about the structure and function of the human heart, the vital organ that pumps blood throughout your body.',
    'The human heart is a remarkable four-chambered muscular organ that serves as the body''s central pump. Located in the chest between the lungs, it consists of two upper chambers called atria and two lower chambers called ventricles. The right side pumps deoxygenated blood to the lungs, while the left side pumps oxygen-rich blood to the rest of the body. The heart''s electrical conduction system coordinates its rhythmic contractions, beating approximately 100,000 times per day and pumping about 2,000 gallons of blood.',
    'https://sketchfab.com/models/embed-placeholder-heart',
    'https://www.youtube.com/embed/H04d3rJCLCE',
    'beginner',
    15
  ),
  (
    (SELECT id FROM subjects WHERE name = 'Physics'),
    'The Solar System',
    'Explore our cosmic neighborhood and learn about the planets, moons, and other celestial bodies that orbit our Sun.',
    'Our solar system is a gravitationally bound collection of celestial bodies orbiting our central star, the Sun. It consists of eight planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune. The inner four planets are rocky terrestrial worlds, while the outer four are gas and ice giants. The system also includes numerous moons, asteroids in the asteroid belt, comets from the Kuiper Belt and Oort Cloud, and countless smaller objects. Formed about 4.6 billion years ago from a collapsing nebula, our solar system spans roughly 100,000 astronomical units in diameter.',
    'https://sketchfab.com/models/embed-placeholder-solar-system',
    'https://www.youtube.com/embed/libKVRa01L8',
    'intermediate',
    20
  ),
  (
    (SELECT id FROM subjects WHERE name = 'History'),
    'Pyramids of Giza',
    'Discover the ancient wonders of Egypt and learn about the construction and purpose of these magnificent monuments.',
    'The Pyramids of Giza represent one of humanity''s greatest architectural achievements, built during Egypt''s Fourth Dynasty (c. 2580-2510 BCE). The complex includes three main pyramids: the Great Pyramid of Khufu (originally 146.5 meters tall), the Pyramid of Khafre, and the smaller Pyramid of Menkaure. These monuments served as elaborate tombs for pharaohs, designed to ensure their successful journey to the afterlife. Built using millions of limestone and granite blocks, some weighing up to 15 tons, the pyramids demonstrate sophisticated engineering, mathematics, and organizational skills that continue to amaze researchers today.',
    'https://sketchfab.com/models/embed-placeholder-pyramids',
    'https://www.youtube.com/embed/l5is16A8i8Q',
    'beginner',
    18
  );

-- Insert quizzes
INSERT INTO quizzes (lesson_id, question, options, correct_answer, explanation) VALUES
  (
    (SELECT id FROM lessons WHERE title = 'The Human Heart'),
    'What pumps blood throughout the human body?',
    '["Heart", "Lungs", "Brain", "Liver"]'::json,
    0,
    'The heart is a muscular organ that pumps blood throughout the body via the circulatory system, supplying oxygen and nutrients to tissues.'
  ),
  (
    (SELECT id FROM lessons WHERE title = 'The Human Heart'),
    'How many chambers does the human heart have?',
    '["2", "3", "4", "5"]'::json,
    2,
    'The human heart has four chambers: two atria (upper chambers) and two ventricles (lower chambers).'
  ),
  (
    (SELECT id FROM lessons WHERE title = 'The Solar System'),
    'Which planet is known as the Red Planet?',
    '["Venus", "Mars", "Jupiter", "Mercury"]'::json,
    1,
    'Mars is called the Red Planet because of iron oxide (rust) on its surface, which gives it a reddish appearance.'
  ),
  (
    (SELECT id FROM lessons WHERE title = 'The Solar System'),
    'Which is the largest planet in our solar system?',
    '["Saturn", "Neptune", "Jupiter", "Uranus"]'::json,
    2,
    'Jupiter is the largest planet in our solar system, with a mass greater than all other planets combined.'
  ),
  (
    (SELECT id FROM lessons WHERE title = 'Pyramids of Giza'),
    'In which country are the Pyramids of Giza located?',
    '["Mexico", "Egypt", "Greece", "India"]'::json,
    1,
    'The Pyramids of Giza are located in Egypt, near the modern city of Cairo on the Giza plateau.'
  ),
  (
    (SELECT id FROM lessons WHERE title = 'Pyramids of Giza'),
    'Which pharaoh was the Great Pyramid built for?',
    '["Khafre", "Khufu", "Menkaure", "Ramesses II"]'::json,
    1,
    'The Great Pyramid of Giza was built as a tomb for Pharaoh Khufu (also known as Cheops) around 2580-2560 BCE.'
  );