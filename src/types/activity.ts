export type ActivityStatus = 'draft' | 'pending_approval' | 'published' | 'modifying';

export interface IActivity {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  departmentName: string;
  profession: string;
  businessDomain: string;
  relatedSystem: string;
  securityLevel: string;
  isAnnualRoutine: boolean;
  lastNode: string;
  advanceStartDays: number;
  estimatedHours: number;
  version: number;
  status: ActivityStatus;
  ownerId: string;
  ownerName: string;
}

export interface IDepartment {
  id: string;
  name: string;
  businessDomainCount: number;
}

export interface IActivityQueryParams {
  departmentId?: string;
  tab?: 'all' | 'department' | 'mine';
  keyword?: string;
  pageNum: number;
  pageSize: number;
}

export interface IPageResult<T> {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
}

export interface IApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface ITransferParams {
  activityIds: string[];
  targetOwnerId: string;
  targetOwnerName: string;
}

export const STATUS_MAP: Record<ActivityStatus, string> = {
  draft: '未发布',
  pending_approval: '审批中',
  published: '已发布',
  modifying: '更改中',
};
