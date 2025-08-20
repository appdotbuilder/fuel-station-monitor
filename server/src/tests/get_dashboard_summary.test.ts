import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { getDashboardSummary } from '../handlers/get_dashboard_summary';

describe('getDashboardSummary', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty summary when no stations exist', async () => {
    const result = await getDashboardSummary();

    expect(result.totalStations).toEqual(0);
    expect(result.activeStations).toEqual(0);
    expect(result.inactiveStations).toEqual(0);
    expect(result.lastUpdated).toBeInstanceOf(Date);
  });

  it('should count stations correctly', async () => {
    // Create test stations
    const baseDate = new Date('2024-01-15T10:00:00Z');
    
    await db.insert(fuelStationsTable).values([
      {
        name: 'Station 1',
        location: 'Location 1',
        status: 'Active',
        temperature: 25.5,
        humidity: 60.0,
        last_seen: baseDate,
        last_update: baseDate
      },
      {
        name: 'Station 2',
        location: 'Location 2',
        status: 'Active',
        temperature: 22.0,
        humidity: 55.0,
        last_seen: baseDate,
        last_update: baseDate
      },
      {
        name: 'Station 3',
        location: 'Location 3',
        status: 'Inactive',
        temperature: 20.0,
        humidity: 50.0,
        last_seen: baseDate,
        last_update: baseDate
      }
    ]).execute();

    const result = await getDashboardSummary();

    expect(result.totalStations).toEqual(3);
    expect(result.activeStations).toEqual(2);
    expect(result.inactiveStations).toEqual(1);
    expect(result.lastUpdated).toBeInstanceOf(Date);
  });

  it('should return the most recent update timestamp', async () => {
    const oldDate = new Date('2024-01-15T10:00:00Z');
    const recentDate = new Date('2024-01-15T15:30:00Z');
    
    await db.insert(fuelStationsTable).values([
      {
        name: 'Old Station',
        location: 'Location 1',
        status: 'Active',
        temperature: 25.5,
        humidity: 60.0,
        last_seen: oldDate,
        last_update: oldDate
      },
      {
        name: 'Recent Station',
        location: 'Location 2',
        status: 'Active',
        temperature: 22.0,
        humidity: 55.0,
        last_seen: recentDate,
        last_update: recentDate
      }
    ]).execute();

    const result = await getDashboardSummary();

    expect(result.totalStations).toEqual(2);
    expect(result.activeStations).toEqual(2);
    expect(result.inactiveStations).toEqual(0);
    expect(result.lastUpdated).toEqual(recentDate);
  });

  it('should handle mixed station statuses correctly', async () => {
    const baseDate = new Date('2024-01-15T10:00:00Z');
    
    await db.insert(fuelStationsTable).values([
      {
        name: 'Active Station 1',
        location: 'Location 1',
        status: 'Active',
        temperature: 25.5,
        humidity: 60.0,
        last_seen: baseDate,
        last_update: baseDate
      },
      {
        name: 'Inactive Station 1',
        location: 'Location 2',
        status: 'Inactive',
        temperature: 22.0,
        humidity: 55.0,
        last_seen: baseDate,
        last_update: baseDate
      },
      {
        name: 'Inactive Station 2',
        location: 'Location 3',
        status: 'Inactive',
        temperature: 20.0,
        humidity: 50.0,
        last_seen: baseDate,
        last_update: baseDate
      },
      {
        name: 'Active Station 2',
        location: 'Location 4',
        status: 'Active',
        temperature: 28.0,
        humidity: 65.0,
        last_seen: baseDate,
        last_update: baseDate
      }
    ]).execute();

    const result = await getDashboardSummary();

    expect(result.totalStations).toEqual(4);
    expect(result.activeStations).toEqual(2);
    expect(result.inactiveStations).toEqual(2);
    expect(result.lastUpdated).toBeInstanceOf(Date);
  });

  it('should handle stations with different update times', async () => {
    const date1 = new Date('2024-01-15T08:00:00Z');
    const date2 = new Date('2024-01-15T12:00:00Z');
    const date3 = new Date('2024-01-15T16:00:00Z'); // Most recent
    
    await db.insert(fuelStationsTable).values([
      {
        name: 'Station 1',
        location: 'Location 1',
        status: 'Active',
        temperature: 25.5,
        humidity: 60.0,
        last_seen: date1,
        last_update: date1
      },
      {
        name: 'Station 2',
        location: 'Location 2',
        status: 'Inactive',
        temperature: 22.0,
        humidity: 55.0,
        last_seen: date2,
        last_update: date2
      },
      {
        name: 'Station 3',
        location: 'Location 3',
        status: 'Active',
        temperature: 28.0,
        humidity: 65.0,
        last_seen: date3,
        last_update: date3
      }
    ]).execute();

    const result = await getDashboardSummary();

    expect(result.totalStations).toEqual(3);
    expect(result.activeStations).toEqual(2);
    expect(result.inactiveStations).toEqual(1);
    expect(result.lastUpdated).toEqual(date3);
  });
});