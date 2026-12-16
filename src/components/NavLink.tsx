'use client';

import Link from 'next/link';

interface NavLinkProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  allowedRoles?: string[];
  userRole?: string;
  onClick?: () => void;
}

export default function NavLink({
  href,
  icon,
  label,
  allowedRoles,
  userRole,
  onClick,
}: NavLinkProps) {
  // Se não definiu roles permitidas, mostra para todos
  if (allowedRoles && !allowedRoles.includes(userRole || '')) {
    return null;
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2 rounded-lg text-slate-300 hover:bg-orange-500/20 hover:text-orange-400 transition"
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
