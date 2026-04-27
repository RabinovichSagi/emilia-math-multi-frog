# Frog Jump Multiplication Game - Final PRD (MVP)

## 1. Product Summary
A smartphone-first educational web game for 3rd-grade children that teaches multiplication as repeated equal jumps. A yellow frog jumps upward across numbered green leaves on a calm pastel-blue pond.

Core concept:
- Multiplication is repeated equal jumps.
- Example: `6 × 4` is `6` jumps of `4`.
- Skip-count path: `4 → 8 → 12 → 16 → 20 → 24`.

## 2. Audience
- Primary: 3rd-grade child learning multiplication.
- Secondary: parent monitoring practice progress.

## 3. Language and Tone
- All child-facing text is Hebrew.
- Warm, encouraging, calm tone.
- No harsh wording (no "wrong", "error", "failed" phrasing for child).

## 4. Multiplication Meaning Consistency
For MVP, interpretation is fixed and never reversed:
- `a × b` means `a` jumps of `b`.
- Example: `6 × 4 = 6 קפיצות של 4`.

The UI always shows both:
- Exercise expression (`6 × 4`)
- Meaning sentence in Hebrew (`6 קפיצות של 4`)

## 5. Core Gameplay
1. Start round with one exercise.
2. Show frog near bottom (`0`) and numbered leaves above.
3. Child taps leaves.
4. Correct tap:
   - Frog jumps to leaf.
   - Progress text updates.
   - Positive Hebrew micro-feedback.
5. Incorrect tap:
   - Leaf flashes red briefly.
   - Frog stays.
   - Gentle Hebrew hint shown.
6. Completion:
   - Celebration + path recap + final multiplication sentence.
   - Buttons:
     - `תרגיל חדש`
     - `שתפי תוצאות עם אבא`

## 6. Screen Layout (Portrait Mobile)
- Top: target area (`עזרי לצפרדע לפתור:` + expression + meaning).
- Feedback/progress area: dynamic jump statement.
- Main area: vertical scroll pond with spaced leaves.
- Completion area appears at end of round.

## 7. Visual Direction
- Calm pastel style.
- Background: pastel blue pond.
- Leaves: pastel green rounded squares with large white numbers.
- Frog: yellow circle with smooth jump/bounce feel.
- Comfortable touch targets for small hands.

## 8. Progress Text Rules (Hebrew)
For `6 × 4`:
- Start: `עוד לא קפצנו. 0 קפיצות של 4 = 0`
- After 1 jump: `קפיצה אחת של 4 = 4`
- After n jumps: `n קפיצות של 4 = total`
- End includes:
  - `6 קפיצות של 4 = 24`
  - `6 × 4 = 24`

## 9. Hint Progression
Hints are specific and escalate by wrong attempts on current step:
1. Gentle: `כמעט! נסי להוסיף עוד 4.`
2. More direct: `אנחנו על 8. הקפיצה הבאה היא 8 + 4.`
3. Direct target: `חפשי את העלה עם המספר 12.`

(Values adapt to the active exercise and current frog position.)

## 10. Exercise Generation and Distractors
For each round:
- Correct path values are multiples of jump size up to `a × b`.
- Leaves include correct next options plus nearby numeric distractors.
- Distractors are close values (not random unrelated numbers).

## 11. Difficulty Progression
Initial emphasis order:
1. ×2
2. ×5
3. ×10
4. ×3
5. ×4
6. ×6
7. ×8
8. ×9
9. ×7

Recommended starter set includes:
- `2 × 2, 3 × 2, 4 × 2, 5 × 2`
- `2 × 5, 3 × 5, 4 × 5, 5 × 5`
- `2 × 10, 3 × 10, 4 × 10, 5 × 10`
- `3 × 3, 4 × 3, 5 × 3`

## 12. Storage (Final Requirement)
Google Sheet integration is removed.

Use browser localStorage only.
- Load exercise state on app open/refresh.
- Persist updates after completed exercises (and allowed to persist during round events).

Stored fields per exercise:
- `exercise_id`
- `factor_a`
- `factor_b`
- `display_exercise`
- `practice_count`
- `success_count`
- `mistake_count`
- `wrong_tap_count`
- `hint_count`
- `mastery_level` (`new|learning|improving|strong`)
- `last_practiced_at`
- `last_result`
- `skip`
- `priority`

## 13. Counting Rules
- `practice_count`: +1 when full round is completed.
- `success_count`: +1 if round completed with low help (MVP: mistakes <= 1 and hints <= 1).
- `mistake_count`: +1 for each incorrect leaf tap.
- `wrong_tap_count`: +1 for each incorrect leaf tap (can overlap with `mistake_count` in MVP).
- `hint_count`: +1 whenever a hint is shown.

## 14. Spaced Repetition Selection
Selection is not uniform random.

Pick only non-skipped exercises and prioritize:
1. Low mastery / new
2. Low practice count
3. Recent mistakes / weak performance
4. Not practiced recently
5. Some variety

Target distribution:
- 60% weak/new
- 30% improving
- 10% strong review

Avoid repeating the exact same exercise too many rounds in a row unless needed.

## 15. Session and Sharing
Session = from app load/refresh until page leaves.

At round completion, update per-session practiced summary.
If same exercise appears multiple times in session, aggregate hidden count into one line.

Share button behavior (`שתפי תוצאות עם אבא`):
- Android-focused.
- Use native share (`navigator.share`) when available so WhatsApp can be chosen.
- If unavailable/fails, show text and allow copy.

Shared Hebrew report format:
- Positive intro and outro.
- One line per practiced exercise:
  - `6 × 4 (2)`
- Number in parentheses is included without labeling it as mistakes/wrong taps.

## 16. Completion Copy
Example:
- `כל הכבוד!`
- `קפצת כך: 4 → 8 → 12 → 16 → 20 → 24`
- `עשית 6 קפיצות של 4.`
- `לכן: 6 × 4 = 24`

Buttons:
- `תרגיל חדש`
- `שתפי תוצאות עם אבא`

## 17. MVP Acceptance Criteria
1. Child can play without long instructions.
2. Frog starts near bottom and moves upward on correct taps.
3. Child-facing text and hints are Hebrew.
4. Exercise and its meaning are always shown together.
5. `a × b` is consistently interpreted as `a` jumps of `b`.
6. Progress text updates each correct jump.
7. Wrong tap flashes red and gives gentle hint.
8. Local storage state loads on refresh and updates during play.
9. Spaced repetition chooses next exercise (not uniform random).
10. Skipped exercises are excluded.
11. `wrong_tap_count` persists per exercise.
12. End screen shows `תרגיל חדש` and `שתפי תוצאות עם אבא`.
13. Share text includes all exercises from current session with `(number)` per line.
14. Share flow supports Android native sharing and copy fallback.
