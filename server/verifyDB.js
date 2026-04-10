require('dotenv').config();
const mongoose = require('mongoose');
const Citizen     = require('./models/Citizen');
const Admin       = require('./models/Admin');
const Complaint   = require('./models/Complaint');
const ChatSession = require('./models/ChatSession');

async function verify() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`\n✅ Connected to: ${process.env.MONGO_URI}\n`);

  const [citizens, admins, complaints, chats] = await Promise.all([
    Citizen.find().select('-password'),
    Admin.find().select('-password'),
    Complaint.find(),
    ChatSession.find(),
  ]);

  console.log(`👤 Citizens     : ${citizens.length}`);
  citizens.forEach(c => console.log(`   - ${c.name} | ${c.phone} | ${c.email}`));

  console.log(`\n🛡️  Admins       : ${admins.length}`);
  admins.forEach(a => console.log(`   - ${a.name} | ${a.email} | ${a.department}`));

  console.log(`\n📋 Complaints   : ${complaints.length}`);
  complaints.forEach(c => console.log(`   - [${c.status}] ${c.type} | ${c.location} | ${c.citizenName}`));

  console.log(`\n💬 ChatSessions : ${chats.length}`);
  chats.forEach(s => console.log(`   - ${s.citizenName} | ${s.department} | msgs: ${s.messages.length}`));

  console.log('\n');
  await mongoose.disconnect();
}

verify().catch(err => { console.error('❌', err.message); process.exit(1); });
