const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { users } = require('../models/models');

router.post('/login', async (req, res, next) => {
  const { username, password } = req.body || {};

  const invalidCredentials = {
    error: 'Invalid username or password',
    message: 'Invalid username or password'
  };

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    !username.trim() ||
    !password
  ) {
    return res.status(400).json(invalidCredentials);
  }

  try {
    const user = await users.findOne({
      username: username.trim(),
      org: process.env.ORG_ID
    });

    if (!user) {
      return res.status(401).json(invalidCredentials);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (
      !isMatch ||
      !user.org ||
      !['editor', 'viewer'].includes(user.role)
    ) {
      return res.status(401).json(invalidCredentials);
    }

    const payload = {
      name: user.username,
      role: user.role,
      orgId: user.org.toString()
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    return res.json({ token });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
