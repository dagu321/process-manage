<template>
  <el-dialog
    title="流程条件"
    :visible.sync="dialogVisible"
    width="560px"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-table
      ref="conditionTable"
      :data="conditions"
      border
      size="small"
      max-height="360"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="48" align="center" />
      <el-table-column prop="conditionName" label="条件名称" min-width="200" show-overflow-tooltip />
    </el-table>
    <div slot="footer">
      <el-button size="small" @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" size="small" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { ITaskWorkflowConditionItem } from '@/types/task';

@Component({ name: 'TaskConditionDialog' })
export default class TaskConditionDialog extends Vue {
  @Prop({ type: Boolean, default: false }) readonly visible!: boolean;

  @Prop({ type: Array, default: () => [] }) readonly conditions!: ITaskWorkflowConditionItem[];

  @Prop({ type: Array, default: () => [] }) readonly defaultSelectedIds!: string[];

  selectedIds: string[] = [];

  get dialogVisible(): boolean {
    return this.visible;
  }

  set dialogVisible(val: boolean) {
    this.$emit('update:visible', val);
  }

  @Watch('visible')
  onVisibleChange(val: boolean): void {
    if (val) {
      this.selectedIds = [...this.defaultSelectedIds];
      this.$nextTick(() => this.syncTableSelection());
    }
  }

  @Watch('conditions')
  onConditionsChange(): void {
    if (this.visible) {
      this.$nextTick(() => this.syncTableSelection());
    }
  }

  private syncTableSelection(): void {
    const table = this.$refs.conditionTable as {
      clearSelection?: () => void;
      toggleRowSelection?: (row: ITaskWorkflowConditionItem, selected: boolean) => void;
    } | undefined;
    if (!table?.toggleRowSelection) {
      return;
    }
    table.clearSelection?.();
    this.conditions.forEach((row) => {
      if (this.selectedIds.includes(row.id)) {
        table.toggleRowSelection!(row, true);
      }
    });
  }

  handleSelectionChange(rows: ITaskWorkflowConditionItem[]): void {
    this.selectedIds = rows.map((row) => row.id);
  }

  handleConfirm(): void {
    this.$emit('confirm', [...this.selectedIds]);
    this.dialogVisible = false;
  }
}
</script>
