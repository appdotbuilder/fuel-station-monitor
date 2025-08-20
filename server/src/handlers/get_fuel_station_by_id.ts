import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type FuelStation } from '../schema';
import { eq } from 'drizzle-orm';

export async function getFuelStationById(id: number): Promise<FuelStation | null> {
  try {
    // Query the database for the fuel station with the given ID
    const results = await db.select()
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.id, id))
      .limit(1)
      .execute();

    // Return null if no station found
    if (results.length === 0) {
      return null;
    }

    const station = results[0];

    // Return the station - real columns are already numbers in Drizzle
    return station;
  } catch (error) {
    console.error('Failed to fetch fuel station by ID:', error);
    throw error;
  }
}