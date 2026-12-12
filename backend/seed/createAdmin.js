require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

async function createInitialAdmin() {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'New Aura Admin';
  const email = (process.env.ADMIN_EMAIL || 'admin@newaura.in').toLowerCase().trim();
  const mobile = process.env.ADMIN_MOBILE || '9876543210';
  const password = process.env.ADMIN_PASSWORD || 'NewAura@Admin2026';

  let admin = await User.findOne({ email });
  const passwordHash = await User.hashPassword(password);

  if (admin) {
    admin.role = 'admin';
    admin.isActive = true;
    admin.passwordHash = passwordHash;
    admin.fullName = name;
    admin.mobile = mobile;
    await admin.save();
    console.log(`Updated existing admin user: ${email}`);
  } else {
    admin = await User.create({
      fullName: name,
      email,
      mobile,
      passwordHash,
      role: 'admin',
      isActive: true,
    });
    console.log(`Created initial admin user: ${email}`);
  }

  await disconnectDB();
}

createInitialAdmin().catch((err) => {
  console.error('Admin creation failed:', err);
  process.exit(1);
});
