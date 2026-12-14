import { STATUSES } from './catalog'
import type { StatusId, ZoneId } from './types'

export const statusOf = (id: StatusId) => STATUSES.find((s) => s.id === id)!

/** The status that walking to a zone gives; the Focus Hall gives Working. */
export const statusIn = (zone: ZoneId) => STATUSES.find((s) => s.zones.includes(zone))!.id

/**
 * Gives someone a status and the zone that goes with it: the one place where either changes.
 * `zone` chooses between the Garden and the Hearth for a break; one that doesn't fit the status is ignored.
 */
export function withStatus<T extends { status: StatusId; zone: ZoneId }>(who: T, status: StatusId, zone?: ZoneId): T {
  const { zones } = statusOf(status)
  return { ...who, status, zone: zone && zones.includes(zone) ? zone : zones[0] }
}
