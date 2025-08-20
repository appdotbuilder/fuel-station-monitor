import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

interface DashboardHeaderProps {
  onRefresh: () => void;
  isRefreshing: boolean;
}

export function DashboardHeader({ onRefresh, isRefreshing }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
      <div className="mb-4 sm:mb-0">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          ⛽ Smart Fuel Station Dashboard
        </h1>
        <p className="text-gray-600 text-sm sm:text-base">
          Monitor real-time data from fuel stations across India
        </p>
      </div>
      
      <Button 
        onClick={onRefresh} 
        disabled={isRefreshing}
        className="flex items-center space-x-2 self-start sm:self-auto"
        size="lg"
      >
        <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </span>
        <span className="sm:hidden">
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </span>
      </Button>
    </div>
  );
}