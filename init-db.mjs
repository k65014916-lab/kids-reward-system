import { drizzle } from "drizzle-orm/mysql2";
import { children, settings } from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

// Create default child
await db.insert(children).values({
  name: "Player",
  coinBalance: 0,
}).onDuplicateKeyUpdate({ set: { name: "Player" } });

// Set default exchange rate
await db.insert(settings).values({
  key: "exchange_rate",
  value: "10",
}).onDuplicateKeyUpdate({ set: { value: "10" } });

console.log("Database initialized with default data!");
