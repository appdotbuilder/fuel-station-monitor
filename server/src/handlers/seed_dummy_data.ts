import { db } from '../db';
import { fuelStationsTable } from '../db/schema';
import { count } from 'drizzle-orm';

export async function seedDummyData(): Promise<{ message: string; stationsCreated: number }> {
  try {
    // Check if database already has data
    const existingStations = await db.select({ count: count() }).from(fuelStationsTable).execute();
    if (existingStations[0].count > 0) {
      return {
        message: "Database already contains data. Skipping seed operation.",
        stationsCreated: 0
      };
    }

    // Indian cities and regions for realistic locations
    const cities = [
      'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
      'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam',
      'Pimpri', 'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad',
      'Meerut', 'Rajkot', 'Kalyan', 'Vasai', 'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad',
      'Amritsar', 'Navi Mumbai', 'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior'
    ];

    const areas = [
      'Sector', 'Block', 'Phase', 'Zone', 'Area', 'District', 'Circle', 'Junction', 'Cross', 'Plaza'
    ];

    // Generate 2000 dummy fuel stations
    const stations = [];
    const targetCount = 2000;

    for (let i = 1; i <= targetCount; i++) {
      const city = cities[Math.floor(Math.random() * cities.length)];
      const area = areas[Math.floor(Math.random() * areas.length)];
      const stationNumber = String(i).padStart(3, '0');
      
      // Generate realistic station name and location
      const name = `Fuel Station ${city}-${stationNumber}`;
      const location = `${area} ${Math.floor(Math.random() * 99) + 1}, ${city}`;
      
      // Generate realistic temperature for Indian climate (15-45°C)
      const temperature = Math.random() * 30 + 15; // 15-45°C range
      
      // Generate realistic humidity (30-90%)
      const humidity = Math.random() * 60 + 30; // 30-90% range
      
      // 10-15% stations should be inactive
      const status = Math.random() < 0.125 ? 'Inactive' : 'Active'; // ~12.5% inactive
      
      // Generate varied last_seen times (last 30 days)
      const daysAgo = Math.floor(Math.random() * 30);
      const hoursAgo = Math.floor(Math.random() * 24);
      const minutesAgo = Math.floor(Math.random() * 60);
      const lastSeen = new Date();
      lastSeen.setDate(lastSeen.getDate() - daysAgo);
      lastSeen.setHours(lastSeen.getHours() - hoursAgo);
      lastSeen.setMinutes(lastSeen.getMinutes() - minutesAgo);

      // last_update should be close to last_seen (within a few minutes)
      const lastUpdate = new Date(lastSeen);
      lastUpdate.setMinutes(lastUpdate.getMinutes() + Math.floor(Math.random() * 5));

      stations.push({
        name,
        location,
        status: status as 'Active' | 'Inactive',
        temperature: Math.round(temperature * 10) / 10, // Round to 1 decimal place
        humidity: Math.round(humidity * 10) / 10, // Round to 1 decimal place
        last_seen: lastSeen,
        last_update: lastUpdate
      });
    }

    // Insert all stations in batches for better performance
    const batchSize = 100;
    let totalInserted = 0;

    for (let i = 0; i < stations.length; i += batchSize) {
      const batch = stations.slice(i, i + batchSize);
      await db.insert(fuelStationsTable).values(batch).execute();
      totalInserted += batch.length;
    }

    return {
      message: `Successfully seeded ${totalInserted} fuel stations with realistic data`,
      stationsCreated: totalInserted
    };
  } catch (error) {
    console.error('Seed dummy data failed:', error);
    throw error;
  }
}