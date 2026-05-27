<template>
  <div class="placeholder-page">
    <el-empty :description="`${title}功能开发中`" />
  </div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';

@Component({ name: 'PlaceholderPage' })
export default class PlaceholderPage extends Vue {
  get title(): string {
    return (this.$route.meta?.title as string) || '页面';
  }
}
</script>

<style lang="scss" scoped>
.placeholder-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: #f5f7fa;
}
</style>
