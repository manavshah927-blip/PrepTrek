import dotenv from 'dotenv';
import Subject from '../src/models/Subject.js';
import Chapter from '../src/models/Chapter.js';
import { connectDB, closeDB } from '../src/config/db.js';

dotenv.config();

const LEGACY_ENTRANCE_SLUGS = [
  'quantitative-aptitude',
  'logical-reasonering',
  'english-language',
  'computer-science',
];

export const seedSubjectsAndChapters = async () => {
  const subjectsData = [
    // MBA & BBA Subjects
    {
      name: 'Financial Accounting & Corporate Finance',
      slug: 'financial-accounting-corporate-finance',
      color: 'indigo',
      displayOrder: 1,
      courses: ['MBA', 'BBA'],
      chapters: [
        'Financial Statements & Ratios',
        'Cost & Management Accounting',
        'Capital Budgeting & NPV',
        'Working Capital Management',
        'Corporate Valuation',
      ],
    },
    {
      name: 'Marketing Management & Strategy',
      slug: 'marketing-management-strategy',
      color: 'violet',
      displayOrder: 2,
      courses: ['MBA', 'BBA'],
      chapters: [
        'Consumer Behavior & STP',
        'Product & Brand Management',
        'Pricing & Distribution Channels',
        'Digital Marketing & Analytics',
        'Competitive & Strategic Management',
      ],
    },
    {
      name: 'Organizational Behavior & HRM',
      slug: 'organizational-behavior-hrm',
      color: 'teal',
      displayOrder: 3,
      courses: ['MBA', 'BBA'],
      chapters: [
        'Leadership & Motivation',
        'Team Dynamics & Culture',
        'Talent Acquisition & Performance',
        'Organizational Design',
        'Business Communication & Ethics',
      ],
    },
    {
      name: 'Business Economics & Quantitative Methods',
      slug: 'business-economics-quantitative-methods',
      color: 'blue',
      displayOrder: 4,
      courses: ['MBA', 'BBA'],
      chapters: [
        'Microeconomics & Demand Analysis',
        'Macroeconomics & Monetary Policy',
        'Business Statistics & Forecasting',
        'Operations Research & Linear Programming',
        'Operations & Supply Chain Management',
      ],
    },

    // MCA, BCA & BTech Subjects
    {
      name: 'Programming & Object-Oriented Design',
      slug: 'programming-object-oriented-design',
      color: 'indigo',
      displayOrder: 5,
      courses: ['MCA', 'BCA', 'BTech'],
      chapters: [
        'C & Python Fundamentals',
        'Object-Oriented Programming',
        'Memory Management & Pointers',
        'Exception Handling & File I/O',
        'Design Patterns',
      ],
    },
    {
      name: 'Data Structures & Algorithms',
      slug: 'data-structures-algorithms',
      color: 'violet',
      displayOrder: 6,
      courses: ['MCA', 'BCA', 'BTech'],
      chapters: [
        'Arrays, Strings & Recursion',
        'Linked Lists, Stacks & Queues',
        'Trees & Binary Search Trees',
        'Graphs & Shortest Paths',
        'Dynamic Programming & Greedy',
      ],
    },
    {
      name: 'Database Management Systems (DBMS)',
      slug: 'database-management-systems',
      color: 'teal',
      displayOrder: 7,
      courses: ['MCA', 'BCA', 'BTech'],
      chapters: [
        'ER Modeling & Relational Algebra',
        'SQL Queries & Joins',
        'Normalization & Functional Dependencies',
        'Transactions & Concurrency Control',
        'Indexing & B+ Trees',
      ],
    },
    {
      name: 'Operating Systems & Computer Architecture',
      slug: 'operating-systems-computer-architecture',
      color: 'blue',
      displayOrder: 8,
      courses: ['MCA', 'BCA', 'BTech'],
      chapters: [
        'Process Scheduling & Threads',
        'Deadlocks & Synchronization',
        'Memory Management & Virtual Memory',
        'File Systems & Disk Scheduling',
        'Digital Logic & CPU Architecture',
      ],
    },
    {
      name: 'Computer Networks & Web Technologies',
      slug: 'computer-networks-web-technologies',
      color: 'emerald',
      displayOrder: 9,
      courses: ['MCA', 'BCA', 'BTech'],
      chapters: [
        'OSI & TCP/IP Model',
        'Routing, IP Addressing & Subnetting',
        'HTTP, DNS & Transport Protocols',
        'HTML, CSS, JavaScript & REST APIs',
        'Network Security & Cryptography',
      ],
    },
    {
      name: 'Software Engineering & Discrete Mathematics',
      slug: 'software-engineering-discrete-math',
      color: 'indigo',
      displayOrder: 10,
      courses: ['MCA', 'BTech'],
      chapters: [
        'SDLC & Agile Methodologies',
        'Software Testing & Quality Assurance',
        'Sets, Relations & Graph Theory',
        'Automata & Compiler Concepts',
        'Cloud & Distributed Systems',
      ],
    },
    {
      name: 'Engineering Mathematics',
      slug: 'engineering-mathematics',
      color: 'violet',
      displayOrder: 11,
      courses: ['BTech'],
      chapters: [
        'Linear Algebra & Matrices',
        'Differential & Integral Calculus',
        'Differential Equations',
        'Probability & Random Variables',
        'Numerical Methods',
      ],
    },

    // MSC, BSC (and BCA Math) Subjects
    {
      name: 'Mathematics & Applied Statistics',
      slug: 'mathematics-applied-statistics',
      color: 'blue',
      displayOrder: 12,
      courses: ['MSC', 'BSC', 'BCA'],
      chapters: [
        'Linear Algebra & Vector Spaces',
        'Real & Complex Analysis',
        'Probability Distributions',
        'Statistical Inference & Hypothesis Testing',
        'Multivariable Calculus',
      ],
    },
    {
      name: 'Physics & Electronics',
      slug: 'physics-electronics',
      color: 'teal',
      displayOrder: 13,
      courses: ['MSC', 'BSC'],
      chapters: [
        'Classical Mechanics',
        'Electromagnetism & Optics',
        'Quantum Mechanics',
        'Thermodynamics & Statistical Physics',
        'Semiconductor Electronics',
      ],
    },
    {
      name: 'Chemistry & Life Sciences',
      slug: 'chemistry-life-sciences',
      color: 'emerald',
      displayOrder: 14,
      courses: ['MSC', 'BSC'],
      chapters: [
        'Organic Reaction Mechanisms',
        'Inorganic & Coordination Chemistry',
        'Physical Chemistry & Kinetics',
        'Cell Biology & Genetics',
        'Biochemistry & Molecular Biology',
      ],
    },
    {
      name: 'Research Methodology & Scientific Computing',
      slug: 'research-methodology-scientific-computing',
      color: 'indigo',
      displayOrder: 15,
      courses: ['MSC', 'BSC'],
      chapters: [
        'Research Design & Literature Review',
        'Data Analysis & Python/R',
        'Numerical Simulation',
        'Technical Writing & Ethics',
        'Bioinformatics & Modeling',
      ],
    },
  ];

  console.log('Deactivating legacy entrance-exam subjects if present...');
  await Subject.updateMany(
    { slug: { $in: LEGACY_ENTRANCE_SLUGS } },
    { $set: { isActive: false } }
  );

  console.log('Seeding course subjects and chapters...');
  for (const s of subjectsData) {
    let subject = await Subject.findOne({ slug: s.slug });
    if (!subject) {
      subject = await Subject.create({
        name: s.name,
        slug: s.slug,
        color: s.color,
        displayOrder: s.displayOrder,
        courses: s.courses,
        isActive: true,
      });
      console.log(` Created subject: ${s.name}`);
    } else {
      subject.name = s.name;
      subject.color = s.color;
      subject.displayOrder = s.displayOrder;
      subject.courses = s.courses;
      subject.isActive = true;
      await subject.save();
    }

    for (let i = 0; i < s.chapters.length; i++) {
      const cName = s.chapters[i];
      const cSlug = cName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const existingChap = await Chapter.findOne({ subjectId: subject._id, slug: cSlug });
      if (!existingChap) {
        await Chapter.create({
          subjectId: subject._id,
          name: cName,
          slug: cSlug,
          displayOrder: i + 1,
          isActive: true,
        });
      }
    }
    console.log(` Seeded ${s.chapters.length} chapters for ${s.name}`);
  }
};

// If run directly from CLI
if (process.argv[1]?.endsWith('seedSubjects.js')) {
  (async () => {
    await connectDB();
    await seedSubjectsAndChapters();
    console.log('Finished seeding course subjects and chapters.');
    await closeDB();
    process.exit(0);
  })();
}
