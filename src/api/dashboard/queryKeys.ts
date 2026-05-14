export const dashboardQueryKeys = {
  all: ['adminDashboard'] as const,
  lists: () => [...dashboardQueryKeys.all, 'list'] as const,
  orderTimeline: (timeframe?: string) => [...dashboardQueryKeys.all, 'orderTimeline', timeframe ?? 'today'] as const,
}
