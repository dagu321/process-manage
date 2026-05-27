<template>
  <div v-loading="pageLoading" class="activity-form">
    <div class="activity-form__header">
      <el-button type="text" icon="el-icon-arrow-left" @click="handleCancel">返回</el-button>
      <span class="activity-form__title">{{ pageTitle }}</span>
    </div>

    <div class="activity-form__body">
      <section class="activity-form__section">
        <div class="activity-form__section-title">
          <span class="activity-form__section-bar" />
          基础信息
        </div>
        <el-form
          ref="baseForm"
          :model="formData.baseInfo"
          :rules="formRules"
          :disabled="isWorkbenchView"
          label-width="140px"
          size="small"
          class="activity-form__base-form"
        >
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="作业名称" prop="name">
                <el-input v-model="formData.baseInfo.name" placeholder="请输入作业名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="事项密级" prop="securityLevel">
                <el-select v-model="formData.baseInfo.securityLevel" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="item in securityLevelOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="作业编号" prop="code">
                <el-input v-model="formData.baseInfo.code" placeholder="请输入作业编号" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="是否年度例行工作" prop="isAnnualRoutine">
                <el-select v-model="formData.baseInfo.isAnnualRoutine" placeholder="请选择" style="width: 100%">
                  <el-option label="是" :value="true" />
                  <el-option label="否" :value="false" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属专业" prop="profession">
                <el-select v-model="formData.baseInfo.profession" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="item in professionOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属业务域" prop="businessDomain">
                <el-select v-model="formData.baseInfo.businessDomain" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="item in businessDomainOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="归口部门" prop="department">
                <el-select v-model="formData.baseInfo.department" placeholder="请选择" style="width: 100%">
                  <el-option
                    v-for="item in departmentOptions"
                    :key="item.id"
                    :label="item.name"
                    :value="item.name"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="关联制度" prop="relatedRegulation">
                <el-input v-model="formData.baseInfo.relatedRegulation" placeholder="请选择制度模块进行关联" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="最后节点" prop="lastNodeDate">
                <el-date-picker
                  ref="lastNodePicker"
                  v-model="formData.baseInfo.lastNodeDate"
                  type="datetime"
                  format="yyyy-MM-dd HH:mm:ss"
                  value-format="yyyy-MM-dd HH:mm:ss"
                  default-time="12:00:00"
                  placeholder="请选择日期时间"
                  style="width: 100%"
                  @visible-change="onLastNodePickerVisible"
                  @change="onLastNodePickerChange"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="提前启动时间/天" prop="advanceStartDays">
                <el-input-number
                  v-model="formData.baseInfo.advanceStartDays"
                  :min="0"
                  :controls="false"
                  placeholder="请输入"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="流程描述" prop="description">
                <el-input
                  v-model="formData.baseInfo.description"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入流程说明"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </section>

      <section class="activity-form__section">
        <div class="activity-form__section-title">
          <span class="activity-form__section-bar" />
          工作流程
        </div>
        <WorkflowBlock v-model="formData.workflow" :workflow-readonly="isWorkbenchView" />
      </section>
    </div>

    <div class="activity-form__footer">
      <el-button size="small" @click="handleCancel">取消</el-button>
      <el-button type="primary" size="small" :loading="submitting" @click="handleSave">保存</el-button>
      <el-button
        v-if="canPublishApproval && !isWorkbenchView"
        type="primary"
        size="small"
        :loading="publishing"
        @click="handlePublishApproval"
      >
        审批发布
      </el-button>
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import { Form } from 'element-ui';
import { ActivityStatus, IDepartment, ITreeNode, ProcessStatus } from '@/types/activity';
import {
  createActivity,
  getActivityDetail,
  getDepartmentTree,
  getDomainTree,
  saveWorkbenchWorkflow,
  publishActivityApproval,
  updateActivity,
} from '@/api/modules/activity';
import {
  IActivityFormData,
  IWorkflowBlock,
  WORKBENCH_CURRENT_USER,
  cloneWorkflowBlock,
  createEmptyBaseInfo,
  createEmptyWorkflowBlock,
  filterWorkflowBlockForAssignee,
  mergeWorkflowBlockEdits,
  migrateLegacyFormPayload,
  validateWorkflowAgainstAdvanceStart,
} from '@/types/activityForm';
import WorkflowBlock from './components/WorkflowBlock.vue';

const PROFESSION_OPTIONS = ['地质', '采矿', '安全', '测绘', '环境', '法律', '财务', '行政', '项目管理'];
const SECURITY_LEVEL_OPTIONS = ['公开', '内部', '秘密', '机密'];

@Component({
  name: 'ActivityForm',
  components: { WorkflowBlock },
})
export default class ActivityForm extends Vue {
  submitting = false;
  publishing = false;
  pageLoading = false;
  activityId = '';
  activityStatus: ActivityStatus | '' = '';
  activityProcessStatus: ProcessStatus | '' = '';

  departmentOptions: IDepartment[] = [];
  businessDomainOptions: string[] = [];
  professionOptions = PROFESSION_OPTIONS;
  securityLevelOptions = SECURITY_LEVEL_OPTIONS;

  formData: IActivityFormData = {
    baseInfo: createEmptyBaseInfo(),
    workflow: createEmptyWorkflowBlock(),
  };

  fullWorkflow: IWorkflowBlock = createEmptyWorkflowBlock();

  baseRules = {
    name: [{ required: true, message: '请输入作业名称', trigger: 'blur' }],
    code: [{ required: true, message: '请输入作业编号', trigger: 'blur' }],
    profession: [{ required: true, message: '请选择所属专业', trigger: 'change' }],
    businessDomain: [{ required: true, message: '请选择所属业务域', trigger: 'change' }],
    relatedRegulation: [{ required: true, message: '请输入关联制度', trigger: 'blur' }],
    description: [{ required: true, message: '请输入流程描述', trigger: 'blur' }],
    securityLevel: [{ required: true, message: '请选择事项密级', trigger: 'change' }],
    isAnnualRoutine: [{ required: true, message: '请选择是否年度例行工作', trigger: 'change' }],
    department: [{ required: true, message: '请选择归口部门', trigger: 'change' }],
    lastNodeDate: [{ required: true, message: '请选择最后节点', trigger: 'change' }],
    advanceStartDays: [
      { required: true, message: '请输入提前启动时间/天', trigger: ['blur', 'change'] },
    ],
  };

  get isWorkbenchView(): boolean {
    return this.$route.name === 'WorkbenchActivityView';
  }

  get isEditMode(): boolean {
    return this.$route.name === 'ActivityEdit';
  }

  get formRules(): object {
    return this.isWorkbenchView ? {} : this.baseRules;
  }

  get pageTitle(): string {
    if (this.isWorkbenchView) {
      return '工作台查看';
    }
    return this.isEditMode ? '编辑活动' : '新增活动';
  }

  get canPublishApproval(): boolean {
    return !(this.activityStatus === 'published' && this.activityProcessStatus === 'approved');
  }

  created(): void {
    this.loadDepartments();
    this.loadBusinessDomains();
    if (this.isEditMode || this.isWorkbenchView) {
      this.activityId = this.$route.params.id as string;
      this.loadActivityDetail();
    }
  }

  // #region agent log
  private debugLog(hypothesisId: string, message: string, data: Record<string, unknown>): void {
    fetch('http://127.0.0.1:7813/ingest/74da5c51-5430-4609-a3d2-870235a0f092', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': 'b1e849' },
      body: JSON.stringify({
        sessionId: 'b1e849',
        hypothesisId,
        location: 'ActivityForm.vue',
        message,
        data,
        timestamp: Date.now(),
      }),
    }).catch(() => {});
  }

  onLastNodePickerVisible(visible: boolean): void {
    const picker = this.$refs.lastNodePicker as Vue & { type?: string; disabled?: boolean };
    const panelInfo = { hasTimeHeader: false, hasTimeSpinner: false, panelCount: 0 };
    if (visible) {
      this.$nextTick(() => {
        panelInfo.hasTimeHeader = !!document.querySelector('.el-picker-panel .el-date-picker__time-header');
        panelInfo.hasTimeSpinner = !!document.querySelector('.el-picker-panel .el-time-spinner');
        panelInfo.panelCount = document.querySelectorAll('.el-picker-panel').length;
        this.debugLog('H1-H2', 'lastNode picker opened', {
          visible,
          pickerType: picker?.type,
          pickerDisabled: picker?.disabled,
          formDisabled: this.isWorkbenchView,
          lastNodeDate: this.formData.baseInfo.lastNodeDate,
          ...panelInfo,
        });
      });
      return;
    }
    this.debugLog('H4', 'lastNode picker closed', {
      visible,
      lastNodeDate: this.formData.baseInfo.lastNodeDate,
    });
  }

  onLastNodePickerChange(value: string | null): void {
    this.debugLog('H3', 'lastNode picker value changed', {
      value,
      valueType: value === null ? 'null' : typeof value,
      hasTimePart: typeof value === 'string' && /\d{2}:\d{2}/.test(value),
      runId: 'post-fix',
    });
  }

  /** 过滤无法被 value-format 解析的旧数据，避免日期面板渲染崩溃 */
  normalizeLastNodeDate(value: unknown): string {
    if (typeof value !== 'string' || !value.trim()) {
      return '';
    }
    const trimmed = value.trim();
    if (!/^\d{4}-\d{2}-\d{2}(\s\d{2}:\d{2}(:\d{2})?)?$/.test(trimmed)) {
      return '';
    }
    const parsed = new Date(trimmed.replace(/-/g, '/'));
    if (Number.isNaN(parsed.getTime())) {
      return '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
  }
  // #endregion

  flattenTreeLabels(nodes: ITreeNode[]): string[] {
    const result: string[] = [];
    nodes.forEach((node) => {
      result.push(node.label);
      if (node.children?.length) {
        result.push(...this.flattenTreeLabels(node.children));
      }
    });
    return result;
  }

  flattenDepartments(nodes: ITreeNode[]): IDepartment[] {
    const result: IDepartment[] = [];
    nodes.forEach((node) => {
      result.push({ id: node.id, name: node.label });
      if (node.children?.length) {
        result.push(...this.flattenDepartments(node.children));
      }
    });
    return result;
  }

  async loadDepartments(): Promise<void> {
    try {
      const res = await getDepartmentTree();
      this.departmentOptions = this.flattenDepartments(res.data);
    } catch (e) {
      console.error('[ActivityForm] loadDepartments', e);
    }
  }

  async loadBusinessDomains(): Promise<void> {
    try {
      const res = await getDomainTree();
      this.businessDomainOptions = this.flattenTreeLabels(res.data);
    } catch (e) {
      console.error('[ActivityForm] loadBusinessDomains', e);
    }
  }

  async loadActivityDetail(): Promise<void> {
    this.pageLoading = true;
    try {
      const res = await getActivityDetail(this.activityId);
      const detail = migrateLegacyFormPayload(res.data as Record<string, unknown>);
      this.activityStatus = detail.status;
      this.activityProcessStatus = detail.processStatus;
      this.fullWorkflow = cloneWorkflowBlock(detail.workflow);
      if (this.isWorkbenchView) {
        this.formData = {
          baseInfo: {
            ...detail.baseInfo,
            lastNodeDate: this.normalizeLastNodeDate(detail.baseInfo.lastNodeDate),
          },
          workflow: filterWorkflowBlockForAssignee(this.fullWorkflow, WORKBENCH_CURRENT_USER),
        };
      } else {
        this.formData = {
          baseInfo: {
            ...detail.baseInfo,
            lastNodeDate: this.normalizeLastNodeDate(detail.baseInfo.lastNodeDate),
          },
          workflow: cloneWorkflowBlock(detail.workflow),
        };
      }
      // #region agent log
      this.debugLog('H3', 'activity detail loaded lastNodeDate', {
        raw: detail.baseInfo.lastNodeDate,
        normalized: this.formData.baseInfo.lastNodeDate,
        runId: 'post-fix',
      });
      // #endregion
    } catch (e) {
      console.error('[ActivityForm] loadActivityDetail', e);
      this.$message.error('加载活动详情失败');
      this.handleCancel();
    } finally {
      this.pageLoading = false;
    }
  }

  handleCancel(): void {
    if (this.isWorkbenchView) {
      this.$router.push({ name: 'Workbench' });
      return;
    }
    this.$router.push({ name: 'ActivityManagement' });
  }

  async validateForm(): Promise<boolean> {
    if (this.isWorkbenchView) {
      return true;
    }
    const form = this.$refs.baseForm as Form;
    try {
      await form.validate();
    } catch {
      return false;
    }
    const workflowError = validateWorkflowAgainstAdvanceStart(
      this.formData.workflow,
      this.formData.baseInfo.advanceStartDays,
    );
    if (workflowError) {
      this.$message.error(workflowError);
      return false;
    }
    return true;
  }

  async saveActivity(): Promise<string | null> {
    const valid = await this.validateForm();
    if (!valid) {
      return null;
    }

    if (this.isWorkbenchView && this.activityId) {
      mergeWorkflowBlockEdits(this.fullWorkflow, this.formData.workflow);
      await saveWorkbenchWorkflow(this.activityId, cloneWorkflowBlock(this.fullWorkflow));
      return this.activityId;
    }

    if (this.isEditMode && this.activityId) {
      await updateActivity({ id: this.activityId, ...this.formData });
      return this.activityId;
    }

    const res = await createActivity(this.formData);
    const created = res.data;
    if (created?.id) {
      this.activityId = created.id;
      this.activityStatus = created.status || 'unpublished';
      this.activityProcessStatus = created.processStatus || 'pending';
      await this.$router.replace({
        name: 'ActivityEdit',
        params: { id: created.id },
      });
      return created.id;
    }
    return null;
  }

  async handleSave(): Promise<void> {
    this.submitting = true;
    try {
      const id = await this.saveActivity();
      if (id) {
        this.$message.success('保存成功');
        if (this.isEditMode || this.isWorkbenchView) {
          this.handleCancel();
        }
      }
    } catch (e) {
      console.error('[ActivityForm] handleSave', e);
    } finally {
      this.submitting = false;
    }
  }

  async handlePublishApproval(): Promise<void> {
    const valid = await this.validateForm();
    if (!valid) {
      return;
    }

    try {
      await this.$confirm('确定审批发布该活动吗？', '提示', { type: 'info' });
    } catch {
      return;
    }

    this.publishing = true;
    try {
      const id = await this.saveActivity();
      if (!id) {
        return;
      }
      await publishActivityApproval(id);
      this.activityStatus = 'published';
      this.activityProcessStatus = 'approved';
      this.$message.success('审批发布成功');
      this.handleCancel();
    } catch (e) {
      if (e !== 'cancel') {
        console.error('[ActivityForm] handlePublishApproval', e);
      }
    } finally {
      this.publishing = false;
    }
  }
}
</script>

<style lang="scss" scoped>
.activity-form {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f5f7fa;

  &__header {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: #fff;
    border-bottom: 1px solid #e4e7ed;
  }

  &__title {
    margin-left: 8px;
    font-size: 16px;
    font-weight: 500;
    color: #303133;
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }

  &__section {
    background: #fff;
    border-radius: 4px;
    padding: 16px 20px 20px;
    margin-bottom: 16px;
  }

  &__section-title {
    display: flex;
    align-items: center;
    font-size: 15px;
    font-weight: 500;
    color: #303133;
    margin-bottom: 20px;
  }

  &__section-bar {
    display: inline-block;
    width: 4px;
    height: 16px;
    background: #409eff;
    border-radius: 2px;
    margin-right: 8px;
  }

  &__base-form {
    max-width: 1200px;
  }

  &__footer {
    display: flex;
    justify-content: center;
    gap: 12px;
    padding: 12px 16px;
    background: #fff;
    border-top: 1px solid #e4e7ed;
  }
}
</style>
