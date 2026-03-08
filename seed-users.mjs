import { createLocalUser } from './server/auth-local.ts';

async function seedUsers() {
  try {
    console.log('Seeding demo users...');
    
    // Seed Kovach
    await createLocalUser(
      'kovach',
      'k65014916@gmail.com',
      'Kovachfap1',
      'Kovach',
      'parent'
    );
    console.log('✓ Created user: kovach');
    
    // Seed Kisa
    await createLocalUser(
      'Kisa',
      'absurdodia@gmail.com',
      'Kisakoshka2',
      'Лизавета Клусковская',
      'parent'
    );
    console.log('✓ Created user: Kisa');
    
    console.log('Demo users seeded successfully!');
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
}

seedUsers();
