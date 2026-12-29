const $ = (id) => document.getElementById(id);
const ico = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const states = { r: '直接可读', a: '需额外授权', x: '无法获取' };
let groups = [],
  mask = true,
  busy = false,
  scanned = '',
  platform = '',
  toastTimer;
const opened = new Set();
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), 2400);
}
function dialog(title, html, action = '', accept = null, cancel = '取消', onCancel = null) {
  if ($('modal').open) $('modal').close();
  $('modalTitle').textContent = title;
  $('dialogBody').innerHTML = html;
  $('dialogButtons').innerHTML =
    `${accept ? `<button id="cancel" class="btn">${cancel}</button>` : ''}<button id="accept" class="btn solid">${action || '知道了'}</button>`;
  $('accept').onclick = () => {
    $('modal').close();
    accept?.();
  };
  if (accept)
    $('cancel').onclick = () => {
      $('modal').close();
      onCancel?.();
    };
  $('modal').showModal();
  $('dialogBody').scrollTop = 0;
}
function guide() {
  dialog(
    '检测边界',
    `<p>${isDesk ? '桌面应用使用本机程序的当前权限。程序只监听本机回环地址，不要求管理员权限。目录检查不读取私人文件内容。' : '本页只使用网页 API。授权结果仅对应当前页面来源，其他站点的授权可能不同。本地文件与 HTTPS 站点可用的接口也可能不同。'}</p>
 <div class="result"><b>直接可读</b><p>当前环境可直接获得的值或已经授予的能力。接口可能提供估计值、取整值或虚拟信息。</p></div>
 <div class="result"><b>需额外授权</b><p>通常需要用户操作、权限提示或系统授权。未发起申请，也未使用这些能力。</p></div>
 <div class="result"><b>无法获取</b><p>包括明确受限、接口不支持、路径不存在和无法验证的项目。展开查看每一项的具体原因。</p></div>
 <p>数量按检测项统计，两种模式的统计粒度不同，不能直接比较风险等级。公网检测不计入概览，不会随重新检测自动联网。隐私遮罩隐藏部分标识，硬件组合等信息仍可能有辨识度。</p>
 <p>点击官方资料会在新标签页打开第三方网站。切换模式会重置检测，关闭本页后不保留报告。</p>`,
  );
}
function switchTo(wantsDesk) {
  if (wantsDesk === isDesk) return;
  if (!/^http:\/\/127\.0\.0\.1:\d+\/$/.test(otherOrigin)) {
    dialog(
      '启动桌面检测',
      '<p>当前打开的是独立网页。为了保护本机数据，它不能直接访问操作系统。</p><p>请从 Prism 下载器保存桌面版压缩包，解压后启动 Prism。在程序自动打开的窗口中，即可切换两种检测模式。</p>',
    );
    return;
  }
  location.assign(otherOrigin + (platform ? '?platform=' + platform : ''));
}
function route() {
  let name = new URLSearchParams(location.search).get('platform');
  platform = Object.hasOwn(services, name) ? name : '';
  $('overview').classList.toggle('active', !platform);
  $('analyze').classList.toggle('active', !!platform);
  $('home').hidden = !!platform;
  $('platform').hidden = !platform;
  if (platform) renderPlatform();
  document.title =
    'Prism · ' +
    (platform ? services[platform].name + ' 平台视角' : '环境检测') +
    ' · ' +
    (isDesk ? '桌面应用' : '浏览器网页');
}
function statusTag(s) {
  return `<span class="state ${s}"><i></i>${states[s]}</span>`;
}
function metrics() {
  const items = groups.flatMap((g) => g.items);
  $('metrics').innerHTML = Object.entries(states)
    .map(
      ([s, label]) =>
        `<button data-state="${s}" class="metric ${s}" title="筛选${label}"><strong>${busy ? '–' : items.filter((x) => x.state === s).length}</strong>${statusTag(s)}</button>`,
    )
    .join('');
  $('status').textContent = busy ? '检测中' : scanned ? '检测完成' : '检测失败';
  $('status').classList.toggle('wait', busy || !scanned);
  $('stamp').textContent = busy
    ? '正在读取本地环境…'
    : scanned
      ? '上次检测  ' + new Date(scanned).toLocaleTimeString('zh-CN', { hour12: false })
      : '本次检测未完成';
}
function renderGroups() {
  $('groups').classList.toggle('plain', !technical);
  plainOverview();
  const search = $('query').value.trim().toLowerCase(),
    filter = $('filter').value,
    filtering = !!search || filter !== 'all';
  const items = groups.flatMap((g) => g.items);
  let count = 0;
  const content = groups
    .map((g) => {
      const matches = g.items.filter(
        (i) =>
          (filter === 'all' || i.state === filter) &&
          (!search ||
            [g.title, i.label, i.detail, easyDetail(g, i), mask && i.private ? '' : i.value].some((v) =>
              v.toLowerCase().includes(search),
            )),
      );
      if (!matches.length) return '';
      count += matches.length;
      const open = filtering || opened.has(g.id);
      const bar = Object.keys(states)
        .map((s) => {
          const n = matches.filter((i) => i.state === s).length;
          return n ? `<i class="${s}" style="flex:${n}" title="${states[s]} ${n}"></i>` : '';
        })
        .join('');
      return `<details class="panel group" data-group="${g.id}" ${open ? 'open' : ''}>
   <summary><span class="category">${ico(g.icon)}<b>${esc(g.title)}</b></span>
    <span class="summary">${esc(technical ? g.summary : plainSummary(g))}</span>
    <span class="group-meta"><span class="distribution">${bar}</span><span class="count">${matches.length} 项</span>${ico('chevron-down')}</span></summary>
   <div class="items">${matches.map((i) => rowHTML(g, i)).join('')}</div>
  </details>`;
    })
    .join('');
  $('total').textContent = filtering ? `${count} / ${items.length} 项` : `共 ${items.length} 项`;
  $('groups').innerHTML =
    content ||
    (busy
      ? '<div class="empty">正在检测…</div>'
      : filtering
        ? '<div class="empty">没有匹配的检测项 <button data-reset>清除筛选</button></div>'
        : '');
  $('groups')
    .querySelectorAll('details')
    .forEach((el) => {
      el.ontoggle = () => {
        if (!filtering && el.isConnected) {
          if (el.open) opened.add(el.dataset.group);
          else opened.delete(el.dataset.group);
        }
      };
    });
}
async function start() {
  if (busy) return;
  busy = true;
  $('scan').disabled = true;
  $('export').disabled = true;
  $('error').hidden = true;
  document.body.classList.add('busy');
  metrics();
  if (!groups.length) renderGroups();
  try {
    const [result] = await Promise.all([collect(), new Promise((r) => setTimeout(r, 340))]);
    groups = result;
    scanned = new Date().toISOString();
  } catch (e) {
    groups = [];
    scanned = '';
    $('error').hidden = false;
    $('error').textContent = isDesk
      ? e.message.includes('会话')
        ? e.message
        : '无法连接本地程序。请确认 Prism 正在运行，并从程序窗口重新打开页面。'
      : '当前浏览器未完成检测。请尝试使用新版浏览器。';
  }
  busy = false;
  $('scan').disabled = false;
  $('export').disabled = !groups.length;
  document.body.classList.remove('busy');
  metrics();
  renderGroups();
  renderNetwork();
}
function exportReport() {
  const confirmedNetwork = net ? { ...net, ip: publicIP() } : null;
  dialog(
    '导出本地报告',
    `<p>保存${isDesk ? '桌面应用' : '浏览器网页'}模式的全部检测项${confirmedNetwork ? '和本次公网查询结果' : ''}，格式为 JSON。平台政策及解读不写入检测结果。</p><p>${mask ? '隐私遮罩已开启。报告将移除部分标识值，硬件、时区和语言等组合仍可能识别设备。' : '隐私遮罩已关闭。导出结果可能包含完整网络地址、设备标识或指纹摘要，请谨慎分享。'}</p>`,
    '保存报告',
    () => {
      const report = {
        mode: isDesk ? '桌面应用' : '浏览器网页',
        scanned,
        masked: mask,
        states,
        groups: groups.map((g) => ({
          ...g,
          items: g.items.map((i) => ({ ...i, value: mask && i.private ? '[已隐藏]' : i.value })),
        })),
        network: confirmedNetwork
          ? {
              ...confirmedNetwork,
              provider: 'IPQuery',
              note: '只有出口 IP 为查询接口观测值。归属与信号为数据库估计或推测，不能确认用户所在地或 VPN 使用。',
            }
          : null,
      };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
      );
      a.download =
        'Prism-' + (isDesk ? 'desktop' : 'browser') + '-' + scanned.replace(/[:.]/g, '-') + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 15000);
    },
  );
}
$('desk').classList.toggle('selected', isDesk);
$('web').classList.toggle('selected', !isDesk);
$('desk').setAttribute('aria-pressed', String(isDesk));
$('web').setAttribute('aria-pressed', String(!isDesk));
$('desk').onclick = () => switchTo(true);
$('web').onclick = () => switchTo(false);
$('art').innerHTML = drawPrint();
$('raw').onclick = () => {
  technical = !technical;
  $('raw').setAttribute('aria-checked', String(technical));
  $('raw').textContent = technical ? '切回通俗解释' : '显示技术细节';
  renderGroups();
};
$('scan').onclick = start;
$('export').onclick = exportReport;
$('query').oninput = renderGroups;
$('filter').onchange = renderGroups;
$('help').onclick = $('boundary').onclick = guide;
$('mask').onclick = () => {
  mask = !mask;
  $('mask').setAttribute('aria-checked', String(mask));
  $('mask')
    .querySelector('use')
    .setAttribute('href', mask ? '#i-eye-off' : '#i-eye');
  renderGroups();
  renderNetwork();
  toast(mask ? '已遮罩部分标识' : '已显示完整检测值');
};
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !$('modal').open &&
    !comparison.open &&
    !platform &&
    document.activeElement !== $('query')
  ) {
    e.preventDefault();
    $('query').focus();
  }
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-dismiss]')) $('modal').close();
  if (e.target.closest('[data-net]')) net ? networkDetails() : consent();
  const state = e.target.closest('[data-state]')?.dataset.state;
  if (state || e.target.closest('[data-reset]')) {
    $('filter').value = state && $('filter').value !== state ? state : 'all';
    $('query').value = '';
    renderGroups();
    document.querySelector('.heading').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  const link = e.target.closest('a[href^="?"]');
  if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    const target = link.getAttribute('href');
    const dest = location.pathname + (target === '?' ? '' : target);
    try {
      history.pushState(null, '', dest);
    } catch {
      location.assign(dest);
      return;
    }
    route();
    window.scrollTo(0, 0);
  }
});
window.addEventListener('popstate', route);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload();
});
route();
showNetwork();

if (isDesk && new URLSearchParams(location.search).get('compare') === 'web') {
  preference = 'web';
  history.replaceState(null, '', location.pathname);
  comparison.addEventListener(
    'close',
    () => location.replace(otherOrigin + (platform ? '?platform=' + platform : '')),
    { once: true },
  );
  regionForm();
} else start();
if (!isDesk && paired) $('compare').title = '打开双模式检测，桌面程序与网页分别检测';
