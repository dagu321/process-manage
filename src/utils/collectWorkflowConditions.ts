import { IWorkflowBlock, IWorkflowCondition, IWorkflowStep } from '@/types/activityForm';
import { ITaskWorkflowConditionItem } from '@/types/task';

function hasValidCondition(condition: IWorkflowCondition | undefined): boolean {
  if (!condition) {
    return false;
  }
  return !!condition.conditionText?.trim();
}

function collectFromSteps(steps: IWorkflowStep[]): ITaskWorkflowConditionItem[] {
  const result: ITaskWorkflowConditionItem[] = [];
  steps.forEach((step) => {
    if (hasValidCondition(step.condition)) {
      const condition = step.condition!;
      result.push({
        id: step.id,
        stepId: step.id,
        processCode: step.processCode,
        processName: step.processName,
        conditionName: condition.conditionText.trim(),
        matchProcessCode: condition.matchProcessCode || '',
        unmatchProcessCode: condition.unmatchProcessCode || '',
      });
    }
    if (step.children?.length) {
      result.push(...collectFromSteps(step.children));
    }
  });
  return result;
}

function collectFromBlock(block: IWorkflowBlock | null | undefined): ITaskWorkflowConditionItem[] {
  if (!block?.steps?.length) {
    return [];
  }
  const result = collectFromSteps(block.steps);
  if (block.childBlock) {
    result.push(...collectFromBlock(block.childBlock));
  }
  return result;
}

export function collectWorkflowConditions(workflow: IWorkflowBlock | null | undefined): ITaskWorkflowConditionItem[] {
  return collectFromBlock(workflow);
}
