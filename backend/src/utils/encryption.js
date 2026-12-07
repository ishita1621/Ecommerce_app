
const crypto = require('crypto')

const ALGORITHM = 'aes-256-gcm'

function getEncryptionKey() {
  const key = process.env.AES_SECRET_KEY

  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error('AES_SECRET_KEY must be a 64-character hex string')
  }

  return Buffer.from(key, 'hex')
}

function encrypt(text) {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(12)

  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)

  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')

  const authTag = cipher.getAuthTag()

  return {
    iv: iv.toString('hex'),
    encryptedData: encrypted,
    authTag: authTag.toString('hex'),
  }
}

function decrypt(encryptedObject) {
  const key = getEncryptionKey()

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(encryptedObject.iv, 'hex')
  )

  decipher.setAuthTag(Buffer.from(encryptedObject.authTag, 'hex'))

  let decrypted = decipher.update(
    encryptedObject.encryptedData,
    'hex',
    'utf8'
  )

  decrypted += decipher.final('utf8')

  return decrypted
}

module.exports = { encrypt, decrypt }
