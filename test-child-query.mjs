import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";

const db = drizzle(process.env.DATABASE_URL);

// Simulate what happens when Лиза (userId: 331135) calls child.list
const userId = 331135;

// Get user to check status
const userResult = await db.execute(`SELECT id, name, status FROM users WHERE id = ${userId}`);
const user = userResult[0][0];
console.log("User:", user);

if (user.status === 'child') {
  console.log("User is a child, looking for child profile by userId...");
  const childResult = await db.execute(`SELECT * FROM children WHERE userId = ${userId}`);
  console.log("Child profile found:", childResult[0]);
  
  if (childResult[0].length > 0) {
    const childId = childResult[0][0].id;
    console.log("\nLooking for tasks for childId:", childId);
    const tasksResult = await db.execute(`SELECT id, title, status, childId FROM tasks WHERE childId = ${childId}`);
    console.log("Tasks found:", tasksResult[0]);
  }
} else {
  console.log("User is not a child, status:", user.status);
}

process.exit(0);
