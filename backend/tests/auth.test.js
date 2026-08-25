import request from 'supertest'
import { expect } from 'chai'
import app from '../app.js'
import { connectTestDB, clearTestData, disconnectTestDB, extractCookie } from './helpers.js'

describe('Auth API', function () {
  this.timeout(10000)

  before(async () => {
    await connectTestDB()
  })

  afterEach(async () => {
    await clearTestData()
  })

  after(async () => {
    await disconnectTestDB()
  })

  const user = { name: 'Test User', email: 'test@example.com', password: 'password123' }

  describe('POST /api/auth/register', function () {
    it('should register a new user', async function () {
      const res = await request(app)
        .post('/api/auth/register')
        .send(user)

      expect(res.status).to.equal(201)
      expect(res.body.success).to.be.true
      expect(res.body.user).to.have.property('id')
      expect(res.body.user.name).to.equal(user.name)
      expect(res.body.user.email).to.equal(user.email)
      expect(res.body.user).to.not.have.property('password')
    })

    it('should not register with duplicate email', async function () {
      await request(app).post('/api/auth/register').send(user)

      const res = await request(app)
        .post('/api/auth/register')
        .send(user)

      expect(res.status).to.equal(409)
      expect(res.body.success).to.be.false
      expect(res.body.message).to.equal('User already exists')
    })

    it('should return 500 for invalid data', async function () {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: '', email: '', password: '' })

      expect(res.status).to.be.oneOf([400, 500])
      expect(res.body.success).to.be.false
    })
  })

  describe('POST /api/auth/login', function () {
    it('should login with valid credentials', async function () {
      await request(app).post('/api/auth/register').send(user)

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })

      expect(res.status).to.equal(200)
      expect(res.body.success).to.be.true
      expect(res.body.user.email).to.equal(user.email)
      expect(res.headers['set-cookie']).to.exist
    })

    it('should fail with wrong password', async function () {
      await request(app).post('/api/auth/register').send(user)

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: 'wrongpassword' })

      expect(res.status).to.equal(401)
      expect(res.body.success).to.be.false
      expect(res.body.message).to.equal('Invalid credentials')
    })

    it('should fail with unknown email', async function () {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'unknown@example.com', password: 'password123' })

      expect(res.status).to.equal(404)
      expect(res.body.success).to.be.false
      expect(res.body.message).to.equal('User not found')
    })
  })

  describe('POST /api/auth/logout', function () {
    it('should logout successfully', async function () {
      await request(app).post('/api/auth/register').send(user)
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })
      const cookie = extractCookie(loginRes)

      const res = await request(app)
        .post('/api/auth/logout')
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.success).to.be.true
      expect(res.body.message).to.equal('Logout successful')
    })
  })

  describe('GET /api/auth/me', function () {
    it('should return current user when authenticated', async function () {
      await request(app).post('/api/auth/register').send(user)
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({ email: user.email, password: user.password })
      const cookie = extractCookie(loginRes)

      const res = await request(app)
        .get('/api/auth/me')
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.success).to.be.true
      expect(res.body.user.name).to.equal(user.name)
      expect(res.body.user.email).to.equal(user.email)
    })

    it('should return 401 when not authenticated', async function () {
      const res = await request(app)
        .get('/api/auth/me')

      expect(res.status).to.equal(401)
      expect(res.body.success).to.be.false
    })

    it('should return 401 with invalid token', async function () {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Cookie', 'token=invalidtoken123')

      expect(res.status).to.equal(401)
      expect(res.body.success).to.be.false
    })
  })
})
