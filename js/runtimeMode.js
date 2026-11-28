const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function isLocalDevelopmentHost(hostname) {
  return LOCAL_HOSTS.has(String(hostname).toLowerCase());
}

// O sinalizador sozinho nunca abre acesso: o hostname precisa ser loopback/local.
export function shouldUseLocalVisitor(hostname, search) {
  if (!isLocalDevelopmentHost(hostname)) return false;
  return new URLSearchParams(search).get('guest') === '1';
}
