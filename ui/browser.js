// Entire browser collector. No native bridge or requests to any local API.
const isDesk = false;
async function lookup() {
  const res = await fetch('https://api.ipquery.io/?format=json', {
    cache: 'no-store',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw Error('IPQuery HTTP ' + res.status);
  const data = await res.json();
  const ip = data?.ip;
  const valid4 = typeof ip === 'string' && /^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(ip)
    && ip.split('.').every(part => Number(part) <= 255);
  const valid6 = typeof ip === 'string' && ip.includes(':') && /^[a-f0-9:.]+$/i.test(ip)
    && read(() => new URL('http://[' + ip + ']/').hostname.startsWith('['));
  if (!valid4 && !valid6) throw Error('IPQuery 返回的 IP 地址无效');
  return data;
}
function read(fn) {
  try {
    return fn();
  } catch {
    return undefined;
  }
}
function limit(task, ms = 1400) {
  return Promise.race([
    Promise.resolve()
      .then(task)
      .catch(() => undefined),
    new Promise((done) => setTimeout(done, ms)),
  ]);
}
async function digest(data) {
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
function canvasSignature() {
  const c = document.createElement('canvas');
  c.width = 330;
  c.height = 72;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#7955f0';
  ctx.fillRect(24, 5, 202, 54);
  ctx.font = '22px serif';
  ctx.fillStyle = '#efbc53';
  ctx.fillText('Prism · 隐私 ᚠ Aa Ω 123', 8, 36);
  ctx.globalCompositeOperation = 'multiply';
  ctx.beginPath();
  ctx.arc(174, 29, 27, 0, Math.PI * 2);
  ctx.fill();
  return digest(ctx.getImageData(0, 0, c.width, c.height).data);
}
async function audioSignature() {
  const audio = new OfflineAudioContext(1, 5000, 44100);
  const osc = audio.createOscillator(),
    comp = audio.createDynamicsCompressor();
  osc.type = 'triangle';
  osc.frequency.value = 10000;
  osc.connect(comp);
  comp.connect(audio.destination);
  osc.start(0);
  const buffer = await audio.startRendering();
  return digest(buffer.getChannelData(0).slice(4500));
}
function fontSample() {
  const ctx = document.createElement('canvas').getContext('2d');
  const measure = (f) => {
    ctx.font = '60px ' + f;
    return ctx.measureText('MmWwiii中123456').width;
  };
  const names = [
    'Arial',
    'Helvetica Neue',
    'Segoe UI',
    'Microsoft YaHei',
    'PingFang SC',
    'Noto Sans CJK SC',
    'Calibri',
    'DejaVu Sans',
    'Roboto',
    'Verdana',
    'Times New Roman',
    'Courier New',
  ];
  const seen = names.filter((f) =>
    ['monospace', 'serif', 'sans-serif'].some((b) => measure('"' + f + '", ' + b) !== measure(b)),
  );
  return seen.join('、') || '样本未命中';
}
async function collect() {
  const n = navigator,
    s = screen,
    groups = [];
  const available = (x) => x !== undefined && x !== null && x !== '';
  const yes = (x) => (x == null ? null : x ? '是' : '否');
  const fmt = (n, u) => (n == null ? null : n + ' ' + u);
  const media = (q) => matchMedia('(' + q + ')').matches;
  const group = (id, title, icon, summary) => {
    const g = { id, title, icon, summary, items: [] };
    groups.push(g);
    return (label, value, detail, priv = false, state) =>
      g.items.push({
        label,
        value: available(value) ? String(value) : '未提供',
        detail,
        state: state || (available(value) ? 'r' : 'x'),
        private: priv,
      });
  };
  const ua = n.userAgent || '';
  const brand = [
    ['Edge', /Edg[AiOS]*\/(\d+)/],
    ['Opera', /OPR\/(\d+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/],
    ['Chromium', /Chromium\/(\d+)/],
    ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
    ['Safari', /Version\/(\d+).*Safari/],
  ].find((a) => a[1].test(ua));
  const name = brand ? brand[0] + ' ' + ua.match(brand[1])[1] : n.vendor || '浏览器';
  const hints = n.userAgentData;
  let add = group('browser', '浏览器与系统', 'globe', [name, n.platform].filter(Boolean).join('  ·  '));
  add('浏览器标识', name, '依据 User-Agent 字符串解析，兼容模式或隐私保护可能改变结果。');
  add('User Agent', ua, 'navigator.userAgent · 版本号和系统信息可能经过缩减。');
  add('平台', n.platform, 'navigator.platform · 兼容值不一定代表真实架构。');
  add('浏览器厂商', n.vendor, 'navigator.vendor');
  add(
    'UA 品牌',
    hints?.brands?.map((b) => b.brand + ' ' + b.version).join('、'),
    'User-Agent Client Hints · 可能包含刻意加入的兼容品牌。',
  );
  add('移动设备标记', yes(hints?.mobile), 'navigator.userAgentData.mobile');
  const more = await limit(() =>
    hints.getHighEntropyValues([
      'architecture',
      'bitness',
      'platformVersion',
      'model',
      'fullVersionList',
    ]),
  );
  for (const [key, label] of [
    ['architecture', '架构提示'],
    ['bitness', '位数提示'],
    ['platformVersion', '平台版本提示'],
    ['model', '机型提示'],
  ])
    add(label, more?.[key], 'UA-CH · ' + key + '，浏览器可省略或模糊化。');
  add(
    '浏览器完整版本',
    more?.fullVersionList?.map((b) => b.brand + ' ' + b.version).join('、'),
    'UA-CH · fullVersionList',
  );
  add('自动化标记', yes(n.webdriver), 'navigator.webdriver · 仅表示此属性的值。');
  add(
    '安全上下文',
    yes(window.isSecureContext),
    'isSecureContext · 本机地址和部分本地文件也可能被信任。',
  );
  add('PDF 内置查看', yes(n.pdfViewerEnabled), 'navigator.pdfViewerEnabled');
  const intl = Intl.DateTimeFormat().resolvedOptions(),
    offset = -new Date().getTimezoneOffset();
  const off =
    'UTC' +
    (offset < 0 ? '-' : '+') +
    String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0') +
    ':' +
    String(Math.abs(offset) % 60).padStart(2, '0');
  add = group(
    'locale',
    '语言与时区',
    'languages',
    [n.language, intl.timeZone, off].filter(Boolean).join('  ·  '),
  );
  add('首选语言', n.language, 'navigator.language · 语言是偏好，不等同于实际位置。');
  add(
    '语言优先级',
    n.languages?.join('、'),
    'navigator.languages · 可能经浏览器缩减，与 HTTP 请求头未必一致。',
  );
  add('时区名称', intl.timeZone, 'Intl.DateTimeFormat · 浏览器提供的 IANA 时区。');
  add('UTC 偏移', off, 'Date.getTimezoneOffset · 当前时间点，可能随夏令时变化。');
  add('格式区域', intl.locale, 'Intl.DateTimeFormat · 默认区域格式');
  add('日历体系', intl.calendar, 'Intl.DateTimeFormat · calendar');
  add('数字系统', intl.numberingSystem, 'Intl.DateTimeFormat · numberingSystem');
  add(
    '时钟制式',
    Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle,
    'Intl.DateTimeFormat · hourCycle',
  );
  const sampleDate = read(() =>
    new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(new Date(2024, 10, 23)),
  );
  const order = sampleDate
    ?.map((part) => ({ day: '日', month: '月', year: '年' })[part.type] || '')
    .join('');
  add(
    '日期顺序',
    order?.length === 3 ? order : null,
    '网页使用 Intl 格式化固定日期，读取年、月、日的排列顺序。',
  );
  const sampleNumber = read(() => new Intl.NumberFormat().formatToParts(1234567.8));
  for (const [key, label] of [
    ['decimal', '小数分隔符'],
    ['group', '千位分隔符'],
  ]) {
    add(
      label,
      sampleNumber?.find((p) => p.type === key)?.value,
      '网页格式化示例数字 1234567.8 时使用的符号。',
    );
  }
  const first = read(() => {
    const l = new Intl.Locale(intl.locale);
    return (l.getWeekInfo?.() || l.weekInfo)?.firstDay;
  });
  add(
    '每周第一天',
    first ? '周' + '一二三四五六日'[first - 1] : null,
    'Intl.Locale · 浏览器提供的日历习惯，实际日历应用可能另有设置。',
  );
  const resolution = s.width + ' × ' + s.height;
  add = group(
    'screen',
    '屏幕与显示',
    'monitor',
    resolution + '  ·  ' + devicePixelRatio + '×  ·  ' + s.colorDepth + ' 位色深',
  );
  add('屏幕尺寸', resolution + ' CSS px', 'screen.width / height · 非物理像素，浏览器可能取整。');
  add('可用区域', s.availWidth + ' × ' + s.availHeight + ' CSS px', 'screen.availWidth / availHeight');
  add('窗口外框', outerWidth + ' × ' + outerHeight + ' CSS px', 'outerWidth / outerHeight');
  add('页面视口', innerWidth + ' × ' + innerHeight + ' CSS px', 'innerWidth / innerHeight · 检测时快照');
  add('像素比', devicePixelRatio, 'devicePixelRatio · 可能受缩放影响。');
  add('色深', fmt(s.colorDepth, 'bit'), 'screen.colorDepth');
  add('屏幕方向', s.orientation?.type, 'screen.orientation');
  add('扩展显示标记', yes(s.isExtended), 'screen.isExtended · 不会枚举其他屏幕。');
  for (const [label, feature, values] of [
    ['色域', 'color-gamut', ['rec2020', 'p3', 'srgb']],
    ['颜色偏好', 'prefers-color-scheme', ['dark', 'light']],
    ['动态效果', 'prefers-reduced-motion', ['reduce', 'no-preference']],
    ['主要指针', 'pointer', ['fine', 'coarse', 'none']],
    ['悬停能力', 'hover', ['hover', 'none']],
    ['对比度偏好', 'prefers-contrast', ['more', 'less', 'custom', 'no-preference']],
  ]) {
    add(
      label,
      values.find((v) => media(feature + ': ' + v)),
      'CSS 媒体查询 · ' + feature,
    );
  }
  const gl = read(() => {
    const c = document.createElement('canvas');
    return c.getContext('webgl2') || c.getContext('webgl');
  });
  const dbg = read(() => gl.getExtension('WEBGL_debug_renderer_info'));
  const gpu = (k) => read(() => gl.getParameter(k));
  add = group('fingerprint', '浏览器指纹', 'fingerprint', 'Canvas  ·  WebGL  ·  音频与字体');
  const [canvas, audio] = await Promise.all([limit(canvasSignature), limit(audioSignature)]);
  add(
    'Canvas 摘要',
    canvas,
    '在本地绘制固定图样并对像素求 SHA-256，未截取页面。可能有噪声，不能唯一识别个人。',
    true,
  );
  add('离线音频摘要', audio, 'OfflineAudioContext 合成波形的 SHA-256，未使用麦克风或播放声音。', true);
  add(
    '字体样本',
    read(fontSample),
    '根据 12 款常见字体的文字宽度推测，字体替代可能误判。未列举本机字体。',
  );
  add('WebGL 版本', gpu(gl?.VERSION), 'WebGL VERSION');
  add(
    '图形渲染器',
    dbg ? gpu(dbg.UNMASKED_RENDERER_WEBGL) : gpu(gl?.RENDERER),
    'WebGL 渲染器标识，可能为软件渲染或匿名值。',
  );
  add('图形厂商', dbg ? gpu(dbg.UNMASKED_VENDOR_WEBGL) : gpu(gl?.VENDOR), 'WebGL VENDOR');
  add('最大纹理尺寸', gpu(gl?.MAX_TEXTURE_SIZE), 'WebGL MAX_TEXTURE_SIZE');
  add(
    'WebGL 扩展',
    read(() => gl.getSupportedExtensions().join(', ')),
    'getSupportedExtensions · 当前上下文声明的能力',
  );
  read(() => gl.getExtension('WEBGL_lose_context').loseContext());
  const devices = await limit(() => n.mediaDevices.enumerateDevices());
  add = group(
    'hardware',
    '硬件与设备',
    'cpu',
    [
      fmt(n.hardwareConcurrency, '逻辑核心'),
      fmt(n.deviceMemory, 'GiB 内存提示'),
      fmt(n.maxTouchPoints, '触控点'),
    ]
      .filter(Boolean)
      .join('  ·  '),
  );
  add('逻辑核心提示', n.hardwareConcurrency, 'navigator.hardwareConcurrency · 浏览器可减少报告数量。');
  add('内存提示', fmt(n.deviceMemory, 'GiB'), 'navigator.deviceMemory · 经舍入和限幅。');
  add('最大触控点', n.maxTouchPoints, 'navigator.maxTouchPoints');
  add(
    '可见媒体设备',
    devices
      ? ['audioinput', 'audiooutput', 'videoinput']
          .map(
            (k, i) =>
              ['音频输入', '音频输出', '视频输入'][i] + ' ' + devices.filter((d) => d.kind === k).length,
          )
          .join(' · ')
      : null,
    'enumerateDevices · 仅统计网页可见数量，不返回设备名称、标识或内容。',
  );
  const battery = await limit(() => n.getBattery());
  add(
    '电池报告值',
    battery ? Math.round(battery.level * 100) + '%' : null,
    'Battery Status API · 可能为默认值。',
  );
  add('充电标记', yes(battery?.charging), 'Battery Status API · 桌面设备也可能返回是。');
  const conn = n.connection || n.mozConnection || n.webkitConnection;
  add = group(
    'network',
    '网络与连接',
    'network',
    [n.onLine ? '浏览器报告在线' : '浏览器报告离线', conn?.effectiveType].filter(Boolean).join('  ·  '),
  );
  add('联网标记', yes(n.onLine), 'navigator.onLine · 不代表公网一定可达。');
  add('连接类型', conn?.type, 'Network Information API · 底层连接提示');
  add('等效网络', conn?.effectiveType, '根据延迟和吞吐量估算，非实际蜂窝网络代际。');
  add('下行估计', fmt(conn?.downlink, 'Mbps'), 'navigator.connection.downlink · 未发起测速。');
  add('往返延迟', fmt(conn?.rtt, 'ms'), 'navigator.connection.rtt · 经舍入的估值。');
  add('节省流量', yes(conn?.saveData), 'navigator.connection.saveData');
  add(
    'WebRTC 接口',
    yes(typeof RTCPeerConnection !== 'undefined'),
    '仅检查 API 是否存在，未发起 ICE 或 STUN 请求。',
  );
  add(
    '本地网卡与 MAC',
    '不可直接读取',
    '网页无通用系统网卡枚举接口。WebRTC 候选地址依浏览器策略而异。',
    false,
    'x',
  );
  add('系统代理配置', '不可直接读取', '网页没有读取系统代理设置或 VPN 配置的通用接口。', false, 'x');
  const quota = await limit(() => n.storage.estimate());
  add = group('storage', '存储与隐私', 'database', 'Cookie  ·  站点存储  ·  跟踪偏好');
  add(
    'Cookie 标记',
    yes(n.cookieEnabled),
    'navigator.cookieEnabled · 未读取或设置 Cookie，具体策略因站点而异。',
  );
  add(
    '站点配额',
    quota?.quota != null ? (quota.quota / 2 ** 30).toFixed(2) + ' GiB' : null,
    'StorageManager.estimate · 站点估值，不是磁盘实际余量。',
  );
  add('持久存储', yes(await limit(() => n.storage.persisted())), 'StorageManager.persisted · 仅查询。');
  add('本地存储接口', yes(read(() => !!window.localStorage)), '仅检查当前源能否获取接口，不读写键值。');
  add('IndexedDB 接口', yes(read(() => !!window.indexedDB)), '仅检查接口是否存在。');
  add('Do Not Track', n.doNotTrack, 'navigator.doNotTrack · 旧版偏好信号');
  add('全局隐私控制', yes(n.globalPrivacyControl), 'navigator.globalPrivacyControl');
  add(
    '其他站点数据',
    '同源策略隔离',
    '页面不可直接读取其他源的存储、账户会话或完整浏览历史。',
    false,
    'x',
  );
  add('任意本机文件', '无直接权限', '网页不能任意遍历用户的文件系统。', false, 'x');
  add(
    '用户选择的文件',
    '需主动选择',
    '文件选择器只会提供你明确交给页面的文件。未打开选择器。',
    false,
    'a',
  );
  add = group('permissions', '网站权限', 'shield-check', '位置、摄像头、麦克风与其他授权');
  const scopes = [
    ['geolocation', '地理位置'],
    ['camera', '摄像头'],
    ['microphone', '麦克风'],
    ['notifications', '通知'],
    ['clipboard-read', '读取剪贴板'],
    ['clipboard-write', '写入剪贴板'],
    ['midi', 'MIDI 设备'],
    ['background-sync', '后台同步'],
    ['persistent-storage', '持久化存储权限'],
    ['window-management', '多屏管理'],
    ['local-fonts', '本地字体列表'],
    ['display-capture', '屏幕共享'],
    ['idle-detection', '空闲检测'],
    ['accelerometer', '加速度计'],
    ['gyroscope', '陀螺仪'],
    ['magnetometer', '磁力计'],
  ];
  const states = await Promise.all(
    scopes.map(([name]) => limit(async () => (await n.permissions.query({ name })).state)),
  );
  scopes.forEach(([name, label], i) => {
    const state = states[i];
    add(
      label,
      { granted: '已授权', prompt: '可能提示授权', denied: '已拒绝或被策略阻止' }[state] || '无法查询',
      'Permissions API · ' +
        name +
        '。' +
        (state
          ? '仅查询当前源的授权状态，未使用该能力，仍可能需要用户操作。'
          : '当前环境不支持查询或未响应，并不表示权限被拒绝。'),
      false,
      { granted: 'r', prompt: 'a', denied: 'x' }[state] || 'x',
    );
  });
  return groups;
}
