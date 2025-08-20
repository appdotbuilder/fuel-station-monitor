import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type FuelStationFilter, type FuelStationsResponse } from '../schema';
import { eq, desc, count, and, type SQL } from 'drizzle-orm';

export async function getFuelStations(filter: FuelStationFilter = { limit: 100, offset: 0 }): Promise<FuelStationsResponse> {
  try {
    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];

    if (filter.status) {
      conditions.push(eq(fuelStationsTable.status, filter.status));
    }

    // Build and execute the main query
    const whereClause = conditions.length === 0 
      ? undefined 
      : conditions.length === 1 
        ? conditions[0] 
        : and(...conditions);

    const stations = await db.select()
      .from(fuelStationsTable)
      .where(whereClause)
      .orderBy(desc(fuelStationsTable.last_update))
      .limit(filter.limit)
      .offset(filter.offset)
      .execute();

    // Build and execute count query
    const [{ count: total }] = await db.select({ count: count() })
      .from(fuelStationsTable)
      .where(whereClause)
      .execute();

    // Calculate if there are more results
    const hasMore = filter.offset + stations.length < total;

    return {
      stations: stations.map(station => ({
        ...station,
        // Convert real (float) fields back to numbers (they come as numbers from drizzle already for real type)
        temperature: station.temperature,
        humidity: station.humidity
      })),
      total,
      hasMore
    };
  } catch (error) {
    console.error('Failed to fetch fuel stations:', error);
    throw error;
  }
}