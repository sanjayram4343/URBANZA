const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Citizen = require('../models/Citizen');
const Admin = require('../models/Admin');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/citizen/register
const registerCitizen = async (req, res) => {
  try {
    const { name, phone, email, password, address, ward, zone } = req.body;
    const exists = await Citizen.findOne({ phone });
    if (exists) return res.status(400).json({ message: 'Phone already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const citizen = await Citizen.create({ name, phone, email, password: hashed, address, ward, zone });
    res.status(201).json({ token: generateToken(citizen._id, 'citizen'), citizen: { id: citizen._id, name, phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/citizen/login
const loginCitizen = async (req, res) => {
  try {
    const { phone, password } = req.body;
    const citizen = await Citizen.findOne({ phone });
    if (!citizen || !(await bcrypt.compare(password, citizen.password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    res.json({ token: generateToken(citizen._id, 'citizen'), citizen: { id: citizen._id, name: citizen.name, phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/admin/login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin || !(await bcrypt.compare(password, admin.password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    res.json({ token: generateToken(admin._id, admin.role), admin: { id: admin._id, name: admin.name, department: admin.department, role: admin.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerCitizen, loginCitizen, loginAdmin };
