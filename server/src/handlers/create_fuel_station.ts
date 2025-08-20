import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type CreateFuelStationInput, type FuelStation } from '../schema';

export const createFuelStation = async (input: CreateFuelStationInput): Promise<FuelStation> => {
  try {
    // Insert fuel station record with automatic timestamps
    const result = await db.insert(fuelStationsTable)
      .values({
        name: input.name,
        location: input.location,
        status: input.status,
        temperature: input.temperature, // real column - no conversion needed
        humidity: input.humidity, // real column - no conversion needed
        // last_seen and last_update will be set to current timestamp by default
        // created_at will be set to current timestamp by default
      })
      .returning()
      .execute();

    // Return the created fuel station
    const station = result[0];
    return station;
  } catch (error) {
    console.error('Fuel station creation failed:', error);
    throw error;
  }
};