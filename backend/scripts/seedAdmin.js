const { sequelize } = require('../config/db');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function seedAdmin() {
    try {
        await sequelize.authenticate();
        // Sync to ensure table exists
        await sequelize.sync();

        const hashedPassword = await bcrypt.hash('admin123', 8);

        const [user, created] = await User.findOrCreate({
            where: { username: 'admin' },
            defaults: {
                password: hashedPassword,
                role: 'admin'
            }
        });

        if (created) {
            console.log('✅ Admin user created successfully.');
            console.log('Username: admin');
            console.log('Password: admin123');
        } else {
            console.log('ℹ️ Admin user already exists.');
            console.log('Username: admin');
            console.log('Password: admin123 (if not changed)');
        }

    } catch (error) {
        console.error('❌ Error seeding admin:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
}

seedAdmin();
