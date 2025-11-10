'use client';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function LeadForm() {
  const params = useSearchParams();
  const partnerId = params.get('partner');
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, partnerId })
    });
    setSent(true);
  };

  if (sent) return <p>Thanks! We’ll get back to you soon.</p>;

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        fontFamily: 'sans-serif',
        padding: '1rem',
        border: '1px solid #ccc',
        borderRadius: 8,
        maxWidth: 320
      }}>
      <h3>Contact Us</h3>
      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        style={{ width: '100%', marginBottom: 8 }}
      />
      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        style={{ width: '100%', marginBottom: 8 }}
      />
      <textarea
        placeholder="Message"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        style={{ width: '100%', marginBottom: 8 }}
      />
      <button type="submit" style={{ width: '100%' }}>
        Submit
      </button>
    </form>
  );
}
