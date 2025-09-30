import type { Exercise, Session, Template } from "./types"

export const mockExercises: Exercise[] = [
  // Weights A
  { id: "1", name: "Back Squat", tags: ["strength", "weights"], isFavorite: true },
  { id: "2", name: "Overhead Press", tags: ["strength", "weights"], isFavorite: true },
  { id: "3", name: "Cable Row", tags: ["strength", "weights"], isFavorite: true },
  { id: "4", name: "SkiErg", tags: ["cardio", "weights"], isFavorite: true },
  { id: "5", name: "Back Extension", tags: ["strength", "weights"], isFavorite: true },

  // Weights B
  { id: "6", name: "Deadlift", tags: ["strength", "weights"], isFavorite: true },
  { id: "7", name: "Hip Thrust", tags: ["strength", "weights"], isFavorite: true },
  { id: "8", name: "Alternating Row", tags: ["strength", "weights"], isFavorite: true },
  { id: "9", name: "Dips", tags: ["strength", "weights"], isFavorite: true },
  { id: "10", name: "Chest Press", tags: ["strength", "weights"], isFavorite: true },
  { id: "11", name: "Walking Lunge", tags: ["strength", "weights"], isFavorite: true },
  { id: "12", name: "Rowing Machine", tags: ["cardio", "weights"], isFavorite: true },

  // Calisthenics
  { id: "13", name: "Pull-up", tags: ["calisthenics"], isFavorite: true },
  { id: "14", name: "Pike Push-up", tags: ["calisthenics"], isFavorite: true },
  { id: "15", name: "Push-up", tags: ["calisthenics"], isFavorite: true },
  { id: "16", name: "L-sit", tags: ["calisthenics"], isFavorite: true },
  { id: "17", name: "Compression Drills", tags: ["calisthenics"], isFavorite: true },
  { id: "18", name: "Planche Lean", tags: ["calisthenics"], isFavorite: true },
  { id: "19", name: "Pistol Squat", tags: ["calisthenics"], isFavorite: true },
  { id: "20", name: "Dragon Squat", tags: ["calisthenics"], isFavorite: true },

  // Running
  { id: "21", name: "Run (Base)", tags: ["run"], isFavorite: true },
  { id: "22", name: "Run (Tempo)", tags: ["run"], isFavorite: true },
]

export const mockSessions: Session[] = [
  // Week 1 - Weights A (Monday)
  {
    id: "s1",
    dateISO: "2025-01-06",
    workoutType: "Weights A (Squat/Press/Row)",
    entries: [
      {
        id: "e1",
        exerciseId: "1",
        exerciseNameSnapshot: "Back Squat",
        sets: [
          { id: "set1", setNumber: 1, reps: 5, weightKg: 80, rpe: 7 },
          { id: "set2", setNumber: 2, reps: 5, weightKg: 80, rpe: 7 },
          { id: "set3", setNumber: 3, reps: 5, weightKg: 80, rpe: 8 },
        ],
      },
      {
        id: "e2",
        exerciseId: "2",
        exerciseNameSnapshot: "Overhead Press",
        sets: [
          { id: "set4", setNumber: 1, reps: 5, weightKg: 40, rpe: 6 },
          { id: "set5", setNumber: 2, reps: 5, weightKg: 40, rpe: 7 },
          { id: "set6", setNumber: 3, reps: 5, weightKg: 40, rpe: 7 },
        ],
      },
      {
        id: "e3",
        exerciseId: "3",
        exerciseNameSnapshot: "Cable Row",
        sets: [
          { id: "set7", setNumber: 1, reps: 8, weightKg: 50, rpe: 6 },
          { id: "set8", setNumber: 2, reps: 8, weightKg: 50, rpe: 7 },
          { id: "set9", setNumber: 3, reps: 8, weightKg: 50, rpe: 7 },
        ],
      },
    ],
    computed: {
      totalVolumeKg: 2400,
      totalSets: 9,
      totalDistanceKm: 0,
      totalTimeMin: 0,
      weekNumber: 2,
      monthKey: "2025-01",
    },
  },

  // Week 1 - Calisthenics Heavy (Tuesday)
  {
    id: "s2",
    dateISO: "2025-01-07",
    workoutType: "Calisthenics Heavy",
    entries: [
      {
        id: "e4",
        exerciseId: "13",
        exerciseNameSnapshot: "Pull-up",
        sets: [
          { id: "set10", setNumber: 1, reps: 8, rpe: 7 },
          { id: "set11", setNumber: 2, reps: 7, rpe: 8 },
          { id: "set12", setNumber: 3, reps: 6, rpe: 8 },
        ],
      },
      {
        id: "e5",
        exerciseId: "14",
        exerciseNameSnapshot: "Pike Push-up",
        variant: "feet elevated",
        sets: [
          { id: "set13", setNumber: 1, reps: 10, rpe: 6 },
          { id: "set14", setNumber: 2, reps: 10, rpe: 7 },
          { id: "set15", setNumber: 3, reps: 9, rpe: 8 },
        ],
      },
      {
        id: "e6",
        exerciseId: "16",
        exerciseNameSnapshot: "L-sit",
        variant: "parallettes",
        sets: [
          { id: "set16", setNumber: 1, timeMin: 0.5, rpe: 7, notes: "30 seconds" },
          { id: "set17", setNumber: 2, timeMin: 0.5, rpe: 8, notes: "30 seconds" },
          { id: "set18", setNumber: 3, timeMin: 0.42, rpe: 9, notes: "25 seconds" },
        ],
      },
    ],
    computed: {
      totalVolumeKg: 0,
      totalSets: 9,
      totalDistanceKm: 0,
      totalTimeMin: 1.42,
      weekNumber: 2,
      monthKey: "2025-01",
    },
  },

  // Week 1 - Run Base (Wednesday)
  {
    id: "s3",
    dateISO: "2025-01-08",
    workoutType: "Run Base",
    entries: [
      {
        id: "e7",
        exerciseId: "21",
        exerciseNameSnapshot: "Run (Base)",
        sets: [{ id: "set19", distanceKm: 6.5, timeMin: 42, rpe: 6, notes: "Z2 easy pace" }],
      },
    ],
    computed: {
      totalVolumeKg: 0,
      totalSets: 1,
      totalDistanceKm: 6.5,
      totalTimeMin: 42,
      weekNumber: 2,
      monthKey: "2025-01",
    },
  },

  // Week 1 - Weights B (Thursday)
  {
    id: "s4",
    dateISO: "2025-01-09",
    workoutType: "Weights B (Hinge/Thrust/Push)",
    entries: [
      {
        id: "e8",
        exerciseId: "6",
        exerciseNameSnapshot: "Deadlift",
        sets: [
          { id: "set20", setNumber: 1, reps: 5, weightKg: 100, rpe: 7 },
          { id: "set21", setNumber: 2, reps: 5, weightKg: 100, rpe: 8 },
          { id: "set22", setNumber: 3, reps: 5, weightKg: 100, rpe: 8 },
        ],
      },
      {
        id: "e9",
        exerciseId: "7",
        exerciseNameSnapshot: "Hip Thrust",
        sets: [
          { id: "set23", setNumber: 1, reps: 10, weightKg: 80, rpe: 6 },
          { id: "set24", setNumber: 2, reps: 10, weightKg: 80, rpe: 7 },
          { id: "set25", setNumber: 3, reps: 10, weightKg: 80, rpe: 7 },
        ],
      },
      {
        id: "e10",
        exerciseId: "9",
        exerciseNameSnapshot: "Dips",
        sets: [
          { id: "set26", setNumber: 1, reps: 10, rpe: 6 },
          { id: "set27", setNumber: 2, reps: 9, rpe: 7 },
          { id: "set28", setNumber: 3, reps: 8, rpe: 8 },
        ],
      },
    ],
    computed: {
      totalVolumeKg: 3900,
      totalSets: 9,
      totalDistanceKm: 0,
      totalTimeMin: 0,
      weekNumber: 2,
      monthKey: "2025-01",
    },
  },

  // Week 1 - Run Tempo (Friday)
  {
    id: "s5",
    dateISO: "2025-01-10",
    workoutType: "Run Tempo",
    entries: [
      {
        id: "e11",
        exerciseId: "22",
        exerciseNameSnapshot: "Run (Tempo)",
        sets: [{ id: "set29", distanceKm: 5, timeMin: 25.5, rpe: 8, notes: "LT pace" }],
      },
    ],
    computed: {
      totalVolumeKg: 0,
      totalSets: 1,
      totalDistanceKm: 5,
      totalTimeMin: 25.5,
      weekNumber: 2,
      monthKey: "2025-01",
    },
  },
]

export const mockTemplates: Template[] = [
  {
    id: "t1",
    name: "Weights A",
    workoutType: "Weights A (Squat/Press/Row)",
    exercises: [
      { exerciseId: "1", exerciseName: "Back Squat", defaultSets: 3, defaultReps: 5, defaultWeight: 80 },
      { exerciseId: "2", exerciseName: "Overhead Press", defaultSets: 3, defaultReps: 5, defaultWeight: 40 },
      { exerciseId: "3", exerciseName: "Cable Row", defaultSets: 3, defaultReps: 8, defaultWeight: 50 },
      { exerciseId: "4", exerciseName: "SkiErg", defaultSets: 1 },
      { exerciseId: "5", exerciseName: "Back Extension", defaultSets: 3, defaultReps: 12 },
    ],
  },
  {
    id: "t2",
    name: "Weights B",
    workoutType: "Weights B (Hinge/Thrust/Push)",
    exercises: [
      { exerciseId: "6", exerciseName: "Deadlift", defaultSets: 3, defaultReps: 5, defaultWeight: 100 },
      { exerciseId: "7", exerciseName: "Hip Thrust", defaultSets: 3, defaultReps: 10, defaultWeight: 80 },
      { exerciseId: "8", exerciseName: "Alternating Row", defaultSets: 3, defaultReps: 8, defaultWeight: 30 },
      { exerciseId: "9", exerciseName: "Dips", defaultSets: 3, defaultReps: 10 },
      { exerciseId: "10", exerciseName: "Chest Press", defaultSets: 3, defaultReps: 8, defaultWeight: 40 },
      { exerciseId: "11", exerciseName: "Walking Lunge", defaultSets: 3, defaultReps: 10, defaultWeight: 20 },
      { exerciseId: "12", exerciseName: "Rowing Machine", defaultSets: 1 },
    ],
  },
  {
    id: "t3",
    name: "Calisthenics Heavy",
    workoutType: "Calisthenics Heavy",
    exercises: [
      { exerciseId: "13", exerciseName: "Pull-up", defaultSets: 3, defaultReps: 8 },
      { exerciseId: "14", exerciseName: "Pike Push-up", variant: "feet elevated", defaultSets: 3, defaultReps: 10 },
      { exerciseId: "15", exerciseName: "Push-up", variant: "rings", defaultSets: 3, defaultReps: 12 },
      { exerciseId: "16", exerciseName: "L-sit", variant: "parallettes", defaultSets: 3 },
      { exerciseId: "17", exerciseName: "Compression Drills", defaultSets: 3, defaultReps: 10 },
      { exerciseId: "18", exerciseName: "Planche Lean", defaultSets: 3 },
      { exerciseId: "19", exerciseName: "Pistol Squat", defaultSets: 3, defaultReps: 5 },
      { exerciseId: "20", exerciseName: "Dragon Squat", defaultSets: 3, defaultReps: 5 },
    ],
  },
  {
    id: "t4",
    name: "Calisthenics Light",
    workoutType: "Calisthenics Light",
    exercises: [
      { exerciseId: "13", exerciseName: "Pull-up", defaultSets: 5, defaultReps: 3 },
      { exerciseId: "15", exerciseName: "Push-up", defaultSets: 5, defaultReps: 10 },
      { exerciseId: "16", exerciseName: "L-sit", defaultSets: 5 },
    ],
  },
  {
    id: "t5",
    name: "Run Base",
    workoutType: "Run Base",
    exercises: [{ exerciseId: "21", exerciseName: "Run (Base)", defaultSets: 1 }],
  },
  {
    id: "t6",
    name: "Run Tempo",
    workoutType: "Run Tempo",
    exercises: [{ exerciseId: "22", exerciseName: "Run (Tempo)", defaultSets: 1 }],
  },
]
