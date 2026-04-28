import { createRouter, createWebHistory } from 'vue-router'
import { authApi } from '../services/api'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    name: 'Showcase',
    component: () => import('../views/Showcase.vue'),
    meta: { public: true }
  },
  {
    path: '/mobile',
    name: 'MobileLayout',
    component: () => import('../layouts/MobileLayout.vue'),
    meta: { requiresAuth: true, role: 'collector' },
    children: [
      {
        path: '',
        redirect: '/mobile/collect'
      },
      {
        path: 'collect',
        name: 'Collect',
        component: () => import('../views/mobile/Collect.vue')
      },
      {
        path: 'my',
        name: 'MyEntries',
        component: () => import('../views/mobile/MyEntries.vue')
      },
      {
        path: 'my/:id',
        name: 'MyEntryDetail',
        component: () => import('../views/mobile/MyEntryDetail.vue')
      }
    ]
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/admin/Dashboard.vue')
      },
      {
        path: 'entries',
        name: 'AdminEntries',
        component: () => import('../views/admin/Entries.vue')
      },
      {
        path: 'entries/:id',
        name: 'AdminEntryDetail',
        component: () => import('../views/admin/EntryDetail.vue')
      },
      {
        path: 'comments',
        name: 'Comments',
        component: () => import('../views/admin/Comments.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  let user = null
  
  if (userStr) {
    try {
      user = JSON.parse(userStr)
    } catch (e) {
      user = null
    }
  }

  if (to.meta.public) {
    next()
    return
  }

  if (to.meta.guest) {
    if (token && user) {
      if (user.role === 'admin') {
        next('/admin/dashboard')
      } else {
        next('/mobile/collect')
      }
      return
    }
    next()
    return
  }

  if (to.meta.requiresAuth) {
    if (!token) {
      next('/login')
      return
    }

    if (to.meta.role) {
      if (!user || user.role !== to.meta.role) {
        if (user.role === 'admin') {
          next('/admin/dashboard')
        } else {
          next('/mobile/collect')
        }
        return
      }
    }

    next()
    return
  }

  next()
})

export default router
