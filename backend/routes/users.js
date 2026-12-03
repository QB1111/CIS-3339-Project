const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { users } = require('../models/models');
const { ApiError } = require('../utils/apiError');

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    const invalidMessage = 'Invalid username or password';

    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      !username.trim() ||
      !password
    ) {
      throw new ApiError(400, invalidMessage);
    }

    const user = await users.findOne({
      username: username.trim(),
      org: process.env.ORG_ID
    });

    if (!user) {
      throw new ApiError(401, invalidMessage);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (
      !isMatch ||
      !user.org ||
      !['editor', 'viewer'].includes(user.role)
    ) {
      throw new ApiError(401, invalidMessage);
    }

    const payload = {
      name: user.username,
      role: user.role,
      orgId: user.org.toString()
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '30d', algorithm: 'HS256' }
    );

    return res.json({ token });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
