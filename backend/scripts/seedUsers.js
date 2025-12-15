const { sequelize } = require('../config/db');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const usersToCreate = [
    // Team Leads (3)
    { username: 'teamlead1', password: 'password123', role: 'team_lead' },
    { username: 'teamlead2', password: 'password123', role: 'team_lead' },
    { username: 'teamlead3', password: 'password123', role: 'team_lead' },

    // Developers (3)
    { username: 'dev1', password: 'password123', role: 'developer' },
    { username: 'dev2', password: 'password123', role: 'developer' },
    { username: 'dev3', password: 'password123', role: 'developer' },

    // DevOps (3)
    { username: 'devops1', password: 'password123', role: 'devops' },
    { username: 'devops2', password: 'password123', role: 'devops' },
    { username: 'devops3', password: 'password123', role: 'devops' },
];

async function seedUsers() {
    try {
        await sequelize.authenticate();
        await sequelize.sync(); // Ensure table exists

        const hashedPassword = await bcrypt.hash('password123', 8);

        console.log('🌱 Seeding users...');

        for (const user of usersToCreate) {
            const [u, created] = await User.findOrCreate({
                where: { username: user.username },
                defaults: {
                    password: hashedPassword, // All sharing same hash for simplicity in demo
                    role: user.role
                }
            });
            if (created) {
                console.log(`✅ Created: ${user.username} (${user.role})`);
            } else {
                console.log(`ℹ️ Exists: ${user.username}`);
            }
        }

        console.log('\n🎉 Seeding complete!');
        console.log('Default Password for all: password123');

    } catch (error) {
        console.error('❌ Error seeding users:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
}

seedUsers();
