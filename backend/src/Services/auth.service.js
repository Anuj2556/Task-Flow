const bcrypt = require('bcryptjs')
const userRepo = require('../Repository/user.repository');
const { generateToken } = require('../utils/jwt');


async function registerUser(name, email, password, repo = userRepo) {
    email = email.toLowerCase().trim();
    const existingUser = await repo.findUserByEmail(email)

    if (existingUser) {
        throw new Error("EMAIL ALREADY EXISTS")
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    let result;
    try {
        result = await repo.createUser(name, email, hashedPassword);
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            throw new Error('EMAIL ALREADY EXISTS');
        }
        throw err;
    }

    const token = generateToken({
        id: result.insertId,
        email
    });

    return {
        token,
        user: {
            id: result.insertId,
            name,
            email
        }
    };
}

async function loginUser(email, password, repo = userRepo) {
    const user = await repo.findUserByEmail(email);

    if (!user) {
        throw new Error("Invalid_Credentials")
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error('Invalid_Credentials');
    }

    const token = generateToken({
        id: user.id,
        email: user.email
    })

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    }
}

module.exports = {
    registerUser,
    loginUser
}