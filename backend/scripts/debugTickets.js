const { sequelize } = require('../config/db');
require('../models'); // Load associations
const Ticket = require('../models/Ticket');
const User = require('../models/User');

async function listTickets() {
    try {
        await sequelize.authenticate();
        console.log("DB Connected.");

        const tickets = await Ticket.findAll({
            include: [
                { model: User, as: 'Creator', attributes: ['username'] },
                { model: User, as: 'Assignee', attributes: ['username'] }
            ]
        });

        console.log(`Found ${tickets.length} tickets.`);
        tickets.forEach(t => {
            console.log(`[${t.id}] ${t.title} (${t.status}) - Creator: ${t.Creator?.username}, Assigned: ${t.Assignee?.username}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
}

listTickets();
