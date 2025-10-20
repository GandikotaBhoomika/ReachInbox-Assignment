import express from 'express';
import { indexEmail, searchEmails, getEmail } from './esClient';
import { classifyEmail } from './classifier';
import { notifyInterested } from './notifications';
import { suggestReply } from './suggestReply';

const router = express.Router();

// Health
router.get('/health', (_req, res) => res.json({ ok: true }));

// Search
router.get('/search', async (req, res) => {
  const q = String(req.query.q || '');
  const account = req.query.account as string | undefined;
  const folder = req.query.folder as string | undefined;
  const label = req.query.label as string | undefined;
  const results = await searchEmails(q, { account, folder, label });
  res.json(results);
});

// Index (for Postman / testing)
// body: EmailDoc
router.post('/index', async (req, res) => {
  const email = req.body;
  if (!email || !email.id) return res.status(400).json({ error: 'email body with id required' });
  const label = await classifyEmail(email.subject || '', email.text || '');
  email.label = label;
  await indexEmail(email);
  if (label === 'Interested') await notifyInterested(email);
  res.json({ ok: true, label });
});

// Get single email
router.get('/email/:id', async (req, res) => {
  const doc = await getEmail(req.params.id);
  if (!doc) return res.status(404).json({ error: 'not found' });
  res.json(doc);
});

// Suggest reply (RAG) - simple wrapper; will call suggestReply which may use Weaviate/OpenAI
router.post('/suggest-reply', async (req, res) => {
  const { subject, text } = req.body;
  if (!subject || !text) return res.status(400).json({ error: 'subject and text required' });
  try {
    const reply = await suggestReply(subject, text);
    res.json({ reply });
  } catch (e:any) {
    res.status(500).json({ error: e.message || 'suggestion failed' });
  }
});

export default router;
