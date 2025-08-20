import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { getFuelStationById } from '../handlers/get_fuel_station_by_id';

describe('getFuelStationById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return a fuel station when found', async () => {
    // Create a test fuel station
    const testStation = {
      name: 'Test Station Alpha',
      location: 'Downtown Test City',
      status: 'Active' as const,
      temperature: 22.5,
      humidity: 65.0
    };

    const insertResult = await db.insert(fuelStationsTable)
      .values(testStation)
      .returning()
      .execute();

    const createdStation = insertResult[0];

    // Test the handler
    const result = await getFuelStationById(createdStation.id);

    // Verify the result
    expect(result).toBeDefined();
    expect(result!.id).toEqual(createdStation.id);
    expect(result!.name).toEqual('Test Station Alpha');
    expect(result!.location).toEqual('Downtown Test City');
    expect(result!.status).toEqual('Active');
    expect(result!.temperature).toEqual(22.5);
    expect(result!.humidity).toEqual(65.0);
    expect(typeof result!.temperature).toBe('number');
    expect(typeof result!.humidity).toBe('number');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.last_seen).toBeInstanceOf(Date);
    expect(result!.last_update).toBeInstanceOf(Date);
  });

  it('should return null when station not found', async () => {
    // Test with a non-existent ID
    const result = await getFuelStationById(999999);

    expect(result).toBeNull();
  });

  it('should handle inactive stations correctly', async () => {
    // Create an inactive test station
    const testStation = {
      name: 'Inactive Station Beta',
      location: 'Uptown Test Area',
      status: 'Inactive' as const,
      temperature: -5.2,
      humidity: 80.8
    };

    const insertResult = await db.insert(fuelStationsTable)
      .values(testStation)
      .returning()
      .execute();

    const createdStation = insertResult[0];

    // Test the handler
    const result = await getFuelStationById(createdStation.id);

    // Verify the result
    expect(result).toBeDefined();
    expect(result!.id).toEqual(createdStation.id);
    expect(result!.name).toEqual('Inactive Station Beta');
    expect(result!.location).toEqual('Uptown Test Area');
    expect(result!.status).toEqual('Inactive');
    expect(result!.temperature).toEqual(-5.2);
    expect(result!.humidity).toEqual(80.8);
    expect(typeof result!.temperature).toBe('number');
    expect(typeof result!.humidity).toBe('number');
  });

  it('should handle extreme numeric values correctly', async () => {
    // Create a station with extreme values
    const testStation = {
      name: 'Extreme Values Station',
      location: 'Arctic Research Base',
      status: 'Active' as const,
      temperature: -49.9, // Near minimum allowed
      humidity: 0.1 // Near minimum allowed
    };

    const insertResult = await db.insert(fuelStationsTable)
      .values(testStation)
      .returning()
      .execute();

    const createdStation = insertResult[0];

    // Test the handler
    const result = await getFuelStationById(createdStation.id);

    // Verify numeric conversion handles extreme values correctly
    expect(result).toBeDefined();
    expect(result!.temperature).toEqual(-49.9);
    expect(result!.humidity).toEqual(0.1);
    expect(typeof result!.temperature).toBe('number');
    expect(typeof result!.humidity).toBe('number');
  });

  it('should handle multiple stations and return only the requested one', async () => {
    // Create multiple test stations
    const stations = [
      {
        name: 'Station One',
        location: 'Location One',
        status: 'Active' as const,
        temperature: 20.0,
        humidity: 50.0
      },
      {
        name: 'Station Two', 
        location: 'Location Two',
        status: 'Inactive' as const,
        temperature: 25.5,
        humidity: 75.5
      }
    ];

    const insertResults = await Promise.all(
      stations.map(station =>
        db.insert(fuelStationsTable)
          .values(station)
          .returning()
          .execute()
      )
    );

    const firstStation = insertResults[0][0];
    const secondStation = insertResults[1][0];

    // Test getting the first station
    const result1 = await getFuelStationById(firstStation.id);
    expect(result1).toBeDefined();
    expect(result1!.name).toEqual('Station One');
    expect(result1!.location).toEqual('Location One');
    expect(result1!.status).toEqual('Active');

    // Test getting the second station
    const result2 = await getFuelStationById(secondStation.id);
    expect(result2).toBeDefined();
    expect(result2!.name).toEqual('Station Two');
    expect(result2!.location).toEqual('Location Two');
    expect(result2!.status).toEqual('Inactive');

    // Verify we got different stations
    expect(result1!.id).not.toEqual(result2!.id);
  });
});