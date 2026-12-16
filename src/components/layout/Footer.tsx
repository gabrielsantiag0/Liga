'use client';

import { Code, Briefcase, Mail } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-t border-slate-700/50 mt-0">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          {/* Branding */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-white">🚗 LIGA Quotation</h3>
            <p className="text-sm text-slate-400">
              Sistema inteligente de cotação de seguros veiculares
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Links</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link href="/dashboard" className="text-slate-400 hover:text-orange-400 transition">
                Dashboard
              </Link>
              <Link href="/historico" className="text-slate-400 hover:text-orange-400 transition">
                Histórico
              </Link>
              <Link href="/perfil" className="text-slate-400 hover:text-orange-400 transition">
                Perfil
              </Link>
            </div>
          </div>

          {/* Developer Info */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Desenvolvedor</h4>
            <div className="space-y-2">
              <p className="text-sm text-slate-400">
                Desenvolvido por <span className="text-orange-400 font-semibold">Gabriel Santiago</span>
              </p>
              <div className="flex gap-3">
                <a
                  href="https://github.com/gabrielsantiag0"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-orange-400 transition"
                  title="GitHub"
                >
                  <Code size={18} />
                </a>
                <a
                  href="https://linkedin.com/in/gabrielmsantiago"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-orange-400 transition"
                  title="LinkedIn"
                >
                  <Briefcase size={18} />
                </a>
                <a
                  href="mailto:Gabrielleandrosantiago9@gmail.com"
                  className="text-slate-400 hover:text-orange-400 transition"
                  title="Email"
                >
                  <Mail size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-700/50 py-3"></div>

        {/* Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
          <p>
            © {currentYear} <span className="text-orange-400 font-semibold">Gabriel Santiago</span>. Todos os direitos reservados.
          </p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-orange-400 transition">
              Privacidade
            </a>
            <a href="#" className="hover:text-orange-400 transition">
              Termos
            </a>
            <a href="#" className="hover:text-orange-400 transition">
              Suporte
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
