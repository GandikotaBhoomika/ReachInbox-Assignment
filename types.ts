export type EmailDoc = {
  id: string;
  account: string;
  folder: string;
  subject: string;
  from: string;
  to: string[];
  date: string; // ISO
  text: string;
  html?: string;
  label?: string;
};
