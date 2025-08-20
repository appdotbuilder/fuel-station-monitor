import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type UpdateStationSensorDataInput, type CreateFuelStationInput } from '../schema';
import { updateStationSensorData } from '../handlers/update_station_sensor_data';
import { eq } from 'drizzle-orm';

// Helper function to create a test station
const createTestStation = async (): Promise<number> => {
  const testStation: CreateFuelStationInput = {
    name: 'Test Station',
    location: 'Test Location',
    status: 'Active',
    temperature: 20.5,
    humidity: 65.0
  };

  const result = await db.insert(fuelStationsTable)
    .values({
      ...testStation,
      last_seen: new Date(),
      last_update: new Date()
    })
    .returning()
    .execute();

  return result[0].id;
};

describe('updateStationSensorData', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update all sensor data fields', async () => {
    const stationId = await createTestStation();
    
    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      status: 'Inactive',
      temperature: 25.7,
      humidity: 80.5
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.id).toEqual(stationId);
    expect(result!.status).toEqual('Inactive');
    expect(result!.temperature).toEqual(25.7);
    expect(result!.humidity).toEqual(80.5);
    expect(result!.last_seen).toBeInstanceOf(Date);
    expect(result!.last_update).toBeInstanceOf(Date);
  });

  it('should update only status field', async () => {
    const stationId = await createTestStation();
    
    // Get original values
    const originalStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, stationId))
      .execute();

    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      status: 'Inactive'
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.status).toEqual('Inactive');
    // Temperature and humidity should remain unchanged
    expect(result!.temperature).toEqual(originalStation[0].temperature);
    expect(result!.humidity).toEqual(originalStation[0].humidity);
    // Timestamps should be updated
    expect(result!.last_seen.getTime()).toBeGreaterThan(originalStation[0].last_seen.getTime());
    expect(result!.last_update.getTime()).toBeGreaterThan(originalStation[0].last_update.getTime());
  });

  it('should update only temperature field', async () => {
    const stationId = await createTestStation();
    
    // Get original values
    const originalStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, stationId))
      .execute();

    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      temperature: 30.2
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.temperature).toEqual(30.2);
    // Status and humidity should remain unchanged
    expect(result!.status).toEqual(originalStation[0].status);
    expect(result!.humidity).toEqual(originalStation[0].humidity);
    // Timestamps should be updated
    expect(result!.last_seen.getTime()).toBeGreaterThan(originalStation[0].last_seen.getTime());
    expect(result!.last_update.getTime()).toBeGreaterThan(originalStation[0].last_update.getTime());
  });

  it('should update only humidity field', async () => {
    const stationId = await createTestStation();
    
    // Get original values
    const originalStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, stationId))
      .execute();

    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      humidity: 45.8
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.humidity).toEqual(45.8);
    // Status and temperature should remain unchanged
    expect(result!.status).toEqual(originalStation[0].status);
    expect(result!.temperature).toEqual(originalStation[0].temperature);
    // Timestamps should be updated
    expect(result!.last_seen.getTime()).toBeGreaterThan(originalStation[0].last_seen.getTime());
    expect(result!.last_update.getTime()).toBeGreaterThan(originalStation[0].last_update.getTime());
  });

  it('should update timestamps automatically', async () => {
    const stationId = await createTestStation();
    
    // Wait a small amount to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));
    
    // Get original timestamps
    const originalStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, stationId))
      .execute();

    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      temperature: 22.0
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.last_seen.getTime()).toBeGreaterThan(originalStation[0].last_seen.getTime());
    expect(result!.last_update.getTime()).toBeGreaterThan(originalStation[0].last_update.getTime());
  });

  it('should persist changes in database', async () => {
    const stationId = await createTestStation();
    
    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      status: 'Inactive',
      temperature: 28.5,
      humidity: 75.0
    };

    await updateStationSensorData(updateInput);

    // Verify changes persisted in database
    const updatedStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, stationId))
      .execute();

    expect(updatedStation).toHaveLength(1);
    expect(updatedStation[0].status).toEqual('Inactive');
    expect(updatedStation[0].temperature).toEqual(28.5);
    expect(updatedStation[0].humidity).toEqual(75.0);
    expect(updatedStation[0].last_seen).toBeInstanceOf(Date);
    expect(updatedStation[0].last_update).toBeInstanceOf(Date);
  });

  it('should return null for non-existent station', async () => {
    const updateInput: UpdateStationSensorDataInput = {
      id: 99999, // Non-existent ID
      temperature: 25.0
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeNull();
  });

  it('should handle edge case temperature values', async () => {
    const stationId = await createTestStation();
    
    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      temperature: -10.5 // Negative temperature
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.temperature).toEqual(-10.5);
  });

  it('should handle edge case humidity values', async () => {
    const stationId = await createTestStation();
    
    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      humidity: 0 // Minimum humidity
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    expect(result!.humidity).toEqual(0);

    // Test maximum humidity
    const maxHumidityInput: UpdateStationSensorDataInput = {
      id: stationId,
      humidity: 100
    };

    const maxResult = await updateStationSensorData(maxHumidityInput);

    expect(maxResult).toBeDefined();
    expect(maxResult!.humidity).toEqual(100);
  });

  it('should handle decimal precision correctly', async () => {
    const stationId = await createTestStation();
    
    const updateInput: UpdateStationSensorDataInput = {
      id: stationId,
      temperature: 23.456789,
      humidity: 67.123456
    };

    const result = await updateStationSensorData(updateInput);

    expect(result).toBeDefined();
    // PostgreSQL real type preserves reasonable precision
    expect(result!.temperature).toBeCloseTo(23.456789, 5);
    expect(result!.humidity).toBeCloseTo(67.123456, 5);
  });
});