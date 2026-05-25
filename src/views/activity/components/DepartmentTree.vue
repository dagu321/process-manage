<template>
  <div class="department-tree">
    <div class="department-tree__header">部门列表</div>
    <div
      class="department-tree__item"
      :class="{ 'is-active': activeId === '' }"
      @click="$emit('select', '')"
    >
      <span class="department-tree__item-name">全部部门</span>
    </div>
    <div
      v-for="dept in departments"
      :key="dept.id"
      class="department-tree__item"
      :class="{ 'is-active': activeId === dept.id }"
      @click="$emit('select', dept.id)"
    >
      <span class="department-tree__item-name" :title="dept.name">{{ dept.name }}</span>
      <el-badge :value="dept.businessDomainCount" type="info" class="department-tree__badge" />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import { IDepartment } from '@/types/activity';

@Component({ name: 'DepartmentTree' })
export default class DepartmentTree extends Vue {
  @Prop({ type: Array, default: () => [] }) readonly departments!: IDepartment[];
  @Prop({ type: String, default: '' }) readonly activeId!: string;
}
</script>

<style lang="scss" scoped>
.department-tree {
  padding: 8px 0;

  &__header {
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    border-bottom: 1px solid #ebeef5;
    margin-bottom: 4px;
  }

  &__item {
    display: flex;
    align-items: center;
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
      color: #1a6fb5;
      font-weight: 500;
    }
  }

  &__item-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__badge {
    flex-shrink: 0;
    margin-left: 6px;

    ::v-deep .el-badge__content {
      font-size: 11px;
      height: 18px;
      line-height: 18px;
      padding: 0 5px;
    }
  }
}
</style>
