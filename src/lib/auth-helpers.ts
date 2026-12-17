import { User } from '@supabase/supabase-js';

export type UserRole = 'admin' | 'gerente' | 'vendedor';

export function getUserRole(user: User | null): UserRole {
  return (user?.user_metadata?.role as UserRole) || 'vendedor';
}

export function canViewAllNegociacoes(user: User | null): boolean {
  const role = getUserRole(user);
  return role === 'admin' || role === 'gerente';
}

export function canManageUsers(user: User | null): boolean {
  const role = getUserRole(user);
  return role === 'admin' || role === 'gerente';
}

export function canViewReports(user: User | null): boolean {
  const role = getUserRole(user);
  return role === 'admin' || role === 'gerente';
}
