import { DEFAULT_EXERCISES, STORAGE_KEY } from "./constants.js";

export function idFor(a, b) {
  return `${a}x${b}`;
}

export function createExercise(a, b, skip, priority) {
  return {
    exercise_id: idFor(a, b),
    factor_a: a,
    factor_b: b,
    display_exercise: `${a} × ${b}`,
    practice_count: 0,
    success_count: 0,
    mistake_count: 0,
    wrong_tap_count: 0,
    hint_count: 0,
    mastery_level: "new",
    last_practiced_at: "",
    last_result: "",
    skip,
    priority,
  };
}

export function loadStore() {
  let parsed = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    parsed = raw ? JSON.parse(raw) : null;
  } catch (_err) {
    parsed = null;
  }

  const byId = {};
  for (const [a, b, skip, priority] of DEFAULT_EXERCISES) {
    const id = idFor(a, b);
    byId[id] = createExercise(a, b, skip, priority);
    if (parsed?.exercises?.[id]) {
      byId[id] = { ...byId[id], ...parsed.exercises[id] };
    }
  }

  return { version: 1, exercises: byId };
}

export function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}
