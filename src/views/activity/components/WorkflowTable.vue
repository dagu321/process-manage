<template>
  <div class="workflow-table">
    <div v-if="title" class="workflow-table__title">{{ title }}</div>
    <el-table
      :data="tableData"
      row-key="id"
      border
      size="small"
      default-expand-all
      :tree-props="{ children: 'children' }"
      class="workflow-table__inner"
    >
      <el-table-column prop="processCode" label="流程编号" width="90" align="center" fixed="left" />
      <el-table-column label="流程名称" min-width="140" fixed="left">
        <template slot-scope="{ row }">
          <el-input v-model="row.processName" size="mini" placeholder="请输入" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="流程类别" width="90" align="center">
        <template slot-scope="{ row }">
          {{ levelLabel(row.level) }}
        </template>
      </el-table-column>
      <el-table-column label="预计交付工时（天）" width="140" align="center">
        <template slot-scope="{ row }">
          <span v-if="isParentWithChildren(row)">{{ getChildrenDaysSum(row) }}</span>
          <el-input-number
            v-else
            v-model="row.estimatedDays"
            size="mini"
            :min="0"
            :controls="false"
            style="width: 100%"
            @change="emitChange"
          />
        </template>
      </el-table-column>
      <el-table-column label="是否重要节点" width="110" align="center">
        <template slot-scope="{ row }">
          <el-select v-model="row.isKeyNode" size="mini" @change="emitChange">
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="交付形式" width="120">
        <template slot-scope="{ row }">
          <el-input v-model="row.deliveryFormat" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="执行岗位" width="110">
        <template slot-scope="{ row }">
          <el-input v-model="row.executorPosition" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="注意事项" min-width="120">
        <template slot-scope="{ row }">
          <el-input v-model="row.notes" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="关键链接" width="120">
        <template slot-scope="{ row }">
          <el-input v-model="row.keyLink" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="应用工具" width="120">
        <template slot-scope="{ row }">
          <el-input v-model="row.tools" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="智能体" width="100">
        <template slot-scope="{ row }">
          <el-input v-model="row.agent" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="模板" width="100">
        <template slot-scope="{ row }">
          <el-input v-model="row.template" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="资料" width="100">
        <template slot-scope="{ row }">
          <el-input v-model="row.materials" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column label="最新实例" width="120">
        <template slot-scope="{ row }">
          <el-input v-model="row.latestInstance" size="mini" placeholder="请输入" :disabled="isParentWithChildren(row)" @input="emitChange" />
        </template>
      </el-table-column>
      <el-table-column v-if="!workflowReadonly" label="操作" width="220" align="center" fixed="right">
        <template slot-scope="{ row }">
          <el-button
            v-if="row.level === 1"
            type="text"
            size="mini"
            @click="handleAddChild(row)"
          >
            添加二级
          </el-button>
          <el-button type="text" size="mini" @click="handleSetCondition(row)">设置条件</el-button>
          <el-button type="text" size="mini" class="danger-btn" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <ConditionDialog
      :visible.sync="conditionDialogVisible"
      :current-step="conditionTargetStep"
      :all-steps="value"
      @confirm="handleConditionConfirm"
    />
    <div v-if="!workflowReadonly" class="workflow-table__footer">
      <el-button type="primary" size="small" plain icon="el-icon-plus" @click="handleAddLevel1">
        添加一级
      </el-button>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import {
  IWorkflowStep,
  IWorkflowCondition,
  WORKFLOW_LEVEL_LABEL,
  createEmptyWorkflowStep,
  recalculateWorkflowCodes,
} from '@/types/activityForm';
import ConditionDialog from './ConditionDialog.vue';

@Component({ name: 'WorkflowTable', components: { ConditionDialog } })
export default class WorkflowTable extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly value!: IWorkflowStep[];

  @Prop({ type: String, default: '' }) readonly title!: string;

  @Prop({ type: Boolean, default: false }) readonly workflowReadonly!: boolean;

  conditionDialogVisible = false;
  conditionTargetStep: IWorkflowStep | null = null;

  get tableData(): IWorkflowStep[] {
    return this.value;
  }

  levelLabel(level: 1 | 2): string {
    return WORKFLOW_LEVEL_LABEL[level];
  }

  isParentWithChildren(row: IWorkflowStep): boolean {
    return row.level === 1 && !!row.children && row.children.length > 0;
  }

  getChildrenDaysSum(row: IWorkflowStep): number | null {
    if (!row.children || row.children.length === 0) {
      return null;
    }
    const sum = row.children.reduce((acc, child) => acc + (child.estimatedDays || 0), 0);
    return sum || null;
  }

  private recalcParentDays(steps: IWorkflowStep[]): IWorkflowStep[] {
    return steps.map((step) => {
      if (step.level === 1 && step.children && step.children.length > 0) {
        const sum = step.children.reduce((acc, c) => acc + (c.estimatedDays || 0), 0);
        return { ...step, estimatedDays: sum || null };
      }
      return step;
    });
  }

  emitChange(): void {
    const steps = this.recalcParentDays(this.value);
    this.$emit('input', steps);
  }

  handleAddLevel1(): void {
    const steps = [...this.value, createEmptyWorkflowStep(1)];
    recalculateWorkflowCodes(steps);
    this.$emit('input', steps);
  }

  handleAddChild(parent: IWorkflowStep): void {
    const steps = this.value.map((step) => {
      if (step.id !== parent.id) {
        return step;
      }
      const hadNoChildren = !step.children || step.children.length === 0;
      const children = [...(step.children || []), createEmptyWorkflowStep(2)];
      const updated = { ...step, children };
      if (hadNoChildren) {
        updated.estimatedDays = null;
        updated.deliveryFormat = '';
        updated.executorPosition = '';
        updated.notes = '';
        updated.keyLink = '';
        updated.tools = '';
        updated.agent = '';
        updated.template = '';
        updated.materials = '';
        updated.latestInstance = '';
      }
      return updated;
    });
    recalculateWorkflowCodes(steps);
    this.$emit('input', steps);
  }

  handleSetCondition(row: IWorkflowStep): void {
    this.conditionTargetStep = row;
    this.conditionDialogVisible = true;
  }

  handleConditionConfirm(condition: IWorkflowCondition): void {
    if (!this.conditionTargetStep) {
      return;
    }
    const targetId = this.conditionTargetStep.id;
    const applyCondition = (steps: IWorkflowStep[]): IWorkflowStep[] => {
      return steps.map((step) => {
        if (step.id === targetId) {
          return { ...step, condition };
        }
        if (step.children?.length) {
          return { ...step, children: applyCondition(step.children) };
        }
        return step;
      });
    };
    this.$emit('input', applyCondition(this.value));
    this.conditionTargetStep = null;
  }

  handleDelete(target: IWorkflowStep): void {
    const isLevel1 = target.level === 1;
    let steps: IWorkflowStep[];

    if (isLevel1) {
      steps = this.value.filter((step) => step.id !== target.id);
    } else {
      steps = this.value.map((step) => {
        if (!step.children?.some((child) => child.id === target.id)) {
          return step;
        }
        return {
          ...step,
          children: step.children.filter((child) => child.id !== target.id),
        };
      });
    }

    recalculateWorkflowCodes(steps);
    this.$emit('input', steps);
  }
}
</script>

<style lang="scss" scoped>
.workflow-table {
  &__title {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 12px;
  }

  &__inner {
    width: 100%;
  }

  &__footer {
    margin-top: 12px;
  }

  .danger-btn {
    color: #f56c6c;
  }
}
</style>
