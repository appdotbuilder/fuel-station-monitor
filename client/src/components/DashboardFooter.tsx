import { Button } from '@/components/ui/button';
import { ChevronUp } from 'lucide-react';

interface DashboardFooterProps {
  hasMore: boolean;
  onLoadMore: () => void;
  isLoading: boolean;
}

export function DashboardFooter({ hasMore, onLoadMore, isLoading }: DashboardFooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="mt-12">
      {/* Load More Button */}
      {hasMore && !isLoading && (
        <div className="text-center mb-8">
          <Button 
            onClick={onLoadMore} 
            variant="outline" 
            className="px-8 py-3 hover:shadow-lg transition-all duration-200"
            size="lg"
          >
            Load More Stations
          </Button>
        </div>
      )}

      {/* Back to Top Button */}
      <div className="flex justify-center mb-6">
        <Button
          onClick={scrollToTop}
          variant="ghost"
          size="sm"
          className="text-gray-500 hover:text-gray-700"
        >
          <ChevronUp className="w-4 h-4 mr-1" />
          Back to Top
        </Button>
      </div>

      {/* Footer */}
      <div className="pt-6 border-t text-center">
        <div className="text-sm text-gray-600 mb-2">
          Smart Fuel Station Dashboard
        </div>
        <div className="text-xs text-gray-500">
          Real-time monitoring across India • Built with modern web technologies
        </div>
      </div>
    </div>
  );
}