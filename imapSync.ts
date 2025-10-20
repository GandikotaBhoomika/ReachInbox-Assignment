import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import dotenv from 'dotenv';
import { indexEmail } from './routes';
import { classifyEmail } from './classifier';
import { notifyInterested } from './notifications';

dotenv.config();

// This is a helper IMAP sync. It connects to IMAP, fetches last 30 days, and listens for new messages via IDLE.
// To enable, ensure IMAP1_USER/IMAP1_PASS (and IMAP2_*) are set in .env and call startImapSync() from server.ts

export async function startImapSync() {
  const accounts = [];
  if (process.env.IMAP1_USER && process.env.IMAP1_PASS) accounts.push({ user: process.env.IMAP1_USER, pass: process.env.IMAP1_PASS });
  if (process.env.IMAP2_USER && process.env.IMAP2_PASS) accounts.push({ user: process.env.IMAP2_USER, pass: process.env.IMAP2_PASS });

  for (const acc of accounts) {
    const client = new ImapFlow({ host: 'imap.gmail.com', port: 993, secure: true, auth: { user: acc.user, pass: acc.pass } });
    client.on('error', (err) => console.error('IMAP error', err));
    await client.connect();
    await client.mailboxOpen('INBOX');

    const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
    const uids = await client.search([['SINCE', since]]).catch(()=>[]);
    for (const uid of uids) {
      const { source } = await client.download(uid).catch(()=>({source:null}));
      if (!source) continue;
      const parsed = await simpleParser(source);
      const doc = {
        id: `${acc.user}-${uid}`,
        account: acc.user,
        folder: 'INBOX',
        subject: parsed.subject || '',
        from: parsed.from?.text || '',
        to: parsed.to?.value?.map((v:any)=>v.address) || [],
        date: parsed.date?.toISOString() || new Date().toISOString(),
        text: parsed.text || '',
        html: parsed.html || ''
      };
      const label = await classifyEmail(doc.subject, doc.text);
      doc.label = label;
      await indexEmailInternal(doc);
      if (label === 'Interested') await notifyInterested(doc);
    }

    client.on('exists', async () => {
      const unseen = await client.search(['UNSEEN']).catch(()=>[]);
      for (const uid of unseen) {
        const { source } = await client.download(uid).catch(()=>({source:null}));
        if (!source) continue;
        const parsed = await simpleParser(source);
        const doc = {
          id: `${acc.user}-${uid}`,
          account: acc.user,
          folder: 'INBOX',
          subject: parsed.subject || '',
          from: parsed.from?.text || '',
          to: parsed.to?.value?.map((v:any)=>v.address) || [],
          date: parsed.date?.toISOString() || new Date().toISOString(),
          text: parsed.text || '',
          html: parsed.html || ''
        };
        const label = await classifyEmail(doc.subject, doc.text);
        doc.label = label;
        await indexEmailInternal(doc);
        if (label === 'Interested') await notifyInterested(doc);
      }
    });

    console.log('IMAP sync started for', acc.user);
  }
}

// small helper to index via ES client without circular import
import { indexEmail as indexEmailToEs } from './esClient';
async function indexEmailInternal(doc:any) {
  await indexEmailToEs(doc);
}
