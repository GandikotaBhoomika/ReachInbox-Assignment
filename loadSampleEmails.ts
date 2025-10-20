import { Client } from '@elastic/elasticsearch';
import * as fs from 'fs';
import * as path from 'path';

const esHost = process.env.ELASTICSEARCH_HOST || 'http://localhost:9200';
const client = new Client({ node: esHost });

async function loadSampleEmails() {
  const filePath = path.join(__dirname, '../sample-emails.json');
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  for (const email of data) {
    await client.index({
      index: 'emails',
      id: email.id,
      document: email,
    });
  }

  await client.indices.refresh({ index: 'emails' });
  console.log('Sample emails loaded into Elasticsearch!');
}

loadSampleEmails().catch(console.error);
