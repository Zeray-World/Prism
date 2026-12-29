// Loaded only in the desktop origin. The secret never appears in an HTTP URL.
const isDesk = true;
let sessionKey = location.hash.slice(1);
try {
  if (sessionKey) sessionStorage.setItem('prism.session', sessionKey);
  else sessionKey = sessionStorage.getItem('prism.session');
} catch {}
history.replaceState(null, '', location.pathname + location.search);
async function localAPI(path) {
  const res = await fetch('/' + path, {
    method: 'POST',
    headers: { 'X-Prism': sessionKey || '' },
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok)
    throw Error(res.status === 403 ? '本地会话无效。请使用程序窗口中的完整链接重新打开。' : '请求失败');
  return res.json();
}
function collect() {
  return localAPI('scan');
}
function lookup() {
  return localAPI('network');
}
