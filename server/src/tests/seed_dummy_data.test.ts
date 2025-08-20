import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { seedDummyData } from '../handlers/seed_dummy_data';
import { count, eq } from 'drizzle-orm';

describe('seedDummyData', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should seed 2000 fuel stations when database is empty', async () => {
    const result = await seedDummyData();

    expect(result.stationsCreated).toBe(2000);
    expect(result.message).toMatch(/Successfully seeded 2000 fuel stations/);

    // Verify stations were actually inserted
    const stationCount = await db.select({ count: count() }).from(fuelStationsTable).execute();
    expect(stationCount[0].count).toBe(2000);
  });

  it('should not seed data when database already has stations', async () => {
    // First seed operation
    await seedDummyData();

    // Second seed operation should skip
    const result = await seedDummyData();

    expect(result.stationsCreated).toBe(0);
    expect(result.message).toMatch(/Database already contains data/);

    // Verify no additional stations were created
    const stationCount = await db.select({ count: count() }).from(fuelStationsTable).execute();
    expect(stationCount[0].count).toBe(2000);
  });

  it('should create stations with realistic names and locations', async () => {
    await seedDummyData();

    // Get a sample of stations to verify naming pattern
    const stations = await db.select()
      .from(fuelStationsTable)
      .limit(10)
      .execute();

    expect(stations).toHaveLength(10);

    stations.forEach(station => {
      // Verify name follows pattern "Fuel Station City-XXX" (city can have spaces)
      expect(station.name).toMatch(/^Fuel Station .+-\d{3}$/);
      
      // Verify location is not empty
      expect(station.location.length).toBeGreaterThan(0);
      
      // Verify required fields are present
      expect(station.id).toBeDefined();
      expect(station.created_at).toBeInstanceOf(Date);
      expect(station.last_seen).toBeInstanceOf(Date);
      expect(station.last_update).toBeInstanceOf(Date);
    });
  });

  it('should create stations with realistic temperature and humidity values', async () => {
    await seedDummyData();

    const stations = await db.select()
      .from(fuelStationsTable)
      .limit(100)
      .execute();

    stations.forEach(station => {
      // Temperature should be in Indian climate range (15-45°C)
      expect(station.temperature).toBeGreaterThanOrEqual(15);
      expect(station.temperature).toBeLessThanOrEqual(45);
      
      // Humidity should be realistic (30-90%)
      expect(station.humidity).toBeGreaterThanOrEqual(30);
      expect(station.humidity).toBeLessThanOrEqual(90);
      
      // Values should be rounded to 1 decimal place
      expect(station.temperature).toEqual(Math.round(station.temperature * 10) / 10);
      expect(station.humidity).toEqual(Math.round(station.humidity * 10) / 10);
    });
  });

  it('should create approximately 10-15% inactive stations', async () => {
    await seedDummyData();

    const activeStations = await db.select({ count: count() })
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.status, 'Active'))
      .execute();

    const inactiveStations = await db.select({ count: count() })
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.status, 'Inactive'))
      .execute();

    const totalStations = activeStations[0].count + inactiveStations[0].count;
    const inactivePercentage = (inactiveStations[0].count / totalStations) * 100;

    expect(totalStations).toBe(2000);
    expect(inactivePercentage).toBeGreaterThan(8); // Allow some variance
    expect(inactivePercentage).toBeLessThan(20);
    expect(activeStations[0].count).toBeGreaterThan(1600); // Should be majority
  });

  it('should create stations with varied last_seen times', async () => {
    await seedDummyData();

    const stations = await db.select()
      .from(fuelStationsTable)
      .limit(50)
      .execute();

    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    stations.forEach(station => {
      // last_seen should be within the last 30 days
      expect(station.last_seen).toBeInstanceOf(Date);
      expect(station.last_seen.getTime()).toBeGreaterThanOrEqual(thirtyDaysAgo.getTime());
      expect(station.last_seen.getTime()).toBeLessThanOrEqual(now.getTime());
      
      // last_update should be close to or after last_seen
      expect(station.last_update).toBeInstanceOf(Date);
      expect(station.last_update.getTime()).toBeGreaterThanOrEqual(station.last_seen.getTime());
    });

    // Verify there's actual variety in the timestamps (not all the same)
    const uniqueLastSeenTimes = new Set(stations.map(s => s.last_seen.getTime()));
    expect(uniqueLastSeenTimes.size).toBeGreaterThan(20); // Should have good variety
  });

  it('should handle database operations correctly', async () => {
    // Verify the handler doesn't fail on database operations
    const result = await seedDummyData();

    expect(result).toBeDefined();
    expect(typeof result.stationsCreated).toBe('number');
    expect(typeof result.message).toBe('string');

    // Verify actual database state matches return values
    const stationCount = await db.select({ count: count() }).from(fuelStationsTable).execute();
    expect(stationCount[0].count).toBe(result.stationsCreated);
  });

  it('should create stations with all required fields populated', async () => {
    await seedDummyData();

    const station = await db.select()
      .from(fuelStationsTable)
      .limit(1)
      .execute();

    const testStation = station[0];

    // Verify all required fields are present and valid
    expect(testStation.id).toBeGreaterThan(0);
    expect(testStation.name).toBeTruthy();
    expect(testStation.location).toBeTruthy();
    expect(['Active', 'Inactive']).toContain(testStation.status);
    expect(testStation.temperature).toBeTypeOf('number');
    expect(testStation.humidity).toBeTypeOf('number');
    expect(testStation.last_seen).toBeInstanceOf(Date);
    expect(testStation.last_update).toBeInstanceOf(Date);
    expect(testStation.created_at).toBeInstanceOf(Date);
  });
});