# GuidedLearn — Content & Practice-Question Gating: Implementation Spec

## 0. Goal
Each `Node` gets:
1. Readable markdown content
2. A set of practice questions
3. A `passingScore` — clearing it marks the node `DONE`
4. `DONE` on a node's parent unlocks the next node(s)

---

## 1. Schema Changes

### A. `models/node.js` — add two fields
```javascript
{
  id: { type: String, required: true },
  roadmapId: { type: String },
  parentId: { type: String },
  title: { type: String, required: true },
  description: { type: String },
  content: { type: String, default: '' },        // NEW — raw markdown, rendered client-side
  order: { type: Number },
  isOptional: { type: Boolean, default: false },
  passingScore: { type: Number, default: 70 }     // NEW — percentage (0–100) required to pass
}
```
*Assumption: content lives inline as a markdown string in Mongo, not a separate CMS/file store. Your docs are topic-sized, not book-sized, so this is fine — Mongo's 16MB doc cap is far away.*

### B. `models/question.js` — new collection
```javascript
const questionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  nodeId: { type: String, required: true, index: true }, // links to Node.id
  questionText: { type: String, required: true },
  type: { type: String, enum: ['MCQ', 'MULTIPLE_SELECT', 'TRUE_FALSE'], default: 'MCQ' },
  options: { type: [String], default: [] },
  correctAnswer: { type: mongoose.Schema.Types.Mixed, required: true }, // index or [indices]
  points: { type: Number, default: 1 }
});
```
**Critical:** `correctAnswer` must NEVER be serialized to the frontend on a `GET`. Strip it in the controller (`.select('-correctAnswer')` or manual `.lean()` + delete) before responding. Grading happens server-side only.

### C. `models/userProgress.js` — extend for scoring
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  nodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Node', required: true },
  resourceId: { type: mongoose.Schema.Types.ObjectId, required: true },
  status: { type: String, enum: ['NOT_STARTED', 'IN_PROGRESS', 'DONE'], default: 'NOT_STARTED' },
  bestScore: { type: Number, default: 0 },   // NEW — highest % achieved across attempts
  attempts: [{                                // NEW — history, useful for analytics later
    score: Number,
    submittedAt: { type: Date, default: Date.now }
  }],
  completedAt: { type: Date }                 // NEW — timestamp when status first became DONE
}
userProgressSchema.index({ userId: 1, resourceId: 1 }, { unique: true }); // unchanged
```

---

## 2. Node Unlock Logic (the core rule)

You already have `parentId` on `Node` for branching — reuse it instead of inventing a second "sequence" concept:

> **A node is unlocked if `parentId` is null (it's a root) OR the `UserProgress` for `parentId` has `status === 'DONE'`.**

This one rule handles both the serpentine core path *and* optional branches, since optional nodes already point to a `parentId` on the core path. Optional nodes never block anything downstream — only their own children (rare) would depend on them.

| Node | parentId | Unlocked when |
|---|---|---|
| node-1 (root) | null | always |
| node-2 | node-1 | UserProgress(node-1).status === DONE |
| node-2b (optional) | node-1 | same as node-2 — doesn't need node-2 done |
| node-3 | node-2 | UserProgress(node-2).status === DONE |

Compute this **server-side** and return it as part of the node payload (`locked: true/false`) — don't make the frontend re-derive it from separate progress + node fetches. That's a common source of drift bugs.

---

## 3. New/Changed API Endpoints

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/nodes/:id/questions` | Returns questions for a node, **correctAnswer stripped** |
| `POST` | `/api/nodes/:id/submit` | Body: `{ userId, answers: [{questionId, answer}] }`. Grades server-side, computes %, upserts `UserProgress` (bumps `bestScore`, appends `attempts`, sets `status: DONE` if score ≥ `passingScore`), returns `{ score, passed, correctCount, total }` |
| `GET` | `/api/nodes?roadmapId=...` | *(modify existing)* — also join `UserProgress` for the requesting user and add `locked` + `status` per node |
| `POST` | `/api/nodes/:id/questions` | Create a question (admin/seed use) |

**`/submit` controller sketch:**
```javascript
// nodeController.js
exports.submitQuiz = async (req, res) => {
  const { userId, answers } = req.body;
  const { id: nodeId } = req.params;

  const node = await Node.findOne({ id: nodeId });
  const questions = await Question.find({ nodeId });

  let earned = 0, total = 0;
  questions.forEach(q => {
    total += q.points;
    const submitted = answers.find(a => a.questionId === q.id);
    if (submitted && isCorrect(submitted.answer, q.correctAnswer)) earned += q.points;
  });

  const scorePct = total > 0 ? Math.round((earned / total) * 100) : 0;
  const passed = scorePct >= node.passingScore;

  const progress = await UserProgress.findOneAndUpdate(
    { userId, resourceId: node._id },
    {
      $set: { nodeId: node._id },
      $max: { bestScore: scorePct },
      $push: { attempts: { score: scorePct, submittedAt: new Date() } },
      ...(passed && { status: 'DONE', completedAt: new Date() })
    },
    { upsert: true, new: true }
  );

  if (!passed && progress.status === 'NOT_STARTED') {
    progress.status = 'IN_PROGRESS';
    await progress.save();
  }

  res.json({ score: scorePct, passed, correctCount: earned, total: questions.length });
};
```

---

## 4. Frontend Changes

### A. `RoadmapView.jsx`
- Details Drawer gets two tabs: **Read** and **Practice**.
  - **Read**: render `node.content` with a markdown renderer (`react-markdown` + `remark-gfm` — add to `package.json`).
  - **Practice**: renders `QuizPanel` (new component) — fetches `/api/nodes/:id/questions`, renders form, `POST`s to `/submit`, shows score + pass/fail.
- Nodes with `locked: true` (from the API) render dimmed/non-interactive with a lock icon, and clicking shows a toast: *"Complete [parent node title] first."*
- On quiz pass, locally refetch nodes so the next node visually unlocks without a full page reload.

### B. New component: `QuizPanel.jsx`
- Props: `nodeId`, `passingScore`
- State: questions, selected answers, submitted result
- Submit → show score, and if `passed`, show a "Continue" CTA that closes the drawer and scrolls to the next node.

### C. `Dashboard.jsx`
- Progress % calculation should now be based on `status === 'DONE'` (already is) — no change needed there, just make sure `isOptional` nodes are excluded from the denominator if you want completion % to reflect only the required path. *(Currently unclear from your doc whether optional nodes count — worth deciding.)*

---

## 5. My Suggested Improvements

1. **Never trust the client with correct answers.** Already baked into the spec above — worth calling out because it's the easiest thing to get wrong when you're moving fast.
2. **Randomize option order per fetch** (shuffle `options` array server-side per request, keep `correctAnswer` as a value not just an index) — trivial anti-cheat, stops "always pick option B" pattern-memorization between attempts.
3. **Cap or cooldown attempts**, e.g. no more than 1 submission per 30 seconds, to stop rapid brute-forcing of MCQs. A simple `lastAttemptAt` check in the controller is enough.
4. **Return `locked` computed server-side** (section 2) rather than making the frontend infer it — you'll thank yourself when you add multi-parent or prerequisite-set logic later.
5. **Track `attempts` history** (already in schema) even though you only need `bestScore` today — it's nearly free to store and unlocks a "score trend" feature later without a migration.
6. **Decide now whether optional nodes have their own passing score or are pass/fail-free** (e.g., "mark as read" only) — right now the spec assumes they use the same quiz mechanism, but if optional nodes are meant to be lower-stakes, you might want `requiresQuiz: Boolean` on `Node` so some nodes are contentonly.
7. **Seed script**: extend your existing `scratch/test-features.js` (or the Dashboard's "Seeding Gateway") to also seed `content` + `Question` docs for each of the 7 frontend roadmap nodes, so you have realistic test data end-to-end.

---

## 6. Open Assumptions to Confirm

| # | Assumption | Alternative |
|---|---|---|
| 1 | `passingScore` is per-node (default 70%) | Global constant for all nodes |
| 2 | Unlimited quiz retries allowed | Cap retries, or add cooldown |
| 3 | Content is plain markdown stored inline in `Node.content` | Separate content collection / versioned content |
| 4 | Optional nodes use the same quiz-gating mechanism | Optional nodes are "mark as read" only, no quiz |
| 5 | Unlock is purely `parentId`-based (single prerequisite) | Support multiple prerequisites per node |
