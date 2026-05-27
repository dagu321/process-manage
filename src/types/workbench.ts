export type WorkbenchTaskStatus = 'not_started' | 'in_progress' | 'completed' | 'delayed' | 'paused';

export const WORKBENCH_TASK_STATUS_MAP: Record<WorkbenchTaskStatus, string> = {
  not_started: '未开始',
  in_progress: '进行中',
  completed: '已完成',
  delayed: '已延期',
  paused: '已暂停',
};

export interface IWorkbenchProcessRow {
  id: string;
  activityId: string;
  processName: string;
  processCode: string;
  taskCode: string;
  estimatedDays: number | null;
  isKeyNode: boolean;
  deliveryFormat: string;
  notes: string;
  tools: string;
  keyLink: string;
}

export interface IWorkbenchTaskRow {
  id: string;
  activityId: string;
  taskName: string;
  responsiblePerson: string;
  executor: string;
  taskStatus: WorkbenchTaskStatus;
  plannedStartDate: string;
  plannedEndDate: string;
  taskProgress: number;
  riskIndex: number;
  actualEndDate: string | null;
  estimatedHours: number | null;
}

export interface IWorkbenchQueryParams {
  keyword?: string;
  pageNum: number;
  pageSize: number;
}
