let technical = false;
function plainSummary(group) {
  const { id, items } = group;
  const readable = items.filter((i) => i.state === 'r').length;
  const actual = (key) =>
    items.find((i) => i.label === key && i.state === 'r' && !i.private)?.value || '';
  const hint = (a, b) => [a, b].filter(Boolean).join('  ·  ');
  const descriptions = {
    files: `列出 ${items.length} 个常用目录，其中 ${readable} 个确认有权限，未打开文件。`,
    network: isDesk
      ? hint(group.summary, '应用可查看部分网络设置。')
      : hint(group.summary, '网页无法直接读取网卡地址。'),
    system: hint(group.summary, '展开查看电脑名称和开机时长。'),
    hardware: isDesk
      ? hint(actual('物理内存') && actual('物理内存') + ' 内存', '展开查看处理器和磁盘容量。')
      : hint(group.summary, '浏览器可能对数值取整。'),
    locale: hint(group.summary, '这些偏好不能证明你在哪个国家。'),
    access: '查看当前程序用什么身份运行，以及哪些操作需要额外同意。',
    browser: hint(group.summary, '网站可据此显示兼容的页面。'),
    screen: hint(actual('屏幕尺寸'), '网站可以根据窗口大小调整排版。'),
    fingerprint: '绘图、字体和声音处理的差异，可能让网站认出同一个浏览器。',
    storage: '查看这个网站能保存多少数据，以及浏览器提供了哪些隐私选项。',
    permissions: '仅查询这个页面的权限状态，没有启动摄像头、麦克风或定位。',
  };
  return descriptions[id] || group.summary;
}
function easyDetail(group, i) {
  if (group.id === 'permissions') {
    return i.value === '无法查询'
      ? '浏览器没有给出权限状态，无法判断你是否同意过。'
      : i.state === 'a'
        ? '网页要使用这项功能，通常还需要你确认。'
        : i.state === 'x'
          ? '这项权限目前被拒绝或被浏览器策略阻止。'
          : '浏览器报告已允许。本次仅检查权限，没有使用这项功能。';
  }
  if (group.id === 'files' && i.state === 'r')
    return '只检查这个目录允许做什么。里面的文件可能各有权限，检测没有打开文件。';
  if (i.state === 'x' && i.value === '未提供')
    return '这次没有拿到这个值，可能是浏览器不支持或限制了读取。';
  const terms = {
    主机名: '这台电脑的名称可能含有人名。分享报告前可以保持遮罩开启。',
    内核架构: '系统使用哪一类处理器指令，会影响软件能否运行。',
    应用架构: '当前运行的程序是为哪类处理器编译的。',
    指令集特性: '处理器支持的计算功能。切换到技术细节可以看完整列表。',
    '有效用户 ID': '系统用这个编号区分账户，并决定你能访问哪些文件。',
    '当前用户 SID': 'Windows 识别当前账户所用的编号，建议不要公开分享。',
    代理环境变量: '某些应用会看这些选项决定怎样联网。仅有配置不能证明正在使用代理。',
    'User Agent': '浏览器提供给网站的自我介绍，通常会提到浏览器和系统版本。',
    'UA 品牌': '网站能读到的浏览器品牌列表。为兼容不同网站，列表中可能出现多个名称。',
    架构提示: '浏览器透露的处理器类型，可能只是近似值。',
    平台版本提示: '系统版本的提示值，可能与电脑的实际版本不同。',
    位数提示: '浏览器报告的处理器位数，例如 64 位。',
    安全上下文: '浏览器是否允许此页面使用部分要求安全连接的功能。它不能保证网站可信。',
    自动化标记: '浏览器是否主动报告正在被自动化程序控制。',
    时区名称: '这里的城市名代表时间规则，不能据此确定你在哪座城市。',
    'UTC 偏移': '本地时间和世界标准时间相差多少。例如 +08:00 代表快 8 小时。',
    首选语言: '网站通常参考这项偏好，决定默认显示哪种语言。',
    语言优先级: '网页可见的语言偏好，从最优先开始排列。',
    格式区域: '显示日期与数字时采用的地区习惯，可能与居住地不同。',
    系统区域设置: '系统显示日期、时间和数字的习惯，可以和界面语言不同。',
    日历体系: '例如 gregory 指常见的公历。',
    数字系统: '例如 latn 表示用 0 到 9 这组数字。',
    'Canvas 摘要': '在空白画布上画同一张图，再把像素转换为一串字符。没有截取你的屏幕。',
    离线音频摘要: '比较设备处理合成声音的细微差异。没有录音或启动麦克风。',
    'WebGL 版本': '网页可以使用的三维绘图功能版本。',
    'WebGL 扩展': '浏览器支持的额外绘图功能。不同设备的组合可能不同。',
    图形渲染器: '浏览器用来绘图的显卡或软件，可能经过匿名化。',
    像素比: '屏幕上一个网页像素对应多少显示像素，也受缩放比例影响。',
    页面视口: '当前窗口里，实际留给网页显示内容的区域。',
    逻辑核心提示: '浏览器愿意告诉网站的处理器线程数，可能比实际少。',
    内存提示: '电脑内存的大致档位，浏览器通常会取整。',
    站点配额: '浏览器估计这个网站可以保存多少数据，和硬盘实际剩余空间有区别。',
    持久存储: '这个网站保存的数据是否较少被浏览器自动清理。',
    本地存储接口: '是否可以使用网站自己的本地存储。没有读写里面的内容。',
    'IndexedDB 接口': '浏览器有无提供给网站保存大量数据的功能。',
    'Cookie 标记': '浏览器是否报告允许保存网站的小段记录。检测没有读取登录信息。',
    等效网络: '根据网速和延迟估计的速度档位。显示 4g 时你也可能正在用 Wi-Fi。',
    'WebRTC 接口': '网页有没有实时音视频通信功能。这次没有拨号或连接其他设备。',
    往返延迟: '一次请求来回大约要多久，由浏览器估计，单位为毫秒。',
  };
  if (i.label.endsWith('MAC')) return '这张网卡的硬件地址，可能会变化。网站通常无法直接读取。';
  if (/^接口 .*地址/.test(i.label)) return '这张网卡在网络中的地址，和网站看到的公网地址可能不同。';
  return terms[i.label] || i.detail;
}
function rowHTML(g, i) {
  const hide = mask && i.private && i.state === 'r';
  let value = hide ? '••••••••' : i.value;
  if (!technical && !hide && i.state === 'r') {
    if (['界面语言', '系统区域设置', '首选语言', '格式区域'].includes(i.label)) {
      const { language, region } = localeParts(value);
      if (language)
        value =
          [languageName(language), region ? regionName(region) : ''].filter(Boolean).join(' · ') +
          '（' +
          value +
          '）';
    }
    if (g.id === 'locale') value = prettyFormat(value);
    if (['WebGL 扩展', '指令集特性'].includes(i.label))
      value = '支持 ' + value.split(',').length + ' 项功能';
  }
  return `<div class="entry"><b>${esc(i.label)}</b><div class="reading"><span class="value">${esc(value)}</span><small>${esc(technical ? i.detail : easyDetail(g, i))}</small></div>${statusTag(i.state)}</div>`;
}
function plainOverview() {
  const quick = $('quick');
  quick.hidden = technical || !scanned || busy;
  if (quick.hidden) return;
  const ids = isDesk
    ? ['系统名称', '处理器型号', '物理内存', '界面语言']
    : ['首选语言', '时区名称', '屏幕尺寸', '浏览器标识'];
  const labels = ids
    .filter((k) => groups.some((g) => g.items.some((i) => i.label === k && i.state === 'r')))
    .slice(0, 3);
  quick.innerHTML =
    ico('shield-check') +
    `<span><b>${labels.length ? (isDesk ? '桌面程序' : '这个网页') + '能看到' + labels.join('、') + '。' : '检测结果只在本机处理。'}</b>这里统计的是能读到什么，不代表信息已泄露。</span>`;
}
