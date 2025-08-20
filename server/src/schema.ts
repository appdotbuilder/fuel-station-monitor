import { z } from 'zod';

// Enum for fuel station status
export const stationStatusEnum = z.enum(['Active', 'Inactive']);
export type StationStatus = z.infer<typeof stationStatusEnum>;

// Fuel station schema
export const fuelStationSchema = z.object({
  id: z.number(),
  name: z.string(),
  location: z.string(),
  status: stationStatusEnum,
  last_seen: z.coerce.date(),
  last_update: z.coerce.date(),
  temperature: z.number(), // In Celsius
  humidity: z.number(), // In percentage (0-100)
  created_at: z.coerce.date()
});

export type FuelStation = z.infer<typeof fuelStationSchema>;

// Input schema for creating fuel stations
export const createFuelStationInputSchema = z.object({
  name: z.string().min(1, "Station name is required"),
  location: z.string().min(1, "Location is required"),
  status: stationStatusEnum,
  temperature: z.number().min(-50).max(100), // Reasonable temperature range
  humidity: z.number().min(0).max(100) // Humidity percentage 0-100
});

export type CreateFuelStationInput = z.infer<typeof createFuelStationInputSchema>;

// Input schema for updating fuel station sensor data
export const updateStationSensorDataInputSchema = z.object({
  id: z.number(),
  status: stationStatusEnum.optional(),
  temperature: z.number().min(-50).max(100).optional(),
  humidity: z.number().min(0).max(100).optional()
});

export type UpdateStationSensorDataInput = z.infer<typeof updateStationSensorDataInputSchema>;

// Filter schema for querying fuel stations
export const fuelStationFilterSchema = z.object({
  status: stationStatusEnum.optional(),
  limit: z.number().int().positive().max(1000).optional().default(100),
  offset: z.number().int().nonnegative().optional().default(0)
});

export type FuelStationFilter = z.infer<typeof fuelStationFilterSchema>;

// Response schema for paginated fuel stations
export const fuelStationsResponseSchema = z.object({
  stations: z.array(fuelStationSchema),
  total: z.number().int().nonnegative(),
  hasMore: z.boolean()
});

export type FuelStationsResponse = z.infer<typeof fuelStationsResponseSchema>;

// Dashboard summary schema
export const dashboardSummarySchema = z.object({
  totalStations: z.number().int().nonnegative(),
  activeStations: z.number().int().nonnegative(),
  inactiveStations: z.number().int().nonnegative(),
  lastUpdated: z.coerce.date()
});

export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;