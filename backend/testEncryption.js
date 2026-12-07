require('dotenv').config()

const { encrypt, decrypt } = require('./src/utils/encryption')

const originalText = 'Leave the package at the back door.'

const encrypted = encrypt(originalText)
console.log('Encrypted:', encrypted)

const decrypted = decrypt(encrypted)
console.log('Decrypted:', decrypted)

console.log('Match:', originalText === decrypted)

// const tampered = {
//   ...encrypted,
//   encryptedData:
//     (encrypted.encryptedData[0] === 'a' ? 'b' : 'a') +
//     encrypted.encryptedData.slice(1),
// }

// try {
//   decrypt(tampered)
//   console.log('Tampering was not detected!')
// } catch (error) {
//   console.log('Tampering detected successfully!')
// }