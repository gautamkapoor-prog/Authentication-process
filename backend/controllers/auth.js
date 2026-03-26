//signup
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const UAParser = require('ua-parser-js');
const hbs = require('nodemailer-express-handlebars').default;
const path = require('path');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Configure handlebars plugin
transporter.use('compile', hbs({
  viewEngine: {
    extName: '.hbs',
    partialsDir: path.resolve(__dirname, '../views/'),
    defaultLayout: false,
  },
  viewPath: path.resolve(__dirname, '../views/'),
  extName: '.hbs'
}));

// Verify transporter at startup so SMTP/auth problems surface early in logs
transporter.verify((err, success) => {
  if (err) {
    console.error('Email transporter verification failed. Check EMAIL_USER/EMAIL_PASS and Gmail settings (app password or OAuth2):', err);
  } else {
    console.log('Email transporter is ready to send messages');
  }
});

const signup = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) { 
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const newUser = new User({ username, email, password: hashedPassword, role: role || 'user' });
    await newUser.save();

    res.status(201).json({ message: 'User created successfully' });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: String(error), stack: error.stack });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find user by either username or email
    const user = await User.findOne({
      $or: [{ username: username }, { email: username }]
    });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    // Get browser/IP info
    const ip = req.headers['x-forwarded-for'] || req.connection?.remoteAddress || req.socket?.remoteAddress || req.ip || 'Unknown IP';
    const userAgent = req.headers['user-agent'];
    const parser = new UAParser(userAgent);
    const result = parser.getResult();
    const browser = result.browser.name || 'Unknown Browser';
    const os = result.os.name || 'Unknown OS';

    // Check if this device/IP is known. 
    const isKnownDevice = user.knownLogins && user.knownLogins.some(
      login => login.ip === ip && login.browser === browser && login.os === os
    );

    if (!isKnownDevice) {
      // Send warning email
      try {
        const info = await transporter.sendMail({
          from: process.env.EMAIL_USER || 'no-reply@example.com',
          to: user.email,
          subject: 'Security Alert: New login to your account',
          template: 'email',
          context: {
            title: 'Security Alert',
            name: user.username,
            body: `<p>We noticed a login to your account from a new browser or IP address:</p>
                  <ul>
                    <li><strong>IP:</strong> ${ip}</li>
                    <li><strong>Browser:</strong> ${browser}</li>
                    <li><strong>OS:</strong> ${os}</li>
                  </ul>
                  <p>If this was you, you can safely ignore this email.</p>
                  <p>If this wasn't you, someone else logged into your account. Please check your activity and <span class="highlight">change your password immediately</span>.</p>`,
          }
        });
        console.log('Login notification email sent:', info && (info.messageId || info.response));
      } catch (mailError) {
        console.error('Failed to send login notification email:', mailError && (mailError.message || mailError));
        if (mailError && mailError.response) console.error('SMTP response:', mailError.response);
      }

      // Add to known logins
      if (!user.knownLogins) user.knownLogins = [];
      user.knownLogins.push({ ip, browser, os });
      await user.save();
    }

    res.json({
      token,
      user: { id: user._id, username: user.username, role: user.role }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

module.exports = { signup, login };