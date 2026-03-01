import Link from 'next/link';
import { listServices, getStats } from '@/lib/actions';
import { getServiceStatus, SERVICE_STATUSES } from '@/lib/status-config';
import ServiceManager from './service-manager';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const [services, stats] = await Promise.all([listServices(), getStats()]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="mt-1 text-sm text-gray-500">Manage services and incidents.</p>
        </div>
        <Link
          href="/admin/incidents/new"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Report Incident
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Services', value: stats.serviceCount },
          { label: 'Total Incidents', value: stats.totalIncidents },
          { label: 'Active', value: stats.activeIncidents },
          { label: 'Resolved', value: stats.resolvedIncidents },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border bg-white p-4">
            <p className="text-xs font-medium text-gray-500">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Service list with status controls */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Services</h2>
        {services.length === 0 ? (
          <div className="rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <h3 className="text-lg font-semibold text-gray-700">No services yet</h3>
            <p className="mt-2 text-sm text-gray-500">Add a service below to get started.</p>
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
                    {service.url && (
                      <p className="text-xs text-gray-400">{service.url}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`h-2.5 w-2.5 rounded-full ${statusConfig?.color ?? 'bg-gray-400'}`} />
                    <span className={`text-xs font-medium ${statusConfig?.textColor ?? 'text-gray-500'}`}>
                      {statusConfig?.label ?? service.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add service */}
      <ServiceManager />
    </div>
  );
}
