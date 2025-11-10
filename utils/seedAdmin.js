const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { app_configuration } = require('../config/app.config');
const userModels = require('../models/user.models');

const PO_USER = {
    email: "rounak@mail.com",
    password: "tech@2025"
}

const SO_USER = {
    email: "jay@mail.com",
    password: "tech@2025"
}

async function seed() {
    const uri = app_configuration.MONGO_DETAILS;
    if (!uri) throw new Error('MONGO_URI not set');
    await mongoose.connect(uri);


    const email = SO_USER.email;
    const pwd = SO_USER.password;

    if (!email || !pwd) throw new Error('ADMIN_EMAIL/ADMIN_PASSWORD must be set');


    const existing = await userModels.findOne({ email });
    if (existing) {
        console.log('User already exists');
        process.exit(0);
    }


    const hash = await bcrypt.hash(pwd, 10);
    const u = new userModels({ email, passwordHash: hash, role: 'SO' });
    await u.save();
    console.log('User created');
    process.exit(0);
}


seed().catch(err => { console.error(err); process.exit(1); });