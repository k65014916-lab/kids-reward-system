import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './drizzle/schema.ts';
import { eq, inArray } from 'drizzle-orm';

const sqlite = new Database('.manus/db.sqlite3');
const db = drizzle(sqlite, { schema });

// Get Test Child V2 (userId = 3)
const childUser = await db.query.users.findFirst({
  where: eq(schema.users.id, 3),
});
console.log('\n👤 Child User:', childUser);

// Get child profile for this user
const childProfile = await db.query.children.findFirst({
  where: eq(schema.children.userId, 3),
});
console.log('👶 Child Profile:', childProfile);

// Get all parents linked to this child
const parentChildLinks = await db.query.parentChildren.findMany({
  where: eq(schema.parentChildren.childId, childProfile.id),
  with: {
    parent: true,
  },
});
const parents = parentChildLinks.map(pc => pc.parent);
console.log('\n👨‍👩‍👧 Parents linked to child:', parents);

// Get all tasks for this child
const tasks = await db.query.tasks.findMany({
  where: eq(schema.tasks.childId, childProfile.id),
});
console.log('\n📋 Tasks for child:', tasks);

// Get all rewards from parents
const rewards = await db.query.rewards.findMany({
  where: inArray(schema.rewards.parentId, parents.map(p => p.id)),
});
console.log('\n🎁 Rewards from parents:', rewards);

console.log('\n✅ VERIFICATION RESULTS:');
console.log(`- Child has ${parents.length} parent(s): ${parents.map(p => p.name).join(', ')}`);
console.log(`- Child has ${tasks.length} task(s): ${tasks.map(t => t.title).join(', ')}`);
console.log(`- Child has ${rewards.length} reward(s): ${rewards.map(r => r.title).join(', ')}`);
console.log(`- Expected: 2 parents, 1 task, 1 reward`);

if (parents.length === 2 && tasks.length === 1 && rewards.length === 1) {
  console.log('\n🎉 SUCCESS! Child can see tasks and rewards from both parents!');
  process.exit(0);
} else {
  console.log('\n⚠️ ISSUE: Mismatch in expected counts');
  process.exit(1);
}
