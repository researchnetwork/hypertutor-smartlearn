/*
  # HyperTutor Database Schema

  1. New Tables
    - `profiles` - User profiles with additional learning data
      - `id` (uuid, references auth.users)
      - `name` (text)
      - `avatar_url` (text, optional)
      - `streak_count` (integer, default 0)
      - `total_score` (integer, default 0)
      - `subscription_status` (text, default 'free')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `subjects` - Learning subjects
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `color` (text, for UI theming)
      - `icon` (text, icon name)
      - `created_at` (timestamp)
    
    - `lessons` - Individual lessons within subjects
      - `id` (uuid, primary key)
      - `subject_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text)
      - `ai_explanation` (text)
      - `model_3d_url` (text, Sketchfab iframe URL)
      - `video_url` (text, YouTube URL)
      - `difficulty` (text: beginner, intermediate, advanced)
      - `duration_minutes` (integer)
      - `created_at` (timestamp)
    
    - `quizzes` - Quiz questions for lessons
      - `id` (uuid, primary key)
      - `lesson_id` (uuid, foreign key)
      - `question` (text)
      - `options` (json array)
      - `correct_answer` (integer, index of correct option)
      - `explanation` (text)
      - `created_at` (timestamp)
    
    - `user_progress` - Track user progress through lessons
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `lesson_id` (uuid, foreign key)
      - `status` (text: not_started, in_progress, completed)
      - `score` (integer, quiz score percentage)
      - `completed_at` (timestamp, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `badges` - User-earned badges
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `title` (text)
      - `description` (text)
      - `icon` (text, icon name)
      - `color` (text, badge color)
      - `earned_on` (timestamp)
      - `lesson_id` (uuid, optional foreign key)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for public read access to subjects and lessons
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  avatar_url text,
  streak_count integer DEFAULT 0,
  total_score integer DEFAULT 0,
  subscription_status text DEFAULT 'free',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  color text DEFAULT '#3B82F6',
  icon text DEFAULT 'book',
  created_at timestamptz DEFAULT now()
);

-- Create lessons table
CREATE TABLE IF NOT EXISTS lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid REFERENCES subjects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  ai_explanation text NOT NULL,
  model_3d_url text,
  video_url text,
  difficulty text DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  duration_minutes integer DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  question text NOT NULL,
  options json NOT NULL,
  correct_answer integer NOT NULL,
  explanation text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create user_progress table
CREATE TABLE IF NOT EXISTS user_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES lessons(id) ON DELETE CASCADE,
  status text DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  score integer DEFAULT 0,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  icon text DEFAULT 'star',
  color text DEFAULT '#10B981',
  earned_on timestamptz DEFAULT now(),
  lesson_id uuid REFERENCES lessons(id) ON DELETE SET NULL
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Subjects policies (public read)
CREATE POLICY "Anyone can read subjects"
  ON subjects FOR SELECT
  TO anon, authenticated
  USING (true);

-- Lessons policies (public read)
CREATE POLICY "Anyone can read lessons"
  ON lessons FOR SELECT
  TO anon, authenticated
  USING (true);

-- Quizzes policies (public read)
CREATE POLICY "Anyone can read quizzes"
  ON quizzes FOR SELECT
  TO anon, authenticated
  USING (true);

-- User progress policies
CREATE POLICY "Users can read own progress"
  ON user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own progress"
  ON user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own progress"
  ON user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Badges policies
CREATE POLICY "Users can read own badges"
  ON badges FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own badges"
  ON badges FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);