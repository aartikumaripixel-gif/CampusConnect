const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for an authenticated user.
 * @param {object} user - Mongoose user document containing _id and role.
 * @returns {string} Signed JSON Web Token.
 */
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

module.exports = generateToken;
