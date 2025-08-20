import { Button } from '@/components/ui/button';
import { Building, RefreshCw, Filter } from 'lucide-react';

interface EmptyStateProps {
  hasFilter: boolean;
  onRefresh: () => void;
  onClearFilter?: () => void;
  isRefreshing?: boolean;
}

export function EmptyState({ hasFilter, onRefresh, onClearFilter, isRefreshing = false }: EmptyStateProps) {
  if (hasFilter) {
    return (
      <div className="text-center py-16">
        <Filter className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No stations match your filter</h3>
        <p className="text-gray-500 mb-6 max-w-md mx-auto">
          Try adjusting your filter criteria or clear the filter to see all stations.
        </p>
        <div className="flex justify-center space-x-3">
          {onClearFilter && (
            <Button variant="outline" onClick={onClearFilter}>
              Clear Filter
            </Button>
          )}
          <Button onClick={onRefresh} disabled={isRefreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-center py-16">
      <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h3 className="text-xl font-semibold text-gray-700 mb-2">No fuel stations found</h3>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">
        There are currently no fuel stations to display. This could be a temporary issue or the system might be initializing.
      </p>
      <Button onClick={onRefresh} disabled={isRefreshing} className="px-6">
        <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
        {isRefreshing ? 'Refreshing...' : 'Refresh Dashboard'}
      </Button>
    </div>
  );
}