/**
 * API Module Exports
 * Central entry point for all API functionality
 */

// Core exports
export { apiClient, ApiClient } from './core/apiClient';
export * from './core/types';
export * from './core/errors';

// Auth exports
export { authApi, AuthAPI } from './auth/index';
export * from './auth/types';

// Product exports
export { productApi, ProductApi } from './products/index';
export * from './products/types';

// Orders exports
export { ordersApi, OrdersApi } from './orders/index';
export * from './orders/types';

// Notifications exports
export { notificationsApi, NotificationsApi } from './notifications/index';
export * from './notifications/types';

// Dashboard exports
export { dashboardApi, DashboardApi } from './dashboard/index';
export * from './dashboard/types';

// Custom bouquet exports
export { customBouquetApi, CustomBouquetApi } from './customBouquet/index';
export * from './customBouquet/types';

// Backups exports
export { backupsApi, BackupsApi } from './backups/index';
export * from './backups/types';
