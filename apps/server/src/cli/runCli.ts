import packageJson from '../../package.json' with { type: 'json' }
import type { CliIo } from '../types/CliIo'
import { doctorCommand } from './commands/doctorCommand'
import { pairCommand } from './commands/pairCommand'
import { serveCommand } from './commands/serveCommand'
import { sessionsCommand } from './commands/sessionsCommand'
import { tokenCommand } from './commands/tokenCommand'
import { watchCommand } from './commands/watchCommand'

export const runCli = async (
  argv: readonly string[],
  io: CliIo,
): Promise<number> => {
  const commands: Record<
    string,
    (args: readonly string[], io: CliIo) => Promise<number>
  > = {
    serve: serveCommand,
    token: tokenCommand,
    pair: pairCommand,
    sessions: sessionsCommand,
    doctor: doctorCommand,
    watch: watchCommand,
  }
  // Answered before dispatch: `serve --help` must not start a server.
  if (argv.some((arg) => arg === '--version' || arg === '-v')) {
    io.out(packageJson.version)
    return 0
  }
  const usage =
    'usage: orbit serve [--print-plist] | token create | pair | sessions list|revoke <prefix> | doctor | watch [--print-plist] | --help | --version'
  if (argv.some((arg) => arg === '--help' || arg === '-h')) {
    io.out(usage)
    return 0
  }
  const command = Object.hasOwn(commands, argv[0] ?? '')
    ? commands[argv[0] ?? '']
    : undefined
  if (command === undefined) {
    io.err(usage)
    return 2
  }
  return command(argv.slice(1), io)
}
