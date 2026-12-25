/**
 * Module dependencies.
 */
// Loaded on first visit
const signin = () => import('../views/signin.view.vue');
const signup = () => import('../views/signup.view.vue');
const forgot = () => import('../views/forgot.view.vue');
const reset = () => import('../views/reset.view.vue');
const token = () => import('../views/token.view.vue');
const verifyEmail = () => import('../views/verifyEmail.view.vue');

/**
 * Router configuration.
 */
export default [
  {
    path: '/signin',
    name: 'Signin',
    component: signin,
    meta: {
      icon: 'fa-solid fa-user',
      display: false,
    },
  },
  {
    path: '/signup',
    name: 'Signup',
    component: signup,
    meta: {
      display: false,
    },
  },
  {
    path: '/forgot',
    name: 'Forgot',
    component: forgot,
    meta: {
      display: false,
    },
  },
  {
    path: '/reset',
    name: 'Reset',
    component: reset,
    meta: {
      display: false,
    },
  },
  {
    path: '/token',
    name: 'Token',
    component: token,
    meta: {
      display: false,
    },
  },
  {
    path: '/verify-email/:token?',
    name: 'VerifyEmail',
    component: verifyEmail,
    meta: {
      display: false,
    },
  },
];

/**
 * Exports.
 */
