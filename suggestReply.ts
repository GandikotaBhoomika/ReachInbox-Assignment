import OpenAI from 'openai';
import dotenv from 'dotenv';
dotenv.config();
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// Very simple RAG-like function: fetch context from environment (you can extend to Weaviate)
const CONTEXT = [
  "Product: ReachInbox is an email-first outreach tool that helps schedule demos and track replies.",
  "Outreach agenda: If the lead is interested, share the meeting booking link: https://cal.com/example"
];

export async function suggestReply(subject:string, text:string) {
  const contextText = CONTEXT.join('\n');
  const prompt = `You are an assistant that drafts outreach replies. Use the following context:\n${contextText}\n\nEmail Subject: ${subject}\nEmail Body: ${text}\n\nIf the lead is interested, include this booking link: https://cal.com/example\n\nReply:`;
  if (!client) {
    // simple template fallback
    return `Thanks for reaching out. I'm available for a technical interview. You can book a slot here: https://cal.com/example`;
  }
  const resp = await client.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    max_output_tokens: 256
  });
  // try to extract text
  // @ts-ignore
  if (resp.output_text) return resp.output_text;
  try {
    // @ts-ignore
    const cont = resp.output[0].content[0];
    return cont?.text || '';
  } catch (e) {
    return '';
  }
}
