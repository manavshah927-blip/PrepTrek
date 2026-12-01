import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Subject from '../src/models/Subject.js';
import Chapter from '../src/models/Chapter.js';
import Test from '../src/models/Test.js';
import TestBreakdown from '../src/models/TestBreakdown.js';
import StudySession from '../src/models/StudySession.js';
import StudyTask from '../src/models/StudyTask.js';
import { connectDB, closeDB } from '../src/config/db.js';
import { seedSubjectsAndChapters } from './seedSubjects.js';

dotenv.config();

const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

export const seedRecordsForUser = async (user) => {
  await seedSubjectsAndChapters();

  // Clear existing records for this user so seeding is idempotent
  await Promise.all([
    TestBreakdown.deleteMany({ userId: user._id }),
    Test.deleteMany({ userId: user._id }),
    StudySession.deleteMany({ userId: user._id }),
    StudyTask.deleteMany({ userId: user._id }),
  ]);

  const finance = await Subject.findOne({ slug: 'financial-accounting-corporate-finance' });
  const marketing = await Subject.findOne({ slug: 'marketing-management-strategy' });
  const economics = await Subject.findOne({ slug: 'business-economics-quantitative-methods' });

  const financeChapters = await Chapter.find({ subjectId: finance._id });
  const marketingChapters = await Chapter.find({ subjectId: marketing._id });
  const economicsChapters = await Chapter.find({ subjectId: economics._id });

  const now = new Date();

  const sampleTests = [
    {
      userId: user._id,
      testName: 'Financial Ratios Quiz 1',
      testDate: daysAgo(20),
      testType: 'chapter',
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Financial Statements & Ratios')?._id,
      totalQuestions: 25,
      attemptedQuestions: 22,
      correctAnswers: 20,
      incorrectAnswers: 2,
      unattemptedQuestions: 3,
      marksObtained: 38,
      maxMarks: 50,
      durationSeconds: 1500,
      notes: 'Strong grasp of liquidity and profitability ratios.',
    },
    {
      userId: user._id,
      testName: 'Financial Statements Assessment 2',
      testDate: daysAgo(5),
      testType: 'chapter',
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Financial Statements & Ratios')?._id,
      totalQuestions: 25,
      attemptedQuestions: 24,
      correctAnswers: 22,
      incorrectAnswers: 2,
      unattemptedQuestions: 1,
      marksObtained: 42,
      maxMarks: 50,
      durationSeconds: 1600,
      notes: 'Consistent accuracy on balance sheet analysis.',
    },
    {
      userId: user._id,
      testName: 'Capital Budgeting Practice 1',
      testDate: daysAgo(16),
      testType: 'chapter',
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Capital Budgeting & NPV')?._id,
      totalQuestions: 20,
      attemptedQuestions: 18,
      correctAnswers: 8,
      incorrectAnswers: 10,
      unattemptedQuestions: 2,
      marksObtained: 14,
      maxMarks: 40,
      durationSeconds: 1400,
      notes: 'Struggled with IRR vs NPV discounting edge cases.',
    },
    {
      userId: user._id,
      testName: 'Capital Budgeting Review Set',
      testDate: daysAgo(3),
      testType: 'chapter',
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Capital Budgeting & NPV')?._id,
      totalQuestions: 20,
      attemptedQuestions: 16,
      correctAnswers: 7,
      incorrectAnswers: 9,
      unattemptedQuestions: 4,
      marksObtained: 12,
      maxMarks: 40,
      durationSeconds: 1350,
      notes: 'Need more practice on cash-flow terminal value problems.',
    },
    {
      userId: user._id,
      testName: 'Marketing STP Base Quiz',
      testDate: daysAgo(25),
      testType: 'chapter',
      subjectId: marketing._id,
      chapterId: marketingChapters.find((c) => c.name === 'Consumer Behavior & STP')?._id,
      totalQuestions: 20,
      attemptedQuestions: 20,
      correctAnswers: 18,
      incorrectAnswers: 2,
      unattemptedQuestions: 0,
      marksObtained: 34,
      maxMarks: 40,
      durationSeconds: 1800,
      notes: 'High accuracy on segmentation frameworks.',
    },
    {
      userId: user._id,
      testName: 'Marketing Case Study Evaluation',
      testDate: daysAgo(2),
      testType: 'chapter',
      subjectId: marketing._id,
      chapterId: marketingChapters.find((c) => c.name === 'Consumer Behavior & STP')?._id,
      totalQuestions: 20,
      attemptedQuestions: 16,
      correctAnswers: 10,
      incorrectAnswers: 6,
      unattemptedQuestions: 4,
      marksObtained: 20,
      maxMarks: 40,
      durationSeconds: 1900,
      notes: 'Missed nuances in positioning case questions.',
    },
    {
      userId: user._id,
      testName: 'Microeconomics Unit Test 1',
      testDate: daysAgo(12),
      testType: 'chapter',
      subjectId: economics._id,
      chapterId: economicsChapters.find((c) => c.name === 'Microeconomics & Demand Analysis')?._id,
      totalQuestions: 20,
      attemptedQuestions: 17,
      correctAnswers: 14,
      incorrectAnswers: 3,
      unattemptedQuestions: 3,
      marksObtained: 25,
      maxMarks: 30,
      durationSeconds: 1600,
      notes: 'Elasticity derivations were solid.',
    },
  ];

  await Test.insertMany(sampleTests);

  const parentMock = await Test.create({
    userId: user._id,
    testName: 'MBA Semester Mid-Term Assessment 01',
    testDate: daysAgo(7),
    testType: 'full_mock',
    totalQuestions: 60,
    attemptedQuestions: 52,
    correctAnswers: 42,
    incorrectAnswers: 10,
    unattemptedQuestions: 8,
    marksObtained: 126,
    maxMarks: 180,
    durationSeconds: 7200,
    isParent: true,
    notes: 'Complete 2-hour semester assessment across Finance, Marketing, and Economics.',
  });

  await TestBreakdown.insertMany([
    {
      parentTestId: parentMock._id,
      userId: user._id,
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Financial Statements & Ratios')?._id,
      totalQuestions: 20,
      attemptedQuestions: 18,
      correctAnswers: 15,
      incorrectAnswers: 3,
      unattemptedQuestions: 2,
      marksObtained: 45,
      maxMarks: 60,
      durationSeconds: 2400,
    },
    {
      parentTestId: parentMock._id,
      userId: user._id,
      subjectId: marketing._id,
      chapterId: marketingChapters.find((c) => c.name === 'Consumer Behavior & STP')?._id,
      totalQuestions: 20,
      attemptedQuestions: 17,
      correctAnswers: 14,
      incorrectAnswers: 3,
      unattemptedQuestions: 3,
      marksObtained: 42,
      maxMarks: 60,
      durationSeconds: 2400,
    },
    {
      parentTestId: parentMock._id,
      userId: user._id,
      subjectId: economics._id,
      chapterId: economicsChapters.find((c) => c.name === 'Microeconomics & Demand Analysis')?._id,
      totalQuestions: 20,
      attemptedQuestions: 17,
      correctAnswers: 13,
      incorrectAnswers: 4,
      unattemptedQuestions: 3,
      marksObtained: 39,
      maxMarks: 60,
      durationSeconds: 2400,
    },
  ]);

  console.log(` Inserted ${sampleTests.length + 1} test records (+ 3 breakdowns) for ${user.email}.`);

  const sampleSessions = [
    {
      userId: user._id,
      subjectId: finance._id,
      startedAt: daysAgo(6),
      endedAt: new Date(daysAgo(6).getTime() + 4500 * 1000),
      durationSeconds: 4500,
      status: 'completed',
      sessionType: 'standard',
      notes: 'Corporate finance ratio formulas practice',
    },
    {
      userId: user._id,
      subjectId: marketing._id,
      startedAt: daysAgo(5),
      endedAt: new Date(daysAgo(5).getTime() + 5400 * 1000),
      durationSeconds: 5400,
      status: 'completed',
      sessionType: 'pomodoro',
      notes: '3 Pomodoro rounds reviewing brand strategy cases',
    },
    {
      userId: user._id,
      subjectId: economics._id,
      startedAt: daysAgo(4),
      endedAt: new Date(daysAgo(4).getTime() + 3600 * 1000),
      durationSeconds: 3600,
      status: 'completed',
      sessionType: 'standard',
      notes: 'Demand elasticity and market structure notes',
    },
    {
      userId: user._id,
      subjectId: finance._id,
      startedAt: daysAgo(3),
      endedAt: new Date(daysAgo(3).getTime() + 6000 * 1000),
      durationSeconds: 6000,
      status: 'completed',
      sessionType: 'standard',
      notes: 'Capital budgeting & NPV revision',
    },
    {
      userId: user._id,
      subjectId: marketing._id,
      startedAt: daysAgo(2),
      endedAt: new Date(daysAgo(2).getTime() + 4800 * 1000),
      durationSeconds: 4800,
      status: 'completed',
      sessionType: 'pomodoro',
      notes: 'STP & pricing case study review',
    },
    {
      userId: user._id,
      subjectId: economics._id,
      startedAt: daysAgo(1),
      endedAt: new Date(daysAgo(1).getTime() + 5400 * 1000),
      durationSeconds: 5400,
      status: 'completed',
      sessionType: 'standard',
      notes: 'Macroeconomic policy and statistics revision',
    },
    {
      userId: user._id,
      subjectId: finance._id,
      startedAt: new Date(now.getTime() - 4000 * 1000),
      endedAt: now,
      durationSeconds: 4000,
      status: 'completed',
      sessionType: 'standard',
      notes: 'Today session: Financial problem drills',
    },
  ];

  await StudySession.insertMany(sampleSessions);
  console.log(` Inserted ${sampleSessions.length} completed study sessions for ${user.email}.`);

  await StudyTask.insertMany([
    {
      userId: user._id,
      subjectId: finance._id,
      chapterId: financeChapters.find((c) => c.name === 'Capital Budgeting & NPV')?._id,
      title: 'Targeted Practice: 20 Problems on NPV & IRR',
      description: 'Convert recommendation: Review discounting concepts and solve 20 numerical problems.',
      priority: 'high',
      dueDate: daysAgo(-2),
      estimatedDurationSeconds: 3600,
      status: 'pending',
      linkedRecommendationType: 'low_score_accuracy',
    },
    {
      userId: user._id,
      subjectId: marketing._id,
      chapterId: marketingChapters.find((c) => c.name === 'Consumer Behavior & STP')?._id,
      title: 'Review Missed Case Questions in Consumer Behavior & STP',
      description: 'Identify where positioning concepts were misapplied in the case evaluation.',
      priority: 'high',
      dueDate: daysAgo(-1),
      estimatedDurationSeconds: 2700,
      status: 'in_progress',
      linkedRecommendationType: 'declining_score',
    },
  ]);
  console.log(` Inserted 2 study planner tasks for ${user.email}.`);
};

const seedPeerLeaderboardUsers = async (passwordHash) => {
  const peer1 = await User.findOneAndUpdate(
    { email: 'rohit.peer@preptrack.local' },
    {
      name: 'Rohit Verma',
      email: 'rohit.peer@preptrack.local',
      passwordHash,
      role: 'student',
      displayName: 'RohitV',
      targetExam: 'MCA',
      dailyStudyGoalSeconds: 7200,
      leaderboardOptIn: true,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  const peer2 = await User.findOneAndUpdate(
    { email: 'priya.peer@preptrack.local' },
    {
      name: 'Priya Iyer',
      email: 'priya.peer@preptrack.local',
      passwordHash,
      role: 'student',
      displayName: 'PriyaI',
      targetExam: 'BTech',
      dailyStudyGoalSeconds: 10800,
      leaderboardOptIn: true,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  await StudySession.deleteMany({ userId: { $in: [peer1._id, peer2._id] } });
  await Test.deleteMany({ userId: { $in: [peer1._id, peer2._id] } });

  await StudySession.insertMany([
    {
      userId: peer1._id,
      startedAt: daysAgo(3),
      endedAt: new Date(daysAgo(3).getTime() + 25000 * 1000),
      durationSeconds: 25000,
      status: 'completed',
    },
    {
      userId: peer2._id,
      startedAt: daysAgo(2),
      endedAt: new Date(daysAgo(2).getTime() + 32000 * 1000),
      durationSeconds: 32000,
      status: 'completed',
    },
  ]);

  await Test.insertMany([
    {
      userId: peer1._id,
      testName: 'DSA & DBMS Comprehensive',
      testDate: daysAgo(3),
      testType: 'sectional',
      totalQuestions: 30,
      attemptedQuestions: 28,
      correctAnswers: 24,
      incorrectAnswers: 4,
      unattemptedQuestions: 2,
      marksObtained: 44,
      maxMarks: 60,
      durationSeconds: 2400,
    },
    {
      userId: peer2._id,
      testName: 'CS Fundamentals Assessment',
      testDate: daysAgo(2),
      testType: 'sectional',
      totalQuestions: 30,
      attemptedQuestions: 29,
      correctAnswers: 27,
      incorrectAnswers: 2,
      unattemptedQuestions: 1,
      marksObtained: 52,
      maxMarks: 60,
      durationSeconds: 2300,
    },
  ]);
};

export const seedDemoForEmail = async (email, profileUpdates = {}) => {
  const normalizedEmail = email.toLowerCase().trim();
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(profileUpdates.password || 'DemoStudent2026!', salt);

  let user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    user = await User.create({
      name: profileUpdates.name || 'Manav Shah',
      email: normalizedEmail,
      passwordHash,
      role: 'student',
      displayName: profileUpdates.displayName || 'Manav',
      targetExam: profileUpdates.targetExam || 'MBA',
      targetExamDate: new Date('2026-12-20'),
      dailyStudyGoalSeconds: 7200,
      leaderboardOptIn: true,
      isActive: true,
    });
    console.log(`Created account for ${normalizedEmail}`);
  } else {
    if (profileUpdates.name) user.name = profileUpdates.name;
    if (profileUpdates.displayName) user.displayName = profileUpdates.displayName;
    if (
      !user.targetExam ||
      user.targetExam === 'Platform Administration' ||
      user.targetExam === 'General Entrance Exam'
    ) {
      user.targetExam = profileUpdates.targetExam || 'MBA';
    }
    user.leaderboardOptIn = true;
    user.isActive = true;
    await user.save();
    console.log(`Updated existing account for ${normalizedEmail} (role: ${user.role}, course: ${user.targetExam})`);
  }

  await seedRecordsForUser(user);
  await seedPeerLeaderboardUsers(passwordHash);
  console.log(`Seeded complete demo records for ${normalizedEmail} and peer leaderboard participants.`);
};

export const seedDemoData = async () => {
  await seedDemoForEmail('student.demo@preptrack.local', {
    name: 'Aarav Sharma (Demo Student)',
    displayName: 'AaravS',
    targetExam: 'MBA',
  });
};

if (process.argv[1]?.endsWith('seedDemoData.js')) {
  (async () => {
    await connectDB();
    const targetEmail = process.argv[2];
    const targetName = process.argv[3];
    if (targetEmail) {
      const updates = { targetExam: 'MBA' };
      if (targetName) {
        updates.name = targetName;
        updates.displayName = targetName.split(' ')[0];
      } else if (targetEmail.toLowerCase() === 'manavshah927@gmail.com') {
        updates.name = 'Manav Shah';
        updates.displayName = 'Manav';
      }
      await seedDemoForEmail(targetEmail, updates);
    } else {
      await seedDemoData();
    }
    await closeDB();
    process.exit(0);
  })();
}
