import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type UpdateStationSensorDataInput, type FuelStation } from '../schema';
import { eq } from 'drizzle-orm';

export async function updateStationSensorData(input: UpdateStationSensorDataInput): Promise<FuelStation | null> {
  try {
    // Check if station exists first
    const existingStation = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, input.id))
      .execute();

    if (existingStation.length === 0) {
      return null;
    }

    // Build update object with only provided fields
    const updateData: any = {
      last_seen: new Date(),
      last_update: new Date()
    };

    // Only include fields that were provided in the input
    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    if (input.temperature !== undefined) {
      updateData.temperature = input.temperature; // real columns don't need toString() conversion
    }

    if (input.humidity !== undefined) {
      updateData.humidity = input.humidity; // real columns don't need toString() conversion
    }

    // Perform the update
    const result = await db.update(fuelStationsTable)
      .set(updateData)
      .where(eq(fuelStationsTable.id, input.id))
      .returning()
      .execute();

    if (result.length === 0) {
      return null;
    }

    // Return the updated station (no conversion needed for real columns)
    return result[0];
  } catch (error) {
    console.error('Station sensor data update failed:', error);
    throw error;
  }
}