<template>
  <div class="category-tree">
    <el-tabs v-model="activeCategory" class="category-tree__tabs" @tab-click="handleTabClick">
      <el-tab-pane label="所属部门" name="department" />
      <el-tab-pane label="所属专业" name="profession" />
      <el-tab-pane label="所属领域" name="domain" />
    </el-tabs>
    <div class="category-tree__body">
      <div
        class="category-tree__all"
        :class="{ 'is-active': !currentNodeId }"
        @click="handleSelectAll"
      >
        全部
      </div>
      <el-tree
        v-if="activeCategory === 'department'"
        :data="departmentData"
        :props="treeProps"
        node-key="id"
        highlight-current
        :expand-on-click-node="false"
        default-expand-all
        @node-click="handleNodeClick"
      />
      <el-tree
        v-if="activeCategory === 'profession'"
        :data="professionData"
        :props="treeProps"
        node-key="id"
        highlight-current
        :expand-on-click-node="false"
        default-expand-all
        @node-click="handleNodeClick"
      />
      <el-tree
        v-if="activeCategory === 'domain'"
        :data="domainData"
        :props="treeProps"
        node-key="id"
        highlight-current
        :expand-on-click-node="false"
        default-expand-all
        @node-click="handleNodeClick"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { ITreeNode, TreeCategory, ITreeSelectPayload } from '@/types/activity';

@Component({ name: 'CategoryTree' })
export default class CategoryTree extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly departmentData!: ITreeNode[];
  @Prop({ type: Array, default: () => [] }) readonly professionData!: ITreeNode[];
  @Prop({ type: Array, default: () => [] }) readonly domainData!: ITreeNode[];

  activeCategory: TreeCategory = 'department';
  currentNodeId = '';

  treeProps = {
    children: 'children',
    label: 'label',
  };

  handleTabClick(): void {
    this.currentNodeId = '';
    this.$emit('select', { type: this.activeCategory, id: '', label: '' } as ITreeSelectPayload);
  }

  handleSelectAll(): void {
    this.currentNodeId = '';
    this.$emit('select', { type: this.activeCategory, id: '', label: '' } as ITreeSelectPayload);
  }

  handleNodeClick(data: ITreeNode): void {
    this.currentNodeId = data.id;
    this.$emit('select', {
      type: this.activeCategory,
      id: data.id,
      label: data.label,
    } as ITreeSelectPayload);
  }
}
</script>

<style lang="scss" scoped>
.category-tree {
  display: flex;
  flex-direction: column;
  height: 100%;

  &__tabs {
    flex-shrink: 0;

    ::v-deep .el-tabs__header {
      margin-bottom: 0;
      padding: 0 8px;
    }

    ::v-deep .el-tabs__item {
      font-size: 13px;
      padding: 0 10px;
      height: 36px;
      line-height: 36px;
    }

    ::v-deep .el-tabs__nav-wrap::after {
      height: 1px;
    }
  }

  &__body {
    flex: 1;
    overflow-y: auto;
    padding: 4px 0;
  }

  &__all {
    padding: 8px 16px;
    cursor: pointer;
    font-size: 13px;
    color: #606266;
    transition: background 0.15s;

    &:hover {
      background: #ecf5ff;
    }

    &.is-active {
      background: #d9ecff;
      color: #409eff;
      font-weight: 500;
    }
  }

  ::v-deep .el-tree-node__content {
    height: 32px;
    padding-left: 8px !important;
    font-size: 13px;
  }
}
</style>
