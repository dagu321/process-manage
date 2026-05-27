<template>
  <div class="task-list">
    <div class="task-list__title">{{ title }}</div>
    <div class="task-list__filters">
      <el-input
        v-model="keyword"
        placeholder="请输入关键词检索任务"
        prefix-icon="el-icon-search"
        clearable
        size="small"
        @clear="handleSearch"
        @keyup.enter.native="handleSearch"
      />
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        size="small"
        class="task-list__date-range"
        @change="handleSearch"
      />
    </div>
    <el-table
      ref="taskTable"
      :data="data"
      :loading="loading"
      highlight-current-row
      size="small"
      class="task-list__table"
      @current-change="handleRowSelect"
    >
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column prop="name" label="任务名称" min-width="120" show-overflow-tooltip />
      <el-table-column prop="deadline" label="截止日期" width="110" align="center" />
    </el-table>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { ITaskItem } from '@/types/task';

@Component({ name: 'TaskList' })
export default class TaskList extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly data!: ITaskItem[];

  @Prop({ type: Boolean, default: false }) readonly loading!: boolean;

  @Prop({ type: String, default: '2026年度例行事项' }) readonly title!: string;

  @Prop({ type: String, default: '' }) readonly selectedId!: string;

  keyword = '';
  dateRange: string[] | null = null;

  @Watch('data')
  onDataChange(): void {
    this.$nextTick(() => {
      if (!this.selectedId || !this.data.length) {
        return;
      }
      const row = this.data.find((item) => item.id === this.selectedId);
      const table = this.$refs.taskTable as { setCurrentRow?: (row: ITaskItem) => void };
      if (row && table?.setCurrentRow) {
        table.setCurrentRow(row);
      }
    });
  }

  handleSearch(): void {
    const params: { keyword?: string; startDate?: string; endDate?: string } = {};
    if (this.keyword) {
      params.keyword = this.keyword;
    }
    if (this.dateRange && this.dateRange.length === 2) {
      params.startDate = this.dateRange[0];
      params.endDate = this.dateRange[1];
    }
    this.$emit('search', params);
  }

  handleRowSelect(row: ITaskItem | null): void {
    if (row) {
      this.$emit('select', row);
    }
  }
}
</script>

<style lang="scss" scoped>
.task-list {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px;
  background: #fff;

  &__title {
    font-size: 15px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 12px;
  }

  &__filters {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
  }

  &__date-range {
    width: 100%;

    ::v-deep .el-date-editor--daterange.el-input__inner {
      width: 100%;
      padding-left: 6px;
      padding-right: 6px;
    }

    ::v-deep .el-range-separator {
      width: auto;
      min-width: 20px;
      padding: 0 4px;
      line-height: 28px;
      flex-shrink: 0;
    }

    ::v-deep .el-range-input {
      width: 38%;
      flex: 1;
      min-width: 72px;
    }

    ::v-deep .el-range__icon {
      margin-left: 0;
    }

    ::v-deep .el-range__close-icon {
      width: 16px;
    }
  }

  &__table {
    flex: 1;
    overflow: auto;

    ::v-deep .el-table__body tr.current-row > td {
      background-color: #ecf5ff;
    }
  }
}
</style>
