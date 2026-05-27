import Mock from 'mockjs';
import { IWorkbenchProcessRow, IWorkbenchTaskRow, WorkbenchTaskStatus } from '@/types/workbench';
import { getWorkbenchActivityIds } from './activity';

const taskStatuses: WorkbenchTaskStatus[] = ['not_started', 'in_progress', 'completed', 'delayed', 'paused'];
const personNames = ['王静', '王铁', '张三', '李四', '赵六', '刘芳', '陈明', '周伟'];
const deliveryFormats = ['报告文档', '会议纪要', '审批单', '电子表格', '演示文稿', '系统录入'];
const toolsList = ['OA系统', 'Excel', 'Word', 'PowerPoint', '项目管理平台', 'ERP系统', '邮件系统'];

const activityIds = getWorkbenchActivityIds();

function pickActivityId(index: number): string {
  if (!activityIds.length) {
    return `act_fallback_${index}`;
  }
  return activityIds[(index - 1) % activityIds.length];
}

const processData: IWorkbenchProcessRow[] = [];
for (let i = 1; i <= 25; i++) {
  processData.push({
    id: `proc_${String(i).padStart(3, '0')}`,
    activityId: pickActivityId(i),
    processName: Mock.mock('@ctitle(4, 8)'),
    processCode: `LC-${String(i).padStart(3, '0')}`,
    taskCode: `RW-2026-${String(i).padStart(3, '0')}`,
    estimatedDays: Mock.mock('@integer(1, 30)'),
    isKeyNode: Mock.mock('@boolean'),
    deliveryFormat: deliveryFormats[i % deliveryFormats.length],
    notes: Mock.mock('@ctitle(6, 15)'),
    tools: toolsList[i % toolsList.length],
    keyLink: i % 3 === 0 ? `https://example.com/doc/${i}` : '',
  });
}

const taskData: IWorkbenchTaskRow[] = [];
for (let i = 1; i <= 30; i++) {
  const status = taskStatuses[i % taskStatuses.length];
  const startMonth = String((i % 12) + 1).padStart(2, '0');
  const endMonth = String(Math.min((i % 12) + 3, 12)).padStart(2, '0');
  taskData.push({
    id: `task_wb_${String(i).padStart(3, '0')}`,
    activityId: pickActivityId(i),
    taskName: Mock.mock('@ctitle(4, 10)'),
    responsiblePerson: personNames[i % personNames.length],
    executor: personNames[(i + 2) % personNames.length],
    taskStatus: status,
    plannedStartDate: `2026-${startMonth}-01`,
    plannedEndDate: `2026-${endMonth}-28`,
    taskProgress: status === 'completed' ? 100 : Mock.mock('@integer(0, 95)'),
    riskIndex: Mock.mock('@integer(1, 5)'),
    actualEndDate: status === 'completed' ? `2026-${endMonth}-${Mock.mock('@integer(15, 28)')}` : null,
    estimatedHours: Mock.mock('@integer(8, 200)'),
  });
}

Mock.mock(/\/api\/workbench\/process-list/, 'get', (options: any) => {
  const url = new URL('http://localhost' + options.url);
  const keyword = url.searchParams.get('keyword') || '';
  const pageNum = parseInt(url.searchParams.get('pageNum') || '1', 10);
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);

  let filtered = [...processData];
  if (keyword) {
    filtered = filtered.filter(
      (item) => item.processName.includes(keyword) || item.processCode.includes(keyword),
    );
  }

  const start = (pageNum - 1) * pageSize;
  const list = filtered.slice(start, start + pageSize);

  return {
    code: 200,
    message: 'success',
    data: {
      list,
      total: filtered.length,
      pageNum,
      pageSize,
    },
  };
});

Mock.mock(/\/api\/workbench\/task-list/, 'get', (options: any) => {
  const url = new URL('http://localhost' + options.url);
  const keyword = url.searchParams.get('keyword') || '';
  const pageNum = parseInt(url.searchParams.get('pageNum') || '1', 10);
  const pageSize = parseInt(url.searchParams.get('pageSize') || '10', 10);

  let filtered = [...taskData];
  if (keyword) {
    filtered = filtered.filter(
      (item) => item.taskName.includes(keyword) || item.responsiblePerson.includes(keyword),
    );
  }

  const start = (pageNum - 1) * pageSize;
  const list = filtered.slice(start, start + pageSize);

  return {
    code: 200,
    message: 'success',
    data: {
      list,
      total: filtered.length,
      pageNum,
      pageSize,
    },
  };
});
