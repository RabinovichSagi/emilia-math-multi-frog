import { weightedPick } from "./utils.js";

function bucketForMastery(mastery) {
  if (mastery === "new" || mastery === "learning") {
    return "weak";
  }
  if (mastery === "improving") {
    return "mid";
  }
  return "strong";
}

function recencyHours(exercise) {
  if (!exercise.last_practiced_at) {
    return 72;
  }
  const stamp = Date.parse(exercise.last_practiced_at);
  if (Number.isNaN(stamp)) {
    return 72;
  }
  return Math.max(0, (Date.now() - stamp) / 36e5);
}

export function masteryFor(exercise) {
  if (exercise.practice_count < 2) {
    return "new";
  }

  const successRate = exercise.success_count / Math.max(1, exercise.practice_count);
  const supportRate = (exercise.mistake_count + exercise.hint_count) / Math.max(1, exercise.practice_count * exercise.factor_a);

  if (exercise.practice_count >= 5 && successRate >= 0.85 && supportRate < 0.35) {
    return "strong";
  }
  if (successRate >= 0.65) {
    return "improving";
  }
  return "learning";
}

export function pickNextExercise(store, recentExerciseIds) {
  const candidates = Object.values(store.exercises).filter((exercise) => !exercise.skip);
  if (candidates.length === 0) {
    throw new Error("NO_AVAILABLE_EXERCISES");
  }

  const grouped = { weak: [], mid: [], strong: [] };
  for (const exercise of candidates) {
    grouped[bucketForMastery(exercise.mastery_level)].push(exercise);
  }

  const buckets = [];
  if (grouped.weak.length) {
    buckets.push({ name: "weak", chance: 0.6 });
  }
  if (grouped.mid.length) {
    buckets.push({ name: "mid", chance: 0.3 });
  }
  if (grouped.strong.length) {
    buckets.push({ name: "strong", chance: 0.1 });
  }

  const targetBucket = weightedPick(buckets, (entry) => entry.chance).name;

  return weightedPick(grouped[targetBucket], (exercise) => {
    const masteryFactor = {
      new: 4,
      learning: 3,
      improving: 1.8,
      strong: 1,
    }[exercise.mastery_level] || 1;

    const practiceFactor = 1 + Math.max(0, 6 - exercise.practice_count) * 0.35;
    const weaknessFactor =
      1 + Math.min(2, (exercise.mistake_count + exercise.wrong_tap_count + exercise.hint_count) / ((exercise.practice_count + 1) * 5));
    const ageFactor = 1 + Math.min(2, recencyHours(exercise) / 96);
    const priorityFactor = {
      high: 1.35,
      medium: 1,
      low: 0.85,
    }[exercise.priority] || 1;

    let repeatPenalty = 1;
    const last = recentExerciseIds[recentExerciseIds.length - 1];
    const beforeLast = recentExerciseIds[recentExerciseIds.length - 2];
    if (exercise.exercise_id === last) {
      repeatPenalty = exercise.mastery_level === "new" ? 0.6 : 0.3;
    } else if (exercise.exercise_id === beforeLast) {
      repeatPenalty = 0.7;
    }

    return masteryFactor * practiceFactor * weaknessFactor * ageFactor * priorityFactor * repeatPenalty;
  });
}
