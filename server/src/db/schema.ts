import { serial, text, pgTable, timestamp, real, pgEnum } from 'drizzle-orm/pg-core';

// Define enum for station status
export const stationStatusEnum = pgEnum('station_status', ['Active', 'Inactive']);

// Fuel stations table
export const fuelStationsTable = pgTable('fuel_stations', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  location: text('location').notNull(),
  status: stationStatusEnum('status').notNull().default('Active'),
  last_seen: timestamp('last_seen').notNull().defaultNow(),
  last_update: timestamp('last_update').notNull().defaultNow(),
  temperature: real('temperature').notNull(), // Temperature in Celsius
  humidity: real('humidity').notNull(), // Humidity percentage (0-100)
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// TypeScript types for the table schema
export type FuelStation = typeof fuelStationsTable.$inferSelect; // For SELECT operations
export type NewFuelStation = typeof fuelStationsTable.$inferInsert; // For INSERT operations

// Export all tables for proper query building
export const tables = { 
  fuelStations: fuelStationsTable 
};