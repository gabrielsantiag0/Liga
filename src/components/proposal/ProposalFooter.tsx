'use client';

import { Phone, Mail, MessageCircle } from 'lucide-react';

interface ProposalFooterProps {
  proposta: any;
}

export default function ProposalFooter({ proposta }: ProposalFooterProps) {
  return (
    <div className="border-t-2 border-yellow-200 pt-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">📞 Entre em Contato</h2>

        <div className="bg-white border-2 border-orange-200 rounded-xl p-8 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Email */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-orange-100 rounded-lg flex-shrink-0">
                  <Mail size={24} className="text-orange-600" />
                </div>
                <h3 className="font-bold text-gray-800 text-lg">Email</h3>
              </div>
              <a href="mailto:vagas@ligaprotecaoveicular.com.br" className="text-orange-600 hover:text-orange-700 font-semibold text-base transition">
                vagas@ligaprotecaoveicular.com.br
              </a>
            </div>

            {/* Telefone */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-orange-100 rounded-lg flex-shrink-0">
                  <Phone size={24} className="text-orange-600" />
                </div>
                <h3 className="font-bold text-gray-800 text-lg">Telefone</h3>
              </div>
              <a href="tel:1130000000" className="text-gray-700 hover:text-orange-600 font-semibold text-base transition">
                (11) 3000-0000
              </a>
              <p className="text-sm text-gray-500 mt-2">Segunda a Sexta, 09h-18h</p>
            </div>

            {/* WhatsApp */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-green-100 rounded-lg flex-shrink-0">
                  <MessageCircle size={24} className="text-green-600" />
                </div>
                <h3 className="font-bold text-gray-800 text-lg">WhatsApp</h3>
              </div>
              <a
                href="https://wa.me/5511999999999?text=Olá,%20gostaria%20de%20mais%20informações%20sobre%20minha%20cotação"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition shadow-md"
              >
                <MessageCircle size={18} />
                Enviar Mensagem
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer & Validity Combined */}
      <div className="space-y-4">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 rounded-lg p-6">
          <p className="text-blue-900 font-semibold mb-3">
            ✓ Esta proposta é válida conforme as condições gerais da LIGA Proteção Veicular
          </p>
          <p className="text-blue-800 text-sm">
            Para mais informações sobre cobertura, consulte nossos <a href="#" className="font-semibold hover:underline">termos e condições</a>
          </p>
        </div>

        <div className="bg-blue-50 border-2 border-blue-400 rounded-lg p-6 text-center">
          <p className="text-blue-700 font-semibold text-lg">
            ⏰ Proposta válida até <span className="text-blue-900 font-bold">{proposta.valida_ate ? new Date(proposta.valida_ate).toLocaleDateString('pt-BR') : 'data não disponível'}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
