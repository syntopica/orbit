// Preloaded into the spawned server. Its stdin is a pipe held by the parent, so
// it closes however the parent dies, and the server does not outlive it.
process.stdin.on('close', () => process.kill(process.pid, 'SIGTERM')).resume()
process.stdin.unref()
