export const SERVICE_STATUSES = [
  { id: 'operational', label: 'Operational', color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50' },
  { id: 'degraded', label: 'Degraded Performance', color: 'bg-yellow-500', textColor: 'text-yellow-700', bgLight: 'bg-yellow-50' },
  { id: 'partial_outage', label: 'Partial Outage', color: 'bg-orange-500', textColor: 'text-orange-700', bgLight: 'bg-orange-50' },
  { id: 'major_outage', label: 'Major Outage', color: 'bg-red-500', textColor: 'text-red-700', bgLight: 'bg-red-50' },
  { id: 'maintenance', label: 'Under Maintenance', color: 'bg-blue-500', textColor: 'text-blue-700', bgLight: 'bg-blue-50' },
] as const;

export const INCIDENT_STATUSES = [
  { id: 'investigating', label: 'Investigating' },
  { id: 'identified', label: 'Identified' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'resolved', label: 'Resolved' },
] as const;

export const IMPACT_LEVELS = [
  { id: 'none', label: 'None', color: 'bg-gray-100 text-gray-700' },
  { id: 'minor', label: 'Minor', color: 'bg-yellow-50 text-yellow-700' },
  { id: 'major', label: 'Major', color: 'bg-orange-50 text-orange-700' },
  { id: 'critical', label: 'Critical', color: 'bg-red-50 text-red-700' },
] as const;

export function getServiceStatus(id: string) {
  return SERVICE_STATUSES.find((s) => s.id === id);
}

export function getIncidentStatus(id: string) {
  return INCIDENT_STATUSES.find((s) => s.id === id);
}

export function getImpact(id: string) {
  return IMPACT_LEVELS.find((i) => i.id === id);
}

export function overallStatus(statuses: string[]): string {
  if (statuses.includes('major_outage')) return 'major_outage';
  if (statuses.includes('partial_outage')) return 'partial_outage';
  if (statuses.includes('degraded')) return 'degraded';
  if (statuses.includes('maintenance')) return 'maintenance';
  return 'operational';
}
