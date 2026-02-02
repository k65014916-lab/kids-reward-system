import * as fs from 'fs';

const logs = fs.readFileSync('.manus-logs/networkRequests.log', 'utf-8').split('\n');

// Find all auth.me requests
const authMeRequests = logs.filter(line => line.includes('auth.me'));

console.log(`Found ${authMeRequests.length} auth.me requests\n`);

// Get the last 3
authMeRequests.slice(-3).forEach((line, idx) => {
  try {
    const match = line.match(/"id":(\d+)/);
    const nameMatch = line.match(/"name":"([^"]+)"/);
    const statusMatch = line.match(/"status":"([^"]+)"/);
    
    if (match) {
      console.log(`Request ${idx + 1}:`);
      console.log(`  User ID: ${match[1]}`);
      console.log(`  Name: ${nameMatch ? nameMatch[1] : 'N/A'}`);
      console.log(`  Status: ${statusMatch ? statusMatch[1] : 'N/A'}`);
      console.log();
    }
  } catch (e) {
    // ignore
  }
});

// Also check the last task.listByChild request
const taskRequests = logs.filter(line => line.includes('task.listByChild'));
if (taskRequests.length > 0) {
  const lastTask = taskRequests[taskRequests.length - 1];
  const childIdMatch = lastTask.match(/"childId":(\d+)/);
  console.log(`Last task.listByChild request:`);
  console.log(`  childId: ${childIdMatch ? childIdMatch[1] : 'N/A'}`);
}
