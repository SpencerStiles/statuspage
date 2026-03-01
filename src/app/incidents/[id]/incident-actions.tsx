'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addIncidentUpdate } from '@/lib/actions';
import { INCIDENT_STATUSES } from '@/lib/status-config';

interface Props {
  incidentId: string;
  currentStatus: string;
}

export default function IncidentActions({ incidentId, currentStatus }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!body.trim()) return;
    setSubmitting(true);
    await addIncidentUpdate({ incidentId, status, body });
    setBody('');
    router.refresh();
    setSubmitting(false);
  }

  return (
    <div className="rounded-lg border bg-white p-5 space-y-4">
      <h3 className="font-semibold text-gray-900">Post Update</h3>
      <div>
        <label className="block text-xs font-medium text-gray-500">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mt-1 rounded-lg border px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {INCIDENT_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-500">Message</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Describe the current situation..."
          rows={3}
          className="mt-1 block w-full rounded-lg border px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>
      <button
        onClick={handleSubmit}
        disabled={submitting || !body.trim()}
        className="rounded-lg bg-gray-900 px-6 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
      >
        {submitting ? 'Posting...' : 'Post Update'}
      </button>
    </div>
  );
}
