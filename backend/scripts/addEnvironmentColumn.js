const { sequelize } = require('../config/db');

async function addEnvironmentColumn() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database.');

        // Raw query to add the column
        await sequelize.query("ALTER TABLE tickets ADD COLUMN environment ENUM('dev', 'live') DEFAULT NULL;");

        console.log('✅ Added environment column to tickets table.');
    } catch (error) {
        if (error.original && error.original.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ Column already exists.');
        } else {
            console.error('❌ Error adding column:', error);
        }
    } finally {
        await sequelize.close();
        process.exit();
    }
}

addEnvironmentColumn();
