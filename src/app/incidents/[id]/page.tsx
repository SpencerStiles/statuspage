import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getIncident } from '@/lib/actions';
import { getIncidentStatus, getImpact } from '@/lib/status-config';
import IncidentActions from './incident-actions';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default async function IncidentDetailPage({ params }: Props) {
  const incident = await getIncident(params.id);
  if (!incident) notFound();

  const status = getIncidentStatus(incident.status);
  const impact = getImpact(incident.impact);

  return (
    <div className="space-y-6">
      <Link href="/incidents" className="text-sm text-gray-500 hover:text-gray-900">
        &larr; Back to Incidents
      </Link>

      <div className="rounded-lg border bg-white p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{incident.title}</h1>
            <div className="mt-2 flex items-center gap-2 text-xs">
              {impact && (
                <span className={`rounded-full px-2 py-0.5 font-medium ${impact.color}`}>
                  {impact.label} Impact
                </span>
              )}
              <span
                className={`rounded-full px-2 py-0.5 font-medium ${
                  incident.status === 'resolved'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-yellow-50 text-yellow-700'
                }`}
              >
                {status?.label ?? incident.status}
              </span>
            </div>
          </div>
          <div className="text-right text-xs text-gray-400">
            <p>Opened {new Date(incident.createdAt).toLocaleString()}</p>
            {incident.resolvedAt && (
              <p>Resolved {new Date(incident.resolvedAt).toLocaleString()}</p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <h3 className="text-xs font-medium text-gray-500">Affected Services</h3>
          <div className="mt-1 flex flex-wrap gap-2">
            {incident.services.map((s) => (
              <span
                key={s.id}
                className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700"
              >
                {s.service.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {incident.status !== 'resolved' && (
        <IncidentActions incidentId={incident.id} currentStatus={incident.status} />
      )}

      {/* Timeline */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Updates</h2>
        {incident.updates.length === 0 ? (
          <p className="text-sm text-gray-500">No updates yet.</p>
        ) : (
          <div className="space-y-3">
            {incident.updates.map((update) => {
              const updateStatus = getIncidentStatus(update.status);
              return (
                <div key={update.id} className="flex gap-4 rounded-lg border bg-white p-4">
                  <div className="flex-shrink-0">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        update.status === 'resolved'
                          ? 'bg-green-50 text-green-700'
                          : 'bg-yellow-50 text-yellow-700'
                      }`}
                    >
                      {updateStatus?.label ?? update.status}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{update.body}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(update.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
