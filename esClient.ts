import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
import { EmailDoc } from './types';

dotenv.config();
const ES_HOST = process.env.ES_HOST || 'http://localhost:9200';

export const es = new Client({ node: ES_HOST });

export async function ensureIndex() {
  const exists = await es.indices.exists({ index: 'emails' });
  if (!exists) {
    await es.indices.create({
      index: 'emails',
      body: {
        mappings: {
          properties: {
            subject: { type: 'text' },
            text: { type: 'text' },
            from: { type: 'text' },
            to: { type: 'keyword' },
            date: { type: 'date' },
            account: { type: 'keyword' },
            folder: { type: 'keyword' },
            label: { type: 'keyword' }
          }
        }
      }
    });
  }
}

export async function indexEmail(doc: EmailDoc) {
  await es.index({ index: 'emails', id: doc.id, document: doc, refresh: true });
}

export async function getEmail(id: string) {
  try {
    const r = await es.get({ index: 'emails', id });
    return r._source as EmailDoc;
  } catch (err) {
    return null;
  }
}

export async function searchEmails(q: string, filters: any = {}) {
  const must: any[] = [];
  if (q) must.push({ multi_match: { query: q, fields: ['subject', 'text', 'from'] } });
  const filterClauses: any[] = [];
  if (filters.account) filterClauses.push({ term: { account: filters.account } });
  if (filters.folder) filterClauses.push({ term: { folder: filters.folder } });
  if (filters.label) filterClauses.push({ term: { label: filters.label } });

  const res = await es.search({
    index: 'emails',
    body: { query: { bool: { must, filter: filterClauses } } },
    size: 50
  });
  return res.hits.hits.map((h: any) => ({ id: h._id, ...h._source }));
}
