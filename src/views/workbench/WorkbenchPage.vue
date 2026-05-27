<template>
  <div class="workbench-page">
    <el-tabs v-model="activeTab" type="card" @tab-click="handleTabClick">
      <el-tab-pane label="流程视图" name="process" />
      <el-tab-pane label="列表视图" name="task" />
    </el-tabs>
    <div class="workbench-page__content">
      <ProcessViewTable
        v-if="activeTab === 'process'"
        :data="processList"
        :loading="loading"
        :total="total"
        :page-num="queryParams.pageNum"
        :page-size="queryParams.pageSize"
        @page-change="handlePageChange"
        @size-change="handleSizeChange"
        @view-activity="handleViewActivity"
      />
      <TaskListViewTable
        v-if="activeTab === 'task'"
        :data="taskList"
        :loading="loading"
        :total="total"
        :page-num="queryParams.pageNum"
        :page-size="queryParams.pageSize"
        @page-change="handlePageChange"
        @size-change="handleSizeChange"
        @view-activity="handleViewActivity"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { IWorkbenchProcessRow, IWorkbenchTaskRow, IWorkbenchQueryParams } from '@/types/workbench';
import { getProcessViewList, getTaskViewList } from '@/api/modules/workbench';
import ProcessViewTable from './components/ProcessViewTable.vue';
import TaskListViewTable from './components/TaskListViewTable.vue';

@Component({
  name: 'WorkbenchPage',
  components: { ProcessViewTable, TaskListViewTable },
})
export default class WorkbenchPage extends Vue {
  activeTab = 'process';
  loading = false;
  processList: IWorkbenchProcessRow[] = [];
  taskList: IWorkbenchTaskRow[] = [];
  total = 0;

  queryParams: IWorkbenchQueryParams = {
    pageNum: 1,
    pageSize: 20,
  };

  created(): void {
    this.loadData();
  }

  handleTabClick(): void {
    this.queryParams.pageNum = 1;
    this.loadData();
  }

  handlePageChange(page: number): void {
    this.queryParams.pageNum = page;
    this.loadData();
  }

  handleSizeChange(size: number): void {
    this.queryParams.pageSize = size;
    this.queryParams.pageNum = 1;
    this.loadData();
  }

  handleViewActivity(activityId: string): void {
    this.$router.push({
      name: 'WorkbenchActivityView',
      params: { id: activityId },
    });
  }

  async loadData(): Promise<void> {
    this.loading = true;
    try {
      if (this.activeTab === 'process') {
        const res = await getProcessViewList(this.queryParams);
        this.processList = res.data.list;
        this.total = res.data.total;
      } else {
        const res = await getTaskViewList(this.queryParams);
        this.taskList = res.data.list;
        this.total = res.data.total;
      }
    } catch (e) {
      console.error('[WorkbenchPage] loadData', e);
    } finally {
      this.loading = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.workbench-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background: #f5f7fa;
  box-sizing: border-box;

  ::v-deep .el-tabs__header {
    margin-bottom: 0;
    background: #fff;
    border-radius: 4px 4px 0 0;
  }

  &__content {
    flex: 1;
    background: #fff;
    padding: 16px;
    border-radius: 0 0 4px 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
}
</style>
