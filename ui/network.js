const providerURL = 'https://ipquery.io/developers/api';
let net = null,
  checking = false,
  networkError = false;
function regionName(code) {
  if (!code) return '未提供地区';
  if (code === 'CN') return '中国大陆';
  try {
    return new Intl.DisplayNames(['zh-Hans'], { type: 'region' }).of(code) || code;
  } catch {
    return code;
  }
}
function parseNetwork(raw) {
  const str = (v) => (typeof v === 'string' ? v.trim().slice(0, 150) : '');
  const ip = str(raw?.ip);
  if (!/^[a-f0-9:.]+$/i.test(ip) || !/[.:]/.test(ip)) throw Error('invalid ip');
  const code = str(raw.location?.country_code).toUpperCase(),
    isp = raw.isp || {},
    risk = raw.risk || {};
  const meta = {
    ip,
    code: /^[A-Z]{2}$/.test(code) ? code : '',
    asn: str(isp.asn),
    org: str(isp.org),
    isp: str(isp.isp),
    flags: {},
    time: new Date().toISOString(),
  };
  for (const k of ['vpn', 'tor', 'proxy', 'mobile', 'datacenter'])
    meta.flags[k] = typeof risk['is_' + k] === 'boolean' ? risk['is_' + k] : null;
  return { ...meta, ...ipType(meta) };
}
function ipType({ flags, org, isp }) {
  const names = org + ' ' + isp;
  const home = /residential|home broadband|\bftth\b|家庭宽带|家用宽带/i.test(names);
  const business =
    /business (broadband|internet)|enterprise network|企业专线|企业宽带|corporate network/i.test(names);
  if (flags.datacenter === true)
    return {
      type: '可能为机房出口',
      reason: 'IPQuery 的 is_datacenter 为 true。分类基于地址段，无法判断实际设备用途。',
    };
  if (flags.mobile === true)
    return { type: '可能为移动网络', reason: 'IPQuery 的 is_mobile 为 true，移动网络也可能共享地址。' };
  if (home !== business)
    return {
      type: home ? '可能为住宅宽带' : '可能为企业网络',
      reason:
        '运营商或组织名称含' +
        (home ? '家庭宽带或 FTTH' : '企业网络') +
        '字样，属于弱线索，不能证明用户类型。',
    };
  return {
    type: '类型未确定',
    reason:
      '缺少可区分住宅、机房与企业网络的证据。普通运营商可能同时服务家庭和企业，未命中机房标记也不能证明是住宅 IP。',
  };
}
function publicIP() {
  return mask ? '••••••••' : net.ip;
}
function flagText(v) {
  return v === true ? '命中标记' : v === false ? '未命中' : '未提供';
}
function netButton() {
  return `<button class="btn netbtn" data-net ${checking ? 'disabled' : ''}>${ico(checking ? 'refresh-cw' : net ? 'arrow-right' : 'radar')}${checking ? '正在查询…' : net ? '查看网络分析' : networkError ? '重新联网检测' : '联网检测'}</button>`;
}
function showNetwork() {
  $('netstate').textContent = checking
    ? '查询中'
    : networkError
      ? '查询失败'
      : net
        ? '已查询'
        : '未检测';
  $('network').innerHTML =
    `<div class="netcopy">${net ? `<strong>${esc(publicIP())} · ${esc(regionName(net.code))}</strong><br>${esc([net.asn, net.isp || net.org, net.type].filter(Boolean).join(' · '))}` : networkError ? '暂时无法获取公网信息。请稍后重试，或检查网络连接。' : '查看网站可能看到的 IP 和地区，<br>了解网络归属与代理、VPN 线索。'}</div>${netButton()}`;
}
function consent() {
  dialog(
    '确认联网检测',
    `<p>仅在确认后，${isDesk ? '桌面程序' : '当前网页'}会直接向 <b>api.ipquery.io</b> 发起一次 HTTPS 查询，获取这次连接对外显示的 IP 地址和地区。</p>
 <p>对方会看到出口 IP、请求时间与常规请求头${isDesk ? '' : '（如浏览器标识、语言和可能的本地来源）'}。不会附带本机检测报告、文件、账户信息或指纹摘要。第三方可能记录请求。</p>
 <p>查询结果可能与访问其他网站时不同。关闭结果弹窗后，数据仍可用于当前页面的平台分析。</p>
 <p>${external('IPQuery 接口说明', providerURL)}</p>`,
    '确认查询',
    runNetwork,
  );
}
async function runNetwork() {
  checking = true;
  networkError = false;
  net = null;
  renderNetwork();
  try {
    net = parseNetwork(await lookup());
  } catch {
    networkError = true;
  }
  checking = false;
  renderNetwork();
  if ($('modal').open || comparison.open) return;
  if (net) networkDetails();
  else
    dialog(
      '暂时无法查询',
      '<p>IPQuery 没有返回有效结果。可能是网络超时、访问受限、服务限流或浏览器策略导致。本次未取得公网数据，不会据此推断所在地区。</p>',
      '知道了',
    );
}
function renderNetwork() {
  showNetwork();
  if (platform) renderPlatform();
}
function networkDetails() {
  if (!net) return;
  const f = net.flags;
  const rows = [
    [
      '公网出口 IP',
      publicIP(),
      '接口观测',
      '这是对方在本次' +
        (isDesk ? '桌面 HTTP 客户端' : '浏览器') +
        '请求中看到的地址。不同目标、代理配置及 IPv4 / IPv6 路由可能产生不同出口。',
    ],
    [
      '出口地区',
      regionName(net.code),
      '数据库估计',
      'IP 地理库按地址映射，可能存在跨境出口、地址迁移或更新滞后。',
    ],
    ['运营商', net.isp, '数据归属', 'IPQuery 的 ISP 字段，可能是地址持有者或上游，而非签约运营商。'],
    [
      '网络编号（ASN）',
      net.asn,
      '数据归属',
      '不同网络用这个编号互相识别。它能帮助查到管理网络的组织，无法确认个人身份。',
    ],
    ['所属组织', net.org, '数据归属', '由 IPQuery 返回的网络组织名，不能证明你是该组织成员。'],
    ['IP 类型', net.type, '合理推测', net.reason],
    ...[
      ['datacenter', '数据中心'],
      ['mobile', '移动网络'],
      ['vpn', 'VPN'],
      ['proxy', '代理'],
      ['tor', 'Tor'],
    ].map(([key, label]) => [
      label,
      flagText(f[key]),
      '数据库标记',
      'IPQuery · is_' +
        key +
        '。' +
        (f[key] == null
          ? '本次未提供该字段。'
          : '标记依赖服务商数据库，存在误判与漏判，无法确认当前连接状态。'),
    ]),
  ];
  dialog(
    '公网环境分析',
    `<p>${isDesk ? '桌面应用' : '浏览器网页'} · ${new Date(net.time).toLocaleTimeString('zh-CN')} · ${external('IPQuery', providerURL)}</p><p>${net.code ? 'IPQuery 把这次连接归到了<b>' + esc(regionName(net.code)) + '</b>，这只能说明网络出口的大致位置。' : '本次无法判断出口地区。'}代理和 VPN 标记可能有误，不能证明你是否正在使用这些服务。</p>${rows.map(([key, value, tag, reason]) => `<div class="result"><div><b>${key}</b><span class="tag">${tag}</span></div><strong>${esc(value || '未提供')}</strong><p>${reason}</p></div>`).join('')}`,
    '重新查询',
    consent,
    '清除结果',
    () => {
      net = null;
      renderNetwork();
      toast('公网结果已清除');
    },
  );
}
