import type { AppRole } from './tehsa';
export function canManage(status: string, roles: readonly AppRole[]) { return status === 'approved' && roles.some(role => role === 'admin' || role === 'super_admin'); }
export function canChangeRoles(status: string, roles: readonly AppRole[]) { return status === 'approved' && roles.includes('super_admin'); }
export function canInteract(status: string) { return status === 'approved'; }
export function pageNumber(value: unknown) { const number = Number(value); return Number.isFinite(number) ? Math.max(1, Math.floor(number)) : 1; }
