<template>
  <div class="workflow-block">
    <WorkflowTable
      :value="localBlock.steps"
      :title="tableTitle"
      :workflow-readonly="workflowReadonly"
      @input="handleStepsChange"
    />
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import {
  IWorkflowBlock,
  IWorkflowStep,
  createEmptyWorkflowBlock,
} from '@/types/activityForm';
import WorkflowTable from './WorkflowTable.vue';

@Component({
  name: 'WorkflowBlock',
  components: { WorkflowTable },
})
export default class WorkflowBlock extends Vue {
  @Prop({ type: Object, required: true }) readonly value!: IWorkflowBlock;

  @Prop({ type: String, default: '' }) readonly sectionTitle!: string;

  @Prop({ type: Boolean, default: false }) readonly workflowReadonly!: boolean;

  localBlock: IWorkflowBlock = createEmptyWorkflowBlock();

  get tableTitle(): string {
    return this.sectionTitle;
  }

  @Watch('value', { immediate: true, deep: true })
  onValueChange(val: IWorkflowBlock): void {
    this.localBlock = {
      steps: val?.steps ? [...val.steps] : [],
      importantNode: val?.importantNode || '',
      childBlock: val?.childBlock ? { ...val.childBlock } : null,
    };
  }

  emitBlock(): void {
    this.$emit('input', {
      steps: this.localBlock.steps,
      importantNode: this.localBlock.importantNode,
      childBlock: this.localBlock.childBlock,
    });
  }

  handleStepsChange(steps: IWorkflowStep[]): void {
    this.localBlock.steps = steps;
    this.emitBlock();
  }
}
</script>

<style lang="scss" scoped>
.workflow-block {
}
</style>
