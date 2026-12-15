import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type {
  CallToolRequest,
  ListToolsRequest,
} from '@modelcontextprotocol/sdk/types.js';
import {
  toolCalculateQuote,
  toolGetRule,
  toolGetApplicableRules,
  toolValidateInput,
} from '../tools/index.js';
import { tools } from '../mcp/tools.js';

const server = new Server({
  name: 'liga-quotacao-mcp',
  version: '1.0.0',
});

server.setRequestHandler('tools/list' as any, async () => ({
  tools: tools,
}));

server.setRequestHandler('tools/call' as any, async (request: any) => {
  const { name, arguments: args } = request;

  try {
    let result: unknown;

    switch (name) {
      case 'calculate_quote':
        result = await toolCalculateQuote(args as any);
        break;
      case 'get_rule':
        result = toolGetRule(args.rule_id as string);
        break;
      case 'get_applicable_rules':
        result = toolGetApplicableRules(args.context as string);
        break;
      case 'validate_input':
        result = toolValidateInput(args as any);
        break;
      default:
        throw new Error(`Ferramenta desconhecida: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Erro ao executar ferramenta: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

export async function startMCPServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log('MCP Server iniciado');
}
