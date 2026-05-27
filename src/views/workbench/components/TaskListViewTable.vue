<template>
  <div class="task-list-view-table">
    <el-table
      v-loading="loading"
      :data="data"
      border
      stripe
      size="small"
      style="width: 100%"
      max-height="calc(100vh - 200px)"
    >
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column prop="taskName" label="任务名称" min-width="160">
        <template slot-scope="{ row }">
          <el-button type="text" size="mini" class="name-link" @click="handleViewActivity(row)">
            {{ row.taskName }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="responsiblePerson" label="责任人" width="100" align="center" />
      <el-table-column prop="executor" label="执行人" width="100" align="center" />
      <el-table-column label="任务状态" width="100" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="statusTagType(row.taskStatus)" size="mini">
            {{ statusLabel(row.taskStatus) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="plannedStartDate" label="计划开始时间" width="130" align="center" />
      <el-table-column prop="plannedEndDate" label="计划完成时间" width="130" align="center" />
      <el-table-column label="任务进度" width="140" align="center">
        <template slot-scope="{ row }">
          <el-progress
            :percentage="row.taskProgress"
            :color="progressColor(row.taskProgress)"
            :stroke-width="14"
            :text-inside="true"
          />
        </template>
      </el-table-column>
      <el-table-column label="风险指数" width="100" align="center">
        <template slot-scope="{ row }">
          <el-rate
            :value="row.riskIndex"
            disabled
            :max="5"
            :colors="['#67C23A', '#E6A23C', '#F56C6C']"
            class="risk-rate"
          />
        </template>
      </el-table-column>
      <el-table-column label="实际完成时间" width="130" align="center">
        <template slot-scope="{ row }">
          {{ row.actualEndDate || '--' }}
        </template>
      </el-table-column>
      <el-table-column label="预计工时" width="100" align="center">
        <template slot-scope="{ row }">
          {{ row.estimatedHours != null ? row.estimatedHours + 'h' : '--' }}
        </template>
      </el-table-column>
    </el-table>
    <div class="task-list-view-table__pagination">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pageSize"
        :current-page="pageNum"
        @current-change="$emit('page-change', $event)"
        @size-change="$emit('size-change', $event)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IWorkbenchTaskRow, WorkbenchTaskStatus, WORKBENCH_TASK_STATUS_MAP } from '@/types/workbench';

@Component({ name: 'TaskListViewTable' })
export default class TaskListViewTable extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly data!: IWorkbenchTaskRow[];
  @Prop({ type: Boolean, default: false }) readonly loading!: boolean;
  @Prop({ type: Number, default: 0 }) readonly total!: number;
  @Prop({ type: Number, default: 1 }) readonly pageNum!: number;
  @Prop({ type: Number, default: 20 }) readonly pageSize!: number;

  statusLabel(status: WorkbenchTaskStatus): string {
    return WORKBENCH_TASK_STATUS_MAP[status] || status;
  }

  statusTagType(status: WorkbenchTaskStatus): string {
    const map: Record<WorkbenchTaskStatus, string> = {
      not_started: 'info',
      in_progress: '',
      completed: 'success',
      delayed: 'danger',
      paused: 'warning',
    };
    return map[status] || 'info';
  }

  progressColor(percentage: number): string {
    if (percentage < 30) return '#F56C6C';
    if (percentage < 70) return '#E6A23C';
    return '#67C23A';
  }

  handleViewActivity(row: IWorkbenchTaskRow): void {
    if (row.activityId) {
      this.$emit('view-activity', row.activityId);
    }
  }
}
</script>

<style lang="scss" scoped>
.task-list-view-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__pagination {
    display: flex;
    justify-content: flex-end;
    padding: 12px 0;
  }

  .risk-rate {
    display: inline-flex;
    vertical-align: middle;
  }

  .name-link {
    padding: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
