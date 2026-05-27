export type TaskLaunchStatus = 'not_launched' | 'launched';

export interface ITaskItem {
  id: string;
  activityId: string;
  name: string;
  code: string;
  deadline: string;
  launchStatus: TaskLaunchStatus;
  departmentName: string;
}

export interface ITaskWorkflowRow {
  id: string;
  level: 1 | 2;
  processCode: string;
  processName: string;
  position: string;
  startDate: string | null;
  endDate: string | null;
  responsiblePerson: string | null;
  executor: string | null;
  children?: ITaskWorkflowRow[];
}

export interface ITaskQueryParams {
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

export interface ITaskWorkflowPayload {
  activityId: string;
  workflowRows: ITaskWorkflowRow[];
}

/** 任务管理：活动工作流中已设置的条件项 */
export interface ITaskWorkflowConditionItem {
  id: string;
  stepId: string;
  processCode: string;
  processName: string;
  conditionName: string;
  matchProcessCode: string;
  unmatchProcessCode: string;
}
