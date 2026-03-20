-- ============================================
-- LSVV Trainingsplanner - Supabase Database Setup
-- Voer dit uit in Supabase Dashboard > SQL Editor
-- ============================================

-- 1. EXERCISES tabel
CREATE TABLE IF NOT EXISTS exercises (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  naam TEXT NOT NULL,
  cat TEXT NOT NULL DEFAULT 'Warming-up',
  beschrijving TEXT DEFAULT '',
  duur INTEGER DEFAULT 10,
  spelers INTEGER DEFAULT 6,
  materiaal TEXT DEFAULT '',
  variaties JSONB DEFAULT '[]'::jsonb,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. TRAININGS tabel
CREATE TABLE IF NOT EXISTS trainings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  datum DATE,
  team TEXT DEFAULT 'MO13',
  thema TEXT DEFAULT '',
  oefeningen JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. SEASON BLOCKS tabel
CREATE TABLE IF NOT EXISTS season_blocks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  theme TEXT NOT NULL,
  start_week INTEGER DEFAULT 1,
  end_week INTEGER DEFAULT 6,
  team TEXT DEFAULT 'Beide',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. ROW LEVEL SECURITY (RLS) aanzetten
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE trainings ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_blocks ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies - gebruikers zien alleen hun eigen data

-- Exercises
CREATE POLICY "Users can view own exercises" ON exercises
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exercises" ON exercises
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own exercises" ON exercises
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own exercises" ON exercises
  FOR DELETE USING (auth.uid() = user_id);

-- Trainings
CREATE POLICY "Users can view own trainings" ON trainings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trainings" ON trainings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trainings" ON trainings
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trainings" ON trainings
  FOR DELETE USING (auth.uid() = user_id);

-- Season Blocks
CREATE POLICY "Users can view own season_blocks" ON season_blocks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own season_blocks" ON season_blocks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own season_blocks" ON season_blocks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own season_blocks" ON season_blocks
  FOR DELETE USING (auth.uid() = user_id);

-- 6. Indexes voor snelheid
CREATE INDEX IF NOT EXISTS idx_exercises_user ON exercises(user_id);
CREATE INDEX IF NOT EXISTS idx_trainings_user ON trainings(user_id);
CREATE INDEX IF NOT EXISTS idx_season_blocks_user ON season_blocks(user_id);
