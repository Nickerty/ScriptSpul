import Create from "./pages/Create.vue";
import Edit from "./pages/Edit.vue";
import Overview from "./pages/Overview.vue";
import Order from "./pages/Order.vue";

export const inventoryRoutes = [
    { path: '/', redirect: '/overview' },
    { path: '/create', component: Create, name: 'inventory-create' },
    { path: '/edit/:id', component: Edit, name: 'inventory-edit' },
    { path: '/overview', component: Overview, name: 'inventory-overview' },
    { path: '/order', component: Order, name: 'inventory-order' }
];
