import { ActivityStatus, ProcessStatus } from '@/types/activity';

export interface IActivityBaseInfo {
  name: string;
  code: string;
  profession: string;
  businessDomain: string;
  relatedRegulation: string;
  lastNodeDate: string;
  advanceStartDays: number | null;
  description: string;
  securityLevel: string;
  isAnnualRoutine: boolean;
  department: string;
}

export interface IWorkflowStep {
  id: string;
  level: 1 | 2;
  processName: string;
  processCode: string;
  estimatedDays: number | null;
  isKeyNode: boolean;
  deliveryFormat: string;
  executorPosition: string;
  notes: string;
  keyLink: string;
  tools: string;
  agent: string;
  template: string;
  materials: string;
  latestInstance: string;
  /** 任务执行人（工作台过滤用） */
  assignee?: string;
  /** 流程条件设置 */
  condition?: IWorkflowCondition;
  children?: IWorkflowStep[];
}

export interface IWorkflowCondition {
  conditionText: string;
  /** 符合条件流程 id（弹窗回显用） */
  matchStepId: string;
  /** 不符合条件流程 id（弹窗回显用） */
  unmatchStepId: string;
  /** 符合条件流程编号 */
  matchProcessCode: string;
  /** 不符合条件流程编号 */
  unmatchProcessCode: string;
}

/** 工作台当前登录用户（Mock） */
export const WORKBENCH_CURRENT_USER = '张三';

export type ImportantNodeType = 'major_activity' | 'important_celebration';

export interface IWorkflowBlock {
  steps: IWorkflowStep[];
  importantNode: ImportantNodeType | '';
  childBlock: IWorkflowBlock | null;
}

export interface IActivityFormData {
  baseInfo: IActivityBaseInfo;
  workflow: IWorkflowBlock;
}

export interface IActivityDetail extends IActivityFormData {
  id: string;
  status: ActivityStatus;
  processStatus: ProcessStatus;
}

export const WORKFLOW_LEVEL_LABEL: Record<1 | 2, string> = {
  1: '一级',
  2: '二级',
};

export const IMPORTANT_NODE_OPTIONS: Array<{ label: string; value: ImportantNodeType }> = [
  { label: '重大活动', value: 'major_activity' },
  { label: '重要庆典', value: 'important_celebration' },
];

export const IMPORTANT_NODE_TITLE_MAP: Record<ImportantNodeType, string> = {
  major_activity: '重大活动流程',
  important_celebration: '重要庆典流程',
};

export function createEmptyWorkflowStep(level: 1 | 2): IWorkflowStep {
  return {
    id: `wf_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    level,
    processName: '',
    processCode: '',
    estimatedDays: null,
    isKeyNode: false,
    deliveryFormat: '',
    executorPosition: '',
    notes: '',
    keyLink: '',
    tools: '',
    agent: '',
    template: '',
    materials: '',
    latestInstance: '',
    ...(level === 1 ? { children: [] } : {}),
  };
}

export function recalculateWorkflowCodes(steps: IWorkflowStep[]): void {
  steps.forEach((step, index) => {
    const num = index + 1;
    step.level = 1;
    step.processCode = String(num);
    if (!step.children) {
      step.children = [];
    }
    step.children.forEach((child, childIndex) => {
      child.level = 2;
      child.processCode = `${num}.${childIndex + 1}`;
    });
  });
}

export function createEmptyWorkflowBlock(): IWorkflowBlock {
  return {
    steps: [],
    importantNode: '',
    childBlock: null,
  };
}

export function createEmptyBaseInfo(): IActivityBaseInfo {
  return {
    name: '',
    code: '',
    profession: '',
    businessDomain: '',
    relatedRegulation: '',
    lastNodeDate: '',
    advanceStartDays: null,
    description: '',
    securityLevel: '',
    isAnnualRoutine: false,
    department: '',
  };
}

export function normalizeWorkflowStep(step: Partial<IWorkflowStep> & { id: string }): IWorkflowStep {
  const raw = step as Record<string, unknown>;
  const normalized: IWorkflowStep = {
    id: step.id,
    level: step.level === 2 ? 2 : 1,
    processName: step.processName || '',
    processCode: step.processCode || '',
    estimatedDays: step.estimatedDays ?? null,
    isKeyNode: !!step.isKeyNode,
    deliveryFormat: step.deliveryFormat || '',
    executorPosition: (step.executorPosition as string) || (raw.executor as string) || '',
    notes: step.notes || '',
    keyLink: step.keyLink || '',
    tools: step.tools || '',
    agent: step.agent || '',
    template: step.template || '',
    materials: step.materials || '',
    latestInstance: (step.latestInstance as string) || (raw.historicalImport as string) || '',
    assignee: step.assignee || '',
    condition: step.condition
      ? {
        conditionText: step.condition.conditionText || '',
        matchStepId: step.condition.matchStepId || '',
        unmatchStepId: step.condition.unmatchStepId || '',
        matchProcessCode: step.condition.matchProcessCode || '',
        unmatchProcessCode: step.condition.unmatchProcessCode || '',
      }
      : undefined,
  };
  if (step.children?.length) {
    normalized.children = step.children.map((child) => normalizeWorkflowStep(child));
  } else if (normalized.level === 1) {
    normalized.children = [];
  }
  return normalized;
}

export function normalizeWorkflowBlock(block: Partial<IWorkflowBlock> | null | undefined): IWorkflowBlock {
  if (!block) {
    return createEmptyWorkflowBlock();
  }
  return {
    steps: (block.steps || []).map((step) => normalizeWorkflowStep(step)),
    importantNode: block.importantNode || '',
    childBlock: block.importantNode
      ? normalizeWorkflowBlock(block.childBlock || createEmptyWorkflowBlock())
      : null,
  };
}

export function migrateLegacyFormPayload(data: Record<string, unknown>): IActivityFormData {
  if (data.workflow) {
    return {
      baseInfo: migrateLegacyBaseInfo(data.baseInfo as Record<string, unknown>),
      workflow: normalizeWorkflowBlock(data.workflow as IWorkflowBlock),
    };
  }
  const baseInfo = migrateLegacyBaseInfo(data.baseInfo as Record<string, unknown>);
  const workflowSteps = (data.workflowSteps as IWorkflowStep[]) || [];
  const isMajor = !!data.isMajorActivity;
  const majorSteps = (data.majorWorkflowSteps as IWorkflowStep[]) || [];
  return {
    baseInfo,
    workflow: {
      steps: workflowSteps.map((s) => normalizeWorkflowStep(s)),
      importantNode: isMajor ? 'major_activity' : '',
      childBlock: isMajor
        ? {
          steps: majorSteps.map((s) => normalizeWorkflowStep(s)),
          importantNode: '',
          childBlock: null,
        }
        : null,
    },
  };
}

function migrateLegacyBaseInfo(base: Record<string, unknown> | undefined): IActivityBaseInfo {
  const empty = createEmptyBaseInfo();
  if (!base) {
    return empty;
  }
  return {
    ...empty,
    ...base,
    securityLevel: (base.securityLevel as string) || (base.impactLevel as string) || '',
    isAnnualRoutine: typeof base.isAnnualRoutine === 'boolean'
      ? base.isAnnualRoutine
      : !!base.needPendingWork,
    businessDomain: (base.businessDomain as string) || '',
    lastNodeDate: (base.lastNodeDate as string) || (base.lastNode as string) || '',
    advanceStartDays: base.advanceStartDays != null ? (base.advanceStartDays as number) : null,
  };
}

export function cloneWorkflowBlock(block: IWorkflowBlock): IWorkflowBlock {
  return JSON.parse(JSON.stringify(block)) as IWorkflowBlock;
}

/** 一级流程有效预计交付工时：有二级时为子级之和，否则为自身填写值 */
export function getLevel1EffectiveEstimatedDays(step: IWorkflowStep): number | null {
  if (step.level !== 1) {
    return step.estimatedDays;
  }
  if (step.children && step.children.length > 0) {
    const sum = step.children.reduce((acc, child) => acc + (child.estimatedDays || 0), 0);
    return sum || null;
  }
  return step.estimatedDays;
}

/**
 * 校验一级流程预计交付工时（天）是否与提前启动时间/天一致
 * @returns 错误文案，通过时返回 null
 */
export function validateLevel1EstimatedDaysMatchAdvance(
  steps: IWorkflowStep[],
  advanceStartDays: number,
): string | null {
  const level1Steps = steps.filter((step) => step.level === 1);
  if (level1Steps.length === 0) {
    return '请至少添加一条一级工作流程';
  }
  const total = level1Steps.reduce((acc, step) => {
    return acc + (getLevel1EffectiveEstimatedDays(step) || 0);
  }, 0);
  if (total !== advanceStartDays) {
    return `所有一级流程的预计交付工时总和（${total}天）须与提前启动时间/天（${advanceStartDays}天）一致`;
  }
  return null;
}

export function validateWorkflowAgainstAdvanceStart(
  workflow: IWorkflowBlock,
  advanceStartDays: number | null,
): string | null {
  if (advanceStartDays === null || advanceStartDays === undefined) {
    return null;
  }
  let err = validateLevel1EstimatedDaysMatchAdvance(workflow.steps, advanceStartDays);
  if (err) {
    return err;
  }
  if (workflow.childBlock?.steps?.length) {
    err = validateLevel1EstimatedDaysMatchAdvance(workflow.childBlock.steps, advanceStartDays);
  }
  return err;
}

function isStepAssignedToUser(step: IWorkflowStep, assignee: string): boolean {
  return !!step.assignee && step.assignee === assignee;
}

function filterWorkflowSteps(steps: IWorkflowStep[], assignee: string): IWorkflowStep[] {
  const result: IWorkflowStep[] = [];
  steps.forEach((step) => {
    const filteredChildren = step.children
      ? filterWorkflowSteps(step.children, assignee)
      : [];
    if (step.level === 1) {
      if (isStepAssignedToUser(step, assignee) || filteredChildren.length > 0) {
        result.push({
          ...step,
          children: filteredChildren,
        });
      }
    } else if (isStepAssignedToUser(step, assignee)) {
      result.push({ ...step });
    }
  });
  return result;
}

export function filterWorkflowBlockForAssignee(block: IWorkflowBlock, assignee: string): IWorkflowBlock {
  const filteredSteps = filterWorkflowSteps(block.steps, assignee);
  let childBlock: IWorkflowBlock | null = null;
  if (block.importantNode && block.childBlock) {
    const filteredChild = filterWorkflowBlockForAssignee(block.childBlock, assignee);
    if (filteredChild.steps.length > 0) {
      childBlock = {
        steps: filteredChild.steps,
        importantNode: '',
        childBlock: filteredChild.childBlock,
      };
    }
  }
  return {
    steps: filteredSteps,
    importantNode: childBlock ? block.importantNode : '',
    childBlock,
  };
}

function findStepById(steps: IWorkflowStep[], id: string): IWorkflowStep | null {
  for (const step of steps) {
    if (step.id === id) {
      return step;
    }
    if (step.children?.length) {
      const found = findStepById(step.children, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function mergeWorkflowSteps(targetSteps: IWorkflowStep[], editedSteps: IWorkflowStep[]): void {
  editedSteps.forEach((edited) => {
    const target = findStepById(targetSteps, edited.id);
    if (!target) {
      return;
    }
    const children = target.children;
    Object.assign(target, edited);
    target.children = children;
    if (edited.children?.length && target.children) {
      mergeWorkflowSteps(target.children, edited.children);
    }
  });
}

export function mergeWorkflowBlockEdits(target: IWorkflowBlock, edited: IWorkflowBlock): void {
  mergeWorkflowSteps(target.steps, edited.steps);
  if (edited.childBlock && target.childBlock) {
    mergeWorkflowBlockEdits(target.childBlock, edited.childBlock);
  }
}
