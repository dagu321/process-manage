<template>
  <div class="main-layout">
    <div class="main-layout__header">
      <div class="main-layout__nav">
        <span
          v-for="item in navItems"
          :key="item.path"
          class="main-layout__nav-item"
          :class="{ 'is-active': currentNav === item.path }"
          @click="handleNavClick(item)"
        >
          {{ item.label }}
        </span>
      </div>
      <div class="main-layout__version">O 4.8</div>
    </div>
    <div class="main-layout__body">
      <router-view />
    </div>
  </div>
</template>

<script lang="ts">
import { Component, Vue, Watch } from 'vue-property-decorator';

interface INavItem {
  label: string;
  path: string;
}

@Component({ name: 'MainLayout' })
export default class MainLayout extends Vue {
  currentNav = '/activity';

  navItems: INavItem[] = [
    { label: '活动管理库', path: '/activity' },
    { label: '任务管理', path: '/task' },
    { label: '工作台', path: '/workbench' },
    { label: '基础配置', path: '/basic-config' },
  ];

  created(): void {
    this.syncCurrentNav();
  }

  @Watch('$route')
  onRouteChange(): void {
    this.syncCurrentNav();
  }

  syncCurrentNav(): void {
    const matched = this.navItems.find((item) => this.$route.path.startsWith(item.path));
    if (matched) {
      this.currentNav = matched.path;
    }
  }

  handleNavClick(item: INavItem): void {
    this.currentNav = item.path;
    if (this.$route.path !== item.path) {
      this.$router.push(item.path).catch(() => {});
    }
  }
}
</script>

<style lang="scss" scoped>
.main-layout {
  height: 100%;
  display: flex;
  flex-direction: column;

  &__header {
    height: 48px;
    background: #409eff;
    display: flex;
    align-items: center;
    padding: 0 20px;
    color: #fff;
    flex-shrink: 0;
  }

  &__nav {
    display: flex;
    gap: 4px;
  }

  &__nav-item {
    padding: 6px 16px;
    cursor: pointer;
    border-radius: 4px;
    font-size: 14px;
    transition: background 0.2s;

    &:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    &.is-active {
      background: rgba(255, 255, 255, 0.25);
    }
  }

  &__version {
    margin-left: auto;
    font-size: 13px;
    opacity: 0.8;
  }

  &__body {
    flex: 1;
    overflow: hidden;
  }
}
</style>
