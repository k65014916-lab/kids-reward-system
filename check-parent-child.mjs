import { drizzle } from "drizzle-orm/mysql2";

const db = drizzle(process.env.DATABASE_URL);

// Check parentChildren table
const result = await db.execute(`SELECT * FROM parentChildren WHERE childId = 60081`);
console.log("ParentChildren entries for childId 60081:", result[0]);

// Check if child 60081 is linked to parent 1
const result2 = await db.execute(`SELECT * FROM parentChildren WHERE parentId = 1 AND childId = 60081`);
console.log("Specific entry (parentId=1, childId=60081):", result2[0]);

process.exit(0);
