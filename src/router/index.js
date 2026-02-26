/**
 * @file router/index.js
 * @description 应用路由配置
 *
 * 路由表：
 * | 路径       | 组件       | 说明       |
 * |------------|------------|------------|
 * | `/`        | Home       | 编辑器演示  |
 * | `/about`   | About      | 关于页     |
 * | `*`        | NotFound   | 404 兜底   |
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import About from '../pages/About.vue'
import NotFound from '../pages/NotFound.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/about', component: About },
  { path: '/:pathMatch(.*)*', component: NotFound }
]

export default createRouter({
  history: createWebHashHistory(),
  routes
})
