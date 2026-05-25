<template>
  <div class="main-layout">
    <div class="main-layout__header">
      <div class="main-layout__logo">管理员台</div>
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
import { Component, Vue } from 'vue-property-decorator';

interface INavItem {
  label: string;
  path: string;
}

@Component({ name: 'MainLayout' })
export default class MainLayout extends Vue {
  currentNav = '/activity';

  navItems: INavItem[] = [
    { label: '活动管理库', path: '/activity' },
    { label: '工序管理', path: '/process' },
    { label: '可视配置', path: '/visual-config' },
    { label: '文件管理', path: '/file-manage' },
  ];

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
    background: #1a6fb5;
    display: flex;
    align-items: center;
    padding: 0 20px;
    color: #fff;
    flex-shrink: 0;
  }

  &__logo {
    font-size: 16px;
    font-weight: 600;
    margin-right: 40px;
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
