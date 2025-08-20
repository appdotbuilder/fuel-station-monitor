import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Filter, LayoutGrid, List } from 'lucide-react';
import type { StationStatus } from '../../../server/src/schema';

interface DashboardFiltersProps {
  statusFilter: StationStatus | 'all';
  onStatusFilterChange: (filter: StationStatus | 'all') => void;
  viewMode: 'cards' | 'list';
  onViewModeChange: (mode: 'cards' | 'list') => void;
  totalCount: number;
  filteredCount: number;
}

export function DashboardFilters({
  statusFilter,
  onStatusFilterChange,
  viewMode,
  onViewModeChange,
  totalCount,
  filteredCount
}: DashboardFiltersProps) {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 p-4 bg-white rounded-lg border shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1">
        {/* Status Filter */}
        <div className="flex items-center space-x-3">
          <Filter className="w-4 h-4 text-gray-500" />
          <label htmlFor="status-filter" className="text-sm font-medium text-gray-700 whitespace-nowrap">
            Filter by status:
          </label>
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger className="w-36" id="status-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stations</SelectItem>
              <SelectItem value="Active">Active Only</SelectItem>
              <SelectItem value="Inactive">Inactive Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="text-xs">
            {statusFilter === 'all' 
              ? `${totalCount.toLocaleString()} stations` 
              : `${filteredCount.toLocaleString()} of ${totalCount.toLocaleString()} stations`
            }
          </Badge>
          {statusFilter !== 'all' && (
            <Badge variant="outline" className="text-xs">
              {statusFilter}
            </Badge>
          )}
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex items-center space-x-3">
        <span className="text-sm font-medium text-gray-700 whitespace-nowrap">View:</span>
        <Tabs value={viewMode} onValueChange={(value) => onViewModeChange(value as 'cards' | 'list')} className="w-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cards" className="flex items-center space-x-1">
              <LayoutGrid className="w-3 h-3" />
              <span className="hidden sm:inline">Cards</span>
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center space-x-1">
              <List className="w-3 h-3" />
              <span className="hidden sm:inline">List</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}