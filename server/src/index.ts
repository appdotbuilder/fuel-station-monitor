import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import { 
  createFuelStationInputSchema,
  updateStationSensorDataInputSchema,
  fuelStationFilterSchema
} from './schema';

// Import handlers
import { createFuelStation } from './handlers/create_fuel_station';
import { getFuelStations } from './handlers/get_fuel_stations';
import { getFuelStationById } from './handlers/get_fuel_station_by_id';
import { updateStationSensorData } from './handlers/update_station_sensor_data';
import { getDashboardSummary } from './handlers/get_dashboard_summary';
import { seedDummyData } from './handlers/seed_dummy_data';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // Create a new fuel station
  createFuelStation: publicProcedure
    .input(createFuelStationInputSchema)
    .mutation(({ input }) => createFuelStation(input)),

  // Get fuel stations with optional filtering and pagination
  getFuelStations: publicProcedure
    .input(fuelStationFilterSchema.optional())
    .query(({ input }) => getFuelStations(input)),

  // Get a specific fuel station by ID
  getFuelStationById: publicProcedure
    .input(z.number().int().positive())
    .query(({ input }) => getFuelStationById(input)),

  // Update sensor data for a fuel station
  updateStationSensorData: publicProcedure
    .input(updateStationSensorDataInputSchema)
    .mutation(({ input }) => updateStationSensorData(input)),

  // Get dashboard summary statistics
  getDashboardSummary: publicProcedure
    .query(() => getDashboardSummary()),

  // Seed dummy data for testing (2000 fuel stations)
  seedDummyData: publicProcedure
    .mutation(() => seedDummyData()),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`TRPC server listening at port: ${port}`);
}

start();