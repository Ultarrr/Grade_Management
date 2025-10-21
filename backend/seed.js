require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');
const Student = require('./models/Student');

async function run(){
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Student.deleteMany({});
  const pass = await bcrypt.hash('password123', 10);
  await User.create({ name:'Admin', email:'admin@example.com', passwordHash: pass, role:'admin' });
  await User.create({ name:'Teacher A', email:'teacher@example.com', passwordHash: pass, role:'teacher' });
  const parent = await User.create({ name:'Parent One', email:'parent@example.com', passwordHash: pass, role:'parent' });
  await Student.create({ name: 'Student One', className: '8A', parents: [parent._id] });
  console.log('Seed created: parent@example.com / password123 (parent)');
  process.exit(0);
}
run().catch(e=>{ console.error(e); process.exit(1); });
