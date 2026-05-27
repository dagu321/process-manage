export type ActivityStatus = 'unpublished' | 'published';

export type ProcessStatus = 'pending' | 'approving' | 'approved' | 'rejected';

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
  lastNodeDate: string;
  advanceStartDays: number;
  version: number;
  status: ActivityStatus;
  processStatus: ProcessStatus;
  ownerId: string;
  ownerName: string;
}

export interface IDepartment {
  id: string;
  name: string;
}

export interface ITreeNode {
  id: string;
  label: string;
  children?: ITreeNode[];
}

export type TreeCategory = 'department' | 'profession' | 'domain';

export interface ITreeSelectPayload {
  type: TreeCategory;
  id: string;
  label: string;
}

export interface IActivityQueryParams {
  departmentId?: string;
  professionId?: string;
  domainId?: string;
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
  unpublished: '未发布',
  published: '已发布',
};

export const PROCESS_STATUS_MAP: Record<ProcessStatus, string> = {
  pending: '待审批',
  approving: '审批中',
  approved: '审批通过',
  rejected: '已驳回',
};
