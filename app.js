const entryYear = 2027;
const bachelorYears = 4;

const routes = {
  work: {
    name: '本科就业',
    years: 4,
    reason: '本科期间用项目和实习验证工程能力，毕业时即可尝试投递偏工程实现的算法相关岗位。',
    conditions: '能在校完成可验证项目，并找到接受本科生的目标岗位。',
    evidence: '对照两份真实招聘描述，查看学历门槛、工程任务与项目要求。',
    steps: ['数学、编程与数据结构', '做可复现的算法项目，争取工程实习'],
    source: 'https://zhuanlan.zhihu.com/p/2045185878885232734',
  },
  study: {
    name: '硕士研究',
    years: 7,
    reason: '用研究生阶段集中练习文献阅读、实验设计和模型评估，适合想做研究型研发的人。',
    conditions: '愿意投入额外三年，并能核对目标院校学制、实验室方向和岗位学历要求。',
    evidence: '检查培养方案和团队近年的研究方向，再对照研究岗的实际招聘门槛。',
    steps: ['数学、编程与数据结构', '本科期间复现一项实验', '硕士阶段做文献阅读、实验和模型评估'],
    source: 'https://www.zhihu.com/question/589785907/answer/2030459641465979322',
  },
  cross: {
    name: '交叉实践',
    years: 4,
    reason: '把算法用到一个具体领域，用领域知识和用户反馈补足单纯刷模型的局限。',
    conditions: '能在本科阶段并行积累领域知识，并接触一个可验证的真实问题。',
    evidence: '用领域项目的反馈检查问题定义、数据质量和方案成效，确认目标岗位认可这类经验。',
    steps: ['数学、编程与数据结构', '选一个领域问题，完成数据分析和方案验证'],
  },
};

const windows = [
  { through: 2031, label: '入职准备 · 参考近届经验', signal: '核对入门岗位的实际任务，用可复现的项目验证工程能力是否匹配。' },
  { through: 2034, label: '入职准备 · 比较培养取舍', signal: '同时积累职业所需的专业深度与可迁移技能，临近入职时再核对学历与岗位要求。' },
  { through: Infinity, label: '远期进入窗口 · 证据不足', signal: '优先比较进入条件、培养成本和转向空间。临近求职时再核对行业信号。' },
];

const majors = {
  'computer-science': {
    name: '计算机科学与技术',
    career: '系统开发工程师',
    start: '想做系统开发',
    tasks: '设计和实现服务、定位性能问题，验证系统的稳定性。',
    routes: {
      work: {
        reason: '本科期间用系统项目和开发实习积累工程经验，毕业时可以尝试投递后端或基础设施岗位。',
        evidence: '对照目标岗位的项目和实习要求，检查它们是否看重网络、操作系统或数据库。',
        steps: ['学习数学、编程与数据结构', '做一个有测试和性能记录的系统项目，再尝试开发实习'],
      },
      study: {
        reason: '适合想研究分布式系统、数据库或计算机体系结构的人，用实验检验设计选择。',
        steps: ['学习数学、编程与数据结构', '本科期间复现一个系统实验', '硕士阶段研究系统设计并测量性能'],
      },
      cross: {
        reason: '把系统开发用于工业、科研计算等场景，理解稳定性、成本和性能之间的取舍。',
        steps: ['学习数学、编程与数据结构', '选择一个领域问题，设计服务并检验稳定性'],
      },
    },
  },
  software: {
    name: '软件工程',
    career: '软件应用工程师',
    start: '想做软件开发',
    tasks: '理解需求、设计接口、编写测试并维护上线后的应用。',
    routes: {
      work: {
        reason: '本科期间做完整的应用项目和开发实习，毕业时可以尝试投递应用开发或质量工程岗位。',
        evidence: '对照目标岗位描述，检查它们对版本控制、自动化测试与团队协作的要求。',
        steps: ['学习数学、编程与数据结构', '完成一款应用，记录测试、部署和用户反馈'],
      },
      study: {
        reason: '适合想深入软件质量、程序分析或开发工具的人，可以通过实验验证方法的效果。',
        steps: ['学习数学、编程与数据结构', '本科期间做一次软件质量实验', '硕士阶段研究并验证分析或测试方法'],
      },
      cross: {
        reason: '把软件开发与具体业务结合，练习把行业需求转成能交付、能维护的产品功能。',
        steps: ['学习数学、编程与数据结构', '选择一个业务流程，访谈用户并交付应用原型'],
      },
    },
  },
  ai: {
    name: '人工智能',
    career: '算法研究与研发',
    start: '想做算法',
    tasks: '阅读研究、构建实验、评估模型并分析失败案例。',
  },
};


const occupations = {
  engineer: {
    name: '软件应用工程师', start: '想做软件开发',
    tasks: '理解需求、设计接口、编写测试并维护上线后的应用。',
    entry: '用作品、实习和工程基础证明交付能力，具体学历和技术要求逐岗核对。',
    directions: '计算机科学与技术、软件工程',
    order: ['work', 'study', 'cross'],
  },
  research: {
    name: '算法研究与研发', start: '想做算法',
    tasks: '阅读研究、构建实验、评估模型并分析失败案例。',
    entry: '核对目标岗位对研究训练、实验能力和学历的要求，不同岗位的侧重点可能不同。',
    directions: '人工智能、计算机科学与技术、数学与统计方向',
    order: ['study', 'work', 'cross'],
  },
  product: {
    name: '技术产品与解决方案', start: '想做技术产品',
    tasks: '访谈用户、拆解流程、验证方案，协调技术和业务交付。',
    entry: '用需求分析、验证过程和协作成果证明能力，专业背景以具体招聘要求为准。',
    directions: '计算机相关专业，或结合领域知识与技术实践的交叉方向',
    order: ['cross', 'work', 'study'],
  },
};

const routeNotes = {
  work: { training: '本科 4 年', tradeoff: '较早进入职场，需要在校积累作品和真实项目经验。' },
  study: { training: '本科 4 年 + 硕士 3 年', tradeoff: '多投入三年，可深化专业训练，需要核对方向和岗位的关系。' },
  doctor: { training: '本科 4 年 + 硕士 3 年 + 博士 3 年', tradeoff: '投入时间更长，需核验研究兴趣、课题条件、资助和备选出口。' },
  cross: { training: '本科 4 年 · 交叉实践与在校阶段重叠', tradeoff: '可保留多个出口，需要用完整项目避免准备过于分散。' },
};

const routeKeys = Object.keys(routeNotes);
const admissionYears = [2026, 2027, 2028, 2029, 2030];
const bufferYears = [0, 1, 2, 3];
const checkItems = [
  '查看两所学校的课程与培养方案',
  '收集目标岗位的实际招聘要求',
  '完成一个小项目或体验课程',
  '访谈一位相关从业者，记录分歧',
];

const outlookDetails = [
  {
    scenario: '可参考近届的岗位要求、求职经历和工作任务。',
    uncertainty: '实际招聘条件以目标岗位届时发布的信息为准。',
    coverage: '社区经历对应作者所述的岗位和时间。',
  },
  {
    scenario: '比较培养投入、岗位条件与可以保留的转向空间。',
    uncertainty: '临近入职时再核验同类岗位的实际要求。',
    coverage: '现有经验可作培养参考，目标年份的招聘仍需复查。',
  },
  {
    scenario: '尚无足以支撑远期行业机会判断的材料，路线仍可按条件、投入和转向空间比较。',
    uncertainty: '目标年份的实际岗位、门槛和招聘变化未知。',
    coverage: '当前资料无法验证该远期年份的前景。',
  },
];

function createPlan() {
  return { start: entryYear, main: 'work', job: '', bachelorOnly: false, buffers: { work: 0, study: 0, doctor: 0, cross: 0 }, checks: [], sources: [] };
}

let plans = {};
let currentMajor = null;
let activeView = null;
let trigger = null;
let previous = null;
let lastChange = null;
let pendingRecord = false;

function plan() {
  return plans[currentMajor];
}

function career() {
  const chosen = occupations[plan().job];
  if (chosen) return chosen;
  const major = majors[currentMajor];
  return {
    name: major.career, start: major.start, tasks: major.tasks,
    order: currentMajor === 'ai' ? occupations.research.order : occupations.engineer.order,
  };
}

function routeFor(key) {
  if (key === 'doctor') {
    const study = routeFor('study');
    return {
      name: '博士研究', years: 10,
      reason: '用更长周期深入研究问题，持续验证研究兴趣和成果。',
      conditions: '核验导师方向、培养与资助条件、实际学制，以及目标岗位是否需要博士训练。',
      evidence: '对照学校培养方案、近年研究成果和目标岗位的公开要求。',
      steps: [...study.steps, '博士阶段推进长期课题，并保留可迁移的工程实践'],
    };
  }
  return { ...routes[key], ...majors[currentMajor].routes?.[key] };
}

function displayedRoute(key) {
  return key === 'study' && plan().main === 'doctor' ? 'doctor' : key;
}

function orderedRoutes() {
  return career().order.map(displayedRoute);
}

function endYear(key, state = plan()) {
  return state.start + routeFor(key).years + state.buffers[key];
}

function windowAt(year) {
  const index = windows.findIndex(({ through }) => year <= through);
  return { ...windows[index], ...outlookDetails[index] };
}

function outlook(key) {
  return windowAt(endYear(key));
}

function filterReason(key) {
  const over = routeFor(key).years + plan().buffers[key] - bachelorYears;
  return plan().bachelorOnly && over > 0 ? `晚于本科毕业 ${over} 年` : '';
}

function routeReason(key) {
  const route = routeFor(key);
  if (!plan().job) return route.reason;
  if (plan().job === 'research' && (key === 'study' || key === 'doctor')) {
    return '研究训练能练习文献阅读、实验设计与结果评估，仍需核对目标岗位要求。';
  }
  if (plan().job === 'product' && key === 'cross') {
    return '领域项目可以同时验证需求分析、技术可行性与跨角色协作。';
  }
  if (plan().job === 'engineer' && key === 'work') {
    return '项目和实习能尽早验证开发、测试和交付能力，满足条件后可在本科毕业时尝试求职。';
  }
  return route.reason;
}

const panel = document.querySelector('#detail-panel');
const title = document.querySelector('#panel-title');
const content = document.querySelector('#panel-content');
const notice = document.querySelector('#change-notice');
const compareButton = document.querySelector('#compare-button');
const forkButton = document.querySelector('.fork');
const map = document.querySelector('.map');
const status = document.querySelector('#live-status');
const conditions = document.querySelector('.conditions');
const directory = document.querySelector('#home');
const computer = document.querySelector('#computer-view');
const mapView = document.querySelector('#map-view');
const directoryBack = document.querySelector('#directory-back');
const majorTitle = document.querySelector('#major-title');
const careerButton = document.querySelector('#career-name');
const buttons = [...map.querySelectorAll('[data-route]')];
const viewButtons = [...document.querySelectorAll('[data-panel-view]')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function buttonFor(key) {
  return buttons.find((element) => displayedRoute(element.dataset.route) === key);
}

function updateMap() {
  const selectedCareer = career();
  careerButton.textContent = selectedCareer.name;
  document.querySelector('#career-label').textContent = plan().job ? '目标职业' : '示例职业';
  document.querySelector('#map-start').textContent = selectedCareer.start;
  document.querySelector('#map-entry-year').textContent = plan().start;
  document.querySelector('#map-outlook').href = deepHref('outlook', plan().main);
  document.querySelector('#map-timeline').href = deepHref('timeline', plan().main);
  document.querySelector('.via-study').textContent = plan().main === 'doctor' ? '博士课题与实验' : '读研与实验';
  conditions.querySelector('[value="four"]').checked = plan().bachelorOnly;
  conditions.querySelector('[value="all"]').checked = !plan().bachelorOnly;

  for (const button of buttons) {
    const key = displayedRoute(button.dataset.route);
    const line = map.querySelector(`[data-line="${button.dataset.route}"]`);
    const reason = filterReason(key);
    const expanded = key === activeView;
    const match = plan().bachelorOnly && !reason;
    const marker = button.querySelector('.reason');
    button.querySelector('strong').textContent = routeFor(key).name;
    button.querySelector('[data-year]').textContent = endYear(key);
    marker.textContent = reason;
    marker.hidden = !reason;
    button.setAttribute('aria-expanded', String(expanded));
    button.classList.toggle('is-out', Boolean(reason));
    button.classList.toggle('is-match', match);
    button.classList.toggle('is-main', key === plan().main);
    line.classList.toggle('is-out', Boolean(reason));
    line.classList.toggle('is-match', match);
    line.classList.toggle('is-active', expanded);
  }

  map.toggleAttribute('data-highlight', plan().bachelorOnly || routeKeys.includes(activeView) || activeView === 'fork');
  forkButton.setAttribute('aria-expanded', String(activeView === 'fork'));
  compareButton.setAttribute('aria-expanded', String(activeView === 'compare'));
  for (const button of viewButtons) {
    button.setAttribute('aria-expanded', String(button.dataset.panelView === activeView));
  }
}

function panelButton(view, text) {
  return `<button type="button" data-open-view="${view}">${text}</button>`;
}

function routeButton(key, text = routeFor(key).name) {
  return `<button type="button" data-open-route="${key}">${text}</button>`;
}

function insight(year) {
  const window = windowAt(year);
  return `<p class="window">${year} 年预计入职</p>
    <p class="window" data-window>${window.label}</p>
    <p class="signal">${window.signal}</p>`;
}

function sourceLinks(route) {
  return route.source
    ? `<p><a href="${route.source}" target="_blank" rel="noopener noreferrer">查看知乎原文</a> · 原型附带链接，内容待核验</p>`
    : '';
}

function routeContent(key) {
  const route = routeFor(key);
  const reason = filterReason(key);
  const buffer = plan().buffers[key];
  return `
    <p class="sample">示例数据 · ${plan().main === key ? '主路线' : '候选路线'} · ${routeNotes[key].training}</p>
    ${insight(endYear(key))}
    ${reason ? `<p class="warning">${reason}</p>` : ''}
    <section class="panel-block">
      <h3>${route.name}缓冲</h3>
      <div class="buffer-controls">
        ${bufferYears.map((number) => `<button type="button" data-buffer="${number}" aria-pressed="${buffer === number}">${number === 0 ? '不加缓冲' : number === 1 ? '加一年缓冲' : `加 ${number} 年`}</button>`).join('')}
      </div>
    </section>
    <div class="panel-actions">
      ${deepLink('outlook', key, '查看行业研判')}
      ${deepLink('timeline', key, '查看培养时间轴')}
    </div>
    <details>
      <summary>适用条件、取舍和依据</summary>
      <dl class="fact-list"><dt>路线理由</dt><dd>${routeReason(key)}</dd>
      <dt>适用条件</dt><dd>${route.conditions}</dd><dt>投入与取舍</dt><dd>${routeNotes[key].tradeoff}</dd>
      <dt>核验依据</dt><dd>${route.evidence}</dd></dl>
      ${sourceLinks(route)}
    </details>
    <div class="panel-actions">
      ${plan().main === key ? '' : '<button type="button" data-set-main>设为主路线</button>'}
    </div>
    <details>
      <summary>查知乎上的路线经验</summary>
      ${zhihuSearchSection(key, '核对这条路线的实际经历')}
    </details>`;
}

function forkContent() {
  const selectedCareer = career();
  return `<p class="sample">职业情景示例</p><p>${selectedCareer.tasks}</p>
    <div class="panel-actions">${panelButton('career', '查看或更换职业')}</div>
    ${orderedRoutes().map((key) => {
      const route = routeFor(key);
      return `<details class="fork-route"><summary>${route.name}</summary>
        <dl class="fact-list"><dt>路线理由</dt><dd>${routeReason(key)}</dd>
        <dt>适用条件</dt><dd>${route.conditions}</dd><dt>核验依据</dt><dd>${route.evidence}</dd></dl>
        ${sourceLinks(route)}
        ${routeButton(key, '打开路线')}
      </details>`;
    }).join('')}`;
}

function compareContent() {
  const current = plan().main;
  const other = routeFor(current).years === bachelorYears ? 'study' : 'work';
  const buffer = plan().buffers[current];
  return `<p class="sample">示例数据 · 同以 ${plan().start} 年入学计算</p>
    <table class="compare-table">
      <thead><tr><th scope="col">路线</th><th scope="col">预计入职</th><th scope="col">研判状态</th></tr></thead>
      <tbody>${orderedRoutes().map((key) => `<tr>
        <th scope="row">${routeButton(key)}${key === current ? '<small class="comparison-main">主路线</small>' : ''}</th>
        <td>${endYear(key)} 年${filterReason(key) ? `<br>${filterReason(key)}` : ''}</td>
        <td>${outlook(key).label}</td></tr>`).join('')}</tbody>
    </table>
    <details>
      <summary>只比较培养年限</summary>
      <p>两种安排同样预留 ${buffer} 年，单独看学制带来的变化。</p>
      ${[current, other].map((key) => {
        const year = plan().start + routeFor(key).years + buffer;
        return `<section class="panel-block"><h3>${routeFor(key).name} · ${year} 年</h3>
          <p>${windowAt(year).label}</p><p>${windowAt(year).signal}</p></section>`;
      }).join('')}
    </details>
    <div class="panel-actions">${panelButton('record', '查看探索记录')}</div>
    <details>
      <summary>查知乎上的路线取舍</summary>
      ${zhihuSearchSection('compare', '对照就业、读研和交叉实践')}
    </details>`;
}

function selectOptions(values, selected, format = (value) => value) {
  return values.map((value) => `<option value="${value}" ${value === selected ? 'selected' : ''}>${format(value)}</option>`).join('');
}

function planContent() {
  const state = plan();
  return `<p class="sample">示例学制 · 实际年限以学校培养方案为准</p>
    <form id="plan-form" class="plan-form">
      <label>预计本科入学年份
        <select name="start">${selectOptions(admissionYears, state.start, (year) => `${year} 年`)}</select>
      </label>
      <label>主路线
        <select name="main">${selectOptions(routeKeys, state.main, (key) => routeFor(key).name)}</select>
      </label>
      <label>主路线额外缓冲
        <select name="buffer">${selectOptions(bufferYears, state.buffers[state.main], (value) => `${value} 年`)}</select>
      </label>
      <p class="plan-preview" id="plan-preview" aria-live="polite"></p>
      <div class="panel-actions"><button class="primary-action" type="submit">应用到地图</button>
      <button type="button" data-compare-years>还不确定，比较两种安排</button></div>
      <div id="draft-compare" hidden></div>
    </form>`;
}

function getDraft(form) {
  return { start: Number(form.elements.start.value), key: form.elements.main.value, buffer: Number(form.elements.buffer.value) };
}

function updateDraft(form) {
  if (!form) return;
  const { start, key, buffer } = getDraft(form);
  const year = start + routeFor(key).years + buffer;
  form.querySelector('#plan-preview').textContent = `${year} 年预计入职 · ${windowAt(year).label}`;
  const comparison = form.querySelector('#draft-compare');
  if (!comparison.hidden) {
    const alternative = routeFor(key).years === bachelorYears ? 'study' : 'work';
    const alternativeYear = start + routeFor(alternative).years + buffer;
    comparison.innerHTML = `<p>同样预留 ${buffer} 年</p><p><strong>${routeFor(key).name} · ${year} 年</strong><br>${windowAt(year).label}</p>
      <p><strong>${routeFor(alternative).name} · ${alternativeYear} 年</strong><br>${windowAt(alternativeYear).label}</p>`;
  }
}

function careerContent() {
  const selected = career();
  const choices = Object.entries(occupations);
  return `<p class="sample">职业任务示例</p>
    <div class="career-options" aria-label="目标职业">${choices.map(([key, job]) =>
      `<button type="button" data-job="${key}" aria-pressed="${plan().job === key}">${job.name}</button>`).join('')}</div>
    <section class="panel-block">
      <h3>${selected.name}</h3>
      <dl class="fact-list"><dt>实际任务</dt><dd>${selected.tasks}</dd>
        <dt>如何验证进入条件</dt><dd>${selected.entry || '核对岗位说明，比较学历、技能、项目和实习要求。'}</dd>
        <dt>可探索的专业</dt><dd>${selected.directions || majors[currentMajor].name}</dd>
        <dt>主路线对应窗口</dt><dd>${outlook(plan().main).label}</dd></dl>
    </section>
    <div class="panel-actions">${panelButton('compare', '比较该职业的路线')}</div>
    <details>
      <summary>查知乎上的职业经历</summary>
      ${zhihuSearchSection('career', '了解工作日常与入行要求')}
    </details>`;
}

function recordContent() {
  const state = plan();
  const key = state.main;
  const selected = career();
  return `<p class="sample">计算机与数字技术 · ${majors[currentMajor].name}</p>
    <p><strong>${selected.name}</strong> · ${routeFor(key).name} · ${endYear(key)} 年预计入职</p>
    <p>${outlook(key).label}。${outlook(key).uncertainty}</p>
    <details><summary>候选路线与取舍</summary>
      <ul>${orderedRoutes().map((route) => `<li><strong>${routeFor(route).name} · ${endYear(route)} 年</strong><br>${routeNotes[route].tradeoff}</li>`).join('')}</ul>
    </details>
    <section class="panel-block">
      <h3>下一步验证</h3>
      <div class="checklist">${checkItems.map((task, index) => `<label><input type="checkbox" data-check="${index}" ${state.checks.includes(index) ? 'checked' : ''}> ${task}</label>`).join('')}</div>
    </section>
    <section class="panel-block">
      <h3>已加入的知乎原文</h3>
      <div id="saved-zhihu-sources" class="saved-zhihu-sources" tabindex="-1"></div>
    </section>
    <details>
      <summary>用知乎找核验线索</summary>
      ${zhihuSearchSection('record', '补充待核验的资料')}
    </details>
    <div class="panel-actions">
      <button type="button" class="primary-action" data-record="save">保存到此浏览器</button>
      <button type="button" data-record="download">下载探索记录</button>
      <button type="button" data-record="restore">恢复已保存记录</button>
      ${deepLink('outlook', key, '查看依据')}
      <button type="button" data-record="reset">重新开始</button>
    </div>
    <p class="inline-feedback" role="status" id="record-feedback"></p>`;
}

const views = {
  compare: { title: '路线对照', render: compareContent },
  fork: { title: '分岔口', render: forkContent },
  plan: { title: '培养安排', render: planContent },
  career: { title: '想了解哪份工作？', render: careerContent },
  record: { title: '探索记录', render: recordContent },
};

function renderNotice(keepOpen = false) {
  if (!lastChange) {
    notice.replaceChildren();
    return;
  }
  const { key, before, after } = lastChange;
  const earlier = windowAt(before);
  const later = windowAt(after);
  notice.innerHTML = `<details class="change-note" ${keepOpen ? 'open' : ''}>
    <summary>查看变化 · ${before} → ${after} 年</summary>
    <p>${routeFor(key).name} · ${later.label}</p>
    <p>${earlier.label === later.label ? '调整后仍在同一研判窗口。' : `由「${earlier.label}」切换到「${later.label}」。`}</p>
    <p>${later.coverage} 培养内容与招聘要求仍需逐项核验。</p>
    <button type="button" data-undo>撤销本次修改</button>
  </details>`;
}

function renderPanel(preserve = false) {
  const scroll = panel.scrollTop;
  const details = preserve ? [...content.querySelectorAll('details')].map((item) => item.open) : [];
  const changeOpen = preserve && Boolean(notice.querySelector('details')?.open);
  const focused = preserve ? document.activeElement : null;
  const view = views[activeView];
  title.textContent = view ? view.title : routeFor(activeView).name;
  content.innerHTML = view ? view.render() : routeContent(activeView);
  if (activeView === 'record') renderSavedSources(content.querySelector('#saved-zhihu-sources'), plan());
  updateDraft(content.querySelector('#plan-form'));
  details.forEach((open, index) => {
    if (open && content.querySelectorAll('details')[index]) content.querySelectorAll('details')[index].open = true;
  });
  renderNotice(changeOpen);
  if (focused && focused.dataset) {
    const attribute = ['data-job', 'data-buffer'].find((name) => focused.hasAttribute(name));
    if (attribute) content.querySelector(`[${attribute}="${focused.getAttribute(attribute)}"]`)?.focus({ preventScroll: true });
  }
  panel.scrollTop = preserve ? scroll : 0;
}

function openPanel(view, from, { moveFocus = true } = {}) {
  const wasClosed = panel.hidden;
  if (wasClosed || !panel.contains(from)) trigger = from;
  activeView = view;
  panel.hidden = false;
  renderPanel();
  updateMap();
  if (!reduceMotion.matches) {
    panel.animate(
      [{ opacity: 0.78, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
      { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }
  if (moveFocus) {
    title.focus({ preventScroll: true });
    if (matchMedia('(max-width: 900px)').matches) {
      (wasClosed ? panel : title).scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
    }
  }
}

function closePanel(moveFocus = true) {
  if (!activeView) return;
  panel.hidden = true;
  activeView = null;
  updateMap();
  if (moveFocus) trigger?.focus({ preventScroll: false });
}

const storageKey = 'graduation-explorer-v1';

function announce(message, feedback = null) {
  if (feedback) feedback.textContent = message;
  else status.textContent = message;
}

function changeTiming(key, apply, from = key) {
  const state = plan();
  const before = endYear(from);
  previous = { start: state.start, main: state.main, buffers: { ...state.buffers } };
  apply(state);
  const after = endYear(key);
  lastChange = { key, before, after };
  updateMap();
  if (activeView) renderPanel(true);
  announce(`${routeFor(key).name} · ${after} 年预计入职。${outlook(key).label}。`);
}

function validSavedPlan(value) {
  const state = createPlan();
  if (!value || !admissionYears.includes(value.start) || !routeKeys.includes(value.main)) return null;
  state.start = value.start;
  state.main = value.main;
  state.job = Object.hasOwn(occupations, value.job) ? value.job : '';
  state.bachelorOnly = value.bachelorOnly === true;
  for (const key of routeKeys) {
    if (bufferYears.includes(value.buffers?.[key])) state.buffers[key] = value.buffers[key];
  }
  if (Array.isArray(value.checks)) {
    state.checks = value.checks.filter((index) => Number.isInteger(index) && index >= 0 && index < checkItems.length);
  }
  if (Array.isArray(value.sources)) state.sources = value.sources.map(normalizeSource).filter(Boolean);
  return state;
}

function restoreRecord(feedback) {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) {
      announce('还没有保存的探索记录。', feedback);
      return;
    }
    const data = JSON.parse(saved);
    const state = validSavedPlan(data?.state);
    if (!state || !Object.hasOwn(majors, data.major)) {
      announce('这份记录无法恢复，可以重新开始探索。', feedback);
      return;
    }
    plans[data.major] = state;
    previous = lastChange = null;
    pendingRecord = true;
    if (location.hash === `#${data.major}`) applyHash(true);
    else location.hash = data.major;
  } catch {
    announce('浏览器无法读取已保存记录。', feedback);
  }
}

function downloadRecord() {
  const state = plan();
  const job = career();
  const main = state.main;
  const text = [
    '毕业以后 · 探索记录',
    `行业：计算机与数字技术`,
    `专业：${majors[currentMajor].name}`,
    `职业：${job.name}`,
    `主路线：${routeFor(main).name} · ${state.start} 年入学 · 缓冲 ${state.buffers[main]} 年 · ${endYear(main)} 年预计入职`,
    `研判：${outlook(main).label}。${outlook(main).scenario} ${outlook(main).coverage}`,
    '', '候选路线',
    ...orderedRoutes().map((key) => `${routeFor(key).name} · ${endYear(key)} 年。${routeReason(key)} ${routeNotes[key].tradeoff}`),
    '', '下一步验证',
    ...checkItems.map((item, index) => `${state.checks.includes(index) ? '已标记' : '待核验'} · ${item}`),
    ...(state.sources.length ? ['', '已加入的知乎原文', ...state.sources.map((source) =>
      [source.title, source.author, sourceDate(source), source.url].filter(Boolean).join(' · '))] : []),
    '', '资料边界：培养年限为示例假设。社区资料的适用范围以原文及发布背景为准。',
  ].join('\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = '毕业以后-探索记录.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function recordAction(action) {
  const feedback = content.querySelector('#record-feedback');
  switch (action) {
    case 'save':
      try {
        localStorage.setItem(storageKey, JSON.stringify({ major: currentMajor, state: plan() }));
        announce('已保存到此浏览器。', feedback);
      } catch {
        announce('浏览器未允许保存，可以下载记录。', feedback);
      }
      break;
    case 'download':
      downloadRecord();
      announce('已开始下载探索记录。', feedback);
      break;
    case 'restore':
      restoreRecord(feedback);
      break;
    case 'reset':
      plans = {};
      previous = lastChange = null;
      location.hash = 'home';
      break;
  }
}

function togglePanel(view, button) {
  if (activeView === view) closePanel();
  else openPanel(view, button);
}

for (const button of buttons) {
  button.addEventListener('click', () => togglePanel(displayedRoute(button.dataset.route), button));
}
for (const button of viewButtons) {
  button.addEventListener('click', () => togglePanel(button.dataset.panelView, button));
}
forkButton.addEventListener('click', () => togglePanel('fork', forkButton));
compareButton.addEventListener('click', () => togglePanel('compare', compareButton));
document.querySelector('.panel-close').addEventListener('click', () => closePanel());
document.querySelector('#restore-home').addEventListener('click', () => restoreRecord(document.querySelector('#home-feedback')));

conditions.addEventListener('change', (event) => {
  if (event.target.name !== 'timing') return;
  plan().bachelorOnly = event.target.value === 'four';
  updateMap();
  if (activeView && activeView !== 'plan') renderPanel(true);
  const count = orderedRoutes().filter((key) => !filterReason(key)).length;
  announce(plan().bachelorOnly ? `已按本科毕业时间筛选。${count} 条路线符合条件。` : '培养时间不限，显示全部路线。');
});

panel.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.openRoute) {
    openPanel(data.openRoute, button);
  } else if (data.openView) {
    openPanel(data.openView, button);
  } else if (data.buffer !== undefined) {
    const key = activeView;
    const buffer = Number(data.buffer);
    if (plan().buffers[key] !== buffer) changeTiming(key, (state) => { state.buffers[key] = buffer; });
  } else if (data.setMain !== undefined) {
    const key = activeView;
    changeTiming(key, (state) => { state.main = key; }, plan().main);
    title.focus({ preventScroll: true });
  } else if (data.job) {
    plan().job = data.job;
    updateMap();
    renderPanel(true);
    announce(`目标职业已更新为${career().name}。`);
  } else if (data.undo !== undefined && previous) {
    Object.assign(plan(), previous);
    previous = lastChange = null;
    if (activeView === 'doctor' && plan().main !== 'doctor') activeView = 'plan';
    updateMap();
    renderPanel(true);
    title.focus({ preventScroll: true });
    announce('已恢复本次修改前的培养安排。');
  } else if (data.compareYears !== undefined) {
    const comparison = content.querySelector('#draft-compare');
    comparison.hidden = !comparison.hidden;
    button.setAttribute('aria-expanded', String(!comparison.hidden));
    button.textContent = comparison.hidden ? '还不确定，比较两种安排' : '收起年限对照';
    updateDraft(button.form);
  } else if (data.record) {
    recordAction(data.record);
  }
});

panel.addEventListener('change', (event) => {
  const input = event.target;
  if (input.matches('[data-check]')) {
    const index = Number(input.dataset.check);
    const checks = plan().checks;
    plan().checks = input.checked ? [...checks, index] : checks.filter((value) => value !== index);
  } else if (input.form?.id === 'plan-form') {
    if (input.name === 'main') input.form.elements.buffer.value = plan().buffers[input.value];
    updateDraft(input.form);
  }
});

panel.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id !== 'plan-form') return;
  event.preventDefault();
  const { start, key, buffer } = getDraft(form);
  const { main, start: oldStart, buffers } = plan();
  if (start === oldStart && key === main && buffer === buffers[key]) {
    announce('培养安排与当前地图一致。');
    return;
  }
  changeTiming(key, (state) => {
    state.start = start;
    state.main = key;
    state.buffers[key] = buffer;
  }, main);
  title.focus({ preventScroll: true });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && activeView) closePanel();
});

const deepView = document.querySelector('#deep-view');
const deepPages = { outlook: '行业研判', timeline: '培养时间轴' };

function deepHref(page, key) {
  return `#${currentMajor}/${page}/${key}`;
}

function mapHref(key) {
  return orderedRoutes().includes(key) ? `#${currentMajor}/route/${key}` : `#${currentMajor}`;
}

function deepLink(page, key, label = deepPages[page]) {
  return `<a href="${deepHref(page, key)}">${label}</a>`;
}

function routeStops(page, key) {
  const candidates = [...new Set([...orderedRoutes(), key])];
  return `<nav class="route-stops" aria-label="切换培养路线">${candidates.map((item) =>
    `<a href="${deepHref(page, item)}"${key === item ? ' aria-current="page"' : ''}>
      <strong>${routeFor(item).name}</strong><span>${endYear(item)} 年入职</span>
    </a>`).join('')}</nav>`;
}

const zhihuTopics = {
  majors: [
    ['比较专业课程', '计算机科学与技术 软件工程 人工智能 本科 课程 区别'],
    ['看本科培养体验', '计算机相关专业 本科 学习体验 转专业 就业'],
  ],
  career: [
    ['看日常工作', '日常工作 实际体验'],
    ['看入行要求', '校招 入门 学历 项目要求'],
  ],
  work: [
    ['找项目与实习经验', '本科 项目 实习 经验'],
    ['看本科校招', '本科 校招 岗位要求'],
  ],
  study: [
    ['了解实验室日常', '硕士 研究方向 实验室 经验'],
    ['看读研与就业取舍', '本科就业 读研 取舍 经验'],
  ],
  doctor: [
    ['了解博士培养', '博士 培养 课题 导师 经验'],
    ['看博士毕业去向', '博士 就业 工业界 经验'],
  ],
  cross: [
    ['找交叉项目案例', '跨专业 实践 项目 经验'],
    ['看转方向经历', '领域交叉 转方向 就业 经验'],
  ],
  outlook: [
    ['查行业观察', '行业变化 工作经验'],
    ['查招聘变化', 'AI 工具 校招 岗位要求 工作变化'],
  ],
  compare: [
    ['比较本科就业和读研', '本科就业 读研 学制 机会成本 经验'],
    ['了解转方向的成本', '跨专业 就业 转方向 项目 学习成本'],
  ],
  record: [
    ['查岗位核验线索', '校招 招聘要求 面试 经验'],
    ['查学校培养体验', '本科 课程 培养方案 经验'],
  ],
};

function zhihuSearchSection(topic, heading) {
  const context = topic === 'majors' ? '' : `${majors[currentMajor].name} ${career().name}`;
  const presets = zhihuTopics[topic].map(([label, terms]) => [label, [context, terms].filter(Boolean).join(' ')]);
  return `<div class="zhihu-module">
    <h3>${heading}</h3>
    <form class="zhihu-search">
      <div class="zhihu-presets" aria-label="搜索主题">
        ${presets.map(([label, query]) => `<button type="button" data-zhihu-preset="${query}">${label}</button>`).join('')}
      </div>
      <label class="zhihu-field">
        <span>搜索关键词</span>
        <input type="search" name="query" maxlength="120" value="${presets[0][1]}" required>
      </label>
      <button class="zhihu-submit" type="submit">搜索知乎</button>
    </form>
    <p class="zhihu-feedback" role="status"></p>
    <ul class="zhihu-results"></ul>
  </div>`;
}

function sourceLink(source) {
  const link = document.createElement('a');
  link.href = source.url;
  link.textContent = source.title;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function normalizeSource(item) {
  if (typeof item?.url !== 'string' || typeof item.title !== 'string' || !item.title.trim()) return null;
  try {
    const url = new URL(item.url);
    if (url.protocol !== 'https:' || url.username || url.password ||
        (url.hostname !== 'zhihu.com' && !url.hostname.endsWith('.zhihu.com'))) return null;
    return {
      url: url.href,
      title: item.title,
      author: typeof item.author === 'string' ? item.author : '',
      timestamp: typeof item.timestamp === 'number' ? item.timestamp : null,
    };
  } catch {
    return null;
  }
}

function sourceIdentity(source) {
  const url = new URL(source.url);
  return `${url.origin}${url.pathname.replace(/\/$/, '')}`;
}

function sourceDate(source) {
  const date = new Date(source.timestamp * 1000);
  return source.timestamp > 0 && Number.isFinite(date.getTime())
    ? date.toLocaleDateString('zh-CN', { timeZone: 'Asia/Shanghai' })
    : '';
}

function cleanZhihuText(text) {
  return typeof text === 'string' ? text.replace(/<\/?em>/gi, '').replace(/[\t ]+/g, ' ').trim() : '';
}

function compactText(text, limit = 86) {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= limit) return flat;
  const prefix = flat.slice(0, limit);
  const end = Math.max(prefix.lastIndexOf('。'), prefix.lastIndexOf('；'), prefix.lastIndexOf('？'), prefix.lastIndexOf('！'));
  return end >= limit / 2 ? prefix.slice(0, end + 1) : `${prefix.trimEnd()}…`;
}

function renderSavedSources(container, state) {
  if (!container) return;
  container.replaceChildren();
  if (!state.sources.length) {
    const empty = document.createElement('p');
    empty.textContent = '还没有加入原文。可以用下方主题搜索，或回路线详情查找。';
    container.append(empty);
    return;
  }
  const list = document.createElement('ul');
  for (const source of state.sources) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '移出';
    button.setAttribute('aria-label', `移出 ${source.title}`);
    button.addEventListener('click', () => {
      const idx = state.sources.findIndex((saved) => sourceIdentity(saved) === sourceIdentity(source));
      if (idx < 0) return;
      state.sources.splice(idx, 1);
      renderSavedSources(container, state);
      container.focus();
    });
    item.append(sourceLink(source), button);
    list.append(item);
  }
  container.append(list);
}

function renderZhihuResults(list, items, state) {
  list.replaceChildren();
  const sources = items.flatMap((item) => {
    const source = normalizeSource(item);
    return source ? [{ source, summary: cleanZhihuText(item.summary), excerpt: cleanZhihuText(item.excerpt) }] : [];
  });
  const seen = new Set();
  for (const { source, summary, excerpt } of sources) {
    const identity = sourceIdentity(source);
    if (seen.has(identity)) continue;
    seen.add(identity);
    const entry = document.createElement('li');
    entry.className = 'evidence-sign';
    const heading = document.createElement('h4');
    heading.textContent = source.title.replace(/\s*[-–—]\s*知乎\s*$/u, '');
    const metadata = document.createElement('p');
    metadata.className = 'zhihu-result-meta';
    metadata.textContent = ['知乎', source.author, sourceDate(source)].filter(Boolean).join(' · ');
    const reply = document.createElement('p');
    reply.className = 'evidence-excerpt';
    const snippet = compactText((excerpt || summary).replace(/^[·•・\-–—\s]+/u, ''), 76);
    reply.textContent = snippet ? `摘要摘录 · ${snippet}` : '可打开原文查看内容。';
    const actions = document.createElement('div');
    actions.className = 'evidence-actions';
    const link = sourceLink(source);
    link.textContent = '查看知乎原文';
    link.setAttribute('aria-label', `查看知乎原文 · ${heading.textContent}`);
    actions.append(link);
    entry.append(heading, reply, metadata, actions);

    if (summary && (excerpt ? summary !== excerpt : summary.length > 76)) {
      const detail = document.createElement('details');
      const toggle = document.createElement('summary');
      toggle.textContent = '展开更多摘要';
      const expanded = document.createElement('p');
      expanded.textContent = compactText(summary, 420);
      detail.append(toggle, expanded);
      entry.append(detail);
    }

    if (state) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'zhihu-save';
      const isSaved = () => state.sources.some((saved) => sourceIdentity(saved) === identity);
      const update = () => {
        button.textContent = isSaved() ? '已加入探索记录' : '加入探索记录';
        button.setAttribute('aria-pressed', String(isSaved()));
      };
      update();
      button.addEventListener('click', () => {
        if (!isSaved()) state.sources.push(source);
        else state.sources = state.sources.filter((saved) => sourceIdentity(saved) !== identity);
        update();
        renderSavedSources(document.querySelector('#saved-zhihu-sources'), state);
      });
      actions.append(button);
    }
    list.append(entry);
  }
  return seen.size;
}

async function fetchZhihuItems(query) {
  const response = await fetch('/api/zhihu/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || '搜索暂时不可用。');
  if (!Array.isArray(data.items)) throw new Error('知乎搜索结果格式有误。');
  return data.items;
}

document.addEventListener('click', (event) => {
  const preset = event.target.closest('[data-zhihu-preset]');
  if (!preset) return;
  preset.form.elements.query.value = preset.dataset.zhihuPreset;
  preset.form.requestSubmit();
});

document.addEventListener('submit', async (event) => {
  const form = event.target;
  if (!form.matches('.zhihu-search')) return;
  event.preventDefault();
  const module = form.closest('.zhihu-module');
  const feedback = module.querySelector('.zhihu-feedback');
  if (location.protocol === 'file:') {
    feedback.textContent = '请从本地服务地址打开项目，使用知乎搜索。';
    return;
  }
  const list = module.querySelector('.zhihu-results');
  const submit = form.querySelector('.zhihu-submit');
  if (submit.disabled) return;
  const query = form.elements.query.value.trim();
  if (!query) {
    feedback.textContent = '请填写搜索关键词。';
    return;
  }
  const state = form.closest('#computer-view') ? null : plan();
  const controls = [...form.elements];
  controls.forEach((control) => { control.disabled = true; });
  feedback.textContent = '正在搜索知乎…';
  list.replaceChildren();
  try {
    const count = renderZhihuResults(list, await fetchZhihuItems(query), state);
    feedback.textContent = count ? `找到 ${count} 条资料。` : '没有找到相关内容，试试换一组关键词。';
  } catch (error) {
    feedback.textContent = error instanceof TypeError ? '暂时无法连接搜索服务，请稍后重试。' : '知乎搜索未完成。' + error.message;
  } finally {
    controls.forEach((control) => { control.disabled = false; });
  }
});

const outlookFacets = {
  work: [
    { title: '项目和实习怎样帮你入行', query: '本科就业 项目实习 校招 经验', check: /实习|项目|作品|面经|校招/u },
    { title: '哪些岗位有更高的门槛', query: '校招 本科学历 门槛 硕士', check: /学历|筛选|门槛|本硕|研究生|硕士/u },
  ],
  study: [
    { title: '研究训练在哪些岗位有价值', query: '读研 实验室 项目 研究 就业 经验', check: /实验|科研|论文|研究|课题/u },
    { title: '读研回报取决于哪些条件', query: '读研还是就业 硕士 方向 取舍', check: /方向|就业|岗位|求职|成本|学历/u },
  ],
  doctor: [
    { title: '博士训练能积累什么', query: '博士 研究成果 工业界 就业 经验', check: /博士|课题|论文|科研/u },
    { title: '哪些成本和出口要提前核对', query: '博士 毕业 求职 转行 培养 年限', check: /转行|毕业|工业界|年限|岗位|教职/u },
  ],
  cross: [
    { title: '哪些领域经验可以迁移', query: '跨专业 项目 领域 实践 就业 经验', check: /跨[专业界]|交叉|迁移|领域|项目/u },
    { title: '转换方向要补哪些门槛', query: '跨专业 求职 转行 门槛 能力', check: /转行|成本|门槛|基础|学历|经验/u },
  ],
};

const outlookSearchCache = new Map();
const roleSignals = [
  [/算法|人工智能|机器学习|深度学习|模型评估|大模型/u, '算法研发'],
  [/软件|开发|编程|工程师|程序员|后端|前端/u, '软件开发'],
  [/产品经理|技术产品|用户需求|解决方案/u, '技术产品'],
  [/系统|软件|后端|分布式|数据库|开发/u, '计算机系统开发'],
];

function outlookSearchContext(key) {
  const role = career().name;
  const roleIndex = /算法/u.test(role) ? 0 : /产品/u.test(role) ? 2 : /系统/u.test(role) ? 3 : 1;
  const [signal, term] = roleSignals[roleIndex];
  const year = endYear(key);
  const phase = year >= 2035 ? '核对长期可迁移能力' : year >= 2032 ? '比较培养投入和岗位要求' : '核对近届招聘与实际工作';
  const extra = year >= 2035 ? '能力' : year >= 2032 ? '岗位方向' : '';
  return {
    year,
    phase,
    state: plan(),
    facets: outlookFacets[key].map((facet) => ({
      ...facet,
      signal,
      query: [term, facet.query, extra].filter(Boolean).join(' '),
    })),
  };
}

function cachedZhihuItems(query) {
  if (outlookSearchCache.has(query)) return outlookSearchCache.get(query);
  const pending = fetchZhihuItems(query).catch((error) => {
    outlookSearchCache.delete(query);
    throw error;
  });
  outlookSearchCache.set(query, pending);
  return pending;
}

function extractViewpoints(items, facet, used) {
  const candidates = items.flatMap((item, index) => {
    const source = normalizeSource(item);
    if (!source || used.has(sourceIdentity(source))) return [];
    const summary = cleanZhihuText(item.summary);
    if (!facet.signal.test(`${source.title} ${summary}`)) return [];
    const sentences = summary.match(/[^。！？；!\n]+[。！？；!]?/gu) || [];
    const excerpt = sentences
      .map((text) => text.trim())
      .filter((text) => text.length >= 14 && facet.check.test(text))
      .sort((left, right) => Number(facet.signal.test(right)) - Number(facet.signal.test(left)))[0];
    if (!excerpt) return [];
    const relevance = Number(facet.signal.test(source.title)) * 2 + Number(facet.signal.test(excerpt)) * 3;
    return [{ ...item, excerpt, relevance, index }];
  }).sort((a, b) => b.relevance - a.relevance || (b.timestamp || 0) - (a.timestamp || 0) || a.index - b.index);
  const selected = [];
  for (const item of candidates) {
    const identity = sourceIdentity(item);
    if (used.has(identity)) continue;
    used.add(identity);
    selected.push(item);
    if (selected.length === 2) break;
  }
  return selected;
}

function loadOutlookEvidence(root, context) {
  const status = root.querySelector('.outlook-status');
  const groups = root.querySelector('.outlook-groups');
  const retry = root.querySelector('.outlook-retry');
  if (location.protocol === 'file:') {
    status.textContent = '请打开本地服务地址，加载真实知乎资料。';
    return;
  }

  const load = async () => {
    retry.hidden = true;
    root.setAttribute('aria-busy', 'true');
    status.textContent = '正在整理相关知乎资料…';
    const results = await Promise.allSettled(context.facets.map((facet) => cachedZhihuItems(facet.query)));
    if (!root.isConnected) return;
    let count = 0;
    let represented = 0;
    const used = new Set();
    groups.replaceChildren();
    results.forEach((result, index) => {
      const facet = context.facets[index];
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = facet.title;
      section.append(heading);
      if (result.status === 'fulfilled') {
        const selected = extractViewpoints(result.value, facet, used);
        const list = document.createElement('ul');
        list.className = 'zhihu-results';
        const listed = renderZhihuResults(list, selected, context.state);
        if (listed) {
          count += listed;
          represented++;
          section.append(list);
        } else {
          const empty = document.createElement('p');
          empty.textContent = '本次没有找到足够相关、可摘录的观点。';
          section.append(empty);
        }
      } else {
        const error = document.createElement('p');
        error.textContent = result.reason instanceof TypeError ? '这组资料暂时无法加载。' : result.reason.message;
        section.append(error);
      }
      groups.append(section);
    });
    const failed = results.filter((result) => result.status === 'rejected').length;
    if (failed === results.length) status.textContent = '本次未能加载知乎资料。';
    else if (!count) status.textContent = '本次检索没有找到足够相关的观点。';
    else if (represented === 2) status.textContent = `整理了 ${count} 条知乎资料。两组资料可以对照看，先核对它们讨论的岗位与条件是否相同。`;
    else status.textContent = `整理了 ${count} 条知乎资料。另一侧线索不足，暂时无法比较。`;
    root.removeAttribute('aria-busy');
    retry.hidden = !failed;
  };
  retry.addEventListener('click', load);
  void load();
}

function outlookArticle(key, context) {
  const { year, phase } = context;
  const route = routeFor(key);
  const far = year >= 2035;
  return `<div class="detail-sheet editorial">
    <div class="editorial-main">
      <section aria-labelledby="thinking-title" class="outlook-boundary">
        <h2 id="thinking-title">${far ? `${year} 年行业前景 · 证据不足` : `${year} 年入职，要先核对什么`}</h2>
        <p class="lead-detail">${phase}</p>
        <p>${far ? '没有经核实的公开依据覆盖这个入职年份。下面的知乎资料只用来了解当前做法、培养取舍和可以保留的选项。' : '下方整理的是与这条路线相关的知乎经验和观点。用它们核对培养方式、岗位要求和分歧，目标年份的招聘条件仍需届时复查。'}</p>
      </section>
      <section id="outlook-evidence" aria-labelledby="live-zhihu-title">
        <h2 id="live-zhihu-title">相关观点与分歧</h2>
        <p class="outlook-status" role="status"></p>
        <button type="button" class="outlook-retry" hidden>重试加载知乎资料</button>
        <div class="outlook-groups"></div>
      </section>
      <details class="outlook-more">
        <summary>自行补充关键词</summary>
        ${zhihuSearchSection('outlook', '查找更多知乎原文')}
      </details>
    </div>
    <aside class="editorial-aside" aria-label="当前路线与核验重点">
      <h2>这条路线怎么核验</h2>
      <dl class="fact-list"><dt>当前职业</dt><dd>${career().name}</dd>
        <dt>适用条件</dt><dd>${route.conditions}</dd>
        <dt>下一步</dt><dd>${route.evidence}</dd></dl>
      <p>原文中的个人经历、判断与引用数据，需要结合作者背景、发布日期和同类岗位复查。</p>
      ${deepLink('timeline', key, '查看培养时间轴')}
    </aside>
  </div>`;
}

function timelineStops(key) {
  const state = plan();
  const start = state.start;
  const undergraduateEnd = start + bachelorYears;
  const endTraining = start + routeFor(key).years;
  const route = routeFor(key);
  const research = key === 'study' || key === 'doctor';
  const stages = [
    { date: `${start}–${start + 2} 年`, title: '本科前两年 · 打基础',
      work: route.steps[0], check: '对照目标学校课程表，找出数学、编程和专业基础课。用一次小作业或项目试试自己是否喜欢这种工作。' },
    { date: `${start + 2}–${undergraduateEnd} 年`, title: '本科后两年 · 项目与实践',
      work: route.steps[1], check: research ? '从目标院校培养方案和导师近期课题里找一个可尝试的研究问题。' :
        '留下一份可以复查的作品记录，写清任务、个人贡献、验证方法和反馈。' },
  ];
  if (research) {
    stages.push({ date: `${undergraduateEnd}–${undergraduateEnd + 3} 年`, title: '硕士阶段 · 研究训练',
      work: route.steps[2], check: '核对目标院校实际学制、研究方向和团队要求，同时保留可以面向工程岗位的项目经验。' });
  }
  if (key === 'doctor') {
    stages.push({ date: `${undergraduateEnd + 3}–${endTraining} 年`, title: '博士阶段 · 长期课题',
      work: route.steps[3], check: '核对资助、导师匹配和课题可行性，记录研究成果与可迁移技能。' });
  }
  if (state.buffers[key]) {
    stages.push({ date: `${endTraining}–${endYear(key)} 年`, title: `额外缓冲 · ${state.buffers[key]} 年`,
      work: '用于备考、调整方向或毕业过渡。', check: `只计入这条${route.name}路线。期间更新招聘要求和下一步目标。` });
  }
  stages.push({ date: `${endYear(key)} 年`, title: '预计进入职场',
    work: `以「${career().name}」为职业示例，核对岗位学历、技能和作品要求。`,
    check: `${outlook(key).label}。${outlook(key).signal}` });
  return stages;
}

function timelineArticle(key) {
  const state = plan();
  const route = routeFor(key);
  return `<div class="detail-sheet editorial">
    <div class="editorial-main">
      <h2>每个阶段要做什么</h2>
      <ol class="milestones">${timelineStops(key).map((stop) => `<li>
        <span class="milestone-date">${stop.date}</span>
        <div><h3>${stop.title}</h3><p>${stop.work}</p><p class="milestone-check"><strong>可以这样核验：</strong>${stop.check}</p></div>
      </li>`).join('')}</ol>
      <section aria-labelledby="timeline-zhihu-title">
        <h2 id="timeline-zhihu-title">用实际经历核对时间轴</h2>
        <p>查找对应培养阶段的项目、实习或研究经验。具体学制仍以学校培养方案为准。</p>
        ${zhihuSearchSection(key, '搜索这一阶段的经验')}
      </section>
    </div>
    <aside class="editorial-aside" aria-label="路线计算与适用条件">
      <h2>这条路线怎么算</h2>
      <p class="year-equation">${state.start} + ${route.years} + ${state.buffers[key]} = ${endYear(key)}</p>
      <dl class="fact-list"><dt>示例学制</dt><dd>${routeNotes[key].training}</dd>
        <dt>适用条件</dt><dd>${route.conditions}</dd>
        <dt>投入与取舍</dt><dd>${routeNotes[key].tradeoff}</dd></dl>
      <p>在校项目和实习与学制重叠。独立缓冲计入预计入职年份。</p>
      <div class="detail-steps"><a href="${mapHref(key)}">回地图调整这条路线</a>${deepLink('outlook', key, '看该年份的行业研判')}</div>
    </aside>
  </div>`;
}

function renderDeepPage(page, key) {
  const context = page === 'outlook' ? outlookSearchContext(key) : null;
  deepView.innerHTML = `<a class="detail-back" href="${mapHref(key)}">返回路线地图</a>
    <div class="detail-hero">
      <div>
        <h1 id="deep-title" tabindex="-1">${deepPages[page]}</h1>
        <p>${majors[currentMajor].name} <span>／</span> ${career().name}</p>
      </div>
      <div class="detail-year">
        <strong>${endYear(key)} <span>年</span></strong>
        <span>预计入职 · ${routeFor(key).name}</span>
      </div>
    </div>
    <div class="detail-routebar">
      ${routeStops(page, key)}
      ${deepLink(page === 'outlook' ? 'timeline' : 'outlook', key)}
    </div>
    <p class="detail-caption">${context ? outlook(key).label : `示例学制 · ${routeNotes[key].training}`}</p>
    ${context ? outlookArticle(key, context) : timelineArticle(key)}`;
  if (context) loadOutlookEvidence(deepView.querySelector('#outlook-evidence'), context);
  return deepView.querySelector('#deep-title');
}

function applyHash(moveFocus = false) {
  const view = location.hash.slice(1);
  const [majorSlug, section, routeSlug] = view.split('/');
  const deepPage = Object.hasOwn(deepPages, section) && routeKeys.includes(routeSlug);
  const legacyRoute = Object.hasOwn(routes, view) || view === 'compare';
  const majorKey = Object.hasOwn(majors, majorSlug) ? majorSlug : legacyRoute ? 'ai' : null;
  const showDeep = Boolean(majorKey && deepPage);
  const showComputer = view === 'computer';
  panel.hidden = true;
  activeView = null;
  directory.hidden = Boolean(majorKey || showComputer);
  computer.hidden = !showComputer;
  mapView.hidden = !majorKey || showDeep;
  deepView.hidden = !showDeep;
  directoryBack.hidden = !showComputer;
  compareButton.hidden = !majorKey || showDeep;

  let heading = showComputer ? document.querySelector('#computer-title') : document.querySelector('#directory-title');
  if (majorKey) {
    if (majorKey !== currentMajor) previous = lastChange = null;
    currentMajor = majorKey;
    plans[majorKey] ??= createPlan();
    const major = majors[majorKey];
    majorTitle.textContent = major.name;
    map.setAttribute('aria-label', `${major.name}培养路线图`);
    heading = majorTitle;
    updateMap();
    if (showDeep) {
      heading = renderDeepPage(section, routeSlug);
    } else if (pendingRecord) {
      pendingRecord = false;
      openPanel('record', document.querySelector('[data-panel-view="record"]'), { moveFocus: false });
      announce('已恢复保存的专业、路线和验证清单。', content.querySelector('#record-feedback'));
    } else if (view === 'compare') {
      openPanel(view, compareButton, { moveFocus: false });
    } else if (legacyRoute || section === 'route') {
      const key = legacyRoute ? displayedRoute(view) : routeSlug;
      const button = buttonFor(key);
      if (button) openPanel(key, button, { moveFocus: false });
    }
  }
  if (moveFocus) {
    window.scrollTo(0, 0);
    (activeView ? title : heading).focus({ preventScroll: true });
    if (activeView && matchMedia('(max-width: 900px)').matches) title.scrollIntoView({ block: 'nearest' });
  }
}

window.addEventListener('hashchange', () => applyHash(true));
document.querySelector('#computer-zhihu').innerHTML = zhihuSearchSection('majors', '比较课程与在读体验');
applyHash();
