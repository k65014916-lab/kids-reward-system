import { drizzle } from "drizzle-orm/mysql2";

const db = drizzle(process.env.DATABASE_URL);

const users = await db.execute("SELECT id, name, status, role FROM users");
console.log("USERS:", JSON.stringify(users[0], null, 2));

const children = await db.execute("SELECT id, name, userId, parentId FROM children");
console.log("CHILDREN:", JSON.stringify(children[0], null, 2));

const tasks = await db.execute("SELECT id, title, childId, status FROM tasks");
console.log("TASKS:", JSON.stringify(tasks[0], null, 2));

process.exit(0);
