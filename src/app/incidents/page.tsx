import Link from 'next/link';
import { listIncidents } from '@/lib/actions';
import { getIncidentStatus, getImpact } from '@/lib/status-config';

export const dynamic = 'force-dynamic';

export default async function IncidentsPage() {
  const incidents = await listIncidents();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Incident History</h1>
          <p className="mt-1 text-sm text-gray-500">Past and ongoing incidents.</p>
        </div>
        <Link
          href="/admin/incidents/new"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Report Incident
        </Link>
      </div>

      {incidents.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
          <h3 className="text-lg font-semibold text-gray-700">No incidents recorded</h3>
          <p className="mt-2 text-sm text-gray-500">That&apos;s a good thing!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((incident) => {
            const status = getIncidentStatus(incident.status);
            const impact = getImpact(incident.impact);
            return (
              <Link key={incident.id} href={`/incidents/${incident.id}`}>
                <div className="rounded-lg border bg-white p-4 transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{incident.title}</h3>
                    <div className="flex items-center gap-2">
                      {impact && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${impact.color}`}>
                          {impact.label}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          incident.status === 'resolved'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-yellow-50 text-yellow-700'
                        }`}
                      >
                        {status?.label ?? incident.status}
                      </span>
                    </div>
                  </div>
                  {incident.updates[0] && (
                    <p className="mt-1 text-sm text-gray-500 line-clamp-1">
                      {incident.updates[0].body}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                    <span>
                      Affects: {incident.services.map((s) => s.service.name).join(', ') || 'None'}
                    </span>
                    <span>·</span>
                    <span>{new Date(incident.createdAt).toLocaleDateString()}</span>
                    {incident.resolvedAt && (
                      <>
                        <span>·</span>
                        <span>Resolved {new Date(incident.resolvedAt).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
