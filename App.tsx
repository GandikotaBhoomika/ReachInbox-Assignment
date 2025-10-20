import React, { useEffect, useState } from 'react';
import axios from 'axios';

type Email = {
  id: string;
  subject: string;
  from: string;
  date: string;
  label?: string;
  text?: string;
};

export default function App() {
  const [q, setQ] = useState('');
  const [emails, setEmails] = useState<Email[]>([]);
  const [selected, setSelected] = useState<Email | null>(null);
  async function search(q='') {
    const r = await axios.get('/api/search', { params: { q } });
    setEmails(r.data);
  }
  useEffect(()=>{ search(); }, []);
  return (
    <div style={{ padding: 20, fontFamily: 'Arial' }}>
      <h2>Onebox — Emails</h2>
      <div style={{ marginBottom: 10 }}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search..." />
        <button onClick={()=>search(q)} style={{ marginLeft: 8 }}>Search</button>
      </div>
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ width: '40%' }}>
          <ul>
            {emails.map(e=>(
              <li key={e.id} onClick={()=>setSelected(e)} style={{ cursor: 'pointer', padding: 6, borderBottom: '1px solid #eee' }}>
                <strong>{e.subject}</strong><br/>
                <small>{e.from} • {new Date(e.date).toLocaleString()}</small><br/>
                <small>Label: {e.label || '—'}</small>
              </li>
            ))}
          </ul>
        </div>
        <div style={{ flex: 1 }}>
          {selected ? (
            <>
              <h3>{selected.subject}</h3>
              <p><strong>From:</strong> {selected.from}</p>
              <p><strong>Date:</strong> {selected.date}</p>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{selected.text}</pre>
              <button onClick={async ()=>{
                const r = await axios.post('/api/suggest-reply', { subject: selected.subject, text: selected.text });
                alert('Suggested reply:\n\n' + r.data.reply);
              }}>Suggest Reply</button>
            </>
          ) : <div>Select an email</div>}
        </div>
      </div>
    </div>
  );
}
