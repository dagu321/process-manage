<template>
  <div class="process-view-table">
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
      <el-table-column prop="processName" label="流程名称" min-width="160">
        <template slot-scope="{ row }">
          <el-button type="text" size="mini" class="name-link" @click="handleViewActivity(row)">
            {{ row.processName }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="processCode" label="流程编号" width="130" show-overflow-tooltip />
      <el-table-column prop="taskCode" label="任务编号" width="150" show-overflow-tooltip />
      <el-table-column prop="estimatedDays" label="预计工时（天）" width="120" align="center">
        <template slot-scope="{ row }">
          {{ row.estimatedDays != null ? row.estimatedDays : '--' }}
        </template>
      </el-table-column>
      <el-table-column label="是否重要节点" width="110" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="row.isKeyNode ? 'danger' : 'info'" size="mini">
            {{ row.isKeyNode ? '是' : '否' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="deliveryFormat" label="交付形式" width="120" show-overflow-tooltip />
      <el-table-column prop="notes" label="注意事项" min-width="160" show-overflow-tooltip />
      <el-table-column prop="tools" label="应用工具" width="120" show-overflow-tooltip />
      <el-table-column label="关键连接" width="130">
        <template slot-scope="{ row }">
          <el-link v-if="row.keyLink" type="primary" :href="row.keyLink" target="_blank" :underline="false">
            查看链接
          </el-link>
          <span v-else class="text-muted">--</span>
        </template>
      </el-table-column>
    </el-table>
    <div class="process-view-table__pagination">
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
import { IWorkbenchProcessRow } from '@/types/workbench';

@Component({ name: 'ProcessViewTable' })
export default class ProcessViewTable extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly data!: IWorkbenchProcessRow[];
  @Prop({ type: Boolean, default: false }) readonly loading!: boolean;
  @Prop({ type: Number, default: 0 }) readonly total!: number;
  @Prop({ type: Number, default: 1 }) readonly pageNum!: number;
  @Prop({ type: Number, default: 20 }) readonly pageSize!: number;

  handleViewActivity(row: IWorkbenchProcessRow): void {
    if (row.activityId) {
      this.$emit('view-activity', row.activityId);
    }
  }
}
</script>

<style lang="scss" scoped>
.process-view-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__pagination {
    display: flex;
    justify-content: flex-end;
    padding: 12px 0;
  }

  .text-muted {
    color: #909399;
    font-size: 12px;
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
