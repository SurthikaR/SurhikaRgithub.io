const User = require('../models/User');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const logDebug = (msg) => {
    const logFile = path.join(__dirname, '../debug_NEW.log');
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, `[${timestamp}] ${msg}\n`);
};

// Test log on load
try {
    logDebug('userController loaded. Logging system active.');
} catch (e) {
    console.error('Failed to write to debug.log:', e);
}

const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] }
        });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
};

const createUser = async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 8);
        const user = await User.create({ username, password: hashedPassword, role });
        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Username already exists' });
        }
        res.status(500).json({ message: 'Error creating user', error: error.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, username } = req.body; // Allow updating role and username

        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (username) user.username = username;
        if (role) user.role = role;

        await user.save();
        res.status(200).json({ message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const id = req.userId;
        console.log("!!! CONTROLLER VERSION CHECK: NEW CODE LOADED !!!");
        logDebug(`updateProfile called. req.userId=${id}, type=${typeof id} [VERSION 2]`);

        const { username, newPassword, currentPassword, role } = req.body;
        logDebug(`Payload: username=${username}, role=${role}, newPassword=${newPassword ? '******' : 'none'}, currentPassword=${currentPassword ? '******' : 'none'}`);

        const user = await User.findByPk(id);
        if (!user) {
            logDebug(`User not found in DB. ID=${id}`);
            return res.status(404).json({ message: `User not found with ID: ${id}` });
        }

        logDebug(`User found: ${user.username}. Proceeding to update.`);

        if (username) user.username = username;

        // Password Change Logic
        if (newPassword && newPassword.trim() !== '') {
            if (!currentPassword) {
                logDebug('Password change attempted without current password');
                return res.status(400).json({ message: 'Current password is required to set a new password' });
            }

            const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
            if (!isPasswordValid) {
                logDebug('Invalid current password provided');
                return res.status(401).json({ message: 'Incorrect current password' });
            }

            user.password = await bcrypt.hash(newPassword, 8);
            logDebug('Password updated successfully');
        }

        // Only Admin can change role
        if (role && req.userRole === 'admin') { // Fixed: Use req.userRole
            user.role = role;
        }

        await user.save();

        // Return updated user data (excluding password)
        const updatedUser = user.toJSON();
        delete updatedUser.password;

        res.status(200).json({ message: 'Profile updated successfully', user: updatedUser });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ message: 'Username already exists' });
        }
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.destroy();
        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser, updateProfile };
