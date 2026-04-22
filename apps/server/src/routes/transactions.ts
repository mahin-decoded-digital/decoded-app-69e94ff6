import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

const toClient = (doc: any) => {
  if (!doc) return doc
  const { _id, ...rest } = doc
  return { id: _id, ...rest }
}

router.get('/', async (req, res) => {
  const docs = await db.collection('transactions').find()
  res.json(docs.map(toClient))
  return
})

router.post('/', async (req, res) => {
  const body = req.body as Record<string, unknown>
  const id = await db.collection('transactions').insertOne(body)
  const doc = await db.collection('transactions').findById(id)
  res.status(201).json(toClient(doc))
  return
})

export default router