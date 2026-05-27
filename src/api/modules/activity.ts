import request from '@/utils/request';
import { IActivityQueryParams, IActivity, IPageResult, ITreeNode, ITransferParams } from '@/types/activity';
import { IActivityDetail, IActivityFormData, IWorkflowBlock } from '@/types/activityForm';

export function getActivityList(params: IActivityQueryParams): Promise<{ data: IPageResult<IActivity> }> {
  return request.get('/activity/list', { params }) as any;
}

export function getDepartmentTree(): Promise<{ data: ITreeNode[] }> {
  return request.get('/activity/departments') as any;
}

export function getProfessionTree(): Promise<{ data: ITreeNode[] }> {
  return request.get('/activity/professions') as any;
}

export function getDomainTree(): Promise<{ data: ITreeNode[] }> {
  return request.get('/activity/domains') as any;
}

export function getActivityDetail(id: string): Promise<{ data: IActivityDetail }> {
  return request.get(`/activity/detail/${id}`) as any;
}

export function createActivity(data: IActivityFormData | Partial<IActivity>): Promise<{ data: IActivity }> {
  return request.post('/activity/create', data) as any;
}

export function updateActivity(data: { id: string } & Partial<IActivityFormData>): Promise<{ data: IActivity }> {
  return request.put('/activity/update', data) as any;
}

export function saveWorkbenchWorkflow(id: string, workflow: IWorkflowBlock): Promise<{ data: null }> {
  return request.put(`/activity/workbench-save/${id}`, { workflow }) as any;
}

export function deleteActivity(id: string): Promise<{ data: null }> {
  return request.delete(`/activity/delete/${id}`) as any;
}

export function submitApproval(id: string): Promise<{ data: null }> {
  return request.post(`/activity/submit-approval/${id}`) as any;
}

export function publishActivityApproval(id: string): Promise<{ data: null }> {
  return request.post(`/activity/publish-approval/${id}`) as any;
}

export function approveActivity(id: string, approved: boolean): Promise<{ data: null }> {
  return request.post(`/activity/approve/${id}`, { approved }) as any;
}

export function shareActivity(id: string): Promise<{ data: null }> {
  return request.post(`/activity/share/${id}`) as any;
}

export function transferActivities(data: ITransferParams): Promise<{ data: null }> {
  return request.post('/activity/transfer', data) as any;
}

export function exportActivityList(params: IActivityQueryParams): Promise<Blob> {
  return request.get('/activity/export', {
    params,
    responseType: 'blob',
  }) as any;
}
