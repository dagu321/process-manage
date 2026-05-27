import { IWorkflowBlock, IWorkflowStep } from '@/types/activityForm';
import { ITaskWorkflowRow } from '@/types/task';

function createTaskRowId(): string {
  return `twf_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function convertStepToTaskRow(step: IWorkflowStep): ITaskWorkflowRow {
  const row: ITaskWorkflowRow = {
    id: createTaskRowId(),
    level: step.level,
    processCode: step.processCode || '',
    processName: step.processName || '',
    position: step.executorPosition || '',
    startDate: null,
    endDate: null,
    responsiblePerson: null,
    executor: null,
  };

  if (step.level === 1 && step.children && step.children.length > 0) {
    row.children = step.children.map((child) => convertStepToTaskRow(child));
  }

  return row;
}

export function convertActivityWorkflowToTaskRows(workflow: IWorkflowBlock | null | undefined): ITaskWorkflowRow[] {
  if (!workflow || !workflow.steps) {
    return [];
  }

  const rows: ITaskWorkflowRow[] = workflow.steps.map((step) => convertStepToTaskRow(step));

  if (workflow.childBlock?.steps?.length) {
    rows.push(...workflow.childBlock.steps.map((step) => convertStepToTaskRow(step)));
  }

  return rows;
}
