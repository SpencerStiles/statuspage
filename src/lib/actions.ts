'use server';

import { prisma } from './db';
import { revalidatePath } from 'next/cache';
import { logger } from './logger';

// ──────────────────────────────────────────────
// Services
// ──────────────────────────────────────────────

export async function createService(data: { name: string; description?: string; url?: string }) {
  try {
    // Input validation
    const name = data.name?.trim() ?? '';
    if (name.length < 2) return { error: 'Name must be at least 2 characters.' };
    if (name.length > 100) return { error: 'Name must be 100 characters or fewer.' };

    const description = data.description?.trim() ?? '';
    if (description.length > 500) return { error: 'Description must be 500 characters or fewer.' };

    const url = data.url?.trim() ?? '';
    if (url !== '') {
      try {
        new URL(url);
      } catch {
        return { error: 'URL must be a valid URL (e.g. https://example.com).' };
      }
    }

    const slug =
      name
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '') +
      '-' +
      Math.random().toString(36).slice(2, 7);

    const count = await prisma.service.count();
    const service = await prisma.service.create({
      data: {
        name,
        slug,
        description,
        url,
        sortOrder: count,
      },
    });

    revalidatePath('/');
    return service;
  } catch (err) {
    logger.error('Failed in createService', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function listServices() {
  try {
    return prisma.service.findMany({ orderBy: { sortOrder: 'asc' } });
  } catch (err) {
    logger.error('Failed in listServices', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function getService(slug: string) {
  try {
    return prisma.service.findUnique({
      where: { slug },
      include: {
        incidents: {
          include: {
            incident: {
              include: { updates: { orderBy: { createdAt: 'desc' }, take: 1 } },
            },
          },
          orderBy: { incident: { createdAt: 'desc' } },
          take: 20,
        },
      },
    });
  } catch (err) {
    logger.error('Failed in getService', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function updateServiceStatus(slug: string, status: string) {
  try {
    await prisma.service.update({ where: { slug }, data: { status } });
    revalidatePath('/');
  } catch (err) {
    logger.error('Failed in updateServiceStatus', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

// ──────────────────────────────────────────────
// Incidents
// ──────────────────────────────────────────────

const VALID_IMPACT_LEVELS = ['none', 'minor', 'major', 'critical'] as const;

// Valid status transitions map
const VALID_STATUS_TRANSITIONS: Record<string, string[]> = {
  investigating: ['identified', 'monitoring', 'resolved'],
  identified: ['monitoring', 'resolved'],
  monitoring: ['resolved', 'investigating'],
  resolved: ['investigating'], // can re-open
};

export async function createIncident(data: {
  title: string;
  impact?: string;
  body: string;
  serviceIds: string[];
}) {
  try {
    // Input validation
    const title = data.title?.trim() ?? '';
    if (title.length < 5) return { error: 'Title must be at least 5 characters.' };
    if (title.length > 200) return { error: 'Title must be 200 characters or fewer.' };

    const impact = data.impact ?? 'minor';
    if (!VALID_IMPACT_LEVELS.includes(impact as (typeof VALID_IMPACT_LEVELS)[number])) {
      return { error: `Impact must be one of: ${VALID_IMPACT_LEVELS.join(', ')}.` };
    }

    if (!Array.isArray(data.serviceIds) || data.serviceIds.length === 0) {
      return { error: 'At least one affected service must be selected.' };
    }

    const body = data.body?.trim() ?? '';
    if (body.length < 10) return { error: 'Initial update must be at least 10 characters.' };

    const incident = await prisma.incident.create({
      data: {
        title,
        impact,
        services: {
          create: data.serviceIds.map((serviceId) => ({ serviceId })),
        },
        updates: {
          create: {
            status: 'investigating',
            body,
          },
        },
      },
    });

    revalidatePath('/');
    return incident;
  } catch (err) {
    logger.error('Failed in createIncident', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function getIncident(id: string) {
  try {
    return prisma.incident.findUnique({
      where: { id },
      include: {
        services: { include: { service: true } },
        updates: { orderBy: { createdAt: 'desc' } },
      },
    });
  } catch (err) {
    logger.error('Failed in getIncident', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function listIncidents() {
  try {
    return prisma.incident.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        services: { include: { service: true } },
        updates: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      take: 50,
    });
  } catch (err) {
    logger.error('Failed in listIncidents', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

export async function addIncidentUpdate(data: {
  incidentId: string;
  status: string;
  body: string;
}) {
  try {
    // Validate status transition
    const current = await prisma.incident.findUnique({
      where: { id: data.incidentId },
      select: { status: true },
    });

    if (!current) {
      return { error: 'Incident not found.' };
    }

    const allowedTransitions = VALID_STATUS_TRANSITIONS[current.status] ?? [];
    if (!allowedTransitions.includes(data.status) && data.status !== current.status) {
      return {
        error: `Cannot transition from '${current.status}' to '${data.status}'. Allowed: ${allowedTransitions.join(', ')}.`,
      };
    }

    // Wrap in a Prisma transaction to eliminate the race condition
    // Auto-update service statuses when incident resolves
    await prisma.$transaction(async (tx) => {
      await tx.incidentUpdate.create({
        data: {
          incidentId: data.incidentId,
          status: data.status,
          body: data.body,
        },
      });

      await tx.incident.update({
        where: { id: data.incidentId },
        data: {
          status: data.status,
          resolvedAt: data.status === 'resolved' ? new Date() : undefined,
        },
      });

      // When resolving, auto-restore service status to 'operational'
      // for any linked service that has no other unresolved incidents.
      if (data.status === 'resolved') {
        const linkedServices = await tx.incidentService.findMany({
          where: { incidentId: data.incidentId },
          select: { serviceId: true },
        });

        for (const { serviceId } of linkedServices) {
          // Count other unresolved incidents for this service (excluding the one we just resolved)
          const unresolvedCount = await tx.incidentService.count({
            where: {
              serviceId,
              incidentId: { not: data.incidentId },
              incident: { status: { not: 'resolved' } },
            },
          });

          if (unresolvedCount === 0) {
            await tx.service.update({
              where: { id: serviceId },
              data: { status: 'operational' },
            });
          }
        }
      }
    });

    revalidatePath('/');
  } catch (err) {
    logger.error('Failed in addIncidentUpdate', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}

// ──────────────────────────────────────────────
// Stats
// ──────────────────────────────────────────────

export async function getStats() {
  try {
    const [serviceCount, totalIncidents, activeIncidents, resolvedIncidents] = await Promise.all([
      prisma.service.count(),
      prisma.incident.count(),
      prisma.incident.count({ where: { status: { not: 'resolved' } } }),
      prisma.incident.count({ where: { status: 'resolved' } }),
    ]);

    return { serviceCount, totalIncidents, activeIncidents, resolvedIncidents };
  } catch (err) {
    logger.error('Failed in getStats', { error: err instanceof Error ? err.message : 'Unknown error' });
    throw new Error(err instanceof Error ? err.message : 'Operation failed');
  }
}
