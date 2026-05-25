import Mock from 'mockjs';

const departments = [
  { id: '1', name: '办公室（督察办公室）', businessDomainCount: 5 },
  { id: '2', name: '探矿权管理处', businessDomainCount: 3 },
  { id: '3', name: '煤炭及科研管理处（煤层气对外合作管理处）', businessDomainCount: 8 },
  { id: '4', name: '储量资源处', businessDomainCount: 4 },
  { id: '5', name: '老旧承担处（产煤县联网办公室）', businessDomainCount: 2 },
  { id: '6', name: '潮色矿产资源管理处', businessDomainCount: 6 },
  { id: '7', name: '安全生产科', businessDomainCount: 3 },
  { id: '8', name: '矿务处', businessDomainCount: 5 },
  { id: '9', name: '群众工作处（青年工作处）', businessDomainCount: 4 },
  { id: '10', name: '规划处（目标处）', businessDomainCount: 7 },
  { id: '11', name: '人力资源处', businessDomainCount: 3 },
  { id: '12', name: '行政审批处', businessDomainCount: 5 },
  { id: '13', name: '序正处', businessDomainCount: 2 },
  { id: '14', name: '工作办公室', businessDomainCount: 4 },
  { id: '15', name: '印宝处（副省办会处）', businessDomainCount: 3 },
  { id: '16', name: '陆祈阿上传院', businessDomainCount: 6 },
  { id: '17', name: '财务处', businessDomainCount: 4 },
];

const professions = ['地质', '采矿', '安全', '测绘', '环境', '法律', '财务', '行政'];
const businessDomains = ['矿产资源管理', '安全生产监管', '行政审批', '规划编制', '科研管理', '人事管理'];
const securityLevels = ['公开', '内部', '秘密', '机密'];
const statuses: Array<'draft' | 'pending_approval' | 'published' | 'modifying'> = [
  'draft', 'pending_approval', 'published', 'modifying',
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
    const dept = departments[Mock.Random.integer(0, departments.length - 1)];
    const owner = owners[Mock.Random.integer(0, owners.length - 1)];
    list.push({
      id: Mock.Random.guid(),
      name: Mock.Random.ctitle(6, 20),
      code: `ZY-${Mock.Random.string('number', 4)}-${Mock.Random.string('number', 3)}`,
      departmentId: dept.id,
      departmentName: dept.name,
      profession: professions[Mock.Random.integer(0, professions.length - 1)],
      businessDomain: businessDomains[Mock.Random.integer(0, businessDomains.length - 1)],
      relatedSystem: Mock.Random.ctitle(4, 10) + '管理办法',
      securityLevel: securityLevels[Mock.Random.integer(0, securityLevels.length - 1)],
      isAnnualRoutine: Mock.Random.boolean(),
      lastNode: Mock.Random.pick(['部门审批', '领导审批', '归档', '发布']),
      advanceStartDays: Mock.Random.integer(1, 30),
      estimatedHours: Mock.Random.integer(1, 60),
      version: Mock.Random.integer(1, 5),
      status: statuses[Mock.Random.integer(0, statuses.length - 1)],
      ownerId: owner.id,
      ownerName: owner.name,
    });
  }
  return list;
}

const allActivities = generateActivityList(86);

Mock.mock(/\/api\/activity\/list/, 'get', (options: any) => {
  const url = new URL('http://localhost' + options.url);
  const pageNum = parseInt(url.searchParams.get('pageNum') || '1');
  const pageSize = parseInt(url.searchParams.get('pageSize') || '20');
  const keyword = url.searchParams.get('keyword') || '';
  const departmentId = url.searchParams.get('departmentId') || '';
  const tab = url.searchParams.get('tab') || 'all';

  let filtered = [...allActivities];

  if (departmentId) {
    filtered = filtered.filter((item) => item.departmentId === departmentId);
  }

  if (tab === 'mine') {
    filtered = filtered.filter((item) => item.ownerId === 'u1');
  } else if (tab === 'department') {
    filtered = filtered.filter((item) => item.departmentId === '1');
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
  return {
    code: 200,
    message: 'success',
    data: departments,
  };
});

Mock.mock(/\/api\/activity\/create/, 'post', () => {
  return { code: 200, message: '新增成功', data: null };
});

Mock.mock(/\/api\/activity\/update/, 'put', () => {
  return { code: 200, message: '更新成功', data: null };
});

Mock.mock(/\/api\/activity\/delete\//, 'delete', () => {
  return { code: 200, message: '删除成功', data: null };
});

Mock.mock(/\/api\/activity\/submit-approval\//, 'post', () => {
  return { code: 200, message: '提交审批成功', data: null };
});

Mock.mock(/\/api\/activity\/approve\//, 'post', () => {
  return { code: 200, message: '审批成功', data: null };
});

Mock.mock(/\/api\/activity\/share\//, 'post', () => {
  return { code: 200, message: '共享成功', data: null };
});

Mock.mock(/\/api\/activity\/transfer/, 'post', () => {
  return { code: 200, message: '转交成功', data: null };
});

Mock.setup({ timeout: '300-800' });
