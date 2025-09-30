-- Exercise Log Database Schema for Supabase (PostgreSQL)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum for workout types
CREATE TYPE workout_type AS ENUM (
  'Weights A (Squat/Press/Row)',
  'Weights B (Hinge/Thrust/Push)',
  'Calisthenics Heavy',
  'Calisthenics Light',
  'Run Base',
  'Run Tempo',
  'Other'
);

-- Exercises table
CREATE TABLE exercises (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  tags TEXT[], -- PostgreSQL array for tags
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date_iso DATE NOT NULL,
  workout_type workout_type NOT NULL,
  -- Computed fields
  total_volume_kg INTEGER DEFAULT 0,
  total_sets INTEGER DEFAULT 0,
  total_distance_km DECIMAL(10,2) DEFAULT 0,
  total_time_min INTEGER DEFAULT 0,
  week_number INTEGER,
  month_key VARCHAR(7), -- Format: YYYY-MM
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Session entries table (exercises within a session)
CREATE TABLE session_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id),
  exercise_name_snapshot VARCHAR(255) NOT NULL, -- Snapshot of exercise name at time of workout
  variant VARCHAR(255), -- Optional exercise variant
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sets table (individual sets within session entries)
CREATE TABLE sets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_entry_id UUID REFERENCES session_entries(id) ON DELETE CASCADE,
  set_number INTEGER,
  reps INTEGER,
  weight_kg DECIMAL(6,2),
  rpe INTEGER, -- Rate of Perceived Exertion (1-10)
  distance_km DECIMAL(10,2),
  time_min INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates table
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  workout_type workout_type NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Template entries table (exercises in templates)
CREATE TABLE template_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID REFERENCES templates(id) ON DELETE CASCADE,
  exercise_id UUID REFERENCES exercises(id),
  exercise_name_snapshot VARCHAR(255) NOT NULL,
  variant VARCHAR(255),
  target_sets INTEGER,
  target_reps INTEGER,
  target_weight_kg DECIMAL(6,2),
  target_rpe INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX idx_sessions_date ON sessions(date_iso);
CREATE INDEX idx_sessions_workout_type ON sessions(workout_type);
CREATE INDEX idx_sessions_month_key ON sessions(month_key);
CREATE INDEX idx_session_entries_session_id ON session_entries(session_id);
CREATE INDEX idx_session_entries_exercise_id ON session_entries(exercise_id);
CREATE INDEX idx_sets_session_entry_id ON sets(session_entry_id);
CREATE INDEX idx_template_entries_template_id ON template_entries(template_id);
CREATE INDEX idx_exercises_name ON exercises(name);
CREATE INDEX idx_exercises_is_favorite ON exercises(is_favorite);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_session_entries_updated_at BEFORE UPDATE ON session_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sets_updated_at BEFORE UPDATE ON sets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_template_entries_updated_at BEFORE UPDATE ON template_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS (Row Level Security) policies will be added based on authentication needs
-- For now, we'll enable RLS but allow all operations (you can restrict later)
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE template_entries ENABLE ROW LEVEL SECURITY;

-- Temporary policies to allow all operations (replace with user-specific policies later)
CREATE POLICY "Allow all on exercises" ON exercises FOR ALL USING (true);
CREATE POLICY "Allow all on sessions" ON sessions FOR ALL USING (true);
CREATE POLICY "Allow all on session_entries" ON session_entries FOR ALL USING (true);
CREATE POLICY "Allow all on sets" ON sets FOR ALL USING (true);
CREATE POLICY "Allow all on templates" ON templates FOR ALL USING (true);
CREATE POLICY "Allow all on template_entries" ON template_entries FOR ALL USING (true);