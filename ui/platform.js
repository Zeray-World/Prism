const services = {
  claude: {
    name: 'Claude',
    logo: 'claude',
    color: '#dd8460',
    policy:
      'Anthropic 的地区政策适用于 Claude.ai。中国大陆未列入支持名单。政策还涉及实际使用地点、组织注册地和控制关系，列名国家的属地另有说明。',
    ip: 'Anthropic 披露会收集 IP 及由此得到的设备位置信息。',
    zone: 'Anthropic 披露会收集时区设置。',
    carrier: '隐私政策列出网络运营商及 ISP，未说明 ASN 如何参与准入判断。',
    account:
      '组织的注册地、总部或控制关系可能适用公开限制。无法核实个人账户记录、组织归属或平台认定的地区。',
    sources: [
      ['Anthropic 地区支持政策', 'https://www.anthropic.com/legal/supported-regions'],
      ['Anthropic 隐私政策', 'https://www.anthropic.com/legal/privacy'],
    ],
  },
  gemini: {
    name: 'Gemini',
    logo: 'googlegemini',
    color: '#81acff',
    policy:
      'Gemini 网页版在中国大陆标注「仅限 Workspace」。这不表示所有 Workspace 账户都可使用。中文属于支持语言，语言支持与地区开放是两个条件。移动版另有名单。',
    ip: 'Google 说明 Gemini 可根据 IP 或 Google 账户中的家庭、工作地址取得大致位置，用于提供相关回答。',
    zone: '网页可以获取时区，未见官方说明它决定 Gemini 的地区准入。',
    carrier: 'ASN 是管理网络的组织所用的网络编号。未见官方把某类编号直接列为限制条件。',
    account:
      'Google 公开说明了账户关联地区与创建位置、通常使用地区的关系。账户地区与家庭地址是不同信息，本页无法读取，也不能确定其准入用途。',
    sources: [
      ['Gemini 网页版可用地区', 'https://support.google.com/gemini/answer/13575153?hl=zh-Hans'],
      ['Gemini 应用隐私中心', 'https://support.google.com/gemini/answer/13594961?hl=zh-Hans'],
      ['Google 账户关联地区', 'https://policies.google.com/faq?hl=zh-CN'],
    ],
  },
  chatgpt: {
    name: 'ChatGPT',
    logo: 'openai',
    color: '#76dac1',
    policy:
      'OpenAI 的 ChatGPT 支持名单未列出中国大陆。官方说明，从名单以外地区访问或提供服务可能导致账户被封锁或暂停，也提到在支持地区出现地区错误提示的情况。',
    ip: 'OpenAI 披露会通过 IP 等信息判断设备访问服务的大致地区，用于安全及改善体验。',
    zone: 'OpenAI 在使用数据中列出了时区和国家信息。',
    carrier: '网络归属可以解释 IP 登记信息，未见官方公开 ASN 与准入结果的对应关系。',
    account:
      '隐私政策提及账户和使用数据，但这些资料如何与当前 IP 组合并未公开。本地无法核实平台保存的账户地区或登录记录。',
    sources: [
      ['ChatGPT 支持地区', 'https://help.openai.com/en/articles/7947663-chatgpt-supported-countries'],
      ['OpenAI 隐私政策', 'https://openai.com/policies/privacy-policy/'],
    ],
  },
};
function external(label, url) {
  return `<a href="${url}" rel="noreferrer noopener" target="_blank">${esc(label)} ${ico('arrow-up-right')}</a>`;
}
function matchRegion(platform, code) {
  const svc = services[platform];
  if (!code)
    return [
      '尚未比对出口地区',
      '想知道网站可能把你认作从哪里访问？点击“联网检测”，把这次连接显示的地区与官方名单对照。语言和时区只能作参考。',
    ];
  const listed = regions[platform].split(' ').includes(code);
  const place = regionName(code);
  if (code === 'CN' && platform === 'gemini')
    return [
      '中国大陆 · 仅限 Workspace',
      '出口被 IPQuery 归入中国大陆。官方列表对该地区标注了账户类型限制，当前账户资格未知。',
    ];
  if (code === 'UA' && platform !== 'gemini')
    return [
      place + ' · 有地区例外',
      '名单包含地区例外。仅凭国家代码无法判断具体适用范围，请查看官方原文。',
    ];
  if (listed)
    return [
      place + ' · 名单中已列出',
      svc.name +
        ' 的名单包含本次查询的 IP 归属地区。平台使用的地址库、访问出口、账户资格和实际所在地仍可能不同。',
    ];
  return [
    place + ' · 名单中未单独列出',
    '若平台也将本次访问归入此地区，可能存在地区限制。请核对官方原文中的适用范围和属地例外，不能仅凭 IP 判定。',
  ];
}
function detected(id, label) {
  const item = groups.find((g) => g.id === id)?.items.find((i) => i.label === label);
  return item?.state === 'r' ? item.value : '';
}
function renderPlatform() {
  const svc = services[platform],
    [headline, summary] = matchRegion(platform, net?.code);
  const lang = detected('locale', isDesk ? '系统区域设置' : '首选语言');
  const zone = [detected('locale', '时区名称'), detected('locale', 'UTC 偏移')]
    .filter(Boolean)
    .join(' · ');
  const mainland = net?.code === 'CN';
  const langNote = !lang
    ? '当前没有可核实的语言值。'
    : /^zh[-_](?:hans|cn)/i.test(lang)
      ? '当前中文偏好与中国大陆常见设置相符，但海外用户也可能使用。'
      : '当前语言偏好无法用来确认或排除中国大陆。';
  const zoneNote = zone.includes('UTC+08:00')
    ? '当前 UTC+08:00 与中国大陆常用时间一致，新加坡等地也使用相同偏移。'
    : '时区受旅行、远程桌面和手动设置影响，无法单独判断地区。';
  const ipNote = mainland
    ? '本次出口映射到中国大陆。若平台看到相同出口并采用相同归属，可能出现地区限制。'
    : net?.code
      ? '本次出口未映射到中国大陆，但平台的地址库与实际请求路径可能不同。'
      : '未核实出口归属。';
  const signals = [
    [
      '出口 IP 与地区',
      net ? publicIP() + ' · ' + regionName(net.code) : '未联网查询',
      '已公开',
      svc.ip + ipNote,
    ],
    [
      '运营商与网络编号（ASN）',
      net ? [net.isp || net.org, net.asn, net.type].filter(Boolean).join(' · ') : '未联网查询',
      '合理推测',
      svc.carrier + ' 注册地、机房与用户所在地可能不一致。',
    ],
    [
      '代理与 VPN',
      net ? '代理' + flagText(net.flags.proxy) + ' · VPN ' + flagText(net.flags.vpn) : '未联网查询',
      '合理推测',
      '共享出口可能让多地用户呈现相同地址。IPQuery 标记并非平台判断，缺少标记也不能排除中间网络。',
    ],
    [
      isDesk ? '系统区域设置' : '浏览器语言',
      lang || '未获取',
      '合理推测',
      (isDesk
        ? '系统区域设置与浏览器偏好可能不同，请切到浏览器网页查看网页值。'
        : '网页可读语言偏好，实际发送的 Accept-Language 可能经过缩减。') + langNote,
    ],
    [
      '时区设置',
      zone || '未获取',
      platform === 'gemini' ? '合理推测' : '已公开',
      svc.zone +
        ' ' +
        (isDesk ? '这里显示桌面进程的时间设置。' : '这里显示当前浏览器返回的时间设置。') +
        zoneNote,
    ],
    ['账户及关联地区', '本地不可见', '无法验证', svc.account],
    [
      '平台最终判断',
      '本地不可见',
      '无法验证',
      '本地无法读取该平台看到的请求、匹配的地址库、信号权重或限制原因。不能用本报告判定国籍、实际位置或账户能否访问。',
    ],
  ];
  if (isDesk) {
    const local = [detected('network', '隧道接口线索'), detected('network', '代理环境变量')].filter(
      Boolean,
    );
    if (local.length)
      signals.splice(3, 0, [
        '本机网络设置',
        local.join(' · '),
        '合理推测',
        '仅供本机排查。代理变量或虚拟网卡可能影响部分应用的出口，普通网页无法直接读取这些设置。NO_PROXY 是例外配置。',
      ]);
  }
  $('platform').innerHTML = `<div class="service-tabs" aria-label="选择平台">${Object.entries(services)
    .map(
      ([id, s]) =>
        `<a href="?platform=${id}" class="service ${platform === id ? 'chosen' : ''}" style="--brand:${s.color}" ${platform === id ? 'aria-current="page"' : ''}>${ico(s.logo)}${s.name}</a>`,
    )
    .join('')}</div>
 <div class="policy panel">
 <div class="policy-head"><div><div class="eyebrow">${svc.name} 网页版 · 地区支持</div><h1>${esc(headline)}</h1></div>${netButton()}</div>
 <p>${esc(summary)}</p><div class="rule"><span class="tag good">官方规则</span><p>${svc.policy}</p></div>
 <div class="sources">${svc.sources.map((s) => external(...s)).join('')}<span>资料快照 2026-12-29</span></div></div>
 <div class="heading"><h2>平台可能看到什么？</h2></div>
 <div class="panel evidence"><p>“已公开”表示官方说过会收集或使用这项信息。它对访问限制有多大影响，只有平台知道。本页不会连接或登录 ${svc.name}。</p>
 ${signals.map(([name, value, level, reason]) => `<div class="signal"><div><b>${name}</b><div>${esc(value)}</div></div><span class="tag ${level === '已公开' ? 'good' : level === '合理推测' ? 'uncertain' : ''}">${level}</span><p>${reason}</p></div>`).join('')}
 </div>
 <div class="sources tech">技术资料 ${external('IPQuery 字段', providerURL)} ${external('Navigator.language', 'https://developer.mozilla.org/zh-CN/docs/Web/API/Navigator/language')} ${external('时区接口', 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/resolvedOptions')}</div>`;
}
