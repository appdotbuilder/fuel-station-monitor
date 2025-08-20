import { Badge } from '@/components/ui/badge';
import { Thermometer, Droplets, MapPin, Clock } from 'lucide-react';
import type { FuelStation, StationStatus } from '../../../server/src/schema';

interface StationListItemProps {
  station: FuelStation;
}

export function StationListItem({ station }: StationListItemProps) {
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
    if (temp < 10) return 'text-blue-600 bg-blue-50';
    if (temp < 25) return 'text-green-600 bg-green-50';
    if (temp < 35) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getHumidityColor = (humidity: number) => {
    if (humidity < 30) return 'text-orange-600 bg-orange-50';
    if (humidity < 70) return 'text-green-600 bg-green-50';
    return 'text-blue-600 bg-blue-50';
  };

  return (
    <div className={`station-list-item ${station.status.toLowerCase()} p-4 flex items-center justify-between`}>
      {/* Left side - Station info */}
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        <div className={`status-indicator ${station.status === 'Active' ? 'status-active' : 'status-inactive'}`} />
        
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-bold text-gray-900 truncate text-base">
              {station.name}
            </h3>
            <div className={`px-2 py-1 rounded text-xs font-medium ${
              station.status === 'Active' 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}>
              {station.status === 'Active' ? '🟢' : '🔴'}
            </div>
          </div>
          
          <div className="flex items-center text-sm text-gray-600 space-x-1">
            <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
            <span className="truncate">{station.location}</span>
          </div>
        </div>
      </div>

      {/* Right side - Sensor data and status */}
      <div className="flex items-center space-x-6 ml-4">
        {/* Temperature */}
        <div className={`flex items-center space-x-1.5 px-2 py-1 rounded-md ${getTemperatureColor(station.temperature)}`}>
          <Thermometer className="w-4 h-4" />
          <span className="text-sm font-semibold">{station.temperature}°C</span>
        </div>
        
        {/* Humidity */}
        <div className={`flex items-center space-x-1.5 px-2 py-1 rounded-md ${getHumidityColor(station.humidity)}`}>
          <Droplets className="w-4 h-4" />
          <span className="text-sm font-semibold">{station.humidity}%</span>
        </div>
        
        {/* Last seen */}
        <div className="flex items-center space-x-1 text-gray-500 min-w-24">
          <Clock className="w-3 h-3" />
          <span className="text-xs font-medium">{formatLastSeen(station.last_seen)}</span>
        </div>
        
        {/* Status badge */}
        <Badge variant={getStatusBadgeVariant(station.status)} className="min-w-20 justify-center shadow-sm">
          {station.status}
        </Badge>
      </div>
    </div>
  );
}