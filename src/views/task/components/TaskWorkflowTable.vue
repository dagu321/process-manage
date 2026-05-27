<template>
  <div class="task-workflow-table">
    <el-table
      :data="tableData"
      row-key="id"
      border
      size="small"
      default-expand-all
      :tree-props="{ children: 'children' }"
      class="task-workflow-table__inner"
      header-cell-class-name="task-workflow-table__header-cell"
    >
      <el-table-column prop="processCode" label="编号" width="80" align="center" fixed="left" />
      <el-table-column prop="processName" label="流程名称" min-width="160" show-overflow-tooltip />
      <el-table-column prop="position" label="对应岗位" min-width="160" show-overflow-tooltip />
      <el-table-column label="开始日期" width="168" align="center" class-name="task-workflow-table__date-cell">
        <template slot-scope="{ row }">
          <el-date-picker
            v-model="row.startDate"
            type="date"
            placeholder="可选"
            value-format="yyyy-MM-dd"
            size="mini"
            class="task-workflow-table__date-picker"
            clearable
            @change="emitChange"
          />
        </template>
      </el-table-column>
      <el-table-column label="预计结束日期" width="168" align="center" class-name="task-workflow-table__date-cell">
        <template slot-scope="{ row }">
          <el-date-picker
            v-model="row.endDate"
            type="date"
            placeholder="可选"
            value-format="yyyy-MM-dd"
            size="mini"
            class="task-workflow-table__date-picker"
            clearable
            @change="emitChange"
          />
        </template>
      </el-table-column>
      <el-table-column label="配置责任人（上级监察员）" width="180" align="center">
        <template slot-scope="{ row }">
          <el-select
            v-model="row.responsiblePerson"
            placeholder="可选"
            size="mini"
            clearable
            filterable
            style="width: 150px"
            @change="emitChange"
          >
            <el-option
              v-for="person in personOptions"
              :key="person"
              :label="person"
              :value="person"
            />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="配置执行人" width="140" align="center">
        <template slot-scope="{ row }">
          <el-select
            v-model="row.executor"
            placeholder="可选"
            size="mini"
            clearable
            filterable
            style="width: 110px"
            @change="emitChange"
          >
            <el-option
              v-for="person in personOptions"
              :key="person"
              :label="person"
              :value="person"
            />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { ITaskWorkflowRow } from '@/types/task';

@Component({ name: 'TaskWorkflowTable' })
export default class TaskWorkflowTable extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly value!: ITaskWorkflowRow[];

  @Prop({ type: Array, default: () => [] }) readonly personOptions!: string[];

  get tableData(): ITaskWorkflowRow[] {
    return this.value;
  }

  emitChange(): void {
    this.$emit('input', JSON.parse(JSON.stringify(this.value)));
  }
}
</script>

<style lang="scss" scoped>
.task-workflow-table {
  flex: 1;
  overflow: auto;
  padding: 12px 16px;

  &__inner {
    width: 100%;
  }

  ::v-deep .task-workflow-table__header-cell {
    background-color: #409eff !important;
    color: #fff !important;
    font-weight: 500;
  }

  ::v-deep .el-table__header th {
    background-color: #409eff;
    color: #fff;
  }

  ::v-deep .task-workflow-table__date-cell {
    .cell {
      overflow: visible;
      padding-left: 6px;
      padding-right: 6px;
    }
  }

  ::v-deep .task-workflow-table__date-picker {
    width: 152px !important;

    .el-input__inner {
      padding-left: 26px;
      padding-right: 8px;
    }
  }
}
</style>
