/**
 * Предоставляет операции чтения SDK как инструменты MCP поверх stdio.
 */

import { fromJsonSchema, McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import { serveStdio, StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { cliName, cliVersion } from '../../cli/version';
import type { TInvestNodeSDK } from '../../t-invest-node-sdk';

const readOnlyAnnotations = { readOnlyHint: true };
const identifierSchema = { type: 'string', pattern: '\\S' } as const;

export async function serveTInvestMcp(sdk: TInvestNodeSDK): Promise<void> {
  const transport = new StdioServerTransport();
  const connection = serveStdio(() => createServer(sdk), {
    transport,
    onerror(error) {
      console.error(error.message);
    }
  });

  try {
    await new Promise<void>((resolve) => {
      // Сохраняем обработчик serveStdio, который закрывает экземпляр MCP.
      const onclose = transport.onclose;

      transport.onclose = () => {
        resolve();
        onclose?.();
      };
    });
  }
  finally {
    await connection.close();
  }
}

function createServer(sdk: TInvestNodeSDK): McpServer {
  const server = new McpServer({ name: cliName, version: cliVersion });

  server.registerTool(
    'list_accounts',
    {
      description: 'List the T-Invest accounts accessible to the configured token.',
      inputSchema: fromJsonSchema({
        type: 'object',
        properties: {},
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async (_args, { mcpReq: { signal } }) => {
      const response = await sdk.users.getAccounts({}, { signal });

      return asToolResult({ ...response });
    }
  );

  server.registerTool(
    'get_last_prices',
    {
      description: 'Get the most recent trade prices for one or more instruments.',
      inputSchema: fromJsonSchema<{ instrumentIds: string[] }>({
        type: 'object',
        properties: {
          instrumentIds: {
            type: 'array',
            description: 'Instrument UIDs, FIGIs, or identifiers in ticker_classCode format.',
            minItems: 1,
            items: identifierSchema
          }
        },
        required: ['instrumentIds'],
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async ({ instrumentIds }, { mcpReq: { signal } }) => {
      const response = await sdk.marketData.getLastPrices({
        instrumentId: instrumentIds.map((id) => id.trim())
      }, { signal });

      return asToolResult({ ...response });
    }
  );

  server.registerTool(
    'get_portfolio',
    {
      description: 'Get position details and portfolio totals for a T-Invest account.',
      inputSchema: fromJsonSchema<{ accountId: string }>({
        type: 'object',
        properties: { accountId: identifierSchema },
        required: ['accountId'],
        additionalProperties: false
      }),
      annotations: readOnlyAnnotations
    },
    async ({ accountId }, { mcpReq: { signal } }) => {
      const response = await sdk.operations.getPortfolio({ accountId: accountId.trim() }, { signal });

      return asToolResult({ ...response });
    }
  );

  return server;
}

function asToolResult(data: Record<string, unknown>): CallToolResult {
  return {
    structuredContent: data,
    content: [{ type: 'text', text: JSON.stringify(data) }]
  };
}
