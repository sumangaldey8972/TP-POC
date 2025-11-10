const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['PO', 'SO'], default: 'user' },
    refreshToken: { type: String, default: null }, // NEW FIELD
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
