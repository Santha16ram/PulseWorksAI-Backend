const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const accounts = [
  { name: 'Admin User', email: 'admin@pulseworks.dev', password: 'Admin@12345', role: 'admin' },
  { name: 'Member User', email: 'member@pulseworks.dev', password: 'Member@12345', role: 'member' },
];

async function seed() {
  await connectDB();

  for (const account of accounts) {
    if (await User.exists({ email: account.email })) {
      console.log(`${account.email} already exists`);
      continue;
    }
    await User.create(account);
    console.log(`Created ${account.role}: ${account.email}`);
  }

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
