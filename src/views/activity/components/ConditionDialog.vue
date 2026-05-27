<template>
  <el-dialog
    title="设置条件"
    :visible.sync="dialogVisible"
    width="720px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="condition-dialog__body">
    <el-form
      ref="conditionForm"
      :model="localCondition"
      :rules="formRules"
      label-width="100px"
      size="small"
    >
      <el-form-item label="添加条件" prop="conditionText">
        <el-input
          v-model="localCondition.conditionText"
          placeholder="请输入条件内容"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="符合条件" prop="matchStepId" class="condition-section-form-item">
        <el-table :data="candidateSteps" border size="small" class="condition-section__table">
          <el-table-column label="" width="50" align="center">
            <template slot-scope="{ row }">
              <el-radio
                v-model="localCondition.matchStepId"
                :label="row.id"
                :disabled="row.disabled"
                @change="onMatchStepChange"
              >&nbsp;</el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="processCode" label="流程编号" width="120" align="center" />
          <el-table-column prop="processName" label="流程名称" min-width="200" />
        </el-table>
      </el-form-item>

      <el-form-item label="不符合条件" prop="unmatchStepId" class="condition-section-form-item">
        <el-table :data="candidateSteps" border size="small" class="condition-section__table">
          <el-table-column label="" width="50" align="center">
            <template slot-scope="{ row }">
              <el-radio
                v-model="localCondition.unmatchStepId"
                :label="row.id"
                :disabled="row.disabled"
                @change="onUnmatchStepChange"
              >&nbsp;</el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="processCode" label="流程编号" width="120" align="center" />
          <el-table-column prop="processName" label="流程名称" min-width="200" />
        </el-table>
      </el-form-item>
    </el-form>
    </div>

    <div slot="footer">
      <el-button size="small" @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" size="small" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { Form } from 'element-ui';
import { IWorkflowStep, IWorkflowCondition } from '@/types/activityForm';

interface ICandidateStep {
  id: string;
  processCode: string;
  processName: string;
  disabled: boolean;
}

@Component({ name: 'ConditionDialog' })
export default class ConditionDialog extends Vue {
  @Prop({ type: Boolean, default: false }) readonly visible!: boolean;

  @Prop({ type: Object, default: null }) readonly currentStep!: IWorkflowStep | null;

  @Prop({ type: Array, default: () => [] }) readonly allSteps!: IWorkflowStep[];

  localCondition: IWorkflowCondition = {
    conditionText: '',
    matchStepId: '',
    unmatchStepId: '',
    matchProcessCode: '',
    unmatchProcessCode: '',
  };

  get formRules(): object {
    return {
      conditionText: [
        { required: true, message: '请输入添加条件', trigger: 'blur' },
        { validator: this.validateConditionText, trigger: 'blur' },
      ],
      matchStepId: [
        { required: true, message: '请选择符合条件的流程', trigger: 'change' },
        { validator: this.validateMatchStepId, trigger: 'change' },
      ],
      unmatchStepId: [
        { required: true, message: '请选择不符合条件的流程', trigger: 'change' },
        { validator: this.validateUnmatchStepId, trigger: 'change' },
      ],
    };
  }

  get dialogVisible(): boolean {
    return this.visible;
  }

  set dialogVisible(val: boolean) {
    this.$emit('update:visible', val);
  }

  get candidateSteps(): ICandidateStep[] {
    const flatList = this.flattenWorkflowSteps(this.allSteps);
    const currentIndex = this.currentStep
      ? flatList.findIndex((item) => item.id === this.currentStep!.id)
      : -1;

    return flatList.map((item, index) => ({
      ...item,
      disabled: currentIndex >= 0 && index < currentIndex,
    }));
  }

  @Watch('visible')
  onVisibleChange(val: boolean): void {
    if (val && this.currentStep?.condition) {
      this.localCondition = { ...this.currentStep.condition };
      this.clearDisabledSelections();
    } else if (val) {
      this.localCondition = {
        conditionText: '',
        matchStepId: '',
        unmatchStepId: '',
        matchProcessCode: '',
        unmatchProcessCode: '',
      };
    }
    this.$nextTick(() => {
      const form = this.$refs.conditionForm as Form | undefined;
      form?.clearValidate();
    });
  }

  validateConditionText(
    _rule: unknown,
    value: string,
    callback: (error?: Error) => void,
  ): void {
    if (!value || !String(value).trim()) {
      callback(new Error('请输入添加条件'));
      return;
    }
    callback();
  }

  validateMatchStepId(
    _rule: unknown,
    value: string,
    callback: (error?: Error) => void,
  ): void {
    if (!value) {
      callback(new Error('请选择符合条件的流程'));
      return;
    }
    if (this.isStepDisabled(value)) {
      callback(new Error('请选择符合条件的流程'));
      return;
    }
    const step = this.findStepById(value);
    if (!step?.processCode?.trim()) {
      callback(new Error('所选流程编号为空，请先完善工作流程'));
      return;
    }
    callback();
  }

  validateUnmatchStepId(
    _rule: unknown,
    value: string,
    callback: (error?: Error) => void,
  ): void {
    if (!value) {
      callback(new Error('请选择不符合条件的流程'));
      return;
    }
    if (this.isStepDisabled(value)) {
      callback(new Error('请选择不符合条件的流程'));
      return;
    }
    const step = this.findStepById(value);
    if (!step?.processCode?.trim()) {
      callback(new Error('所选流程编号为空，请先完善工作流程'));
      return;
    }
    callback();
  }

  onMatchStepChange(): void {
    const form = this.$refs.conditionForm as Form | undefined;
    form?.validateField('matchStepId');
    if (this.localCondition.unmatchStepId) {
      form?.validateField('unmatchStepId');
    }
  }

  onUnmatchStepChange(): void {
    const form = this.$refs.conditionForm as Form | undefined;
    form?.validateField('unmatchStepId');
    if (this.localCondition.matchStepId) {
      form?.validateField('matchStepId');
    }
  }

  private findStepById(stepId: string): Omit<ICandidateStep, 'disabled'> | undefined {
    return this.flattenWorkflowSteps(this.allSteps).find((item) => item.id === stepId);
  }

  private flattenWorkflowSteps(steps: IWorkflowStep[]): Array<Omit<ICandidateStep, 'disabled'>> {
    const result: Array<Omit<ICandidateStep, 'disabled'>> = [];
    steps.forEach((step) => {
      result.push({
        id: step.id,
        processCode: step.processCode,
        processName: step.processName,
      });
      if (step.children?.length) {
        result.push(...this.flattenWorkflowSteps(step.children));
      }
    });
    return result;
  }

  private isStepDisabled(stepId: string): boolean {
    const row = this.candidateSteps.find((item) => item.id === stepId);
    return row?.disabled ?? false;
  }

  private clearDisabledSelections(): void {
    if (this.localCondition.matchStepId && this.isStepDisabled(this.localCondition.matchStepId)) {
      this.localCondition.matchStepId = '';
    }
    if (this.localCondition.unmatchStepId && this.isStepDisabled(this.localCondition.unmatchStepId)) {
      this.localCondition.unmatchStepId = '';
    }
  }

  private buildConditionPayload(): IWorkflowCondition | null {
    const matchStep = this.findStepById(this.localCondition.matchStepId);
    const unmatchStep = this.findStepById(this.localCondition.unmatchStepId);

    if (!matchStep || !unmatchStep) {
      return null;
    }

    const matchProcessCode = matchStep.processCode.trim();
    const unmatchProcessCode = unmatchStep.processCode.trim();
    if (!matchProcessCode || !unmatchProcessCode) {
      return null;
    }

    return {
      conditionText: this.localCondition.conditionText.trim(),
      matchStepId: matchStep.id,
      unmatchStepId: unmatchStep.id,
      matchProcessCode,
      unmatchProcessCode,
    };
  }

  async handleConfirm(): Promise<void> {
    const form = this.$refs.conditionForm as Form;
    try {
      await form.validate();
    } catch {
      return;
    }

    if (this.localCondition.matchStepId === this.localCondition.unmatchStepId) {
      this.$message.warning('符合条件与不符合条件不能选择同一流程');
      return;
    }

    const payload = this.buildConditionPayload();
    if (!payload) {
      this.$message.warning('请完善符合条件的流程编号与不符合条件的流程编号');
      return;
    }

    this.$emit('confirm', payload);
    this.dialogVisible = false;
  }

  handleClose(): void {
    this.$emit('close');
  }
}
</script>

<style lang="scss" scoped>
.condition-dialog__body {
  max-height: 42vh;
  overflow-y: auto;
  padding-right: 4px;
}

.condition-section-form-item {
  margin-bottom: 18px;

  ::v-deep .el-form-item__content {
    line-height: normal;
  }
}

.condition-section__table {
  width: 100%;
}
</style>
