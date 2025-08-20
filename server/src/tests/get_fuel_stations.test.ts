import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type FuelStationFilter } from '../schema';
import { getFuelStations } from '../handlers/get_fuel_stations';

// Test data setup
const testStation1 = {
  name: 'Station Alpha',
  location: 'Downtown',
  status: 'Active' as const,
  temperature: 22.5,
  humidity: 65.0
};

const testStation2 = {
  name: 'Station Beta',
  location: 'Uptown',
  status: 'Inactive' as const,
  temperature: 18.0,
  humidity: 45.0
};

const testStation3 = {
  name: 'Station Gamma',
  location: 'Midtown',
  status: 'Active' as const,
  temperature: 25.0,
  humidity: 70.0
};

describe('getFuelStations', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty result when no stations exist', async () => {
    const result = await getFuelStations();

    expect(result.stations).toHaveLength(0);
    expect(result.total).toBe(0);
    expect(result.hasMore).toBe(false);
  });

  it('should return all stations with default pagination', async () => {
    // Create test stations
    await db.insert(fuelStationsTable)
      .values([testStation1, testStation2, testStation3])
      .execute();

    const result = await getFuelStations();

    expect(result.stations).toHaveLength(3);
    expect(result.total).toBe(3);
    expect(result.hasMore).toBe(false);

    // Check station data structure and types
    const station = result.stations[0];
    expect(station.id).toBeDefined();
    expect(station.name).toBeDefined();
    expect(station.location).toBeDefined();
    expect(station.status).toBeDefined();
    expect(station.last_seen).toBeInstanceOf(Date);
    expect(station.last_update).toBeInstanceOf(Date);
    expect(typeof station.temperature).toBe('number');
    expect(typeof station.humidity).toBe('number');
    expect(station.created_at).toBeInstanceOf(Date);
  });

  it('should filter stations by status', async () => {
    // Create test stations
    await db.insert(fuelStationsTable)
      .values([testStation1, testStation2, testStation3])
      .execute();

    // Filter for active stations
    const activeResult = await getFuelStations({ status: 'Active', limit: 100, offset: 0 });
    
    expect(activeResult.stations).toHaveLength(2);
    expect(activeResult.total).toBe(2);
    expect(activeResult.hasMore).toBe(false);
    activeResult.stations.forEach(station => {
      expect(station.status).toBe('Active');
    });

    // Filter for inactive stations
    const inactiveResult = await getFuelStations({ status: 'Inactive', limit: 100, offset: 0 });
    
    expect(inactiveResult.stations).toHaveLength(1);
    expect(inactiveResult.total).toBe(1);
    expect(inactiveResult.hasMore).toBe(false);
    expect(inactiveResult.stations[0].status).toBe('Inactive');
  });

  it('should handle pagination correctly', async () => {
    // Create 5 test stations
    const stations = Array.from({ length: 5 }, (_, i) => ({
      name: `Station ${i + 1}`,
      location: `Location ${i + 1}`,
      status: 'Active' as const,
      temperature: 20.0 + i,
      humidity: 50.0 + i
    }));

    await db.insert(fuelStationsTable)
      .values(stations)
      .execute();

    // Test first page
    const firstPage = await getFuelStations({ limit: 2, offset: 0 });
    
    expect(firstPage.stations).toHaveLength(2);
    expect(firstPage.total).toBe(5);
    expect(firstPage.hasMore).toBe(true);

    // Test second page
    const secondPage = await getFuelStations({ limit: 2, offset: 2 });
    
    expect(secondPage.stations).toHaveLength(2);
    expect(secondPage.total).toBe(5);
    expect(secondPage.hasMore).toBe(true);

    // Test last page
    const lastPage = await getFuelStations({ limit: 2, offset: 4 });
    
    expect(lastPage.stations).toHaveLength(1);
    expect(lastPage.total).toBe(5);
    expect(lastPage.hasMore).toBe(false);
  });

  it('should order stations by last_update in descending order', async () => {
    // Create stations with different timestamps
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    // Insert stations in non-chronological order
    await db.insert(fuelStationsTable)
      .values([
        { ...testStation1, last_update: twoHoursAgo },
        { ...testStation2, last_update: now },
        { ...testStation3, last_update: oneHourAgo }
      ])
      .execute();

    const result = await getFuelStations();

    expect(result.stations).toHaveLength(3);
    
    // Should be ordered by last_update descending (most recent first)
    expect(result.stations[0].last_update.getTime()).toBeGreaterThanOrEqual(
      result.stations[1].last_update.getTime()
    );
    expect(result.stations[1].last_update.getTime()).toBeGreaterThanOrEqual(
      result.stations[2].last_update.getTime()
    );
  });

  it('should combine status filter with pagination', async () => {
    // Create mixed status stations
    const stations = [
      { ...testStation1, status: 'Active' as const },
      { ...testStation2, status: 'Inactive' as const },
      { ...testStation3, status: 'Active' as const },
      { name: 'Station Delta', location: 'East Side', status: 'Active' as const, temperature: 19.0, humidity: 40.0 },
      { name: 'Station Echo', location: 'West Side', status: 'Inactive' as const, temperature: 21.0, humidity: 55.0 }
    ];

    await db.insert(fuelStationsTable)
      .values(stations)
      .execute();

    // Get first page of active stations
    const result = await getFuelStations({ 
      status: 'Active', 
      limit: 2, 
      offset: 0 
    });

    expect(result.stations).toHaveLength(2);
    expect(result.total).toBe(3); // Total active stations
    expect(result.hasMore).toBe(true);
    result.stations.forEach(station => {
      expect(station.status).toBe('Active');
    });
  });

  it('should handle zero limit correctly', async () => {
    // Create test stations
    await db.insert(fuelStationsTable)
      .values([testStation1, testStation2])
      .execute();

    const result = await getFuelStations({ limit: 0, offset: 0 });

    expect(result.stations).toHaveLength(0);
    expect(result.total).toBe(2);
    expect(result.hasMore).toBe(true);
  });

  it('should preserve numeric precision for temperature and humidity', async () => {
    const preciseStation = {
      name: 'Precision Station',
      location: 'Test Location',
      status: 'Active' as const,
      temperature: 23.456,
      humidity: 67.890
    };

    await db.insert(fuelStationsTable)
      .values([preciseStation])
      .execute();

    const result = await getFuelStations();

    expect(result.stations).toHaveLength(1);
    const station = result.stations[0];
    
    // Check that numeric values are preserved as numbers
    expect(typeof station.temperature).toBe('number');
    expect(typeof station.humidity).toBe('number');
    expect(station.temperature).toBeCloseTo(23.456, 3);
    expect(station.humidity).toBeCloseTo(67.890, 3);
  });
});