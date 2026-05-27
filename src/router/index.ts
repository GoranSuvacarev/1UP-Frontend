import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import Home    from '../pages/Home.vue'
import Details from '../pages/Details.vue'
import Cart    from '../pages/Cart.vue'
import Invoice from '../pages/Invoice.vue'
import User    from '../pages/User.vue'
import Login   from '../pages/Login.vue'
import Signup  from '../pages/Signup.vue'

const routes: RouteRecordRaw[] = [
  { path: '/',             component: Home,    meta: { title: 'Home'     } },
  { path: '/details/:id',  component: Details, meta: { title: 'Game'     } },
  { path: '/cart',         component: Cart,    meta: { title: 'Cart'     } },
  { path: '/invoice/:id',  component: Invoice, meta: { title: 'Receipt'  } },
  { path: '/user',         component: User,    meta: { title: 'Profile'  } },
  { path: '/login',        component: Login,   meta: { title: 'Login'    } },
  { path: '/signup',       component: Signup,  meta: { title: 'Sign up'  } },
  { path: '/:catchAll(.*)', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  const title = (to.meta.title as string | undefined) ?? ''
  document.title = title ? `${title} | Game Shop` : 'Game Shop'
})

export default router
