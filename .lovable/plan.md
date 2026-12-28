# 21-Day English Learning Challenge

## Goal
Create a guided English course for mixed-age beginners: simple, age-neutral examples, optional harder practice, and Pip as a supportive teacher. Use short activities inspired by game-style language learning, while keeping Anime Wonderlands’ own pastel look, logo, voice and copy.

The user chose a daily pace: the next lesson requires both completion of the previous lesson and the next calendar day. This is a habit-building course, not a promise of fluency in 21 days.

## Scope
- Add a dedicated 21-Day English Power Challenge page and an entry from Home and Learn English. On Home, use “START 21-DAY ENGLISH CHALLENGE” on the left and keep the original logo on the right without changing its proportions.
- Keep the existing five-level practice map and its earned progress separate and intact.
- Use the newest uploaded HTML, Anime Wonderlands (4), as the challenge topic source; do not import it wholesale. Avatar, board-paper, textbook, policy, teacher/mentor/admin, commerce and broader AI Learning Hub work remain separate phases of the master brief, not part of this challenge implementation approval.
- Keep Hindi and Marathi explanations, with the existing draft-review notice.
- Use account sign-in for challenge enrolment, reliable calendar gating and cross-device saving. Visitors can preview the curriculum before signing in.

## Daily learning experience
Each day takes approximately 10–15 minutes, plus optional extra practice.

1. **Learn with Pip:** show the daily objective, 4–6 useful words or phrases, two sentence patterns and a short worked example. Offer replay and Hindi/Marathi help.
2. **Guided practice:** 8–12 short activities across listening, multiple choice, sentence building, typing and speaking. Do not introduce words without first teaching them.
3. **Correction:** show the right answer and a simple explanation; ask the learner to correct missed items before finishing.
4. **Recall:** revisit material from earlier lessons, including roughly 1, 3 and 7 lessons earlier where available.
5. **Daily checkpoint:** three short checks that demonstrate the day’s objective. Offer hints and retries rather than an unexplained failure.
6. **Finish:** show stars, XP, what was learned, a real-life practice suggestion and the next lesson’s opening date.

Offer optional stretch activities without making them necessary for completion. Real-life tasks encourage practice but do not require uploading recordings or private information.

## Approved topic source and lesson review
The owner selected the newest HTML topic sequence. Preserve these exact titles and their order; this replaces the earlier proposed curriculum.

The uploaded HTML defines the 21 titles, but generates lessons when opened and falls back to four reused basic lessons. It does not provide 21 fixed lesson scripts to preserve. Prepare the missing material as clearly labelled drafts, not as already-approved original content.

| Day | Exact topic title |
| --- | --- |
| 1 | Greetings |
| 2 | Introducing myself |
| 3 | My family |
| 4 | Colours |
| 5 | Numbers 1 to 20 |
| 6 | Days and months |
| 7 | Week 1 review |
| 8 | Food I like |
| 9 | Fruits and vegetables |
| 10 | Animals |
| 11 | My body |
| 12 | Clothes |
| 13 | At school |
| 14 | Week 2 review |
| 15 | My home |
| 16 | Weather |
| 17 | My daily routine |
| 18 | Places in town |
| 19 | Hobbies and games |
| 20 | Asking questions |
| 21 | Final speaking test |

For each day, prepare an objective, vocabulary, sentence patterns, worked example, instructions, listening and speaking practice, sentence-building activities, real-life task, checkpoint, expected answers, accepted alternatives, hints and English/Hindi/Marathi explanations. Use age-neutral examples; school activities must also make sense to adult beginners. Review days cover only previously taught material. Day 21 includes a typed equivalent for learners unable to use the microphone.

**Content approval gate:** present the complete 21-day draft for the owner's review before adding its lesson material to the learner-facing website. Make only requested revisions; do not silently substitute new topics or publish generated questions. Framework, calendar rules and progress work can proceed independently after implementation approval. AI remains a helper, not the source of unreviewed compulsory lessons.

## Calendar unlocking
- Day 1 opens when the learner enrols.
- Save one challenge timezone at enrolment, initially the device’s timezone; display it clearly and keep it unchanged across devices.
- Day N+1 opens at midnight following the calendar date on which Day N was completed, in that saved timezone.
- It is a calendar-day rule, not a 24-hour countdown: completing at 10 p.m. opens the next day at midnight.
- Missing a day does not erase progress or skip lessons. Complete the current day, then wait until the next calendar day.
- Replaying completed days and practising weak answers remain available while waiting.
- Use server time and recheck eligibility when opening and completing a lesson. Changing the device clock must not unlock it.
- Show distinct states: ready, in progress, complete, waiting until a date, and locked behind an unfinished lesson.

## Completion and rewards
- A day completes only when all required activities and its checkpoint have been answered correctly, including corrected retries.
- A microphone skip leads to an equivalent typed or sentence-building check; it does not silently count as mastery.
- Recognition failures, denied permissions and AI outages do not deduct hearts or block access to a non-microphone alternative.
- Keep five hearts and the existing stars rule: zero mistakes earns three stars, one or two earns two, more earns one. XP follows 10 + 5 × stars.
- If hearts run out, offer a guided retry; do not award completion until the required answers are resolved.
- Grant challenge XP once per day’s first completion. Replays can improve best stars but do not repeatedly grant completion XP.
- Keep challenge totals separate from the existing level totals and display both clearly on My Dashboard.
- Save in-progress work so reloads and device changes do not erase the day’s activity state. Preserve the first completion date when replaying.

## Pip’s teaching assistant
- Reuse the existing Ask Pip direction, adding lesson-aware examples, explanation and short guided conversations.
- Provide “Explain this”, “Hear again” and “Try a simpler example” controls.
- Check fixed-answer activities deterministically, including explicit accepted alternatives and word order.
- Use AI for explanations and feedback on open-ended practice; never let an AI failure change fixed answer keys or calendar eligibility.
- Display what the microphone heard and allow editing or typing before checking.
- Ignore microphone and AI responses belonging to an old question or a closed lesson.
- Keep original input and clear error messages on AI failure; offer the authored hint and correction immediately.
- Label AI help and advise against entering personal details. Do not save raw audio or full AI conversations as challenge progress.
- Retain the current tutor model; use the supported Lovable AI Gateway SDK and structured replies. AI usage consumes the workspace’s running credits; core lessons remain usable without it.

## Build order and technical details
1. Prepare the complete lesson draft using the approved 21 topic titles and obtain owner approval before adding lesson material to the app. In parallel, implement the lesson structure and pure answer-validation, reward and calendar functions with tests. After content approval, add and validate the reviewed lessons.
2. Before designing the storage migration, inspect the live schema, access policies and grants; do not infer them from generated types. Add only challenge-specific storage needed for enrolment/timezone, current activity state, completion dates, best stars and earned XP. Keep existing learner progress untouched.
3. Use Lovable Cloud for durable challenge progress. Add authenticated server functions for enrolment, loading, answer submission and completion. Verify ownership, day eligibility and required answer state on the server. Use transactional, idempotent completion so simultaneous requests cannot award XP twice.
4. Add the challenge overview and a separate challenge lesson player, reusing visual and speech helpers without changing legacy-level scoring. Add account-scoped loading, pending and failed-save states; show “saved” only after confirmation.
5. Add lesson-aware Pip feedback through existing server-side tutor calls. Follow the SDK setup/type-generation guidance if these calls change; avoid automatic duplicate inference.
6. Add Home/Learn entry points and dashboard challenge totals. Keep existing books, links and unrelated pages unchanged.
7. Run automated rule tests and browser checks, fix findings, and record any limitation that needs real-device testing.

Calendar unlocking is checked on requests; no scheduled job or background polling is needed. New challenge data is account-owned and never publicly readable. If the connection is unavailable, retain the learner’s visible answer, explain that saving is pending, and do not claim completion was stored or unlock the next lesson.

## Acceptance checks
- Confirm all 21 topic titles and their order exactly match the newest HTML, and all added lesson material has owner approval. Validate every day’s answer keys, distractors, word banks, accepted responses and review references.
- Complete all 21 days through browser automation with a controlled test clock; no production bypass or test-only unlock URL.
- Verify the next day stays locked on the completion date and opens after midnight in the saved timezone.
- Check missed days, month/year boundaries, daylight-saving changes and a second device in another timezone.
- Test wrong-answer correction, repeatedly wrong retries, zero hearts, typed speaking alternatives, microphone failure and late results.
- Check replay rewards, double submissions, reload recovery, cross-device restoration and denied access to another account’s progress.
- Exercise AI success and failure; report separately what used real AI versus mocked responses. Browser microphone stubs do not establish real microphone quality.
- Regression-check the existing five levels, home ebook links, navigation, dashboard, light/dark mode, keyboard use and narrow screens.
- Verify the Home challenge button remains on the left and the original logo on the right, and preserve the dashboard’s existing four summary cards and reset controls.
- Require passing tests and a clean current build result before reporting completion. Hindi/Marathi content still needs native-speaker review before publishing.
