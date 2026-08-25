import request from 'supertest'
import { expect } from 'chai'
import app from '../app.js'
import { connectTestDB, clearTestData, disconnectTestDB, extractCookie } from './helpers.js'

describe('Notes API', function () {
  this.timeout(10000)

  let cookie
  let cookie2

  before(async () => {
    await connectTestDB()

    await request(app).post('/api/auth/register').send({
      name: 'User One', email: 'user1@test.com', password: 'pass123',
    })
    const login1 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user1@test.com', password: 'pass123' })
    cookie = extractCookie(login1)

    await request(app).post('/api/auth/register').send({
      name: 'User Two', email: 'user2@test.com', password: 'pass123',
    })
    const login2 = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user2@test.com', password: 'pass123' })
    cookie2 = extractCookie(login2)
  })

  afterEach(async () => {
    const Note = (await import('../models/note.model.js')).default
    await Note.deleteMany({})
  })

  after(async () => {
    await disconnectTestDB()
  })

  describe('POST /api/notes', function () {
    it('should create a note', async function () {
      const res = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'My Note', content: '<p>Hello</p>' })

      expect(res.status).to.equal(201)
      expect(res.body.success).to.be.true
      expect(res.body.note.title).to.equal('My Note')
      expect(res.body.note.content).to.equal('<p>Hello</p>')
    })

    it('should return 401 without auth', async function () {
      const res = await request(app)
        .post('/api/notes')
        .send({ title: 'No Auth Note' })

      expect(res.status).to.equal(401)
      expect(res.body.success).to.be.false
    })

    it('should return 400 without title', async function () {
      const res = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ content: 'No title' })

      expect(res.status).to.equal(400)
      expect(res.body.success).to.be.false
    })
  })

  describe('GET /api/notes', function () {
    it('should return user notes only', async function () {
      await request(app).post('/api/notes').set('Cookie', cookie).send({ title: 'User1 Note' })
      await request(app).post('/api/notes').set('Cookie', cookie2).send({ title: 'User2 Note' })

      const res = await request(app)
        .get('/api/notes')
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.success).to.be.true
      expect(res.body.notes).to.have.lengthOf(1)
      expect(res.body.notes[0].title).to.equal('User1 Note')
    })

    it('should return empty array when no notes', async function () {
      const res = await request(app)
        .get('/api/notes')
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.notes).to.have.lengthOf(0)
    })
  })

  describe('GET /api/notes/:id', function () {
    it('should return a single note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'Single Note' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.note.title).to.equal('Single Note')
    })

    it('should return 404 for non-existent note', async function () {
      const fakeId = '507f1f77bcf86cd799439011'
      const res = await request(app)
        .get(`/api/notes/${fakeId}`)
        .set('Cookie', cookie)

      expect(res.status).to.equal(404)
      expect(res.body.success).to.be.false
    })

    it('should return 404 when accessing another user note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'Private Note' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Cookie', cookie2)

      expect(res.status).to.equal(404)
    })
  })

  describe('PUT /api/notes/:id', function () {
    it('should update a note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'Original' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Cookie', cookie)
        .send({ title: 'Updated' })

      expect(res.status).to.equal(200)
      expect(res.body.note.title).to.equal('Updated')
    })

    it('should return 404 when updating another user note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'My Note' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Cookie', cookie2)
        .send({ title: 'Hacked' })

      expect(res.status).to.equal(404)
    })
  })

  describe('DELETE /api/notes/:id', function () {
    it('should delete a note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'To Delete' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Cookie', cookie)

      expect(res.status).to.equal(200)
      expect(res.body.success).to.be.true
    })

    it('should return 404 when deleting another user note', async function () {
      const createRes = await request(app)
        .post('/api/notes')
        .set('Cookie', cookie)
        .send({ title: 'Protected Note' })
      const noteId = createRes.body.note._id

      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Cookie', cookie2)

      expect(res.status).to.equal(404)
    })
  })
})
