import request from '@/utils/request';
import { IWorkbenchProcessRow, IWorkbenchTaskRow, IWorkbenchQueryParams } from '@/types/workbench';
import { IPageResult } from '@/types/activity';

export function getProcessViewList(params: IWorkbenchQueryParams): Promise<{ data: IPageResult<IWorkbenchProcessRow> }> {
  return request.get('/workbench/process-list', { params }) as any;
}

export function getTaskViewList(params: IWorkbenchQueryParams): Promise<{ data: IPageResult<IWorkbenchTaskRow> }> {
  return request.get('/workbench/task-list', { params }) as any;
}
