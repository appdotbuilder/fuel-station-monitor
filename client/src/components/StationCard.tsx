import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Droplets, MapPin, Clock } from 'lucide-react';
import type { FuelStation, StationStatus } from '../../../server/src/schema';

interface StationCardProps {
  station: FuelStation;
}

export function StationCard({ station }: StationCardProps) {
  const getStatusColor = (status: StationStatus) => {
    return status === 'Active' ? 'bg-green-500' : 'bg-red-500';
  };

  const getStatusBadgeVariant = (status: StationStatus) => {
    return status === 'Active' ? 'default' : 'destructive';
  };

  const formatLastSeen = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return `${Math.floor(diffMins / 1440)}d ago`;
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 10) return 'text-blue-600';
    if (temp < 25) return 'text-green-600';
    if (temp < 35) return 'text-orange-600';
    return 'text-red-600';
  };

  const getHumidityColor = (humidity: number) => {
    if (humidity < 30) return 'text-orange-600';
    if (humidity < 70) return 'text-green-600';
    return 'text-blue-600';
  };

  return (
    <Card className="dashboard-card group hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-2 min-w-0 flex-1">
            <CardTitle className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              {station.name}
            </CardTitle>
            <div className="flex items-center text-sm text-gray-600 space-x-1">
              <MapPin className="w-3 h-3 text-gray-400" />
              <span className="truncate">{station.location}</span>
            </div>
          </div>
          <Badge 
            variant={getStatusBadgeVariant(station.status)} 
            className="shrink-0 ml-2 shadow-sm"
          >
            <div className={`w-2 h-2 rounded-full mr-1.5 ${getStatusColor(station.status)} animate-pulse`} />
            {station.status}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Sensor Readings */}
        <div className="grid grid-cols-2 gap-3">
          <div className={`temperature-reading ${getTemperatureColor(station.temperature)}`}>
            <Thermometer className="w-4 h-4" />
            <div className="text-sm font-medium">
              {station.temperature}°C
            </div>
          </div>
          <div className={`humidity-reading ${getHumidityColor(station.humidity)}`}>
            <Droplets className="w-4 h-4" />
            <div className="text-sm font-medium">
              {station.humidity}%
            </div>
          </div>
        </div>

        {/* Status Information */}
        <div className="pt-2 border-t border-gray-100">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Last seen: {formatLastSeen(station.last_seen)}</span>
            </div>
            <div className={`px-2 py-1 rounded text-xs font-medium ${
              station.status === 'Active' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {station.status === 'Active' ? '🟢 Online' : '🔴 Offline'}
            </div>
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Updated: {station.last_update.toLocaleDateString()} • {station.last_update.toLocaleTimeString()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}