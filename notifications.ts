import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();
const SLACK = process.env.SLACK_WEBHOOK_URL;
const WEBHOOK = process.env.WEBHOOK_SITE_URL;

export async function notifyInterested(email: any) {
  try {
    if (SLACK) {
      await axios.post(SLACK, { text: `*Interested Email*\nFrom: ${email.from}\nSubject: ${email.subject}\nAccount: ${email.account}` });
    }
    if (WEBHOOK) {
      await axios.post(WEBHOOK, { event: 'interested_email', email });
    }
  } catch (err) {
    console.error('notify error', err);
  }
}
