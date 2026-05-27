<template>
  <div class="task-management">
    <div class="task-management__left">
      <TaskList
        :data="taskList"
        :loading="listLoading"
        :selected-id="selectedTaskId"
        @search="handleSearch"
        @select="handleTaskSelect"
      />
    </div>
    <div class="task-management__right">
      <div v-if="!selectedTask" class="task-management__empty">
        <span>请从左侧选择活动查看工作流程</span>
      </div>
      <template v-else>
        <TaskWorkflowTable
          v-loading="workflowLoading"
          v-model="workflowRows"
          :person-options="personOptions"
        />
        <div class="task-management__footer">
          <el-button type="primary" size="small" :loading="saving" @click="handleSave">
            保存
          </el-button>
          <el-button
            type="primary"
            size="small"
            :loading="launching"
            :disabled="selectedTask.launchStatus === 'launched'"
            @click="handleLaunch"
          >
            发起任务
          </el-button>
          <el-button
            type="primary"
            size="small"
            :loading="revoking"
            :disabled="selectedTask.launchStatus === 'launched'"
            @click="handleRevoke"
          >
            撤销
          </el-button>
        </div>
      </template>
    </div>
    <TaskConditionDialog
      :visible.sync="conditionDialogVisible"
      :conditions="conditionList"
      :default-selected-ids="selectedConditionIds"
      @confirm="handleConditionConfirm"
    />
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { ITaskItem, ITaskQueryParams, ITaskWorkflowRow, ITaskWorkflowConditionItem } from '@/types/task';
import {
  getPublishedTaskList,
  getTaskWorkflow,
  getTaskWorkflowConditions,
  saveTaskWorkflow,
  launchTask,
  revokePublishedActivity,
  getTaskPersonOptions,
} from '@/api/modules/task';
import TaskList from './components/TaskList.vue';
import TaskWorkflowTable from './components/TaskWorkflowTable.vue';
import TaskConditionDialog from './components/TaskConditionDialog.vue';

@Component({
  name: 'TaskManagement',
  components: { TaskList, TaskWorkflowTable, TaskConditionDialog },
})
export default class TaskManagement extends Vue {
  taskList: ITaskItem[] = [];
  listLoading = false;
  workflowLoading = false;
  saving = false;
  launching = false;
  revoking = false;

  selectedTask: ITaskItem | null = null;
  selectedTaskId = '';
  workflowRows: ITaskWorkflowRow[] = [];
  personOptions: string[] = [];

  conditionDialogVisible = false;
  conditionList: ITaskWorkflowConditionItem[] = [];
  selectedConditionIds: string[] = [];
  /** 按活动缓存已选条件 id */
  conditionSelectionByActivity: Record<string, string[]> = {};

  queryParams: ITaskQueryParams = {};

  created(): void {
    this.loadPersonOptions();
    this.loadTaskList();
  }

  async loadPersonOptions(): Promise<void> {
    try {
      const res = await getTaskPersonOptions();
      this.personOptions = res.data;
    } catch (e) {
      console.error('[TaskManagement] loadPersonOptions', e);
    }
  }

  async loadTaskList(selectFirst = true): Promise<void> {
    this.listLoading = true;
    try {
      const res = await getPublishedTaskList(this.queryParams);
      this.taskList = res.data;
      if (selectFirst && this.taskList.length > 0) {
        const keepSelected = this.selectedTaskId
          && this.taskList.some((t) => t.id === this.selectedTaskId);
        if (keepSelected && this.selectedTask) {
          const updated = this.taskList.find((t) => t.id === this.selectedTaskId);
          if (updated) {
            this.selectedTask = updated;
            return;
          }
        }
        await this.handleTaskSelect(this.taskList[0]);
      } else if (this.taskList.length === 0) {
        this.selectedTask = null;
        this.selectedTaskId = '';
        this.workflowRows = [];
      }
    } catch (e) {
      console.error('[TaskManagement] loadTaskList', e);
    } finally {
      this.listLoading = false;
    }
  }

  handleSearch(params: ITaskQueryParams): void {
    this.queryParams = params;
    this.loadTaskList(true);
  }

  async handleTaskSelect(task: ITaskItem): Promise<void> {
    this.selectedTask = task;
    this.selectedTaskId = task.id;
    await Promise.all([
      this.loadWorkflow(task.activityId),
      this.loadAndShowConditions(task.activityId),
    ]);
  }

  async loadAndShowConditions(activityId: string): Promise<void> {
    try {
      const res = await getTaskWorkflowConditions(activityId);
      const list = res.data || [];
      this.conditionList = list;
      this.selectedConditionIds = this.conditionSelectionByActivity[activityId] || [];
      if (list.length > 0) {
        this.conditionDialogVisible = true;
      }
    } catch (e) {
      console.error('[TaskManagement] loadAndShowConditions', e);
      this.conditionList = [];
    }
  }

  handleConditionConfirm(selectedIds: string[]): void {
    if (!this.selectedTask) {
      return;
    }
    this.selectedConditionIds = selectedIds;
    this.conditionSelectionByActivity[this.selectedTask.activityId] = [...selectedIds];
  }

  async loadWorkflow(activityId: string): Promise<void> {
    this.workflowLoading = true;
    try {
      const res = await getTaskWorkflow(activityId);
      this.workflowRows = res.data;
    } catch (e) {
      console.error('[TaskManagement] loadWorkflow', e);
      this.workflowRows = [];
    } finally {
      this.workflowLoading = false;
    }
  }

  async handleSave(): Promise<void> {
    if (!this.selectedTask) {
      return;
    }
    this.saving = true;
    try {
      await saveTaskWorkflow({
        activityId: this.selectedTask.activityId,
        workflowRows: this.workflowRows,
      });
      this.$message.success('保存成功');
    } catch (e) {
      console.error('[TaskManagement] handleSave', e);
    } finally {
      this.saving = false;
    }
  }

  async handleLaunch(): Promise<void> {
    if (!this.selectedTask) {
      return;
    }
    try {
      await this.$confirm(`确定发起任务「${this.selectedTask.name}」吗？`, '提示', {
        type: 'info',
      });
    } catch {
      return;
    }

    this.launching = true;
    try {
      await launchTask(this.selectedTask.activityId);
      this.$message.success('发起任务成功');
      await this.loadTaskList(false);
      const updated = this.taskList.find((t) => t.id === this.selectedTaskId);
      if (updated) {
        this.selectedTask = updated;
      }
    } catch (e) {
      console.error('[TaskManagement] handleLaunch', e);
    } finally {
      this.launching = false;
    }
  }

  async handleRevoke(): Promise<void> {
    if (!this.selectedTask) {
      return;
    }
    if (this.selectedTask.launchStatus === 'launched') {
      this.$message.warning('已发起的任务不能撤销');
      return;
    }

    try {
      await this.$confirm(
        `确定撤销活动「${this.selectedTask.name}」吗？撤销后该活动将不再出现在任务列表中。`,
        '提示',
        { type: 'warning' },
      );
    } catch {
      return;
    }

    this.revoking = true;
    try {
      await revokePublishedActivity(this.selectedTask.activityId);
      this.$message.success('撤销成功');
      this.selectedTask = null;
      this.selectedTaskId = '';
      this.workflowRows = [];
      await this.loadTaskList(true);
    } catch (e) {
      console.error('[TaskManagement] handleRevoke', e);
    } finally {
      this.revoking = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.task-management {
  display: flex;
  height: 100%;
  background: #f5f7fa;

  &__left {
    width: 320px;
    flex-shrink: 0;
    border-right: 1px solid #e4e7ed;
    overflow: hidden;
  }

  &__right {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #fff;
  }

  &__empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 14px;
  }

  &__footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding: 12px 16px;
    border-top: 1px solid #e4e7ed;
    background: #fff;
    flex-shrink: 0;
  }
}
</style>
