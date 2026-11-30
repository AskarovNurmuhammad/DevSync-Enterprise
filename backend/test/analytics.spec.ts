import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { AnalyticsService } from '../src/analytics/analytics.service';
import { CacheService } from '../src/cache/cache.service';

describe('AnalyticsService', () => {
  const now = new Date();
  const mockPrisma: any = {
    workspaceMember: {
      findUnique: async () => ({
        workspaceId: 'ws-1',
        userId: 'u-1',
        role: 'OWNER',
        workspace: { id: 'ws-1', slug: 'devsync-core' },
      }),
      findMany: async () => [
        {
          role: 'OWNER',
          user: { id: 'u-1', firstName: 'Nurmuhammad', lastName: 'Askarov', email: 'admin@devsync.uz' },
        },
      ],
    },
    project: {
      findMany: async () => [
        { id: 'p-1', name: 'Core API', key: 'CORE', color: '#3b82f6' },
      ],
    },
    task: {
      findMany: async () => [
        {
          id: 't-1',
          taskNumber: 1,
          title: 'JWT Auth, & Security',
          status: TaskStatus.DONE,
          priority: TaskPriority.URGENT,
          projectId: 'p-1',
          assigneeId: 'u-1',
          createdAt: now,
          updatedAt: now,
          project: { key: 'CORE', name: 'Core API' },
          assignee: { firstName: 'Nurmuhammad', lastName: 'Askarov', email: 'admin@devsync.uz' },
          creator: { firstName: 'Nurmuhammad', lastName: 'Askarov' },
        },
        {
          id: 't-2',
          taskNumber: 2,
          title: 'WebSocket Live Board',
          status: TaskStatus.IN_PROGRESS,
          priority: TaskPriority.HIGH,
          projectId: 'p-1',
          assigneeId: 'u-1',
          createdAt: now,
          updatedAt: now,
          project: { key: 'CORE', name: 'Core API' },
          assignee: { firstName: 'Nurmuhammad', lastName: 'Askarov', email: 'admin@devsync.uz' },
          creator: { firstName: 'Nurmuhammad', lastName: 'Askarov' },
        },
      ],
    },
  };

  it('computes accurate workspace summary metrics', async () => {
    const service = new AnalyticsService(mockPrisma, new CacheService());
    const overview = await service.getWorkspaceOverview('ws-1', 'u-1');

    assert.equal(overview.summary.totalProjects, 1);
    assert.equal(overview.summary.totalTasks, 2);
    assert.equal(overview.summary.completedTasks, 1);
    assert.equal(overview.summary.completionRate, 50);
    assert.equal(overview.tasksByStatus.DONE, 1);
    assert.equal(overview.tasksByStatus.IN_PROGRESS, 1);
    assert.equal(overview.dailyActivity.length, 7);
  });

  it('exports valid UTF-8 BOM CSV with escaped commas', async () => {
    const service = new AnalyticsService(mockPrisma, new CacheService());
    const { filename, csvContent } = await service.exportWorkspaceTasksCsv('ws-1', 'u-1');

    assert.equal(filename, 'devsync-devsync-core-report.csv');
    assert.equal(csvContent.startsWith('\uFEFF'), true);
    assert.equal(csvContent.includes('"JWT Auth, & Security"'), true);
    assert.equal(csvContent.includes('CORE-1'), true);
  });
});
