import { PrismaClient, SystemRole, WorkspaceRole, TaskPriority, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 DevSync Enterprise demo ma‘lumotlari yaratilmoqda...');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('Demo1234!', salt);

  // 1. Demo foydalanuvchilar
  const admin = await prisma.user.upsert({
    where: { email: 'admin@devsync.uz' },
    update: {},
    create: {
      email: 'admin@devsync.uz',
      passwordHash,
      firstName: 'Nurmuhammad',
      lastName: 'Askarov',
      systemRole: SystemRole.SUPER_ADMIN,
    },
  });

  const dev = await prisma.user.upsert({
    where: { email: 'dev@devsync.uz' },
    update: {},
    create: {
      email: 'dev@devsync.uz',
      passwordHash,
      firstName: 'Azizbek',
      lastName: 'Karimov',
      systemRole: SystemRole.USER,
    },
  });

  // 2. Demo Workspace
  const workspace = await prisma.workspace.upsert({
    where: { slug: 'devsync-core-team' },
    update: {},
    create: {
      name: 'DevSync Core Engineering',
      slug: 'devsync-core-team',
      description: 'Asosiy dasturiy mahsulotlar va sprintlarni boshqarish maydoni',
      ownerId: admin.id,
    },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: admin.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: admin.id, role: WorkspaceRole.OWNER },
  });

  await prisma.workspaceMember.upsert({
    where: { workspaceId_userId: { workspaceId: workspace.id, userId: dev.id } },
    update: {},
    create: { workspaceId: workspace.id, userId: dev.id, role: WorkspaceRole.MEMBER },
  });

  // 3. Demo Loyihalar
  const coreProject = await prisma.project.upsert({
    where: { workspaceId_key: { workspaceId: workspace.id, key: 'CORE' } },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: 'Core Platform API',
      key: 'CORE',
      description: 'NestJS, Prisma, WebSockets va RBAC xavfsizlik tizimi',
      color: '#3b82f6',
      leadId: admin.id,
    },
  });

  const uiProject = await prisma.project.upsert({
    where: { workspaceId_key: { workspaceId: workspace.id, key: 'UIX' } },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: 'Next.js Dashboard UI',
      key: 'UIX',
      description: 'Kanban doska, Analitika va Ctrl+K buyruqlar paneli',
      color: '#10b981',
      leadId: dev.id,
    },
  });

  // 4. Demo Vazifalar
  const existingTasks = await prisma.task.count({ where: { projectId: coreProject.id } });
  if (existingTasks === 0) {
    const sampleTasks = [
      {
        taskNumber: 1,
        projectId: coreProject.id,
        title: 'Multi-Tenant JWT & Refresh Token tizimini sozlash',
        description: 'Access token (15m) va Refresh token (7d) aylanishini himoyalash.',
        priority: TaskPriority.URGENT,
        status: TaskStatus.DONE,
        creatorId: admin.id,
        assigneeId: admin.id,
      },
      {
        taskNumber: 2,
        projectId: coreProject.id,
        title: 'Socket.io Real-time Kanban sinxronizatsiyasi',
        description: 'Vazifa statusi o‘zgarganda barcha a‘zolarga jonli uzatish.',
        priority: TaskPriority.HIGH,
        status: TaskStatus.IN_REVIEW,
        creatorId: admin.id,
        assigneeId: dev.id,
      },
      {
        taskNumber: 3,
        projectId: coreProject.id,
        title: 'CSV va PDF hisobot eksportini optimallashtirish',
        description: 'UTF-8 BOM formatida Excel uchun hisobot yaratish.',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.IN_PROGRESS,
        creatorId: admin.id,
        assigneeId: dev.id,
      },
      {
        taskNumber: 4,
        projectId: coreProject.id,
        title: 'Docker Compose va Production CI/CD tekshiruvi',
        description: 'Container healthcheck va avtomatik testlarni ishga tushirish.',
        priority: TaskPriority.HIGH,
        status: TaskStatus.TODO,
        creatorId: admin.id,
        assigneeId: admin.id,
      },
    ];

    for (const t of sampleTasks) {
      const created = await prisma.task.create({ data: t });
      await prisma.activityLog.create({
        data: {
          workspaceId: workspace.id,
          userId: admin.id,
          action: 'TASK_CREATED',
          entityType: 'TASK',
          entityId: created.id,
          metadata: { title: created.title, taskKey: `CORE-${created.taskNumber}` },
        },
      });
    }

    await prisma.task.create({
      data: {
        taskNumber: 1,
        projectId: uiProject.id,
        title: 'Ctrl+K Tezkor Qidiruv Panelini dizayn qilish',
        description: 'Barcha loyiha va vazifalar bo‘ylab tezkor navigatsiya.',
        priority: TaskPriority.MEDIUM,
        status: TaskStatus.DONE,
        creatorId: dev.id,
        assigneeId: dev.id,
      },
    });
  }

  console.log('✅ Seed yakunlandi! Demo login: admin@devsync.uz / Demo1234!');
}

main()
  .catch((e) => {
    console.error('❌ Seed xatosi:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
