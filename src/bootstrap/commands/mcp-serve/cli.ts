import { withSdkOptions } from '../../args/command-options';
import { command } from '../../cli/contract';
import { TInvestNodeSDK } from '../../t-invest-node-sdk';
import { runSdkCommand } from '../sdk-command-lifecycle';

export const mcpServeCommand = command.define({
  path: ['mcp', 'serve'] as const,
  options: withSdkOptions(),
  async handle({ options }) {
    const { serveTInvestMcp } = await import('./server.js');

    await runSdkCommand(options, (config) => new TInvestNodeSDK(config), serveTInvestMcp);

    return undefined;
  }
});
