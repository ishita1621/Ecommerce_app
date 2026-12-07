
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: 'spki',
    format: 'pem',
  },
  privateKeyEncoding: {
    type: 'pkcs8',
    format: 'pem',
  },
})

const publicKeyPath = path.join(__dirname, 'public.pem')
const privateKeyPath = path.join(__dirname, 'private.pem')

fs.writeFileSync(publicKeyPath, publicKey)
fs.writeFileSync(privateKeyPath, privateKey)

console.log('RSA key pair generated successfully!')
console.log('Public key saved to public.pem')
console.log('Private key saved to private.pem')

const { encryptRSA, decryptRSA } = require('./src/utils/rsaEncryption')

const originalMessage = 'Hello from Forma!'

const encryptedMessage = encryptRSA(originalMessage)
const decryptedMessage = decryptRSA(encryptedMessage)

console.log('Original:', originalMessage)
console.log('Encrypted:', encryptedMessage)
console.log('Decrypted:', decryptedMessage)
console.log('Match:', originalMessage === decryptedMessage)