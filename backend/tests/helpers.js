import mongoose from 'mongoose'
import User from '../models/user.model.js'
import Note from '../models/note.model.js'

export async function connectTestDB() {
  const uri = process.env.MONGODB_URI
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri)
  }
}

export async function clearTestData() {
  await User.deleteMany({})
  await Note.deleteMany({})
}

export async function disconnectTestDB() {
  await clearTestData()
  await mongoose.connection.close()
}

export function extractCookie(res) {
  const setCookie = res.headers['set-cookie']
  if (!setCookie) return null
  const tokenCookie = setCookie.find((c) => c.startsWith('token='))
  if (!tokenCookie) return null
  return tokenCookie.split(';')[0]
}
