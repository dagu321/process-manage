<template>
  <div class="activity-management">
    <div class="activity-management__left">
      <CategoryTree
        :department-data="departmentTreeData"
        :profession-data="professionTreeData"
        :domain-data="domainTreeData"
        @select="handleTreeSelect"
      />
    </div>
    <div class="activity-management__right">
      <div class="activity-management__toolbar">
        <el-radio-group v-model="queryParams.tab" size="small" @change="handleSubTabChange">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="department">本处室的</el-radio-button>
          <el-radio-button label="mine">我的</el-radio-button>
        </el-radio-group>
        <div class="activity-management__toolbar-right">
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
            <el-button type="primary" size="small" @click="handleOneClickTransfer">一键转交</el-button>
          </div>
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
        @selection-change="handleSelectionChange"
        @edit="handleEdit"
        @delete="handleDelete"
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
import { IActivity, IActivityQueryParams, ITreeNode, ITreeSelectPayload } from '@/types/activity';
import {
  getActivityList,
  getDepartmentTree,
  getProfessionTree,
  getDomainTree,
  deleteActivity,
  shareActivity,
} from '@/api/modules/activity';
import CategoryTree from './components/CategoryTree.vue';
import ActivityTable from './components/ActivityTable.vue';

@Component({
  name: 'ActivityManagement',
  components: { CategoryTree, ActivityTable },
})
export default class ActivityManagement extends Vue {
  departmentTreeData: ITreeNode[] = [];
  professionTreeData: ITreeNode[] = [];
  domainTreeData: ITreeNode[] = [];
  activityList: IActivity[] = [];
  selectedActivities: IActivity[] = [];
  loading = false;
  total = 0;

  queryParams: IActivityQueryParams = {
    departmentId: '',
    professionId: '',
    domainId: '',
    tab: 'all',
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  };

  created(): void {
    this.loadTreeData();
    this.loadActivityList();
  }

  async loadTreeData(): Promise<void> {
    try {
      const [deptRes, profRes, domainRes] = await Promise.all([
        getDepartmentTree(),
        getProfessionTree(),
        getDomainTree(),
      ]);
      this.departmentTreeData = deptRes.data;
      this.professionTreeData = profRes.data;
      this.domainTreeData = domainRes.data;
    } catch (e) {
      console.error('[ActivityManagement] loadTreeData', e);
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

  handleTreeSelect(payload: ITreeSelectPayload): void {
    this.queryParams.departmentId = '';
    this.queryParams.professionId = '';
    this.queryParams.domainId = '';

    if (payload.id) {
      if (payload.type === 'department') {
        this.queryParams.departmentId = payload.id;
      } else if (payload.type === 'profession') {
        this.queryParams.professionId = payload.id;
      } else if (payload.type === 'domain') {
        this.queryParams.domainId = payload.id;
      }
    }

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

  handleSelectionChange(selection: IActivity[]): void {
    this.selectedActivities = selection;
  }

  handleCreate(): void {
    this.$router.push({ name: 'ActivityCreate' });
  }

  handleExport(): void {
    this.$message.info('导出功能待开发');
  }

  handleOneClickTransfer(): void {
    if (!this.selectedActivities.length) {
      this.$message.warning('请先勾选需要转交的活动');
      return;
    }
    this.$message.info(`已选中 ${this.selectedActivities.length} 条活动，一键转交功能待开发`);
  }

  handleEdit(row: IActivity): void {
    this.$router.push({ name: 'ActivityEdit', params: { id: row.id } });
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

  handleChangeActivity(row: IActivity): void {
    this.$router.push({ name: 'ActivityEdit', params: { id: row.id } });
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

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    flex-shrink: 0;
  }

  &__toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__toolbar-btns {
    display: flex;
    gap: 8px;
  }
}
</style>
