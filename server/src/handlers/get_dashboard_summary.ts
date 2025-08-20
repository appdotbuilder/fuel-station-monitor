import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { type DashboardSummary } from '../schema';
import { count, eq, max } from 'drizzle-orm';

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  try {
    // Get total count of stations
    const totalStationsResult = await db.select({ count: count() })
      .from(fuelStationsTable)
      .execute();

    // Get count of active stations
    const activeStationsResult = await db.select({ count: count() })
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.status, 'Active'))
      .execute();

    // Get count of inactive stations
    const inactiveStationsResult = await db.select({ count: count() })
      .from(fuelStationsTable)
      .where(eq(fuelStationsTable.status, 'Inactive'))
      .execute();

    // Get the most recent update timestamp
    const lastUpdatedResult = await db.select({ lastUpdate: max(fuelStationsTable.last_update) })
      .from(fuelStationsTable)
      .execute();

    const totalStations = totalStationsResult[0]?.count ?? 0;
    const activeStations = activeStationsResult[0]?.count ?? 0;
    const inactiveStations = inactiveStationsResult[0]?.count ?? 0;
    const lastUpdated = lastUpdatedResult[0]?.lastUpdate ?? new Date();

    return {
      totalStations,
      activeStations,
      inactiveStations,
      lastUpdated
    };
  } catch (error) {
    console.error('Dashboard summary retrieval failed:', error);
    throw error;
  }
};