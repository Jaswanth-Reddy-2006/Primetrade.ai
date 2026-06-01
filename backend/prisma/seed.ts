import { PrismaClient, Role, TaskStatus, Priority } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding transaction...');

  // Clear existing records safely
  await prisma.task.deleteMany({});
  await prisma.user.deleteMany({});
  console.log('🗑️ Cleared existing task and user records.');

  // Create hashed passwords complying with the strong registration rules
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('AdminPassword123!', saltRounds);
  const userPasswordHash = await bcrypt.hash('UserPassword123!', saltRounds);

  // 1. Seed Accounts
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@primetrade.ai',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });
  console.log('👤 Seeded Admin: admin@primetrade.ai');

  const standardUser = await prisma.user.create({
    data: {
      email: 'user@primetrade.ai',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });
  console.log('👤 Seeded User: user@primetrade.ai');

  // 2. Tasks for standardUser (10 tasks)
  const userTasks = [
    {
      title: 'Review user authentication routes',
      description: 'Audit user registration and login APIs with JWT token validation and password hashing.',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Implement secondary entity CRUD endpoints',
      description: 'Build robust REST APIs for tasks management with validation, versioning and error handling.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Verify input sanitization rules',
      description: 'Test recursive HTML escaping middleware for body payloads to prevent stored XSS attacks.',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Build basic frontend supportive UI',
      description: 'Create login, register, and protected dashboard screens connecting with backend APIs.',
      status: TaskStatus.PENDING,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Setup error handling blocks',
      description: 'Configure centralized Express error handler middleware to capture validation or custom errors.',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Write project API documentation',
      description: 'Create comprehensive Swagger OpenAPI specs for evaluation and testing.',
      status: TaskStatus.PENDING,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Verify JWT cookie handling security',
      description: 'Check cookie policies, httpOnly settings, and secure flags for token transmission.',
      status: TaskStatus.PENDING,
      priority: Priority.LOW,
      dueDate: null,
      userId: standardUser.id,
    },
    {
      title: 'Review scalability note',
      description: 'Prepare a short scalability guide outlining microservices, caching, load balancing and DB scaling.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.LOW,
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Perform cross-origin resource sharing (CORS) check',
      description: 'Restrict allowed API client connections to safe domains and inspect preflight request settings.',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Harden Express request rate limiter values',
      description: 'Configure sliding window limits on authentication routes to mitigate automated brute force operations.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Test local database backup integrity',
      description: 'Execute mock restore operations from cold storage SQL backups to verify recovery procedures.',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    },
    {
      title: 'Optimize CSS bundle delivery paths',
      description: 'Compress static layouts and remove redundant CSS styles to speed up browser rendering indices.',
      status: TaskStatus.PENDING,
      priority: Priority.LOW,
      dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      userId: standardUser.id,
    }
  ];

  // 3. Tasks for adminUser (15 tasks total)
  const adminTasks = [
    {
      title: '[SYSTEM] Audit database schema indices',
      description: 'Verify index mappings on foreign key fields to speed up complex query response times.',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Evaluate evaluation criteria checklists',
      description: 'Ensure API design, security practices, database design, and frontend integration conform perfectly.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Deploy Docker Compose containerized environment',
      description: 'Verify multi-container orchestrations of backend API service and Postgres relational database.',
      status: TaskStatus.PENDING,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Review system Winston logs rotation policies',
      description: 'Configure Winston logger file transports to handle daily file logs rolling successfully.',
      status: TaskStatus.COMPLETED,
      priority: Priority.LOW,
      dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Perform role based access tests',
      description: 'Validate authorization boundaries separating ADMIN access overrides from standard USER task scoping.',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Test application load balancing',
      description: 'Setup load test configurations to check node responsiveness under simulated high concurrent logins.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Build Github Actions workflow',
      description: 'Configure CI/CD pipelines to build the monorepo on push and verify code quality steps.',
      status: TaskStatus.PENDING,
      priority: Priority.LOW,
      dueDate: null,
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Complete backend intern project presentation',
      description: 'Outline architectural diagram, tech stack choices, and key deliverables for the final evaluation.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Audit SSL network termination endpoints',
      description: 'Inspect Nginx or load balancer reverse proxy SSL handshakes to enforce TLS 1.3 standards.',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Configure remote pg_dump automatic back-up schedules',
      description: 'Write periodic shell scripts executing pg_dump binary uploads to secure AWS S3 cold storage folders.',
      status: TaskStatus.PENDING,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Perform automated OWASP dependency scans',
      description: 'Scan package-lock dependency trees for critical security vulnerabilities and resolve outdated packages.',
      status: TaskStatus.COMPLETED,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Evaluate middleware input validation schemas',
      description: 'Audit Express input payloads against Zod validation models to block malicious request payloads.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Audit server memory leakage parameters',
      description: 'Profile Node.js heap dump profiles to determine source of simulated request socket leaks.',
      status: TaskStatus.PENDING,
      priority: Priority.LOW,
      dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Analyze Neon SQL slow queries performance metrics',
      description: 'Identify query executions taking > 100ms and recommend database query indexing refinements.',
      status: TaskStatus.COMPLETED,
      priority: Priority.MEDIUM,
      dueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    },
    {
      title: '[SYSTEM] Review Docker container build configurations',
      description: 'Harden Node base images using Alpine profiles, removing unnecessary shell utilities to decrease attack surface.',
      status: TaskStatus.PENDING,
      priority: Priority.HIGH,
      dueDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      userId: adminUser.id,
    }
  ];

  const allTasks = [...userTasks, ...adminTasks];

  for (const task of allTasks) {
    await prisma.task.create({ data: task });
  }

  console.log(`✅ Seeded ${allTasks.length} tasks successfully.`);
  console.log('🌱 Seeding process complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed with error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
