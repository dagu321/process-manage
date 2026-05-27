import { ITaskWorkflowRow } from '@/types/task';

export const savedWorkflows: Record<string, ITaskWorkflowRow[]> = {};

export function clearSavedTaskWorkflow(activityId: string): void {
  delete savedWorkflows[activityId];
}
