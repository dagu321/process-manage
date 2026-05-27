import Mock from 'mockjs';
import { ITaskItem, ITaskWorkflowRow, TaskLaunchStatus } from '@/types/task';
import { IWorkflowBlock } from '@/types/activityForm';
import { convertActivityWorkflowToTaskRows } from '@/utils/taskWorkflowFromActivity';
import { getPublishedActivitiesForTask, getActivityFormDetailForTask, revokedFromTaskList } from './activity';
import { savedWorkflows } from './taskWorkflowState';
import { collectWorkflowConditions } from '@/utils/collectWorkflowConditions';

const personOptions = ['王静', '王铁', '张三', '李四', '赵六'];

interface ITaskMeta {
  launchStatus: TaskLaunchStatus;
  deadline: string;
}

const taskMetaCache: Record<string, ITaskMeta> = {};

function formatDeadlineFromActivity(activity: {
  advanceStartDays: number;
}): string {
  const date = new Date();
  date.setDate(date.getDate() + (activity.advanceStartDays || 30));
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}/${m}/${d}`;
}

function buildPublishedTaskList(): ITaskItem[] {
  return getPublishedActivitiesForTask()
    .filter((activity) => !revokedFromTaskList.has(activity.id))
    .map((activity) => {
      const cached = taskMetaCache[activity.id];
      return {
        id: `task_${activity.id}`,
        activityId: activity.id,
        name: activity.name,
        code: activity.code,
        deadline: cached?.deadline || formatDeadlineFromActivity(activity),
        launchStatus: cached?.launchStatus || 'not_launched',
        departmentName: activity.departmentName,
      };
    });
}

function deepCloneWorkflow(rows: ITaskWorkflowRow[]): ITaskWorkflowRow[] {
  return JSON.parse(JSON.stringify(rows));
}

function getDefaultWorkflowRows(): ITaskWorkflowRow[] {
  return [
    {
      id: 'wf_default_1',
      level: 1,
      processCode: '1',
      processName: '默认一级流程',
      position: '主管负责',
      startDate: null,
      endDate: null,
      responsiblePerson: null,
      executor: null,
      children: [],
    },
  ];
}

function getWorkflowForActivity(activityId: string): ITaskWorkflowRow[] {
  if (savedWorkflows[activityId]) {
    return deepCloneWorkflow(savedWorkflows[activityId]);
  }

  const detail = getActivityFormDetailForTask(activityId) as { workflow?: IWorkflowBlock } | null;
  if (detail?.workflow) {
    const rows = convertActivityWorkflowToTaskRows(detail.workflow);
    if (rows.length > 0) {
      return deepCloneWorkflow(rows);
    }
  }

  return getDefaultWorkflowRows();
}

function parseDeadline(deadline: string): Date {
  const parts = deadline.replace(/\//g, '-').split('-');
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
}

function ensureTaskMeta(activityId: string): ITaskMeta {
  if (!taskMetaCache[activityId]) {
    const activity = getPublishedActivitiesForTask().find((item) => item.id === activityId);
    taskMetaCache[activityId] = {
      launchStatus: 'not_launched',
      deadline: activity ? formatDeadlineFromActivity(activity) : '2026/12/31',
    };
  }
  return taskMetaCache[activityId];
}

Mock.mock(/\/api\/task\/published-list/, 'get', (options: any) => {
  const url = new URL('http://localhost' + options.url);
  const keyword = url.searchParams.get('keyword') || '';
  const startDate = url.searchParams.get('startDate') || '';
  const endDate = url.searchParams.get('endDate') || '';

  let filtered = buildPublishedTaskList();

  if (keyword) {
    filtered = filtered.filter(
      (item) => item.name.includes(keyword) || item.code.includes(keyword),
    );
  }

  if (startDate) {
    const start = new Date(startDate);
    filtered = filtered.filter((item) => parseDeadline(item.deadline) >= start);
  }

  if (endDate) {
    const end = new Date(endDate);
    filtered = filtered.filter((item) => parseDeadline(item.deadline) <= end);
  }

  return {
    code: 200,
    message: 'success',
    data: filtered,
  };
});

Mock.mock(/\/api\/task\/workflow\/[^/]+$/, 'get', (options: any) => {
  const activityId = options.url.split('/').pop();
  return {
    code: 200,
    message: 'success',
    data: getWorkflowForActivity(activityId),
  };
});

Mock.mock(/\/api\/task\/workflow\/save/, 'post', (options: any) => {
  const body = JSON.parse(options.body);
  savedWorkflows[body.activityId] = deepCloneWorkflow(body.workflowRows);
  return { code: 200, message: '保存成功', data: null };
});

Mock.mock(/\/api\/task\/launch\//, 'post', (options: any) => {
  const activityId = options.url.split('/').pop() || '';
  const meta = ensureTaskMeta(activityId);
  meta.launchStatus = 'launched';
  return { code: 200, message: '发起任务成功', data: null };
});

Mock.mock(/\/api\/task\/revoke\//, 'post', (options: any) => {
  const activityId = options.url.split('/').pop() || '';
  const published = getPublishedActivitiesForTask().find((item) => item.id === activityId);
  if (!published) {
    return { code: 400, message: '活动未发布或不存在', data: null };
  }
  const meta = ensureTaskMeta(activityId);
  if (meta.launchStatus === 'launched') {
    return { code: 400, message: '已发起的任务不能撤销', data: null };
  }
  revokedFromTaskList.add(activityId);
  delete savedWorkflows[activityId];
  return { code: 200, message: '撤销成功', data: null };
});

Mock.mock(/\/api\/task\/person-options/, 'get', () => {
  return {
    code: 200,
    message: 'success',
    data: personOptions,
  };
});

Mock.mock(/\/api\/task\/conditions\/[^/]+$/, 'get', (options: any) => {
  const activityId = options.url.split('/').pop();
  const detail = getActivityFormDetailForTask(activityId) as { workflow?: IWorkflowBlock } | null;
  const data = collectWorkflowConditions(detail?.workflow || null);
  return {
    code: 200,
    message: 'success',
    data,
  };
});
