import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

const toClient = (doc: any) => {
  if (!doc) return doc
  const { _id, ...rest } = doc
  return { id: _id, ...rest }
}

const INITIAL_ADMIN = {
  name: 'System Admin',
  role: 'admin',
  walletBalance: 1000,
  isVerified: true,
  hasPickedUpSwinger: false,
  hasRedeemedSwinger: false,
  createdAt: new Date().toISOString(),
}

router.get('/', async (req, res) => {
  let users = await db.collection('users').find()
  if (users.length === 0) {
    const adminId = await db.collection('users').insertOne(INITIAL_ADMIN)
    const admin = await db.collection('users').findById(adminId)
    if (admin) {
      users = [admin]
    }
  }
  res.json(users.map(toClient))
  return
})

router.get('/:id', async (req, res) => {
  const user = await db.collection('users').findById(req.params.id)
  if (!user) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json(toClient(user))
  return
})

router.post('/', async (req, res) => {
  const body = req.body as Record<string, unknown>
  const id = await db.collection('users').insertOne(body)
  const user = await db.collection('users').findById(id)
  res.status(201).json(toClient(user))
  return
})

router.put('/:id', async (req, res) => {
  const body = req.body as Record<string, unknown>
  const ok = await db.collection('users').updateOne(req.params.id, body)
  if (!ok) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  const user = await db.collection('users').findById(req.params.id)
  res.json(toClient(user))
  return
})

router.delete('/:id', async (req, res) => {
  const ok = await db.collection('users').deleteOne(req.params.id)
  if (!ok) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json({ success: true })
  return
})

export default router