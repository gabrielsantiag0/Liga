export const tools = [
  {
    name: 'calculate_quote',
    description: 'Calculate vehicle insurance quote with all 26 business rules',
    inputSchema: {
      type: 'object',
      properties: {
        data: {
          type: 'string',
          description: 'Quote date (YYYY-MM-DD)',
        },
        base: {
          type: 'string',
          description: 'Sales team base',
        },
        uf: {
          type: 'string',
          description: 'Vehicle circulation state (sigla)',
        },
        tipo: {
          type: 'string',
          enum: ['carro', 'moto', 'caminhao'],
          description: 'Vehicle type',
        },
        marca: {
          type: 'string',
          description: 'Vehicle brand',
        },
        modelo: {
          type: 'string',
          description: 'Vehicle model',
        },
        ano_modelo: {
          type: 'number',
          description: 'Model year',
        },
        valor_fipe_centavos: {
          type: 'number',
          description: 'FIPE value in cents',
        },
        plano: {
          type: 'string',
          description: 'Selected plan (optional)',
        },
        cupom_pct: {
          type: 'number',
          description: 'Coupon discount percentage (optional)',
        },
      },
      required: [
        'data',
        'base',
        'uf',
        'tipo',
        'marca',
        'modelo',
        'ano_modelo',
        'valor_fipe_centavos',
      ],
    },
  },
  {
    name: 'get_rule',
    description: 'Get description of a specific business rule',
    inputSchema: {
      type: 'object',
      properties: {
        rule_id: {
          type: 'string',
          description: 'Rule ID (R1-R26)',
        },
      },
      required: ['rule_id'],
    },
  },
  {
    name: 'get_applicable_rules',
    description: 'Find applicable rules for a given context using semantic search',
    inputSchema: {
      type: 'object',
      properties: {
        context: {
          type: 'string',
          description: 'Context to find applicable rules',
        },
      },
      required: ['context'],
    },
  },
  {
    name: 'validate_input',
    description: 'Validate quote inputs',
    inputSchema: {
      type: 'object',
      properties: {
        data: { type: 'string' },
        base: { type: 'string' },
        uf: { type: 'string' },
        tipo: { type: 'string' },
        marca: { type: 'string' },
        modelo: { type: 'string' },
        ano_modelo: { type: 'number' },
        valor_fipe_centavos: { type: 'number' },
      },
    },
  },
];
