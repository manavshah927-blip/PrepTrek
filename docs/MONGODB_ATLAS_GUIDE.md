# PrepTrack — MongoDB Atlas Setup, Queries & Operations Guide

This documentation covers how to connect **PrepTrack** to **MongoDB Atlas**, where to run queries in Atlas (`Data Explorer`, `Aggregation` pipeline builder, `mongosh`, and `MongoDB Compass`), and a complete reference of production-ready queries tailored to PrepTrack's 8 Mongoose collections.

---

## 1. Database & Collections Overview

When the PrepTrack backend (`server/src/server.js`) connects to MongoDB Atlas and runs its seeders, Mongoose creates the following collections (default database name from `MONGODB_URI`, e.g., `preptrack`):

| Mongoose Model | Atlas Collection Name | Purpose | Source Schema |
|---|---|---|---|
| `User` | `users` | Student & admin accounts, goals, leaderboard opt-in | `server/src/models/User.js` |
| `Subject` | `subjects` | Exam subjects (e.g., Quantitative Aptitude, Computer Science) | `server/src/models/Subject.js` |
| `Chapter` | `chapters` | Syllabus chapters linked to a `Subject` (`subjectId`) | `server/src/models/Chapter.js` |
| `Test` | `tests` | Chapter, sectional, full mock, and previous-year test records | `server/src/models/Test.js` |
| `TestBreakdown` | `testbreakdowns` | Section/chapter breakdown entries for parent mock tests | `server/src/models/TestBreakdown.js` |
| `StudySession` | `studysessions` | Server-persisted stopwatch & Pomodoro study timer sessions | `server/src/models/StudySession.js` |
| `StudyTask` | `studytasks` | Study planner tasks & recommendation-linked action items | `server/src/models/StudyTask.js` |
| `SystemSetting` | `systemsettings` | Global classification thresholds & evidence rules (`global_config`) | `server/src/models/SystemSetting.js` |

---

## 2. Step-by-Step: Where to Run MongoDB Atlas Queries

There are **3 places** to run queries against MongoDB Atlas depending on what you want to do.

> [!IMPORTANT]
> **Syntax Rule:**
> - **Atlas Data Explorer (`Filter` / `Project` / `Sort`)** expects **JSON object literals only** (e.g., `{"role": "student"}`), **not** `db.users.find(...)`.
> - **`mongosh` (MongoDB Shell)** and **MongoDB Compass `_MONGOSH` tab** expect **JavaScript shell commands** (e.g., `db.users.find({ role: "student" })`).

### Place A: MongoDB Atlas Web UI — Data Explorer (Quick Lookups & Filters)

Use this for quick browsing, filtering documents, or running visual aggregations directly in your browser.

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. In the left sidebar under **Deployment**, click **Database** (or **Clusters**).
3. On your cluster card, click **Browse Collections**.
4. In the left database tree, expand your database (for example, `preptrack`) and click a collection (for example, `tests` or `users`).
5. **To filter documents:**
   - Paste a JSON filter into the **`Filter`** input box at the top of the **Find** tab.
   - *(Optional)* Click **Options** to enter **`Project`**, **`Sort`**, or **`Limit`** JSON objects.
   - Click **Apply** (or **Find**).
6. **To run an aggregation pipeline:**
   - Click the **`Aggregation`** tab next to `Find`.
   - Click **Text** (toggle from Stage Builder to raw pipeline text) or add stages one by one (`$match`, `$group`, `$lookup`, `$sort`).
   - Paste the pipeline array `[ ... ]` and inspect the live preview on the right.

### Place B: `mongosh` (MongoDB Shell — Full CRUD, Updates, & Admin Scripts)

Use this when you need to run `updateOne`, `deleteMany`, `createIndex`, inspect collection counts, or run multi-stage aggregations from your terminal.

1. In MongoDB Atlas, go to **Deployment -> Database** and click **Connect** on your cluster.
2. Choose **Shell** (`mongosh`).
3. If `mongosh` is not installed locally, download and install it from MongoDB, then verify in PowerShell:
   ```powershell
   mongosh --version
   ```
4. Copy the Atlas connection command shown in the modal and run it in your terminal:
   ```powershell
   mongosh "mongodb+srv://<cluster-host>/" --apiVersion 1 --username <db_username>
   ```
5. Enter your database user password when prompted.
6. Switch to your PrepTrack database before running any `db.*` query:
   ```javascript
   use preptrack
   ```
7. Paste and run any `mongosh` query from **Section 4** or **Section 5**.

### Place C: MongoDB Compass (Desktop GUI — Best for Visual Aggregations & Indexes)

1. In MongoDB Atlas, click **Connect -> Compass** and copy the SRV connection string:
   ```text
   mongodb+srv://<db_username>:<db_password>@<cluster-host>/preptrack?retryWrites=true&w=majority
   ```
2. Open **MongoDB Compass**, click **New Connection**, paste the URI, and click **Connect**.
3. Expand `preptrack` in the left panel and select a collection:
   - Use the **Documents** tab for JSON filters (`Filter`, `Project`, `Sort`).
   - Use the **Aggregations** tab to paste/test aggregation pipelines.
   - Use the **Indexes** tab to verify Mongoose-created indexes.
   - Click **`>_MONGOSH`** at the bottom of Compass to open an embedded shell where `db.<collection>.*` commands run directly.

---

## 3. Step-by-Step: Connect PrepTrack Backend to MongoDB Atlas

Before querying data in Atlas, make sure your PrepTrack server is actually writing to Atlas (rather than falling back to the embedded `MongoMemoryServer`).

1. **Create a Database User in Atlas:**
   - Go to **Security -> Database Access -> Add New Database User**.
   - Choose **Password** authentication, create a username/password, and grant **Read and write to any database** (or `readWrite` on `preptrack`).
2. **Allow Your IP Address:**
   - Go to **Security -> Network Access -> Add IP Address**.
   - Click **Add Current IP Address** (or `0.0.0.0/0` temporarily for cloud/dev deployments).
3. **Get the Driver Connection String:**
   - Go to **Deployment -> Database -> Connect -> Drivers** (Node.js).
   - Copy the `mongodb+srv://...` URI and include the database name (`preptrack`) before the `?` query string:
     ```env
     MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/preptrack?retryWrites=true&w=majority
     ```
4. **Configure `server/.env`:**
   - `server/src/config/env.js` calls `dotenv.config()`, and `package.json` runs server scripts from `server/` (`cd server && npm run ...`).
   - Create or update `server/.env` with your Atlas `MONGODB_URI` (keep `.env` out of Git).
5. **Verify Connection & Seed Initial Data:**
   ```powershell
   cd server
   npm run seed
   ```
   Confirm the terminal prints:
   ```text
   MongoDB connected successfully via MONGODB_URI.
   ```
   > [!WARNING]
   > `server/src/config/db.js` sets `serverSelectionTimeoutMS: 2500`. If Atlas takes longer than 2.5 seconds to respond (or IP/credentials fail), `connectDB()` logs `Could not connect to external MongoDB URI` and silently starts an in-memory `MongoMemoryServer`. Always verify the log says `MongoDB connected successfully via MONGODB_URI.` before checking Atlas!

---

## 4. Atlas Data Explorer Queries (JSON Filter / Project / Sort)

Paste these directly into **Atlas -> Browse Collections -> `<collection>` -> Filter** (and **Options** for `Project` / `Sort`).

### 4.1 `users` Collection

**Find all active students opted into the leaderboard:**
- **Filter:**
  ```json
  { "role": "student", "isActive": true, "leaderboardOptIn": true }
  ```
- **Project** *(hides `passwordHash`)*:
  ```json
  { "name": 1, "displayName": 1, "email": 1, "targetExam": 1, "dailyStudyGoalSeconds": 1 }
  ```

**Find all admin accounts:**
- **Filter:**
  ```json
  { "role": "admin" }
  ```

**Find a specific user by email (always stored lowercase):**
- **Filter:**
  ```json
  { "email": "student.demo@preptrack.local" }
  ```

### 4.2 `subjects` & `chapters` Collections

**List active subjects in UI display order (`subjects`):**
- **Filter:**
  ```json
  { "isActive": true }
  ```
- **Sort:**
  ```json
  { "displayOrder": 1, "name": 1 }
  ```

**Find all active chapters for a specific subject (`chapters`):**
*(Replace the `$oid` value with the subject's `_id` from `subjects`)*
- **Filter:**
  ```json
  { "subjectId": { "$oid": "REPLACE_WITH_SUBJECT_OBJECT_ID" }, "isActive": true }
  ```
- **Sort:**
  ```json
  { "displayOrder": 1, "name": 1 }
  ```

### 4.3 `tests` Collection

**Find all full mock or sectional tests (`tests`):**
- **Filter:**
  ```json
  { "testType": { "$in": ["full_mock", "sectional"] } }
  ```
- **Sort:**
  ```json
  { "testDate": -1 }
  ```

**Find tests for a specific student after a given date (`tests`):**
- **Filter:**
  ```json
  {
    "userId": { "$oid": "REPLACE_WITH_USER_OBJECT_ID" },
    "testDate": { "$gte": { "$date": "2026-01-01T00:00:00.000Z" } }
  }
  ```
- **Sort:**
  ```json
  { "testDate": -1 }
  ```

**Find parent mock tests that have `testbreakdowns` entries (`tests`):**
- **Filter:**
  ```json
  { "isParent": true }
  ```

### 4.4 `studysessions` Collection

**Find currently active (`running` or `paused`) timer sessions (`studysessions`):**
- **Filter:**
  ```json
  { "status": { "$in": ["running", "paused"] } }
  ```
- **Sort:**
  ```json
  { "startedAt": -1 }
  ```

**Find completed Pomodoro sessions (`studysessions`):**
- **Filter:**
  ```json
  { "status": "completed", "sessionType": "pomodoro" }
  ```
- **Sort:**
  ```json
  { "startedAt": -1 }
  ```

### 4.5 `studytasks` & `systemsettings` Collections

**Find high-priority pending or in-progress tasks (`studytasks`):**
- **Filter:**
  ```json
  { "priority": "high", "status": { "$in": ["pending", "in_progress"] } }
  ```
- **Sort:**
  ```json
  { "dueDate": 1 }
  ```

**View global platform classification settings (`systemsettings`):**
- **Filter:**
  ```json
  { "key": "global_config" }
  ```

---

## 5. Aggregation Pipelines (Run in Atlas `Aggregation` Tab or `mongosh`)

### 5.1 Marks-Weighted Score % & Overall Accuracy per Student (`tests`)

Matches PrepTrack's core formula in `server/src/services/analyticsService.js` (marks-weighted score percentage and zero-attempt-safe accuracy):

**Atlas `Aggregation` Tab (collection: `tests`):**
```json
[
  {
    "$group": {
      "_id": "$userId",
      "totalTests": { "$sum": 1 },
      "totalQuestions": { "$sum": "$totalQuestions" },
      "totalAttempted": { "$sum": "$attemptedQuestions" },
      "totalCorrect": { "$sum": "$correctAnswers" },
      "totalIncorrect": { "$sum": "$incorrectAnswers" },
      "totalMarksObtained": { "$sum": "$marksObtained" },
      "totalMaxMarks": { "$sum": "$maxMarks" }
    }
  },
  {
    "$lookup": {
      "from": "users",
      "localField": "_id",
      "foreignField": "_id",
      "as": "student"
    }
  },
  { "$unwind": "$student" },
  {
    "$project": {
      "_id": 0,
      "userId": "$_id",
      "name": "$student.name",
      "email": "$student.email",
      "totalTests": 1,
      "weightedScorePct": {
        "$cond": [
          { "$gt": ["$totalMaxMarks", 0] },
          { "$round": [{ "$multiply": [{ "$divide": ["$totalMarksObtained", "$totalMaxMarks"] }, 100] }, 2] },
          0
        ]
      },
      "overallAccuracyPct": {
        "$cond": [
          { "$gt": ["$totalAttempted", 0] },
          { "$round": [{ "$multiply": [{ "$divide": ["$totalCorrect", "$totalAttempted"] }, 100] }, 2] },
          null
        ]
      }
    }
  },
  { "$sort": { "weightedScorePct": -1 } }
]
```

### 5.2 Chapter-Wise Performance Summary (`tests`)

Aggregates chapter tests per chapter and joins subject/chapter names:

**Atlas `Aggregation` Tab (collection: `tests`):**
```json
[
  {
    "$match": {
      "chapterId": { "$ne": null }
    }
  },
  {
    "$group": {
      "_id": "$chapterId",
      "subjectId": { "$first": "$subjectId" },
      "testCount": { "$sum": 1 },
      "totalQuestions": { "$sum": "$totalQuestions" },
      "totalAttempted": { "$sum": "$attemptedQuestions" },
      "totalCorrect": { "$sum": "$correctAnswers" },
      "totalMarks": { "$sum": "$marksObtained" },
      "totalMaxMarks": { "$sum": "$maxMarks" },
      "lastPracticedAt": { "$max": "$testDate" }
    }
  },
  {
    "$lookup": {
      "from": "chapters",
      "localField": "_id",
      "foreignField": "_id",
      "as": "chapter"
    }
  },
  { "$unwind": "$chapter" },
  {
    "$lookup": {
      "from": "subjects",
      "localField": "subjectId",
      "foreignField": "_id",
      "as": "subject"
    }
  },
  { "$unwind": { "path": "$subject", "preserveNullAndEmptyArrays": true } },
  {
    "$project": {
      "_id": 0,
      "subject": "$subject.name",
      "chapter": "$chapter.name",
      "testCount": 1,
      "totalQuestions": 1,
      "lastPracticedAt": 1,
      "weightedScorePct": {
        "$cond": [
          { "$gt": ["$totalMaxMarks", 0] },
          { "$round": [{ "$multiply": [{ "$divide": ["$totalMarks", "$totalMaxMarks"] }, 100] }, 2] },
          0
        ]
      },
      "accuracyPct": {
        "$cond": [
          { "$gt": ["$totalAttempted", 0] },
          { "$round": [{ "$multiply": [{ "$divide": ["$totalCorrect", "$totalAttempted"] }, 100] }, 2] },
          null
        ]
      }
    }
  },
  { "$sort": { "weightedScorePct": 1 } }
]
```

### 5.3 Total Completed Study Hours per Student (`studysessions`)

Matches the study-time leaderboard logic in `server/src/controllers/leaderboardController.js`:

**Atlas `Aggregation` Tab (collection: `studysessions`):**
```json
[
  {
    "$match": {
      "status": "completed"
    }
  },
  {
    "$group": {
      "_id": "$userId",
      "sessionCount": { "$sum": 1 },
      "totalSeconds": { "$sum": "$durationSeconds" }
    }
  },
  {
    "$lookup": {
      "from": "users",
      "localField": "_id",
      "foreignField": "_id",
      "as": "user"
    }
  },
  { "$unwind": "$user" },
  {
    "$match": {
      "user.isActive": true,
      "user.leaderboardOptIn": true
    }
  },
  {
    "$project": {
      "_id": 0,
      "displayName": { "$ifNull": ["$user.displayName", "$user.name"] },
      "targetExam": "$user.targetExam",
      "sessionCount": 1,
      "totalHours": { "$round": [{ "$divide": ["$totalSeconds", 3600] }, 2] }
    }
  },
  { "$sort": { "totalHours": -1 } }
]
```

### 5.4 Subject Catalog with Chapter Counts (`subjects`)

**Atlas `Aggregation` Tab (collection: `subjects`):**
```json
[
  { "$match": { "isActive": true } },
  {
    "$lookup": {
      "from": "chapters",
      "localField": "_id",
      "foreignField": "subjectId",
      "as": "chapters"
    }
  },
  {
    "$project": {
      "_id": 1,
      "name": 1,
      "slug": 1,
      "displayOrder": 1,
      "chapterCount": { "$size": "$chapters" }
    }
  },
  { "$sort": { "displayOrder": 1 } }
]
```

---

## 6. `mongosh` Admin & Maintenance Queries

Run these in **`mongosh`** (or Compass `_MONGOSH` tab) after running `use preptrack`.

### 6.1 Inspect Database Health & Collection Document Counts

```javascript
[
  "users",
  "subjects",
  "chapters",
  "tests",
  "testbreakdowns",
  "studysessions",
  "studytasks",
  "systemsettings"
].forEach((col) => {
  print(`${col}: ${db.getCollection(col).countDocuments()} documents`);
});
```

### 6.2 Promote an Existing User to Admin

```javascript
db.users.updateOne(
  { email: "your_email@example.com" },
  { $set: { role: "admin", isActive: true } }
);
```

### 6.3 Deactivate or Reactivate a Student Account

```javascript
db.users.updateOne(
  { email: "student@example.com" },
  { $set: { isActive: false } } // set true to reactivate
);
```

### 6.4 Close a Stuck `running` or `paused` Study Timer Session

PrepTrack prevents concurrent active timers per student. If a test/dev session is stuck open, inspect and discard or complete it:

```javascript
// 1. Inspect active sessions
db.studysessions.find({ status: { $in: ["running", "paused"] } });

// 2. Mark a specific session as discarded
db.studysessions.updateOne(
  { _id: ObjectId("REPLACE_WITH_SESSION_ID") },
  { $set: { status: "discarded", endedAt: new Date() } }
);
```

### 6.5 Inspect or Update Global Thresholds (`systemsettings`)

```javascript
// View current thresholds
db.systemsettings.findOne({ key: "global_config" });

// Update thresholds (defaults: strong=80, developing=60, minTests=2, minQuestions=20, neglectedDays=14)
db.systemsettings.updateOne(
  { key: "global_config" },
  {
    $set: {
      strongThreshold: 80,
      developingThreshold: 60,
      minEvidenceTests: 2,
      minEvidenceQuestions: 20,
      neglectedDaysThreshold: 14,
      leaderboardMinEvidenceTests: 2
    }
  },
  { upsert: true }
);
```

### 6.6 Delete a Specific Test & Its Breakdowns Safely

```javascript
const testId = ObjectId("REPLACE_WITH_TEST_ID");
db.testbreakdowns.deleteMany({ parentTestId: testId });
db.tests.deleteOne({ _id: testId });
```

---

## 7. Schema Indexes Reference

Mongoose automatically creates these indexes on startup, or you can verify/create them manually in `mongosh`:

```javascript
// users
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ username: 1 }, { unique: true, sparse: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ leaderboardOptIn: 1 });

// subjects
db.subjects.createIndex({ name: 1 }, { unique: true });
db.subjects.createIndex({ slug: 1 }, { unique: true });
db.subjects.createIndex({ displayOrder: 1, name: 1 });

// chapters
db.chapters.createIndex({ subjectId: 1, slug: 1 }, { unique: true });
db.chapters.createIndex({ subjectId: 1, displayOrder: 1, name: 1 });

// tests
db.tests.createIndex({ userId: 1, testDate: -1 });
db.tests.createIndex({ userId: 1, subjectId: 1, testDate: -1 });
db.tests.createIndex({ userId: 1, chapterId: 1, testDate: -1 });
db.tests.createIndex({ userId: 1, testType: 1 });
db.tests.createIndex({ parentTestId: 1 });

// testbreakdowns
db.testbreakdowns.createIndex({ parentTestId: 1, subjectId: 1, chapterId: 1 });
db.testbreakdowns.createIndex({ userId: 1, subjectId: 1, chapterId: 1 });

// studysessions
db.studysessions.createIndex({ userId: 1, startedAt: -1 });
db.studysessions.createIndex({ userId: 1, status: 1 });
db.studysessions.createIndex({ userId: 1, subjectId: 1 });

// studytasks
db.studytasks.createIndex({ userId: 1, dueDate: 1 });
db.studytasks.createIndex({ userId: 1, status: 1 });

// systemsettings
db.systemsettings.createIndex({ key: 1 }, { unique: true });
```

---

## 8. Troubleshooting Common Atlas Issues

1. **Data Explorer says "Invalid JSON" when running `db.users.find(...)`:**
   - You pasted `mongosh` JavaScript into the Atlas **Filter** box. Use pure JSON like `{"role": "student"}` in Data Explorer, or switch to `mongosh` / Compass `_MONGOSH`.
2. **Collections are empty in Atlas even after running the app:**
   - Check server startup logs. Because `server/src/config/db.js` uses `serverSelectionTimeoutMS: 2500`, a network block or wrong IP whitelist causes a fallback to `MongoMemoryServer`. Verify your IP in **Atlas -> Network Access** and ensure `server/.env` contains the Atlas `MONGODB_URI`.
3. **`use preptrack` shows 0 documents:**
   - Check what database name is at the end of your `MONGODB_URI` (`...mongodb.net/<db_name>?...`). If no database name was specified in the URI, MongoDB defaults to `test`. Run `show dbs` in `mongosh` to see which database holds your data.
