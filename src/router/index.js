import { createRouter, createWebHistory } from "vue-router";
import BookingPage from "@/pages/BookingPage.vue";
import AdminPage from "@/pages/AdminPage.vue";

const routes = [
    { path: "/", component: BookingPage },
    { path: "/admin", component: AdminPage },
];

const router = createRouter({ history: createWebHistory(), routes });
export default router;
