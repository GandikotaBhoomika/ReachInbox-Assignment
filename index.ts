// main app wiring
import express from 'express';
import dotenv from 'dotenv';
import routes from './routes';
import { ensureIndex } from './esClient';
import { startImapSync } from './imapSync';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api', routes);

const PORT = Number(process.env.PORT || 4000);

ensureIndex().then(()=> {
  app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}`);
    // start IMAP sync only if creds present
    if (process.env.IMAP1_USER && process.env.IMAP1_PASS) {
      try {
        await startImapSync();
      } catch (e) {
        console.error('IMAP start failed', e);
      }
    }
  });
}).catch(e=>{ console.error('ES init failed', e); process.exit(1); });
