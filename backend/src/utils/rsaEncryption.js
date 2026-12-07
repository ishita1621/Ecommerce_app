
const crypto = require('crypto')
const fs = require('fs')
const path = require('path')

const publicKey = fs.readFileSync(
  path.join(__dirname, '../../public.pem'),
  'utf8'
)

const privateKey = fs.readFileSync(
  path.join(__dirname, '../../private.pem'),
  'utf8'
)

function encryptRSA(text) {
  const encrypted = crypto.publicEncrypt(
    {
      key: publicKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256',
    },
    Buffer.from(text, 'utf8')
  )

  return encrypted.toString('base64')
}

function decryptRSA(encryptedText) {
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKey,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256',
    },
    Buffer.from(encryptedText, 'base64')
  )

  return decrypted.toString('utf8')
}

module.exports = { encryptRSA, decryptRSA }
