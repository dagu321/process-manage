import Mock from 'mockjs';
import { clearSavedTaskWorkflow } from './taskWorkflowState';

const departmentTree = [
  {
    id: 'd1', label: '办公室（督察办公室）', children: [
      { id: 'd1-1', label: '综合协调科' },
      { id: 'd1-2', label: '督察督办科' },
    ],
  },
  {
    id: 'd2', label: '探矿权管理处', children: [
      { id: 'd2-1', label: '探矿权审批科' },
      { id: 'd2-2', label: '矿业权评估科' },
    ],
  },
  {
    id: 'd3', label: '煤炭及科研管理处', children: [
      { id: 'd3-1', label: '煤炭管理科' },
      { id: 'd3-2', label: '科研项目科' },
    ],
  },
  {
    id: 'd4', label: '储量资源处', children: [
      { id: 'd4-1', label: '储量评审科' },
      { id: 'd4-2', label: '资源统计科' },
    ],
  },
  { id: 'd5', label: '安全生产科' },
  {
    id: 'd6', label: '规划处（目标处）', children: [
      { id: 'd6-1', label: '战略规划科' },
      { id: 'd6-2', label: '目标考核科' },
    ],
  },
  { id: 'd7', label: '人力资源处' },
  { id: 'd8', label: '行政审批处' },
  { id: 'd9', label: '财务处' },
];

const professionTree = [
  {
    id: 'p1', label: '地质', children: [
      { id: 'p1-1', label: '矿产地质' },
      { id: 'p1-2', label: '水文地质' },
      { id: 'p1-3', label: '工程地质' },
    ],
  },
  {
    id: 'p2', label: '采矿', children: [
      { id: 'p2-1', label: '露天开采' },
      { id: 'p2-2', label: '井下开采' },
    ],
  },
  {
    id: 'p3', label: '安全', children: [
      { id: 'p3-1', label: '安全评价' },
      { id: 'p3-2', label: '安全监测' },
    ],
  },
  { id: 'p4', label: '测绘' },
  {
    id: 'p5', label: '环境', children: [
      { id: 'p5-1', label: '环境影响评价' },
      { id: 'p5-2', label: '生态修复' },
    ],
  },
  { id: 'p6', label: '法律' },
  { id: 'p7', label: '财务' },
  { id: 'p8', label: '行政' },
];

const domainTree = [
  {
    id: 'dm1', label: '矿产资源管理', children: [
      { id: 'dm1-1', label: '矿权管理' },
      { id: 'dm1-2', label: '资源配置' },
      { id: 'dm1-3', label: '储量管理' },
    ],
  },
  {
    id: 'dm2', label: '安全生产监管', children: [
      { id: 'dm2-1', label: '安全检查' },
      { id: 'dm2-2', label: '事故调查' },
    ],
  },
  {
    id: 'dm3', label: '行政审批', children: [
      { id: 'dm3-1', label: '许可审批' },
      { id: 'dm3-2', label: '备案管理' },
    ],
  },
  { id: 'dm4', label: '规划编制' },
  { id: 'dm5', label: '科研管理' },
  { id: 'dm6', label: '人事管理' },
];

const departmentNames = ['办公室（督察办公室）', '探矿权管理处', '煤炭及科研管理处', '储量资源处', '安全生产科', '规划处（目标处）', '人力资源处', '行政审批处', '财务处'];
const professions = ['地质', '采矿', '安全', '测绘', '环境', '法律', '财务', '行政'];
const businessDomains = ['矿产资源管理', '安全生产监管', '行政审批', '规划编制', '科研管理', '人事管理'];
const securityLevels = ['公开', '内部', '秘密', '机密'];
const statusPairs: Array<{ status: 'unpublished' | 'published'; processStatus: 'pending' | 'approving' | 'approved' | 'rejected' }> = [
  { status: 'unpublished', processStatus: 'pending' },
  { status: 'unpublished', processStatus: 'approving' },
  { status: 'unpublished', processStatus: 'rejected' },
  { status: 'published', processStatus: 'approved' },
];
const owners = [
  { id: 'u1', name: '张三' },
  { id: 'u2', name: '李四' },
  { id: 'u3', name: '王五' },
  { id: 'u4', name: '赵六' },
  { id: 'u5', name: '孙七' },
];

function generateActivityList(count: number) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const deptIndex = Mock.Random.integer(0, departmentNames.length - 1);
    const owner = owners[Mock.Random.integer(0, owners.length - 1)];
    const pair = statusPairs[Mock.Random.integer(0, statusPairs.length - 1)];
    list.push({
      id: Mock.Random.guid(),
      name: Mock.Random.ctitle(6, 20),
      code: `ZY-${Mock.Random.string('number', 4)}-${Mock.Random.string('number', 3)}`,
      departmentId: departmentTree[deptIndex].id,
      departmentName: departmentNames[deptIndex],
      profession: professions[Mock.Random.integer(0, professions.length - 1)],
      businessDomain: businessDomains[Mock.Random.integer(0, businessDomains.length - 1)],
      relatedSystem: Mock.Random.ctitle(4, 10) + '管理办法',
      securityLevel: securityLevels[Mock.Random.integer(0, securityLevels.length - 1)],
      isAnnualRoutine: Mock.Random.boolean(),
      lastNodeDate: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      advanceStartDays: Mock.Random.integer(1, 30),
      version: Mock.Random.integer(1, 5),
      status: pair.status,
      processStatus: pair.processStatus,
      ownerId: owner.id,
      ownerName: owner.name,
    });
  }
  return list;
}

const allActivities = generateActivityList(86);

const formDetailStore: Record<string, object> = {};

function sampleWorkflowSteps() {
  return [
    {
      id: 'wf_1',
      level: 1,
      processName: '方案编制',
      processCode: '1',
      estimatedDays: 5,
      isKeyNode: true,
      deliveryFormat: '文档',
      executorPosition: '技术岗',
      notes: '',
      keyLink: '',
      tools: '',
      agent: '',
      template: '',
      materials: '',
      assignee: '张三',
      latestInstance: '',
      children: [
        {
          id: 'wf_1_1',
          level: 2,
          processName: '资料收集',
          processCode: '1.1',
          estimatedDays: 2,
          isKeyNode: false,
          deliveryFormat: '清单',
          executorPosition: '',
          assignee: '张三',
          notes: '',
          keyLink: '',
          tools: '',
          agent: '',
          template: '',
          materials: '',
          latestInstance: '',
        },
      ],
    },
    {
      id: 'wf_2',
      level: 1,
      processName: '审核报批',
      processCode: '2',
      estimatedDays: 3,
      isKeyNode: false,
      deliveryFormat: '审批单',
      executorPosition: '',
      notes: '',
      keyLink: '',
      tools: '',
      agent: '',
      template: '',
      materials: '',
      latestInstance: '',
      assignee: '李四',
      children: [],
    },
  ];
}

export function getWorkbenchActivityIds(): string[] {
  return allActivities.slice(0, 30).map((item) => item.id);
}

export const revokedFromTaskList = new Set<string>();

export function getPublishedActivitiesForTask(): typeof allActivities {
  return allActivities.filter(
    (item) => item.status === 'published' && item.processStatus === 'approved',
  );
}

function applyPublishedStatus(activity: (typeof allActivities)[0], id: string): void {
  activity.status = 'published';
  activity.processStatus = 'approved';
  if (formDetailStore[id]) {
    const stored = formDetailStore[id] as { status: string; processStatus: string };
    stored.status = 'published';
    stored.processStatus = 'approved';
  }
}

export function getActivityFormDetailForTask(activityId: string): object | null {
  const activity = allActivities.find((item) => item.id === activityId);
  if (!activity) {
    return null;
  }
  return buildFormDetailFromActivity(activity);
}

function buildFormDetailFromActivity(activity: (typeof allActivities)[0]) {
  const stored = formDetailStore[activity.id];
  if (stored) {
    return stored;
  }
  return {
    id: activity.id,
    status: activity.status,
    processStatus: activity.processStatus,
    baseInfo: {
      name: activity.name,
      code: activity.code,
      profession: activity.profession,
      businessDomain: activity.businessDomain,
      relatedRegulation: activity.relatedSystem,
      lastNodeDate: activity.lastNodeDate,
      advanceStartDays: activity.advanceStartDays,
      description: '流程说明示例',
      securityLevel: activity.securityLevel,
      isAnnualRoutine: activity.isAnnualRoutine,
      department: activity.departmentName,
    },
    workflow: {
      steps: sampleWorkflowSteps(),
      importantNode: '',
      childBlock: null,
    },
  };
}

function collectTreeIds(nodes: Array<{ id: string; children?: Array<{ id: string }> }>, targetId: string): string[] {
  for (const node of nodes) {
    if (node.id === targetId) {
      const ids = [node.id];
      if (node.children) {
        node.children.forEach((child) => ids.push(child.id));
      }
      return ids;
    }
    if (node.children) {
      for (const child of node.children) {
        if (child.id === targetId) {
          return [child.id];
        }
      }
    }
  }
  return [];
}

Mock.mock(/\/api\/activity\/list/, 'get', (options: any) => {
  const url = new URL('http://localhost' + options.url);
  const pageNum = parseInt(url.searchParams.get('pageNum') || '1');
  const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
  const keyword = url.searchParams.get('keyword') || '';
  const departmentId = url.searchParams.get('departmentId') || '';
  const professionId = url.searchParams.get('professionId') || '';
  const domainId = url.searchParams.get('domainId') || '';
  const tab = url.searchParams.get('tab') || 'all';

  let filtered = [...allActivities];

  if (departmentId) {
    const deptIds = collectTreeIds(departmentTree, departmentId);
    filtered = filtered.filter((item) => deptIds.includes(item.departmentId));
  }

  if (professionId) {
    const profNode = professionTree.find((p) => p.id === professionId);
    if (profNode) {
      filtered = filtered.filter((item) => item.profession === profNode.label);
    } else {
      for (const parent of professionTree) {
        const child = (parent as any).children?.find((c: any) => c.id === professionId);
        if (child) {
          filtered = filtered.filter((item) => item.profession === parent.label);
          break;
        }
      }
    }
  }

  if (domainId) {
    const domNode = domainTree.find((d) => d.id === domainId);
    if (domNode) {
      filtered = filtered.filter((item) => item.businessDomain === domNode.label);
    } else {
      for (const parent of domainTree) {
        const child = (parent as any).children?.find((c: any) => c.id === domainId);
        if (child) {
          filtered = filtered.filter((item) => item.businessDomain === parent.label);
          break;
        }
      }
    }
  }

  if (tab === 'mine') {
    filtered = filtered.filter((item) => item.ownerId === 'u1');
  } else if (tab === 'department') {
    filtered = filtered.filter((item) => item.departmentId === 'd1');
  }

  if (keyword) {
    filtered = filtered.filter(
      (item) => item.name.includes(keyword) || item.code.includes(keyword),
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

Mock.mock(/\/api\/activity\/departments/, 'get', () => {
  return { code: 200, message: 'success', data: departmentTree };
});

Mock.mock(/\/api\/activity\/professions/, 'get', () => {
  return { code: 200, message: 'success', data: professionTree };
});

Mock.mock(/\/api\/activity\/domains/, 'get', () => {
  return { code: 200, message: 'success', data: domainTree };
});

Mock.mock(/\/api\/activity\/detail\//, 'get', (options: { url: string }) => {
  const id = options.url.split('/').pop() || '';
  const activity = allActivities.find((item) => item.id === id);
  if (!activity) {
    return { code: 404, message: '活动不存在', data: null };
  }
  return {
    code: 200,
    message: 'success',
    data: buildFormDetailFromActivity(activity),
  };
});

Mock.mock(/\/api\/activity\/create/, 'post', (options: { body: string }) => {
  const payload = JSON.parse(options.body || '{}');
  const deptName = payload.baseInfo?.department || departmentNames[0];
  const dept = departmentTree.find((d) => d.label === deptName) || departmentTree[0];
  const newActivity = {
    id: Mock.Random.guid(),
    name: payload.baseInfo?.name || '新活动',
    code: payload.baseInfo?.code || `ZY-${Mock.Random.string('number', 4)}`,
    departmentId: dept.id,
    departmentName: deptName,
    profession: payload.baseInfo?.profession || professions[0],
    businessDomain: payload.baseInfo?.businessDomain || businessDomains[0],
    relatedSystem: payload.baseInfo?.relatedRegulation || '',
    securityLevel: payload.baseInfo?.securityLevel || '内部',
    isAnnualRoutine: !!payload.baseInfo?.isAnnualRoutine,
    lastNodeDate: payload.baseInfo?.lastNodeDate || '',
    advanceStartDays: payload.baseInfo?.advanceStartDays ?? 0,
    version: 1,
    status: 'unpublished' as const,
    processStatus: 'pending' as const,
    ownerId: 'u1',
    ownerName: '张三',
  };
  allActivities.unshift(newActivity);
  formDetailStore[newActivity.id] = {
    id: newActivity.id,
    status: 'unpublished',
    processStatus: 'pending',
    ...payload,
  };
  return { code: 200, message: '新增成功', data: newActivity };
});

Mock.mock(/\/api\/activity\/update/, 'put', (options: { body: string }) => {
  const payload = JSON.parse(options.body || '{}');
  const activity = allActivities.find((item) => item.id === payload.id);
  if (activity && payload.baseInfo) {
    activity.name = payload.baseInfo.name;
    activity.code = payload.baseInfo.code;
    activity.profession = payload.baseInfo.profession;
    activity.departmentName = payload.baseInfo.department;
    activity.relatedSystem = payload.baseInfo.relatedRegulation;
    activity.securityLevel = payload.baseInfo.securityLevel;
    activity.businessDomain = payload.baseInfo.businessDomain;
    activity.isAnnualRoutine = !!payload.baseInfo.isAnnualRoutine;
    activity.lastNodeDate = payload.baseInfo.lastNodeDate || '';
    activity.advanceStartDays = payload.baseInfo.advanceStartDays ?? 0;
    if (activity.status === 'published' && activity.processStatus === 'approved') {
      activity.status = 'unpublished';
      activity.processStatus = 'pending';
    }
    formDetailStore[activity.id] = {
      ...payload,
      status: activity.status,
      processStatus: activity.processStatus,
    };
  }
  return { code: 200, message: '更新成功', data: activity || null };
});

Mock.mock(/\/api\/activity\/delete\//, 'delete', () => {
  return { code: 200, message: '删除成功', data: null };
});

Mock.mock(/\/api\/activity\/publish-approval\//, 'post', (options: { url: string }) => {
  const id = options.url.split('/').pop() || '';
  const activity = allActivities.find((item) => item.id === id);
  if (activity) {
    applyPublishedStatus(activity, id);
    revokedFromTaskList.delete(id);
    clearSavedTaskWorkflow(id);
  }
  return { code: 200, message: '审批发布成功', data: null };
});

Mock.mock(/\/api\/activity\/submit-approval\//, 'post', (options: { url: string }) => {
  const id = options.url.split('/').pop() || '';
  const activity = allActivities.find((item) => item.id === id);
  if (activity) {
    activity.status = 'unpublished';
    activity.processStatus = 'approving';
    if (formDetailStore[id]) {
      const stored = formDetailStore[id] as { status: string; processStatus: string };
      stored.status = 'unpublished';
      stored.processStatus = 'approving';
    }
  }
  return { code: 200, message: '提交审批成功', data: null };
});

Mock.mock(/\/api\/activity\/approve\//, 'post', (options: { url: string; body: string }) => {
  const id = options.url.split('/').pop() || '';
  const body = JSON.parse(options.body || '{}');
  const activity = allActivities.find((item) => item.id === id);
  if (activity) {
    if (body.approved) {
      activity.status = 'published';
      activity.processStatus = 'approved';
    } else {
      activity.status = 'unpublished';
      activity.processStatus = 'rejected';
    }
    if (formDetailStore[id]) {
      const stored = formDetailStore[id] as { status: string; processStatus: string };
      stored.status = activity.status;
      stored.processStatus = activity.processStatus;
    }
  }
  return { code: 200, message: '审批成功', data: null };
});

Mock.mock(/\/api\/activity\/share\//, 'post', () => {
  return { code: 200, message: '共享成功', data: null };
});

Mock.mock(/\/api\/activity\/transfer/, 'post', () => {
  return { code: 200, message: '转交成功', data: null };
});

Mock.mock(/\/api\/activity\/workbench-save\//, 'put', (options: { url: string; body: string }) => {
  const id = options.url.split('/').pop() || '';
  const payload = JSON.parse(options.body || '{}');
  const stored = formDetailStore[id] as { workflow?: object } | undefined;
  if (stored && payload.workflow) {
    stored.workflow = payload.workflow;
  }
  return { code: 200, message: '保存成功', data: null };
});

Mock.setup({ timeout: '300-800' });
