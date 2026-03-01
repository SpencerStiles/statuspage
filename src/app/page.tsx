import { listServices, listIncidents } from '@/lib/actions';
import { getServiceStatus, overallStatus } from '@/lib/status-config';

export const dynamic = 'force-dynamic';

export default async function StatusDashboard() {
  const [services, incidents] = await Promise.all([listServices(), listIncidents()]);

  const statuses = services.map((s) => s.status);
  const overall = overallStatus(statuses);
  const overallConfig = getServiceStatus(overall);

  const activeIncidents = incidents.filter((i) => i.status !== 'resolved');

  return (
    <div className="space-y-8">
      {/* Overall banner */}
      <div
        className={`rounded-lg p-6 text-center ${
          overall === 'operational'
            ? 'bg-green-50 text-green-800'
            : overall === 'degraded'
            ? 'bg-yellow-50 text-yellow-800'
            : overall === 'maintenance'
            ? 'bg-blue-50 text-blue-800'
            : 'bg-red-50 text-red-800'
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          <div className={`h-3 w-3 rounded-full ${overallConfig?.color ?? 'bg-gray-400'}`} />
          <h1 className="text-xl font-bold">
            {overall === 'operational'
              ? 'All Systems Operational'
              : overallConfig?.label ?? 'Unknown Status'}
          </h1>
        </div>
        <p className="mt-1 text-sm opacity-75">
          {services.length} services monitored
        </p>
      </div>

      {/* Active incidents */}
      {activeIncidents.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">Active Incidents</h2>
          {activeIncidents.map((incident) => (
            <a key={incident.id} href={`/incidents/${incident.id}`}>
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 transition-shadow hover:shadow-md">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-red-900">{incident.title}</h3>
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                    {incident.status}
                  </span>
                </div>
                {incident.updates[0] && (
                  <p className="mt-1 text-sm text-red-700 line-clamp-1">{incident.updates[0].body}</p>
                )}
                <p className="mt-2 text-xs text-red-500">
                  Affects: {incident.services.map((s) => s.service.name).join(', ')}
                </p>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Service list */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Services</h2>
        {services.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <h3 className="text-lg font-semibold text-gray-700">No services configured</h3>
            <p className="mt-2 text-sm text-gray-500">Add services from the admin panel.</p>
          </div>
        ) : (
          <div className="divide-y rounded-lg border bg-white">
            {services.map((service) => {
              const statusConfig = getServiceStatus(service.status);
              return (
                <div key={service.id} className="flex items-center justify-between p-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{service.name}</h3>
                    {service.description && (
                      <p className="text-sm text-gray-500">{service.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${statusConfig?.textColor ?? 'text-gray-500'}`}>
                      {statusConfig?.label ?? service.status}
                    </span>
                    <div className={`h-2.5 w-2.5 rounded-full ${statusConfig?.color ?? 'bg-gray-400'}`} />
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
