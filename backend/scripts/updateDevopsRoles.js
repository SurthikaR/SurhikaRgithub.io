const { sequelize } = require('../config/db');
const User = require('../models/User');

async function updateDevopsRoles() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const usernames = ['devops1', 'devops2', 'devops3'];

        const [updatedRows] = await User.update(
            { role: 'devops' },
            { where: { username: usernames } }
        );

        console.log(`✅ Updated ${updatedRows} users to DevOps role.`);

        // Verification
        const updatedUsers = await User.findAll({ where: { username: usernames } });
        updatedUsers.forEach(u => console.log(`User: ${u.username}, Role: ${u.role}`));

    } catch (error) {
        console.error('❌ Error updating roles:', error);
    } finally {
        await sequelize.close();
        process.exit();
    }
}

updateDevopsRoles();
