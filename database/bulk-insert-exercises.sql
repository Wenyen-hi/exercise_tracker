-- ========================================
-- BULK INSERT STATEMENTS FOR EXERCISE LOG
-- ========================================
-- 
-- INSTRUCTIONS:
-- 1. First run the schema.sql in your Supabase SQL Editor
-- 2. Then run this file to populate your database with exercises
--
-- This includes all your exercises: Push-ups, Deadlifts, and more!
-- ========================================

-- Insert all exercises from mock data
INSERT INTO exercises (id, name, tags, is_favorite, created_at, updated_at) VALUES
-- Weights A Exercises
('00000000-0000-0000-0000-000000000001', 'Back Squat', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000002', 'Overhead Press', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000003', 'Cable Row', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000004', 'SkiErg', ARRAY['cardio', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000005', 'Back Extension', ARRAY['strength', 'weights'], true, NOW(), NOW()),

-- Weights B Exercises (including your DEADLIFT!)
('00000000-0000-0000-0000-000000000006', 'Deadlift', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000007', 'Hip Thrust', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000008', 'Alternating Row', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000009', 'Dips', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000010', 'Chest Press', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000011', 'Walking Lunge', ARRAY['strength', 'weights'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000012', 'Rowing Machine', ARRAY['cardio', 'weights'], true, NOW(), NOW()),

-- Calisthenics Exercises (including your PUSH-UPS!)
('00000000-0000-0000-0000-000000000013', 'Pull-up', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000014', 'Pike Push-up', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000015', 'Push-up', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000016', 'L-sit', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000017', 'Compression Drills', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000018', 'Planche Lean', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000019', 'Pistol Squat', ARRAY['calisthenics'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000020', 'Dragon Squat', ARRAY['calisthenics'], true, NOW(), NOW()),

-- Running Exercises
('00000000-0000-0000-0000-000000000021', 'Run (Base)', ARRAY['run'], true, NOW(), NOW()),
('00000000-0000-0000-0000-000000000022', 'Run (Tempo)', ARRAY['run'], true, NOW(), NOW());

-- ========================================
-- SAMPLE TEMPLATES (Optional - uncomment if you want them)
-- ========================================

-- INSERT INTO templates (id, name, workout_type, description, created_at, updated_at) VALUES
-- ('10000000-0000-0000-0000-000000000001', 'Weights A - Beginner', 'Weights A (Squat/Press/Row)', 'Basic strength template focusing on squats, pressing, and rowing movements', NOW(), NOW()),
-- ('10000000-0000-0000-0000-000000000002', 'Weights B - Beginner', 'Weights B (Hinge/Thrust/Push)', 'Basic template with deadlifts, hip thrusts, and pushing movements', NOW(), NOW()),
-- ('10000000-0000-0000-0000-000000000003', 'Calisthenics - Heavy', 'Calisthenics Heavy', 'Focused strength work with bodyweight exercises', NOW(), NOW()),
-- ('10000000-0000-0000-0000-000000000004', 'Calisthenics - Light', 'Calisthenics Light', 'Light bodyweight movement and mobility', NOW(), NOW());

-- ========================================
-- VERIFICATION QUERIES
-- ========================================
-- Run these after inserting to verify everything worked:

-- Check all exercises were inserted
-- SELECT name, tags, is_favorite FROM exercises ORDER BY name;

-- Count exercises by category
-- SELECT 
--   CASE 
--     WHEN 'weights' = ANY(tags) THEN 'Weights'
--     WHEN 'calisthenics' = ANY(tags) THEN 'Calisthenics' 
--     WHEN 'run' = ANY(tags) THEN 'Running'
--     ELSE 'Other'
--   END as category,
--   COUNT(*) as count
-- FROM exercises 
-- GROUP BY category 
-- ORDER BY category;

-- Find your specific exercises
-- SELECT * FROM exercises WHERE name IN ('Push-up', 'Pike Push-up', 'Deadlift');