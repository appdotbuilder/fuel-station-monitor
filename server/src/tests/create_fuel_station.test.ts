import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type CreateFuelStationInput } from '../schema';
import { createFuelStation } from '../handlers/create_fuel_station';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateFuelStationInput = {
  name: 'Test Fuel Station',
  location: 'Test Location, Test City',
  status: 'Active',
  temperature: 25.5,
  humidity: 65.0
};

describe('createFuelStation', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a fuel station with all fields', async () => {
    const result = await createFuelStation(testInput);

    // Basic field validation
    expect(result.name).toEqual('Test Fuel Station');
    expect(result.location).toEqual('Test Location, Test City');
    expect(result.status).toEqual('Active');
    expect(result.temperature).toEqual(25.5);
    expect(result.humidity).toEqual(65.0);
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.id).toBeGreaterThan(0);
    
    // Verify automatic timestamps
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.last_seen).toBeInstanceOf(Date);
    expect(result.last_update).toBeInstanceOf(Date);
  });

  it('should save fuel station to database', async () => {
    const result = await createFuelStation(testInput);

    // Query database to verify persistence
    const stations = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, result.id))
      .execute();

    expect(stations).toHaveLength(1);
    const station = stations[0];
    
    expect(station.name).toEqual('Test Fuel Station');
    expect(station.location).toEqual('Test Location, Test City');
    expect(station.status).toEqual('Active');
    expect(station.temperature).toEqual(25.5);
    expect(station.humidity).toEqual(65.0);
    expect(station.created_at).toBeInstanceOf(Date);
    expect(station.last_seen).toBeInstanceOf(Date);
    expect(station.last_update).toBeInstanceOf(Date);
  });

  it('should create inactive fuel station', async () => {
    const inactiveInput: CreateFuelStationInput = {
      ...testInput,
      name: 'Inactive Station',
      status: 'Inactive'
    };

    const result = await createFuelStation(inactiveInput);

    expect(result.name).toEqual('Inactive Station');
    expect(result.status).toEqual('Inactive');
    expect(result.id).toBeDefined();
  });

  it('should handle extreme temperature values', async () => {
    const extremeTempInput: CreateFuelStationInput = {
      ...testInput,
      name: 'Arctic Station',
      temperature: -45.0,
      humidity: 10.0
    };

    const result = await createFuelStation(extremeTempInput);

    expect(result.name).toEqual('Arctic Station');
    expect(result.temperature).toEqual(-45.0);
    expect(result.humidity).toEqual(10.0);
    expect(result.id).toBeDefined();
  });

  it('should handle maximum humidity values', async () => {
    const maxHumidityInput: CreateFuelStationInput = {
      ...testInput,
      name: 'Humid Station',
      temperature: 35.0,
      humidity: 100.0
    };

    const result = await createFuelStation(maxHumidityInput);

    expect(result.name).toEqual('Humid Station');
    expect(result.temperature).toEqual(35.0);
    expect(result.humidity).toEqual(100.0);
    expect(result.id).toBeDefined();
  });

  it('should set automatic timestamps correctly', async () => {
    const beforeCreation = new Date();
    const result = await createFuelStation(testInput);
    const afterCreation = new Date();

    // Verify timestamps are within reasonable range
    expect(result.created_at.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
    expect(result.created_at.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    
    expect(result.last_seen.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
    expect(result.last_seen.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    
    expect(result.last_update.getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
    expect(result.last_update.getTime()).toBeLessThanOrEqual(afterCreation.getTime());
  });

  it('should create multiple stations with unique IDs', async () => {
    const station1 = await createFuelStation({
      ...testInput,
      name: 'Station 1'
    });

    const station2 = await createFuelStation({
      ...testInput,
      name: 'Station 2',
      location: 'Different Location'
    });

    expect(station1.id).not.toEqual(station2.id);
    expect(station1.name).toEqual('Station 1');
    expect(station2.name).toEqual('Station 2');
    expect(station2.location).toEqual('Different Location');
  });
});