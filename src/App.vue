<template>
  <div class="app-root">
    <nav class="app-nav">
      <router-link to="/" class="nav-link">编辑器演示</router-link>
      <router-link to="/about" class="nav-link">关于</router-link>
    </nav>
    <router-view />
  </div>
</template>

<script>
export default { name: 'App' }
</script>
