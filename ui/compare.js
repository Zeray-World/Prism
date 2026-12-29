// The desktop report can receive a small browser observation. The reverse is never allowed.
const paired = /^http:\/\/127\.0\.0\.1:\d+\/$/.test(otherOrigin);
const comparison = document.getElementById('comparison');
let checkRun = 0;
let preference = 'desk';

function localeParts(tag) {
  if (!tag) return {};
  try {
    const locale = new Intl.Locale(tag.split(/[.@]/)[0].replaceAll('_', '-'));
    return { language: locale.language, region: locale.region };
  } catch {
    return {};
  }
}
function languageName(language) {
  if (!language) return '';
  try {
    return new Intl.DisplayNames(['zh-Hans'], { type: 'language' }).of(language) || language;
  } catch {
    return language;
  }
}
function findCountry(value) {
  const input = value
    .trim()
    .normalize('NFKC')
    .replace(/^(?:我是|我来自|我想伪装成|我想对比|来自|伪装成)/, '')
    .trim()
    .replace(/(?:本地人|人|籍)$/, '')
    .trim()
    .toLowerCase();
  if (!input) return '';
  const aliases = new Map(
    Object.entries({
      中国: 'CN',
      大陆: 'CN',
      中华人民共和国: 'CN',
      美国: 'US',
      美利坚合众国: 'US',
      美國: 'US',
      中國: 'CN',
      美区: 'US',
      美國本地: 'US',
      uk: 'GB',
      usa: 'US',
      'u.s.a.': 'US',
      'united states of america': 'US',
      china: 'CN',
      canada: 'CA',
      日本: 'JP',
      香港: 'HK',
      澳门: 'MO',
      台湾: 'TW',
      韩国: 'KR',
      俄国: 'RU',
      英国: 'GB',
      纽西兰: 'NZ',
      澳洲: 'AU',
      阿联酋: 'AE',
    }),
  );
  if (aliases.has(input)) return aliases.get(input);
  if (Object.hasOwn(places, input.toUpperCase())) return input.toUpperCase();
  const names = ['en', 'zh-Hant'].map((loc) => {
    try {
      return new Intl.DisplayNames([loc], { type: 'region' });
    } catch {
      return null;
    }
  });
  return (
    Object.keys(places).find(
      (code) =>
        regionName(code).normalize('NFKC').toLowerCase() === input ||
        names.some((ds) => ds?.of(code)?.normalize('NFKC').toLowerCase() === input),
    ) || ''
  );
}
function utcMinutes(label) {
  const m = /^UTC([+-])(\d\d):(\d\d)$/.exec(label);
  return m ? (m[1] === '-' ? -1 : 1) * (60 * Number(m[2]) + Number(m[3])) : null;
}
// Compare civil time at the scan instant. Calendar date is needed across the date line.
function zoneMinutes(zone, instant) {
  try {
    const options = {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    };
    const fields = Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', options).formatToParts(instant).map((x) => [x.type, x.value]),
    );
    return (
      Date.UTC(+fields.year, +fields.month - 1, +fields.day, +fields.hour, +fields.minute) / 60000 -
      Math.floor(instant / 60000)
    );
  } catch {
    return null;
  }
}
function timeCheck(value, code, instant) {
  const offset = utcMinutes(value);
  const tested = places[code][1].map((zone) => zoneMinutes(zone, instant));
  if (offset === null || !tested.length) return null;
  return tested.includes(offset) ? true : tested.includes(null) ? null : false;
}
function prettyFormat(value) {
  return (
    {
      ' ': '空格',
      '\u00a0': '空格',
      '\u202f': '窄空格',
      '.': '点号 .',
      ',': '逗号 ,',
      h11: '12 小时',
      h12: '12 小时',
      h23: '24 小时',
      h24: '24 小时',
      gregory: '公历',
      latn: '西文数字 0–9',
      arab: '阿拉伯文数字',
      buddhist: '佛历',
    }[value] || value
  );
}

// Build one local reference, never infer a missing observation from the target.
function referenceFormats(target) {
  const result = {};
  const likely = new Intl.Locale('und-' + target).maximize();
  const short = likely.language + '-' + target;
  const tag =
    localeParts(new Intl.DateTimeFormat(short).resolvedOptions().locale).region === target
      ? short
      : likely.toString();
  try {
    const date = new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'numeric', day: 'numeric' });
    const locale = date.resolvedOptions().locale;
    if (localeParts(locale).region !== target) return result;
    result.tag = locale;
    const order = date
      .formatToParts(new Date(2024, 10, 23))
      .map((p) => ({ year: '年', month: '月', day: '日' })[p.type] || '')
      .join('');
    if (order.length === 3) result['日期顺序'] = order;
    result['时钟制式'] = new Intl.DateTimeFormat(tag, { hour: 'numeric' }).resolvedOptions().hourCycle;
    result['日历体系'] = date.resolvedOptions().calendar;
    result['数字系统'] = date.resolvedOptions().numberingSystem;
    const parts = new Intl.NumberFormat(tag).formatToParts(1234567.8);
    result['小数分隔符'] = parts.find((p) => p.type === 'decimal')?.value;
    result['千位分隔符'] = parts.find((p) => p.type === 'group')?.value;
    const loc = new Intl.Locale(tag);
    const first = (loc.getWeekInfo?.() || loc.weekInfo)?.firstDay;
    if (first) result['每周第一天'] = '周' + '一二三四五六日'[first - 1];
  } catch {
    /* Unsupported region preferences stay out of the denominator. */
  }
  return result;
}
function formatChecks(fields, target, desk) {
  const reference = referenceFormats(target);
  const list = [
    '日期顺序',
    '时钟制式',
    '每周第一天',
    '小数分隔符',
    '千位分隔符',
    ...(desk ? ['货币代码'] : ['日历体系', '数字系统']),
  ];
  return list.map((label) => {
    const raw = fields[label],
      value = prettyFormat(raw);
    const options = label === '货币代码' ? places[target][2] : [reference[label]].filter(Boolean);
    const ref = options.map(prettyFormat);
    const matched = !value || !ref.length ? null : ref.includes(value);
    const reason = !value
      ? '当前环境没有提供这项设置。'
      : !ref.length
        ? '缺少可靠的地区参考格式。'
        : label === '货币代码'
          ? '地区货币参考为 ' + ref.join('、') + '。只比较系统的格式偏好。'
          : '参考格式为「' +
            ref.join('、') +
            '」（' +
            reference.tag +
            '）。其他语言或个人设置可能不同。';
    return [label, value || '未提供', matched, reason, '格式习惯', label, value];
  });
}
function zoneIdentity(target, name) {
  const known = (zone) => Object.values(places).some((row) => row[1].includes(zone));
  if (!name || !places[target][1].length) return null;
  if (Object.hasOwn(windowsZones, name)) return Object.hasOwn(windowsZones[name], target);
  let zone = name;
  if (!known(zone)) {
    if (!zone.includes('/')) return null;
    try {
      zone = new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone;
    } catch {
      return null;
    }
  }
  return known(zone) ? places[target][1].includes(zone) : null;
}
function summarizeChecks(rows) {
  const sections = [];
  for (const row of rows) {
    let section = sections.find((g) => g.name === row[4]);
    if (!section) {
      section = { name: row[4], valid: 0, hits: 0 };
      sections.push(section);
    }
    if (row[2] !== null) {
      section.valid++;
      section.hits += Number(row[2]);
    }
  }
  const used = sections.filter((g) => g.valid);
  const average = used.reduce((n, g) => n + g.hits / g.valid, 0) / used.length;
  return {
    sections,
    used: used.length,
    score: used.length >= 2 ? Math.round(100 * average) : null,
    hits: used.reduce((n, g) => n + g.hits, 0),
    valid: used.reduce((n, g) => n + g.valid, 0),
  };
}
function evaluateRegion(mode, observation, target, instant, query) {
  const desk = mode === 'desk',
    place = regionName(target);
  const { fields, code, count } = observation;
  const pair = (tag, text) => (tag ? text + '（' + tag + '）' : '未提供');
  const langTag = fields[desk ? '界面语言' : '首选语言'];
  const language = localeParts(langTag).language;
  const regionTag = fields[desk ? '系统区域设置' : '格式区域'];
  const region = localeParts(regionTag).region;
  const languages = places[target][0];
  const languageFits = language && languages.length ? languages.includes(language) : null;
  const regionFits = region && Object.hasOwn(places, region) ? region === target : null;
  const offset = fields['UTC 偏移'];
  const timeFits = timeCheck(offset, target, instant);
  const normalizedCode = typeof code === 'string' ? code.toUpperCase() : '';
  const locationFits = query && Object.hasOwn(places, normalizedCode) ? normalizedCode === target : null;
  const fallback = !count ? '本次未能完成这部分检测。' : '缺少可比较的值，这一项不计分。';
  const langInfo =
    languageFits == null
      ? fallback
      : languageFits
        ? '当地的语言资料列出了这门语言。'
        : '这门语言不在本次对照表中，当地居民也可能使用它。';
  const reported = desk ? '系统界面语言' : '浏览器首选语言';
  const rows = [
    [
      desk && fields.linux ? '应用语言偏好' : reported,
      language ? pair(langTag, languageName(language)) : langTag || '未提供',
      languageFits,
      langInfo +
        (desk
          ? fields.linux
            ? ' 这里使用 Linux 进程的语言变量，实际桌面可能不同。'
            : ' 不读取浏览器设置。'
          : fields['语言优先级']
            ? ' 浏览器列表为 ' + fields['语言优先级'] + '，只比较首选项。'
            : ''),
    ],
    [
      desk ? '系统区域格式' : '网页日期格式',
      regionFits == null ? regionTag || '未提供' : pair(regionTag, regionName(region)),
      regionFits,
      regionFits == null
        ? '没有明确的地区代码，不能只凭语言猜测。'
        : '日期和数字的显示格式采用' +
          regionName(region) +
          '的地区代码。' +
          (regionFits ? '它和目标地区一致。' : '格式偏好可以与居住地不同。'),
    ],
    [
      desk ? '系统时区' : '网页看到的时区',
      [fields['时区名称'], offset].filter(Boolean).join(' · ') || '未提供',
      timeFits,
      timeFits == null
        ? fallback
        : timeFits
          ? '当前时差与' + place + '至少一个时区一致。多个地方可能共用这个时差。'
          : '按检测时刻计算，这个时差与' + place + '所列时区都不同。',
    ],
    [
      '公网 IP 所在地区',
      !query ? '未联网查询' : locationFits == null ? '未获取' : regionName(normalizedCode),
      locationFits,
      !query
        ? '你选择了只在本机检测，这一项不计分。'
        : locationFits == null
          ? 'IPQuery 没有返回可核实的地区，这一项不计分。'
          : 'IPQuery 将本次' +
            (desk ? '桌面程序' : '网页') +
            '请求的地址归到' +
            regionName(normalizedCode) +
            '。它描述网络出口，不能证明你人在那里。',
    ],
  ];
  const [lang, format, time, ip] = rows;
  lang.push('语言', '语言', language);
  format.push('地区', '格式地区', region);
  time[0] = '当前时差';
  time.push('时间', '当前时差', offset);
  ip.push('网络', '公网地区', normalizedCode);
  const zone = desk ? fields['时区标识'] : fields['时区名称'];
  const named = zoneIdentity(target, zone);
  const namedRow = [
    '时区名称',
    zone || '未提供',
    named,
    named === null
      ? '没有可核对的标准时区名称。'
      : named
        ? '这个时区名称在目标地区的时区表中。'
        : '时区名称未列在目标地区名下。不同地方也可能使用相同的时差。',
    '时间',
    '时区名称',
    zone,
  ];
  const checks = [lang, format, time, namedRow, ...formatChecks(fields, target, desk), ip];
  return { mode, rows: checks, ...summarizeChecks(checks), count };
}
function captureForComparison(data, code) {
  const fields = {};
  for (const i of data.find((g) => g.id === 'locale')?.items || [])
    if (i.state === 'r') fields[i.label] = i.value;
  if (isDesk)
    fields.linux = !!data
      .find((g) => g.id === 'system')
      ?.items.some((i) => i.label === '系统名称' && /Linux/i.test(i.value));
  return { fields, code, count: data.reduce((n, g) => n + g.items.length, 0) };
}
function webObservation(query) {
  return new Promise((done) => {
    const frame = document.createElement('iframe');
    const origin = new URL(otherOrigin).origin;
    frame.title = '网页环境独立检测';
    frame.className = 'probe-frame';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    const finish = (result) => {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      comparison.removeEventListener('close', stop);
      frame.remove();
      done(result);
    };
    const stop = () => finish({ count: 0, fields: {}, code: '' });
    const receive = (event) => {
      if (event.origin !== origin || event.source !== frame.contentWindow) return;
      if (event.data?.task === 'ready')
        frame.contentWindow.postMessage({ task: 'compare', query }, origin);
      if (event.data?.task === 'observations') finish(event.data);
    };
    const timer = setTimeout(stop, 15000);
    window.addEventListener('message', receive);
    comparison.addEventListener('close', stop, { once: true });
    frame.src = otherOrigin + 'compare';
    document.body.append(frame);
  });
}
function regionHead(title) {
  return `<div class="dialog-head"><h2 id="check-title">${ico('map-pin')} ${title}</h2><button class="tool" data-end aria-label="关闭">${ico('x')}</button></div>`;
}
function regionForm(from = '', target = '') {
  if (!isDesk && paired) {
    location.replace(otherOrigin + '?compare=web' + (platform ? '&platform=' + platform : ''));
    return;
  }
  comparison.className = 'input-stage';
  const options = Object.keys(places)
    .map((code) => `<option value="${esc(regionName(code))}">${code}</option>`)
    .join('');
  comparison.innerHTML =
    regionHead('地区印象检测') +
    `<form id="check-form" autocomplete="off">
 <p>${isDesk ? '一次检测，分开看桌面应用和浏览器网页的结果。' : '独立网页只检测浏览器。启动桌面版即可同时查看两份结果。'}</p>
 <label class="place-label">你来自哪里？ <small>选填，只在这里显示</small>
 <input id="self-place" list="place-list" placeholder="例如，中国人" value="${esc(from)}" maxlength="64" spellcheck="false"></label>
 <label class="place-label">想和哪个国家或地区比较？
 <input id="goal-place" list="place-list" placeholder="例如，美国" value="${esc(target)}" required maxlength="64" spellcheck="false"></label>
 <datalist id="place-list">${options}</datalist>
 <div class="place-chips">${['美国', '中国大陆', '日本', '英国', '新加坡'].map((x) => `<button type="button" data-country="${x}">${x}</button>`).join('')}</div>
 <label class="place-query"><input type="checkbox" id="region-ip"><span>同时查询公网 IP 所在地区<small>勾选后，${isDesk ? '桌面程序和浏览器会分别' : '浏览器会'}向 api.ipquery.io 查询一次。对方可以看到出口 IP 和常规请求头，可能记录请求。不会发送填写的内容或检测报告。</small></span></label>
 <div class="check-actions"><small>自述不计分，关闭后清除本次比较。</small><button type="submit" class="btn solid">${ico('scan-line')} 开始检测</button></div></form>`;
  if (!comparison.open) comparison.showModal();
  const form = $('check-form');
  const field = $('goal-place');
  field.oninput = () => field.setCustomValidity('');
  form.querySelectorAll('[data-country]').forEach(
    (b) =>
      (b.onclick = () => {
        field.value = b.dataset.country;
        field.setCustomValidity('');
        field.focus();
      }),
  );
  form.onsubmit = (event) => {
    event.preventDefault();
    const country = findCountry(field.value);
    if (!country) {
      field.setCustomValidity('请填写国家或地区名称，例如美国、日本，或从列表中选择。');
      field.reportValidity();
      return;
    }
    const self = $('self-place').value.trim();
    runComparison(self, country, $('region-ip').checked);
  };
  comparison.scrollTop = 0;
  if (!from) $('self-place').focus();
  else field.focus();
}
async function runComparison(self, target, query) {
  const version = ++checkRun;
  const instant = Date.now();
  comparison.innerHTML =
    regionHead('正在检测') +
    `<div class="waiting" role="status">${ico('refresh-cw')}<p>正在读取${isDesk ? '桌面和浏览器' : '浏览器'}的实际设置…</p><small>${query ? '正在向 IPQuery 查询出口地区。' : '本次只在本机检测。'}</small></div>`;
  const primary = Promise.allSettled([collect(), query ? lookup() : null]).then(([scan, ip]) =>
    captureForComparison(scan.value || [], ip.value?.location?.country_code || ''),
  );
  const [local, remote] = await Promise.all([primary, isDesk ? webObservation(query) : null]);
  if (!comparison.open || version !== checkRun) return;
  const reports = { web: evaluateRegion('web', isDesk ? remote : local, target, instant, query) };
  if (isDesk) reports.desk = evaluateRegion('desk', local, target, instant, query);
  const mode = isDesk ? preference : 'web';
  showComparison(self, target, reports, mode, instant);
}
function gauge(score) {
  const value = score ?? 0;
  const arc = 'M 40 148 A 86 86 0 1 1 180 148';
  return `<div class="gauge"><svg viewBox="0 0 220 176" aria-hidden="true">
  <defs><linearGradient id="arcFill" x1="0" y1="0" x2="1" y2=".35"><stop stop-color="#8274ff"/><stop offset=".52" stop-color="#c8aaff"/><stop offset="1" stop-color="#66e6cd"/></linearGradient></defs>
  <path d="${arc}" stroke="#3b354f" stroke-width="14"/>
  ${value ? `<path class="arc-value" d="${arc}" stroke="url(#arcFill)" stroke-width="14" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - value}"/>` : ''}
  <path d="M 52 139 A 71 71 0 1 1 168 139" stroke="#78708e" stroke-width="4" stroke-dasharray=".5 8" stroke-linecap="butt"/></svg>
  <strong>${score == null ? '—' : score + '<small>%</small>'}</strong>
  <span>${score == null ? '信息不足' : '地区相符率'}</span></div>`;
}
const verdict = (flag) => (flag === null ? '未计入' : flag ? '相符' : '不同');
function compareValues(reports) {
  if (!reports.desk) return [];
  return reports.desk.rows.flatMap((a) => {
    const b = reports.web.rows.find((b) => b[5] === a[5]);
    if (!b || a[2] === null || b[2] === null || a[6] === b[6]) return [];
    if (
      a[5] === '时区名称' &&
      Object.hasOwn(windowsZones, a[6]) &&
      Object.values(windowsZones[a[6]]).flat().includes(b[6])
    )
      return [];
    return [[a[5], a[1], b[1]]];
  });
}
function saveComparison(reports, place, instant) {
  const lines = [
    'Prism 地区对照报告 · ' + place,
    new Date(instant).toLocaleString('zh-CN'),
    '按可用组的相符比例取平均，缺失项不计。分数无法验证身份、所在地或平台通过率。',
    '',
  ];
  for (const report of Object.values(reports)) {
    lines.push(
      (report.mode === 'desk' ? '桌面应用' : '浏览器网页') +
        '　' +
        (report.score == null ? '信息不足' : report.score + '%') +
        '　' +
        report.valid +
        '/' +
        report.rows.length +
        ' 项可比较',
    );
    for (const g of report.sections) {
      lines.push('', '【' + g.name + '】 ' + (g.valid ? g.hits + '/' + g.valid : '未计入'));
      for (const [title, value, flag, reason, group] of report.rows)
        if (group === g.name)
          lines.push('[' + verdict(flag) + '] ' + title + '　' + value, '  ' + reason);
    }
    lines.push('');
  }
  lines.push(
    '语言和货币参考 Unicode CLDR ' +
      referenceVersion.cldr +
      '，时区参考 IANA ' +
      referenceVersion.tz +
      '。格式参考浏览器 Intl。公网地区在同意查询时来自 IPQuery。',
  );
  const a = document.createElement('a');
  a.download = 'Prism-地区对照-' + new Date(instant).toISOString().slice(0, 10) + '.txt';
  a.href = URL.createObjectURL(
    new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
function showComparison(self, target, reports, mode, instant) {
  const place = regionName(target);
  const { rows, hits, valid, score, count, sections, used } = reports[mode];
  const diff = compareValues(reports);
  const online = rows.at(-1)[2] !== null;
  const title =
    score === null
      ? '可用线索太少，暂不打分'
      : score === 100
        ? online
          ? '看起来，真像在' + place + '当地上网！'
          : '可比较的设置都和' + place + '相符'
        : score === 0
          ? '这几组设置和' + place + '都不同'
          : score > 50
            ? '多数设置和' + place + '相符'
            : '只有部分设置和' + place + '相符';
  const text =
    (score === null
      ? '至少要有两组可用信息。'
      : valid + ' 项能比较，' + hits + ' 项相符。按 ' + used + ' 组取平均。') +
    (!online ? '公网地区未计入。' : '') +
    (diff.length ? '两边有 ' + diff.length + ' 处设置不同。' : '');
  const tabs = ['desk', 'web']
    .map((key) => {
      const r = reports[key];
      return `<button data-view="${key}" aria-pressed="${mode === key}" ${r ? '' : 'disabled'}>${ico(key === 'desk' ? 'monitor' : 'globe')}${key === 'desk' ? '桌面应用' : '浏览器网页'} <b>${r ? (r.score === null ? '信息不足' : r.score + '%') : '需桌面版'}</b></button>`;
    })
    .join('');
  comparison.className = 'result-stage';
  comparison.innerHTML =
    regionHead('地区印象 · ' + esc(place)) +
    `<div class="comparison-body">
 <div class="view-tabs">${tabs}</div>
 <div class="check-summary">${gauge(score)}<div><div class="place-meta">${mode === 'desk' ? '桌面应用' : '浏览器网页'} · 对比${esc(place)}${self ? ' · 自述 ' + esc(self) : ''}</div>
 <h3>${esc(title)}</h3><p>${esc(text)}</p></div></div>
 <div class="group-scores">${sections.map((g) => `<div><span>${g.name}</span><b>${g.valid ? g.hits + ' / ' + g.valid : '—'}</b><i><em style="width:${g.valid ? (100 * g.hits) / g.valid : 0}%"></em></i></div>`).join('')}</div>
 ${
   reports.desk
     ? `<details class="basis cross"><summary>${ico('layers')} 两边有哪些不同？ · ${diff.length} 处 ${ico('chevron-down')}</summary>
 <p>这里只列两边都有对照依据、且数值不同的项目。语言按语种比较，地区格式按地区代码比较。</p>
 ${diff.length ? `<div class="cross-row"><b>对照项</b><b>桌面应用</b><b>浏览器网页</b></div>` + diff.map((row) => '<div class="cross-row">' + row.map((cell) => '<span>' + esc(cell) + '</span>').join('') + '</div>').join('') : '<p>可对照的值没有发现差异。</p>'}</details>`
     : ''
 }
 <div class="evidence-label"><b>计分依据</b><span>${count ? '检测 ' + count + ' 项 · ' + valid + ' / ' + rows.length + ' 项可比较' : '未能完成本地检测'}</span></div>
 <div class="check-filter">${[
   ['all', '全部', rows.length],
   ['no', '不同', valid - hits],
   ['yes', '相符', hits],
   ['unknown', '未计入', rows.length - valid],
 ]
   .map(
     ([id, label, n]) =>
       `<button data-limit="${id}" aria-pressed="${id === 'all'}">${label} ${n}</button>`,
   )
   .join('')}</div>
 ${rows.map(([title, value, flag, reason, group]) => `<div class="place-row" data-kind="${flag === null ? 'unknown' : flag ? 'yes' : 'no'}"><div><b>${esc(title)}</b><span>${esc(value)}</span></div><p>${esc(reason)}</p><span class="tag ${flag === true ? 'good' : flag === false ? 'uncertain' : ''}">${verdict(flag)}</span></div>`).join('')}
 <p hidden id="no-checks">这一类没有检测项。</p>
 <details class="basis"><summary>${ico('info')} 计分方法与数据来源 ${ico('chevron-down')}</summary>
 <p>每组先算「相符项 ÷ 能比较的项」，再把有数据的各组取平均，四舍五入。多个格式常由同一个设置决定，共用一组权重。缺失项不扣分，两组以下不出分。</p>
 <p>例如语言全部相符、地区代码不同、时间全部相符、格式习惯一半相符，未查公网，则 (100 + 0 + 100 + 50) ÷ 4 ≈ 63%。100% 只表示可比较项全部相符。不会按自述、国籍、设备价格或指纹给分。</p>
 <p>桌面使用系统提供的设置。网页仅使用浏览器接口，完整版中由独立网页检测。格式参考浏览器 Intl 为目标地区选出的默认示例，不能代表当地全部语言习惯。</p>
 <p>语言和货币参考 Unicode CLDR ${referenceVersion.cldr}。语言选取官方、事实官方、地区官方或使用比例至少 20% 的主要语种。时间使用 IANA ${referenceVersion.tz} 时区表和浏览器内置规则，对比时区名称与当前时差，考虑夏令时。联网时每个模式独立查询 IPQuery。</p>
 <div class="sources">${external('Unicode CLDR', 'https://www.unicode.org/cldr/charts/47/supplemental/territory_language_information.html')}${external('Intl 格式', 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Intl')}${external('IANA 时区库', 'https://www.iana.org/time-zones')}${external('IPQuery', providerURL)}</div></details>
 </div><div class="check-actions"><small>分数无法证明身份、实际位置或平台通过率。</small><button class="btn" id="save-check" title="保存为 TXT，不含自述或 IP 地址">${ico('download')}保存报告</button><button class="btn" id="check-again">换个地区</button><button data-end class="btn solid">完成</button></div>`;
  comparison.querySelectorAll('[data-view]').forEach(
    (btn) =>
      (btn.onclick = () => {
        if (btn.dataset.view !== mode) {
          showComparison(self, target, reports, btn.dataset.view, instant);
          comparison.querySelector('.view-tabs [aria-pressed="true"]').focus({ preventScroll: true });
        }
      }),
  );
  comparison.querySelectorAll('[data-limit]').forEach(
    (btn) =>
      (btn.onclick = () => {
        comparison
          .querySelectorAll('[data-limit]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        comparison
          .querySelectorAll('[data-kind]')
          .forEach(
            (r) => (r.hidden = btn.dataset.limit !== 'all' && btn.dataset.limit !== r.dataset.kind),
          );
        $('no-checks').hidden = !!comparison.querySelector('[data-kind]:not([hidden])');
      }),
  );
  $('save-check').onclick = () => saveComparison(reports, place, instant);
  $('check-again').onclick = () => regionForm(self, place);
  comparison.scrollTop = 0;
}
comparison.addEventListener('click', (event) => {
  if (event.target.closest('[data-end]')) comparison.close();
});
comparison.addEventListener('close', () => {
  checkRun++;
  comparison.replaceChildren();
});
document.getElementById('compare').onclick = () => regionForm();
