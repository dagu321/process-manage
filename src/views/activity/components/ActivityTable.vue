<template>
  <div class="activity-table">
    <el-table
      v-loading="loading"
      :data="data"
      border
      stripe
      size="small"
      style="width: 100%"
      max-height="calc(100vh - 260px)"
    >
      <el-table-column type="index" label="序号" width="55" align="center" />
      <el-table-column prop="name" label="作业名称" min-width="160" show-overflow-tooltip />
      <el-table-column prop="code" label="作业编号" width="150" show-overflow-tooltip />
      <el-table-column prop="departmentName" label="归口部门" width="140" show-overflow-tooltip />
      <el-table-column prop="profession" label="所属专业" width="90" align="center" />
      <el-table-column prop="businessDomain" label="所属业务域" width="130" show-overflow-tooltip />
      <el-table-column prop="relatedSystem" label="关联制度" width="150" show-overflow-tooltip />
      <el-table-column prop="securityLevel" label="事项密级" width="90" align="center" />
      <el-table-column label="是否年度例行工作" width="140" align="center">
        <template slot-scope="{ row }">
          {{ row.isAnnualRoutine ? '是' : '否' }}
        </template>
      </el-table-column>
      <el-table-column prop="lastNode" label="最后节点" width="100" align="center" />
      <el-table-column prop="advanceStartDays" label="提前启动时间/天" width="130" align="center" />
      <el-table-column prop="estimatedHours" label="预计工时（天）" width="120" align="center" />
      <el-table-column prop="version" label="版本" width="60" align="center">
        <template slot-scope="{ row }">
          {{ 'V' + row.version }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="statusTagType(row.status)" size="mini">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="ownerName" label="作业owner" width="100" align="center" />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template slot-scope="{ row }">
          <template v-if="row.status === 'draft'">
            <el-button type="text" size="mini" @click="$emit('edit', row)">编辑</el-button>
            <el-button type="text" size="mini" class="danger-btn" @click="$emit('delete', row)">删除</el-button>
            <el-button type="text" size="mini" @click="$emit('submit-approval', row)">提交审批</el-button>
          </template>
          <template v-else-if="row.status === 'published'">
            <el-button type="text" size="mini" @click="$emit('change-activity', row)">更改</el-button>
            <el-button type="text" size="mini" @click="$emit('create-task', row)">发起任务</el-button>
            <el-button type="text" size="mini" @click="$emit('share', row)">共享</el-button>
            <el-button type="text" size="mini" @click="$emit('transfer', row)">转交</el-button>
          </template>
          <template v-else-if="row.status === 'pending_approval'">
            <span class="text-muted">审批中</span>
          </template>
          <template v-else-if="row.status === 'modifying'">
            <el-button type="text" size="mini" @click="$emit('edit', row)">编辑</el-button>
            <el-button type="text" size="mini" @click="$emit('submit-approval', row)">提交审批</el-button>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <div class="activity-table__pagination">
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
import { IActivity, ActivityStatus, STATUS_MAP } from '@/types/activity';

@Component({ name: 'ActivityTable' })
export default class ActivityTable extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly data!: IActivity[];
  @Prop({ type: Boolean, default: false }) readonly loading!: boolean;
  @Prop({ type: Number, default: 0 }) readonly total!: number;
  @Prop({ type: Number, default: 1 }) readonly pageNum!: number;
  @Prop({ type: Number, default: 20 }) readonly pageSize!: number;

  statusLabel(status: ActivityStatus): string {
    return STATUS_MAP[status] || status;
  }

  statusTagType(status: ActivityStatus): string {
    const map: Record<ActivityStatus, string> = {
      draft: 'info',
      pending_approval: 'warning',
      published: 'success',
      modifying: '',
    };
    return map[status] || 'info';
  }
}
</script>

<style lang="scss" scoped>
.activity-table {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__pagination {
    display: flex;
    justify-content: flex-end;
    padding: 12px 0;
  }

  .danger-btn {
    color: #f56c6c;
  }

  .text-muted {
    color: #909399;
    font-size: 12px;
  }
}
</style>
