import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Activity, RefreshCw, TrendingUp } from 'lucide-react';
import type { DashboardSummary as DashboardSummaryType } from '../../../server/src/schema';

interface DashboardSummaryProps {
  summary: DashboardSummaryType | null;
}

export function DashboardSummary({ summary }: DashboardSummaryProps) {
  if (!summary) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
              <div className="h-4 w-4 bg-gray-200 rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const activePercentage = summary.totalStations > 0 
    ? Math.round((summary.activeStations / summary.totalStations) * 100) 
    : 0;
  
  const inactivePercentage = summary.totalStations > 0 
    ? Math.round((summary.inactiveStations / summary.totalStations) * 100) 
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card className="dashboard-card hover:border-blue-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total Stations</CardTitle>
          <Building className="h-4 w-4 text-gray-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            {summary.totalStations.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Monitoring nationwide
          </p>
        </CardContent>
      </Card>
      
      <Card className="dashboard-card hover:border-green-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Active Stations</CardTitle>
          <Activity className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {summary.activeStations.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
            {activePercentage}% of total
          </p>
        </CardContent>
      </Card>
      
      <Card className="dashboard-card hover:border-red-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Inactive Stations</CardTitle>
          <Activity className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">
            {summary.inactiveStations.toLocaleString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {inactivePercentage}% of total
          </p>
        </CardContent>
      </Card>
      
      <Card className="dashboard-card hover:border-blue-200">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Last Updated</CardTitle>
          <RefreshCw className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-sm font-medium text-gray-900">
            {summary.lastUpdated.toLocaleDateString()}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {summary.lastUpdated.toLocaleTimeString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}