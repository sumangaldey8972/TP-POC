const userModels = require("../models/user.models");
const { signAccessToken, signRefreshToken } = require("../services/jwt.service");
const bcrypt = require("bcryptjs");

const authQuery = async (details) => {
    const { email, password } = details;

    if (!email || !password) {
        return { status: false, statusCode: 400, message: "email and password is required" };
    }

    const user = await userModels.findOne({ email });
    if (!user) {
        return { status: false, statusCode: 401, message: "invalid email" };
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
        return { status: false, statusCode: 401, message: "invalid password" };
    }

    const accessToken = signAccessToken({ sub: user._id, role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ sub: user._id });

    user.refreshToken = refreshToken;
    await user.save();

    return {
        status: true,
        statusCode: 200,
        message: "Logged in. Welcome!",
        accessToken,
        refreshToken,
        user
    };
};

module.exports = { authQuery };
