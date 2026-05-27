import request from '@/utils/request';
import {
  ITaskItem,
  ITaskQueryParams,
  ITaskWorkflowRow,
  ITaskWorkflowPayload,
  ITaskWorkflowConditionItem,
} from '@/types/task';

export function getPublishedTaskList(params?: ITaskQueryParams): Promise<{ data: ITaskItem[] }> {
  return request.get('/task/published-list', { params }) as any;
}

export function getTaskWorkflow(activityId: string): Promise<{ data: ITaskWorkflowRow[] }> {
  return request.get(`/task/workflow/${activityId}`) as any;
}

export function saveTaskWorkflow(data: ITaskWorkflowPayload): Promise<{ data: null }> {
  return request.post('/task/workflow/save', data) as any;
}

export function launchTask(activityId: string): Promise<{ data: null }> {
  return request.post(`/task/launch/${activityId}`) as any;
}

export function revokePublishedActivity(activityId: string): Promise<{ data: null }> {
  return request.post(`/task/revoke/${activityId}`) as any;
}

export function getTaskPersonOptions(): Promise<{ data: string[] }> {
  return request.get('/task/person-options') as any;
}

export function getTaskWorkflowConditions(
  activityId: string,
): Promise<{ data: ITaskWorkflowConditionItem[] }> {
  return request.get(`/task/conditions/${activityId}`) as any;
}
