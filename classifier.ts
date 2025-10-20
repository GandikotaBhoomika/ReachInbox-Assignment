import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

const LABELS = ['Interested', 'Meeting Booked', 'Not Interested', 'Spam', 'Out of Office', 'Other'];

export async function classifyEmail(subject: string, body: string): Promise<string> {
  if (!client) {
    // Fallback heuristic (for offline testing)
    const text = (subject + ' ' + body).toLowerCase();
    if (text.includes('shortlist') || text.includes('interview') || text.includes('interested')) return 'Interested';
    if (text.includes('meeting') || text.includes('schedule')) return 'Meeting Booked';
    if (text.includes('unsubscribe') || text.includes('not interested')) return 'Not Interested';
    if (text.includes('out of office')) return 'Out of Office';
    return 'Other';
  }

  const prompt = `Classify the email into one of: ${LABELS.join(', ')}. Reply only with the single label.\n\nSubject: ${subject}\n\nBody: ${body}\n\nLabel:`;

  const resp = await client.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    max_output_tokens: 10
  });

  let txt = '';
  try {
    // prefer output_text if available
    // @ts-ignore
    if (resp.output_text) txt = resp.output_text;
    else {
      // @ts-ignore
      const cont = resp.output[0].content[0];
      txt = cont?.text || '';
    }
  } catch (e) {
    txt = '';
  }

  const found = LABELS.find(l => txt.toLowerCase().includes(l.toLowerCase()));
  return found || 'Other';
}
