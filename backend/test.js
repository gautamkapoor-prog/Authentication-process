require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

async function test() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    console.log('Password hashed');

    // Check if user exists
    const existingUser = await User.findOne({ username: 'testuser_script' });
    console.log('findOne result:', existingUser);

    // Create user
    const newUser = new User({ username: 'testuser_script', password: hashedPassword, role: 'user' });
    await newUser.save();
    console.log('User saved successfully');

  } catch (error) {
    console.error('Error in test:', error);
  } finally {
    mongoose.disconnect();
  }
}

test();
