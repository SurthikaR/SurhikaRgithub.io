/**
 * Simple utility for obfuscating sensitive data on the client side.
 * WARNING: This is NOT strong encryption. It is intended to prevent
 * casual reading of passwords in LocalStorage.
 */

const SALT = "TicketSys_Secure_Salt_v1";

export const encryptData = (data) => {
    try {
        const text = JSON.stringify(data);
        // reliable obfuscation: Base64 + simple XOR-like shift
        const encoded = btoa(text + SALT);
        return encoded.split('').reverse().join(''); // Simple reverse
    } catch (error) {
        console.error("Encryption failed:", error);
        return null;
    }
};

export const decryptData = (cipherText) => {
    try {
        const reversed = cipherText.split('').reverse().join('');
        const decoded = atob(reversed);
        const originalText = decoded.replace(SALT, '');
        return JSON.parse(originalText);
    } catch (error) {
        console.error("Decryption failed:", error);
        return null;
    }
};
