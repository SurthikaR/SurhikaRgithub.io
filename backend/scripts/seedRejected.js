const { sequelize } = require('../config/db');
const { Ticket, User } = require('../models');

async function seedRejectedTicket() {
    try {
        await sequelize.authenticate();

        const dev = await User.findOne({ where: { role: 'developer' } });
        if (!dev) {
            console.log('No developer found to assign ticket to.');
            return;
        }

        await Ticket.create({
            title: 'Fix Login Crash on Firefox',
            description: 'The login page crashes when using Firefox v90.',
            status: 'rejected',
            priority: 'high',
            environment: 'dev',
            assigned_to: dev.id,
            created_by: dev.id // Self-created for demo
        });

        console.log(`✅ Created rejected ticket for ${dev.username}`);
    } catch (error) {
        console.error('Error creating ticket:', error);
    } finally {
        process.exit();
    }
}

seedRejectedTicket();
