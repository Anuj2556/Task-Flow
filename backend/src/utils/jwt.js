const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long');
}

if (!JWT_EXPIRES_IN) {
    throw new Error('JWT_EXPIRES_IN must be set, for example "1d"');
}

try {
    jwt.sign({}, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
} catch (err) {
    throw new Error(`Invalid JWT_EXPIRES_IN: ${err.message}`);
}

function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
    });
}

function verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
}

module.exports = {
    generateToken,
    verifyToken
};