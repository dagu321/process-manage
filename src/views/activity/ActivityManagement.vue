<template>
  <div class="activity-management">
    <div class="activity-management__left">
      <DepartmentTree
        :departments="departments"
        :active-id="queryParams.departmentId"
        @select="handleDeptSelect"
      />
    </div>
    <div class="activity-management__right">
      <div class="activity-management__tabs">
        <el-tabs v-model="activeTab" @tab-click="handleTabChange">
          <el-tab-pane label="老版" name="old" />
          <el-tab-pane label="新版" name="new" />
          <el-tab-pane label="生成概算" name="estimate" />
        </el-tabs>
      </div>
      <div class="activity-management__sub-tabs">
        <el-radio-group v-model="queryParams.tab" size="small" @change="handleSubTabChange">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="department">本处室的</el-radio-button>
          <el-radio-button label="mine">我的</el-radio-button>
        </el-radio-group>
        <div class="activity-management__sub-tabs-extra">
          <span class="batch-link" @click="handleBatchApproval">批量审批</span>
          <span class="batch-link" @click="handleBatchRegister">批量登录</span>
        </div>
      </div>
      <div class="activity-management__toolbar">
        <el-input
          v-model="queryParams.keyword"
          placeholder="请输入关键字搜索"
          prefix-icon="el-icon-search"
          clearable
          size="small"
          style="width: 240px"
          @clear="loadActivityList"
          @keyup.enter.native="loadActivityList"
        />
        <div class="activity-management__toolbar-btns">
          <el-button type="primary" size="small" @click="handleCreate">新增</el-button>
          <el-button type="primary" size="small" @click="handleExport">导出</el-button>
          <el-button type="primary" size="small" @click="handleTemplateDeliver">模版交付</el-button>
        </div>
      </div>
      <ActivityTable
        :data="activityList"
        :loading="loading"
        :total="total"
        :page-num="queryParams.pageNum"
        :page-size="queryParams.pageSize"
        @page-change="handlePageChange"
        @size-change="handleSizeChange"
        @edit="handleEdit"
        @delete="handleDelete"
        @submit-approval="handleSubmitApproval"
        @change-activity="handleChangeActivity"
        @create-task="handleCreateTask"
        @share="handleShare"
        @transfer="handleTransfer"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { IActivity, IActivityQueryParams, IDepartment } from '@/types/activity';
import { getActivityList, getDepartmentTree, deleteActivity, submitApproval, shareActivity } from '@/api/modules/activity';
import DepartmentTree from './components/DepartmentTree.vue';
import ActivityTable from './components/ActivityTable.vue';

@Component({
  name: 'ActivityManagement',
  components: { DepartmentTree, ActivityTable },
})
export default class ActivityManagement extends Vue {
  activeTab = 'new';
  departments: IDepartment[] = [];
  activityList: IActivity[] = [];
  loading = false;
  total = 0;

  queryParams: IActivityQueryParams = {
    departmentId: '',
    tab: 'all',
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  };

  created(): void {
    this.loadDepartments();
    this.loadActivityList();
  }

  async loadDepartments(): Promise<void> {
    try {
      const res = await getDepartmentTree();
      this.departments = res.data;
    } catch (e) {
      console.error('[ActivityManagement] loadDepartments', e);
    }
  }

  async loadActivityList(): Promise<void> {
    this.loading = true;
    try {
      const res = await getActivityList(this.queryParams);
      this.activityList = res.data.list;
      this.total = res.data.total;
    } catch (e) {
      console.error('[ActivityManagement] loadActivityList', e);
    } finally {
      this.loading = false;
    }
  }

  handleDeptSelect(deptId: string): void {
    this.queryParams.departmentId = deptId;
    this.queryParams.pageNum = 1;
    this.loadActivityList();
  }

  handleTabChange(): void {
    this.queryParams.pageNum = 1;
    this.loadActivityList();
  }

  handleSubTabChange(): void {
    this.queryParams.pageNum = 1;
    this.loadActivityList();
  }

  handlePageChange(page: number): void {
    this.queryParams.pageNum = page;
    this.loadActivityList();
  }

  handleSizeChange(size: number): void {
    this.queryParams.pageSize = size;
    this.queryParams.pageNum = 1;
    this.loadActivityList();
  }

  handleCreate(): void {
    this.$message.info('新增活动功能待开发');
  }

  handleExport(): void {
    this.$message.info('导出功能待开发');
  }

  handleTemplateDeliver(): void {
    this.$message.info('模版交付功能待开发');
  }

  handleBatchApproval(): void {
    this.$message.info('批量审批功能待开发');
  }

  handleBatchRegister(): void {
    this.$message.info('批量登录功能待开发');
  }

  handleEdit(row: IActivity): void {
    this.$message.info(`编辑活动：${row.name}`);
  }

  async handleDelete(row: IActivity): Promise<void> {
    try {
      await this.$confirm(`确定删除活动「${row.name}」吗？`, '提示', {
        type: 'warning',
      });
      await deleteActivity(row.id);
      this.$message.success('删除成功');
      this.loadActivityList();
    } catch (e) {
      if (e !== 'cancel') {
        console.error('[ActivityManagement] handleDelete', e);
      }
    }
  }

  async handleSubmitApproval(row: IActivity): Promise<void> {
    try {
      await this.$confirm(`确定提交「${row.name}」进行审批吗？`, '提示', {
        type: 'info',
      });
      await submitApproval(row.id);
      this.$message.success('提交审批成功');
      this.loadActivityList();
    } catch (e) {
      if (e !== 'cancel') {
        console.error('[ActivityManagement] handleSubmitApproval', e);
      }
    }
  }

  handleChangeActivity(row: IActivity): void {
    this.$message.info(`更改活动：${row.name}，版本号将递增`);
  }

  handleCreateTask(row: IActivity): void {
    this.$message.info(`发起任务：${row.name}`);
  }

  async handleShare(row: IActivity): Promise<void> {
    try {
      await this.$confirm(`确定将「${row.name}」共享到活动库吗？共享后全员可见。`, '提示', {
        type: 'info',
      });
      await shareActivity(row.id);
      this.$message.success('共享成功');
    } catch (e) {
      if (e !== 'cancel') {
        console.error('[ActivityManagement] handleShare', e);
      }
    }
  }

  handleTransfer(row: IActivity): void {
    this.$message.info(`一键转交：${row.name}`);
  }
}
</script>

<style lang="scss" scoped>
.activity-management {
  display: flex;
  height: 100%;
  background: #f5f7fa;

  &__left {
    width: 220px;
    background: #fff;
    border-right: 1px solid #e4e7ed;
    overflow-y: auto;
    flex-shrink: 0;
  }

  &__right {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 12px 16px;
    overflow: hidden;
  }

  &__tabs {
    .el-tabs {
      margin-bottom: 0;
    }

    ::v-deep .el-tabs__header {
      margin-bottom: 8px;
    }
  }

  &__sub-tabs {
    display: flex;
    align-items: center;
    margin-bottom: 12px;

    .batch-link {
      margin-left: 16px;
      color: #1a6fb5;
      cursor: pointer;
      font-size: 13px;

      &:hover {
        text-decoration: underline;
      }
    }
  }

  &__sub-tabs-extra {
    margin-left: auto;
    display: flex;
    gap: 12px;
  }

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  &__toolbar-btns {
    display: flex;
    gap: 8px;
  }
}
</style>
