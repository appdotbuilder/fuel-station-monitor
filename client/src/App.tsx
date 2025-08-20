import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw, Building } from 'lucide-react';
import { trpc } from '@/utils/trpc';
import { DashboardSummary } from '@/components/DashboardSummary';
import { StationCard } from '@/components/StationCard';
import { StationListItem } from '@/components/StationListItem';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { DashboardHeader } from '@/components/DashboardHeader';
import { DashboardFilters } from '@/components/DashboardFilters';
import { DashboardFooter } from '@/components/DashboardFooter';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import type { FuelStation, FuelStationsResponse, DashboardSummary as DashboardSummaryType, StationStatus } from '../../server/src/schema';

function AppContent() {
  const [stations, setStations] = useState<FuelStation[]>([]);
  const [summary, setSummary] = useState<DashboardSummaryType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StationStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards');

  const ITEMS_PER_PAGE = 24;

  const loadDashboardData = useCallback(async () => {
    try {
      setError(null);
      
      // Load dashboard summary
      const summaryResult = await trpc.getDashboardSummary.query();
      setSummary(summaryResult);
      
      // Load fuel stations with current filters
      const filter = {
        status: statusFilter === 'all' ? undefined : statusFilter,
        limit: ITEMS_PER_PAGE,
        offset: currentPage * ITEMS_PER_PAGE
      };
      
      const stationsResult: FuelStationsResponse = await trpc.getFuelStations.query(filter);
      
      if (currentPage === 0) {
        setStations(stationsResult.stations);
      } else {
        setStations((prev: FuelStation[]) => [...prev, ...stationsResult.stations]);
      }
      
      setTotal(stationsResult.total);
      setHasMore(stationsResult.hasMore);
      
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [statusFilter, currentPage]);

  const resetAndLoad = useCallback(async () => {
    setCurrentPage(0);
    setStations([]);
    setIsLoading(true);
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    resetAndLoad();
  }, [statusFilter, resetAndLoad]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setCurrentPage(0);
    setStations([]);
    await loadDashboardData();
  };

  const loadMore = () => {
    setCurrentPage((prev: number) => prev + 1);
  };





  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-6 max-w-7xl animate-fade-in">
        {/* Header */}
        <DashboardHeader onRefresh={handleRefresh} isRefreshing={isRefreshing} />

        {/* Dashboard Summary */}
        <DashboardSummary summary={summary} />

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters and View Toggle */}
        <DashboardFilters
          statusFilter={statusFilter}
          onStatusFilterChange={(value: StationStatus | 'all') => setStatusFilter(value)}
          viewMode={viewMode}
          onViewModeChange={(value: 'cards' | 'list') => setViewMode(value)}
          totalCount={total}
          filteredCount={stations.length}
        />

        {/* Station Display */}
        {isLoading ? (
          <LoadingState type={viewMode} />
        ) : stations.length === 0 ? (
          <EmptyState 
            hasFilter={statusFilter !== 'all'}
            onRefresh={handleRefresh}
            onClearFilter={() => setStatusFilter('all')}
            isRefreshing={isRefreshing}
          />
        ) : (
          <Tabs value={viewMode} className="w-full">
            <TabsContent value="cards" className="mt-0">
              <div className="station-grid animate-slide-up">
                {stations.map((station: FuelStation, index: number) => (
                  <div 
                    key={station.id} 
                    style={{ animationDelay: `${index * 50}ms` }}
                    className="animate-fade-in"
                  >
                    <StationCard station={station} />
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="list" className="mt-0">
              <Card className="animate-slide-up overflow-hidden">
                <div className="divide-y">
                  {stations.map((station: FuelStation, index: number) => (
                    <div 
                      key={station.id}
                      style={{ animationDelay: `${index * 25}ms` }}
                      className="animate-fade-in"
                    >
                      <StationListItem station={station} />
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Footer with Load More */}
        <DashboardFooter
          hasMore={hasMore}
          onLoadMore={loadMore}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

export default App;