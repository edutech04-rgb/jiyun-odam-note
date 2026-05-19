type Level = 'info' | 'warn' | 'error' | 'debug';

function emit(level: Level, msg: string, meta?: unknown) {
  const time = new Date().toISOString();
  const line = `[${time}] [${level.toUpperCase()}] ${msg}`;
  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(line, meta ?? '');
  } else if (level === 'warn') {
    // eslint-disable-next-line no-console
    console.warn(line, meta ?? '');
  } else {
    // eslint-disable-next-line no-console
    console.log(line, meta ?? '');
  }
}

export const logger = {
  info: (m: string, meta?: unknown) => emit('info', m, meta),
  warn: (m: string, meta?: unknown) => emit('warn', m, meta),
  error: (m: string, meta?: unknown) => emit('error', m, meta),
  debug: (m: string, meta?: unknown) => emit('debug', m, meta),
};
