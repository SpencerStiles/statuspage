'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createIncident, listServices } from '@/lib/actions';
import { IMPACT_LEVELS } from '@/lib/status-config';

export default function NewIncidentPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [impact, setImpact] = useState('minor');
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [services, setServices] = useState<{ id: string; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    listServices().then((s) =>
      setServices(s.map((svc) => ({ id: svc.id, name: svc.name })))
    );
  }, []);

  function toggleService(id: string) {
    setServiceIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    setFormError('');
    try {
      const result = await createIncident({ title, body, impact, serviceIds });
      if ('error' in result) {
        setFormError(result.error);
        setSaving(false);
        return;
      }
      router.push(`/incidents/${result.id}`);
    } catch {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Report Incident</h1>
        <p className="mt-1 text-sm text-gray-500">Create a new incident report.</p>
      </div>
      <form onSubmit={handleSubmit} className="rounded-lg border bg-white p-6 space-y-4">
        {formError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., API latency increase"
            className="mt-1 block w-full rounded-lg border px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Impact</label>
          <div className="mt-1 flex gap-2">
            {IMPACT_LEVELS.map((level) => (
              <button
                key={level.id}
                type="button"
                onClick={() => setImpact(level.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  impact === level.id
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Affected Services</label>
          <div className="mt-1 flex flex-wrap gap-2">
            {services.length === 0 ? (
              <p className="text-xs text-gray-400">No services configured yet.</p>
            ) : (
              services.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => toggleService(svc.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    serviceIds.includes(svc.id)
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {svc.name}
                </button>
              ))
            )}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Initial Update</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe what is happening..."
            rows={4}
            className="mt-1 block w-full rounded-lg border px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            required
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving || !title.trim() || !body.trim()}
            className="rounded-lg bg-red-600 px-6 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Incident'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
