const { useState, useEffect, useMemo, useRef } = React;
const { ConfigProvider, App: AntApp, Button, Card, Table, Tabs, Tag, Space, Input, Select, Form, Segmented, Avatar, Tooltip, Modal, Upload, Row, Col, Descriptions, Timeline, Empty, Alert, Spin, Checkbox } = antd;
const { SettingOutlined, EditOutlined, PlusOutlined, SearchOutlined, RobotOutlined, FilePptOutlined, FilePdfOutlined, FileTextOutlined, UserOutlined, FullscreenOutlined, CheckOutlined, ClockCircleOutlined, CloseCircleOutlined, ArrowRightOutlined, InfoCircleOutlined, WarningOutlined, ExclamationCircleOutlined, RightOutlined, LeftOutlined } = icons;
const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const antdTheme = {
  cssVar: true,
  token: { colorPrimary: token('--color-primary-6'), colorSuccess: token('--color-success-6'), colorWarning: token('--color-warning-6'), colorError: token('--color-error-6'), colorInfo: token('--color-secondary-6'), borderRadius: 4, borderRadiusLG: 8, controlHeight: 32, fontFamily: '"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif' },
  components: { Button: { primaryShadow: 'none' }, Table: { headerBg: token('--color-bg-muted'), rowHoverBg: token('--color-bg-muted') }, Card: { borderRadiusLG: 8 } }
};
const PURPOSES = ['品牌宣传', '投资者教育', '自媒体号', 'ToB代销渠道', 'ToB机构客户', 'ToC仅持有人'];
const STATUS = { draft: '草稿', returned: '草稿 · 已退回', ai: 'AI预审中', department: '部门内审批', review: '合规审核', gm: '部门总经理审批', archiveWait: '待归档', archived: '已归档' };
const STATUS_PRIORITY = { archiveWait: 0, returned: 1, draft: 2, review: 3, gm: 3, department: 4, ai: 5, archived: 9 };
const ROLES = { author: { name: '陈默', dept: '产品部', label: '起草人' }, department: { name: '王五', dept: '产品部', label: '部门内审批人' }, compliance: { name: '周明', dept: '合规部', label: '合规审核员' }, gm: { name: '赵总', dept: '产品部', label: '部门总经理' } };
const AVATARS = { '陈默': './vendor/avatars/zhangsan.png', '刘洋': './vendor/avatars/lisi.png', '王五': './vendor/avatars/wangwu.png', '周明': './vendor/avatars/zhouming.png', '林岚': './vendor/avatars/linlan.png', '赵总': './vendor/avatars/zhaozong.png' };
const PRODUCTS = ['南方新能源产业趋势混合A', '南方安泰养老目标日期2045三年', '南方新兴消费增长混合', '南方中证500ETF联接A', '南方新优享灵活配置混合A', '南方现金通货币A', '南方新优享灵活配置混合C'];
const KEY = 'cleardeck-demo-v6';
const ROLE_KEY = 'cleardeck-demo-role';
const PAGE = window.__CLEARDECK_PAGE__ === 'detail' ? 'detail' : 'list';
const fileRegistry = new Map();
const now = () => dayjs().format('YYYY-MM-DD HH:mm');
const uid = () => 'M-' + (window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2));
const sampleFile = (product, index) => ({ uid: `sample-${index}-0`, name: `${product || '投资者教育'}-${index % 2 ? '宣传资料.pdf' : '渠道培训材料.pptx'}`, size: index % 2 ? 2831155 : 5347738, pages: 12, variant: 'main', sample: true });
const sampleFiles = (product, index) => { const base = product || '投资者教育'; return [sampleFile(product, index), { uid: `sample-${index}-1`, name: `${base}-产品宣传单页.pptx`, size: 3271557, pages: 8, variant: 'flyer', sample: true }, { uid: `sample-${index}-2`, name: `${base}-投资者教育手册.pdf`, size: 3565158, pages: 12, variant: 'manual', sample: true }]; };
const rows = [
  [0, '品牌宣传', 'review'], [1, '投资者教育', 'review'], [2, '自媒体号', 'returned'], [3, '投资者教育', 'archiveWait'], [4, 'ToB代销渠道', 'review'], [-1, 'ToC仅持有人', 'draft'],
  [5, '自媒体号', 'review'], [6, 'ToB机构客户', 'archived'], [4, '自媒体号', 'department'], [-1, '投资者教育', 'gm'], [0, 'ToB机构客户', 'archived'], [2, '品牌宣传', 'department'], [3, '自媒体号', 'review'], [1, 'ToB代销渠道', 'department'], [5, '投资者教育', 'ai']
];
const RISK_BY_ROW = ['low', 'low', 'medium', 'high', 'medium', null, 'low', 'low', 'medium', 'medium', 'low', 'high', 'low', 'low', 'low'];
const MOCK_DATA = rows.map(([p, purpose, status], i) => {
  const product = PRODUCTS[p] || '';
  const manager = i === 3 || i === 9 || i === 10;
  const time = dayjs().subtract(Math.floor(i / 2), 'day').hour(10 + i % 5).minute(15 + i % 3 * 10).format('YYYY-MM-DD HH:mm');
  const history = status === 'returned' ? [{ stage: 2, time, comment: '材料内容需调整，请修改后重新提交。', actor: '王五' }] : [];
  return { id: 'MAT-2026-' + String(i + 1).padStart(4, '0'), title: `${product ? product + '-' : ''}${purpose}`, purpose, product, author: [1, 5, 9, 13].includes(i) ? '刘洋' : '陈默', dept: '产品部', approver: '王五', compliance: i % 2 ? '林岚' : '周明', status, time, description: i === 0 ? '新能源主题品牌形象材料，用于线下网点与公众号投放。' : `${purpose}材料，用于产品信息介绍及渠道培训，请协助审核内容与表述。`, manager, files: status === 'draft' ? [] : sampleFiles(product, i), sample: true, risk: RISK_BY_ROW[i], history };
});
const MOCK_RISK_BY_ID = Object.fromEntries(MOCK_DATA.map(r => [r.id, r.risk]));
function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => { let raf, start; const tick = t => { start ??= t; const p = Math.min((t - start) / 500, 1); setValue(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [target]);
  return value;
}
function relativeTime(time) { const mins = Math.floor((Date.now() - dayjs(time).valueOf()) / 60000); if (mins < 1) return '刚刚'; if (mins < 60) return `${mins}分钟前`; if (mins < 1440) return `${Math.floor(mins / 60)}小时前`; return `${Math.floor(mins / 1440)}天前`; }
const STATUS_COLOR = { draft: 'gold', returned: 'gold', ai: 'cyan', department: 'purple', review: 'processing', gm: 'purple', archiveWait: 'warning', archived: 'default' };
function StatusTag({ status, outline }) { return <Tag color={STATUS_COLOR[status]} className={outline ? undefined : 'tag-filled'}>{STATUS[status]}</Tag>; }
const RISK_META = { high: { label: '高风险', color: 'error', icon: <WarningOutlined /> }, medium: { label: '中风险', color: 'warning', icon: <ExclamationCircleOutlined /> }, low: { label: '低风险', color: 'processing', icon: <InfoCircleOutlined /> } };
function Person({ name, dept, avatar = true }) { if (!name) return <span className="muted">-</span>; const src = AVATARS[name]; return <div className="person-cell">{avatar && <Avatar size={24} src={src} icon={!src ? <UserOutlined /> : undefined}>{!src && name.slice(-1)}</Avatar>}<div className="person-detail"><span>{name}</span>{dept && <span className="muted">{dept}</span>}</div></div>; }
function reviewer(record) { if (record.status === 'review') return [record.compliance || '周明', '合规部']; if (record.status === 'department') return [record.approver, '产品部']; if (record.status === 'gm') return [ROLES.gm.name, ROLES.gm.dept]; if (['returned', 'archiveWait'].includes(record.status)) return [record.author, record.dept]; if (record.status === 'ai') return ['AI 预审', '流程演示']; return ['', '']; }
function EmptyState({ title, children, type = 'search' }) { return <div className="empty-wrap"><Empty image={`./vendor/empty-svg/${type}.svg`} styles={{ image: { height: 80 } }} description={title}>{children}</Empty></div>; }
function ensureHistory(r) {
  if (r.status === 'draft') return Array.isArray(r.history) ? r.history : [];
  const history = Array.isArray(r.history) ? [...r.history] : [];
  const has = s => history.some(h => h.stage === s);
  const at = k => dayjs(r.time).add(k * 4, 'hour').format('YYYY-MM-DD HH:mm');
  if (!has(0)) history.unshift({ stage: 0, time: r.time, comment: r.description || '提交材料。', actor: r.author });
  if (r.status === 'returned' && !has(2)) history.push({ stage: 2, time: at(1), comment: '材料内容需调整，请修改后重新提交。', actor: r.approver || '王五' });
  const target = { ai: 0, department: 2, review: 3, gm: 4, archiveWait: 5, archived: 6 }[r.status];
  if (r.status !== 'returned' && r.status !== 'ai') {
    if (target > 2 && !has(2)) history.push({ stage: 2, time: at(1), comment: '材料内容符合要求，同意。', actor: r.approver || '王五' });
    if (target > 3 && !has(3)) history.push({ stage: 3, time: at(2), comment: '内容表述合规，同意。', actor: r.compliance || '周明' });
    if (target > 4 && r.manager && !has(4)) history.push({ stage: 4, time: at(3), comment: '同意。', actor: ROLES.gm.name });
    if (r.status === 'archived' && !has(5)) history.push({ stage: 5, time: at(4), comment: '已确认最终材料并归档。', actor: r.author });
  }
  return history.sort((a, b) => a.stage - b.stage);
}
function loadRecords() {
  const normalize = r => { const author = { '张三': '陈默', '李四': '刘洋' }[r.author] || r.author; const record = { ...r, author, risk: r.risk !== undefined ? r.risk : (MOCK_RISK_BY_ID[r.id] ?? null) }; return { ...record, history: ensureHistory(record) }; };
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (!saved) return { records: MOCK_DATA.map(normalize), error: false }; if (!Array.isArray(saved) || saved.some(r => !r.id || !Array.isArray(r.files) || !STATUS[r.status] || typeof r.title !== 'string')) throw new Error('记录格式错误'); return { records: saved.map(normalize), error: false }; }
  catch { return { records: MOCK_DATA.map(normalize), error: true }; }
}
function materialColumns(records, openRecord) {
  return [
    { title: '材料标题', dataIndex: 'title', width: 244, fixed: 'left', render: (title, r) => { const isPdf = r.files[0]?.name.endsWith('.pdf'); return <div className="material-cell"><span className={`file-icon ${isPdf ? 'pdf' : ''}`}>{isPdf ? <FilePdfOutlined /> : <FilePptOutlined />}</span><div className="material-text"><Tooltip title={title}><button className="material-title" onClick={() => openRecord(r.id)}>{title}</button></Tooltip></div></div>; } },
    { title: '材料用途', dataIndex: 'purpose', width: 116, render: p => p ? <span>{p}</span> : <span className="muted">-</span> },
    { title: '产品名称', dataIndex: 'product', width: 176, ellipsis: true, render: p => <Tooltip title={p}>{p || '-'}</Tooltip> },
    { title: '提交人', dataIndex: 'author', width: 104, filters: [...new Set(records.map(r => r.author))].map(name => ({ text: name, value: name })), onFilter: (value, r) => r.author === value, render: name => <Person name={name} /> },
    { title: '提交时间', dataIndex: 'time', width: 148, sorter: (a, b) => dayjs(a.time).valueOf() - dayjs(b.time).valueOf(), render: time => <Tooltip title={relativeTime(time)}><div style={{ whiteSpace: 'nowrap' }}>{dayjs(time).format('YYYY-MM-DD HH:mm')}</div></Tooltip> },
    { title: '状态', dataIndex: 'status', width: 112, render: status => <StatusTag status={status} /> },
    { title: '当前处理人', width: 134, render: (_, r) => { const [name, dept] = reviewer(r); return <Person name={name} dept={dept} avatar={false} />; } }
  ];
}
function ListPage({ records, filters, setFilters, openRecord, openEditor, removeRecord, loading, refresh, role }) {
  const scoped = useMemo(() => records.filter(r => filters.scope === 'department' || r.author === ROLES[role].name), [records, filters.scope, role]);
  const filtered = useMemo(() => scoped.filter(r => {
    if (filters.keyword && !`${r.title} ${r.product}`.toLowerCase().includes(filters.keyword.trim().toLowerCase())) return false;
    if (filters.purpose && r.purpose !== filters.purpose) return false;
    if (filters.status && r.status !== filters.status) return false;
    return true;
  }).sort((a, b) => (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99) || dayjs(b.time).valueOf() - dayjs(a.time).valueOf()), [scoped, filters]);
  const patch = values => setFilters(f => ({ ...f, ...values, page: 1 }));
  const reset = () => patch({ keyword: '', purpose: undefined, status: undefined });
  const columns = [...materialColumns(records, openRecord),
    { title: '操作', render: (_, r) => <Space size={4} className="row-actions">{!['draft', 'returned'].includes(r.status) && <Button type="link" onClick={() => openRecord(r.id)}>详情</Button>}{['draft', 'returned'].includes(r.status) && r.author === ROLES[role].name && <Button type="link" onClick={() => openEditor(r)}>编辑</Button>}{['draft', 'returned'].includes(r.status) && <Button type="link" danger onClick={() => removeRecord(r)}>删除</Button>}</Space> }
  ];
  return <main className="page list-page">
    <div className="list-hero oula-card-enter">
      <div className="list-hero-left"><h1>{filters.scope === 'mine' ? '我的提交' : '本部门材料'}</h1><Segmented aria-label="查看范围" value={filters.scope} onChange={scope => patch({ scope })} options={[{ label: '仅我的提交', value: 'mine' }, { label: '本部门全部', value: 'department' }]} /></div>
    </div>
    <div className="filter-zone list-filter">
      <Form layout="inline" className="filter-form list-filter-form">
        <Form.Item><Input aria-label="关键词" prefix={<SearchOutlined />} placeholder="搜索材料标题 / 产品名称" allowClear style={{ width: 216 }} value={filters.keyword} onChange={e => patch({ keyword: e.target.value })} /></Form.Item>
        <Form.Item label="材料用途"><Select aria-label="材料用途筛选" placeholder="全部用途" allowClear style={{ width: 118 }} value={filters.purpose} onChange={purpose => patch({ purpose })} options={PURPOSES.map(p => ({ label: p, value: p }))} /></Form.Item>
        <Form.Item label="状态"><Select aria-label="状态筛选" placeholder="全部状态" allowClear style={{ width: 124 }} value={filters.status} onChange={status => patch({ status })} options={Object.entries(STATUS).map(([value, label]) => ({ value, label }))} /></Form.Item>
      </Form>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => openEditor(null)}>新建提交</Button>
    </div>
    <Card className="table-card oula-card-enter" style={{ animationDelay: '100ms' }}><Table rowKey="id" columns={columns} dataSource={filtered} loading={loading} scroll={{ x: 1200 }} pagination={{ current: filters.page, pageSize: filters.pageSize, showSizeChanger: true, pageSizeOptions: [10, 20, 50], showTotal: total => `共 ${total} 条`, onChange: (page, pageSize) => setFilters(f => ({ ...f, page, pageSize })) }} locale={{ emptyText: <EmptyState title="没有符合条件的材料"><Button onClick={reset}>清空筛选条件</Button></EmptyState> }} /></Card>
  </main>;
}
function ApprovalListPage({ kind, records, role, openRecord }) {
  const { message } = AntApp.useApp();
  const isDept = kind === 'department' || kind === 'gm';
  const user = ROLES[role].name;
  const [tab, setTab] = useState('pending');
  const [keyword, setKeyword] = useState('');
  const [scope, setScope] = useState('mine');
  const [dept, setDept] = useState();
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const patch = fn => { fn(); setPage(1); };
  const hasStage = (r, stage) => (r.history || []).some(h => h.stage === stage);
  const pending = records.filter(r => kind === 'department' ? r.status === 'department' && r.approver === user : kind === 'gm' ? r.status === 'gm' && r.manager : r.status === 'review' && (scope === 'all' || (r.compliance || '周明') === user));
  const done = records.filter(r => kind === 'department' ? r.approver === user && hasStage(r, 2) : kind === 'gm' ? r.manager && (hasStage(r, 4) || ['archiveWait', 'archived'].includes(r.status)) : hasStage(r, 3) && (scope === 'all' || (r.compliance || '周明') === user));
  const filtered = (tab === 'pending' ? pending : done).filter(r => (!keyword || `${r.title} ${r.product}`.toLowerCase().includes(keyword.trim().toLowerCase())) && (kind !== 'compliance' || !dept || r.dept === dept)).sort((a, b) => dayjs(b.time).valueOf() - dayjs(a.time).valueOf());
  const columns = [...materialColumns(records, openRecord), { title: '操作', render: (_, r) => <Space size={4} className="row-actions"><Button type="link" onClick={() => openRecord(r.id)}>{kind === 'compliance' ? '审核' : '审批'}</Button></Space> }];
  const depts = [...new Set(records.map(r => r.dept))];
  const title = { department: '部门内审批', compliance: '合规审核', gm: '部门总经理审批' }[kind];
  const tabs = kind === 'compliance' ? [{ key: 'pending', label: `待审核 (${pending.length})` }, { key: 'done', label: `已完成 (${done.length})` }] : [{ key: 'pending', label: `待审批 (${pending.length})` }, { key: 'done', label: `已处理 (${done.length})` }];
  return <main className="page">
    <div className="page-heading"><div><h1>{title}</h1></div></div>
    <div className="filter-zone">{isDept ?
      <Form layout="inline" className="filter-form"><Form.Item label="材料标题"><Input aria-label="材料标题" prefix={<SearchOutlined />} placeholder="搜索材料标题" allowClear style={{ width: 220 }} value={keyword} onChange={e => patch(() => setKeyword(e.target.value))} /></Form.Item></Form> : <>
      <div className="scope-line"><Segmented aria-label="查看范围" value={scope} onChange={value => patch(() => setScope(value))} options={[{ label: '仅我的待审', value: 'mine' }, { label: '全部待审', value: 'all' }]} /></div>
      <div className="filter-right"><Form layout="inline" className="filter-form"><Form.Item label="材料标题"><Input aria-label="材料标题" prefix={<SearchOutlined />} placeholder="搜索材料标题" allowClear style={{ width: 220 }} value={keyword} onChange={e => patch(() => setKeyword(e.target.value))} /></Form.Item><Form.Item label="部门"><Select aria-label="部门筛选" placeholder="全部部门" allowClear style={{ width: 150 }} value={dept} onChange={value => patch(() => setDept(value))} options={depts.map(d => ({ label: d, value: d }))} /></Form.Item><Form.Item><Button type="primary" icon={<SettingOutlined />} onClick={() => message.info('演示环境：审核配置暂未开放')}>审核配置</Button></Form.Item></Form></div>
    </>}</div>
    <Card className="table-card approval-card oula-card-enter" style={{ animationDelay: '80ms' }}>
      <Tabs activeKey={tab} onChange={key => patch(() => setTab(key))} items={tabs} />
      <Table rowKey="id" columns={columns} dataSource={filtered} scroll={{ x: 1237 }} pagination={{ current: page, pageSize, showSizeChanger: true, pageSizeOptions: [10, 20, 50], showTotal: total => `共 ${total} 条`, onChange: nextPage => setPage(nextPage) }} locale={{ emptyText: <EmptyState title={tab === 'pending' ? (kind === 'compliance' ? '暂无待审核材料' : '暂无待审批材料') : '暂无已处理记录'} /> }} />
    </Card>
  </main>;
}
const SAMPLE_DOCS = {
  main: {
    sections: [
      { title: '第 1 页 · 封面', text: '{product}——聚焦成长新动力\n投资者教育材料 · 内部演示版本\n编制部门：产品部 ｜ 适用对象：关注中证500指数投资机会的投资者' },
      { title: '第 2 页 · 目录', text: '一、产品概况\n二、业绩回顾\n三、核心亮点\n四、投资策略与渠道支持\n五、产品数据与风险提示' },
      { title: '第 3 页 · 产品概况', text: '{product}主要投资于中证500指数成份股及备选成份股，并通过投资目标 ETF 紧密跟踪标的指数表现。\n基金类型：股票型指数基金（ETF 联接）｜ 风险等级：中高风险（R4）\n产品定位：为投资者提供布局 A 股中小盘成长企业的便捷工具。' },
      { title: '第 4 页 · 业绩回顾', before: '成立以来收益表现与业绩比较基准对比如下：\n统计区间内净值增长率、年化波动率及最大回撤等指标见下表（', mark: '业绩比较基准及区间来源待补充', issueId: 2, after: '）。\n注：上述指标按季度披露口径计算，过往业绩不代表未来表现。' },
      { title: '第 5 页 · 核心亮点', before: '精选优质成长标的，', mark: '保本保收益', issueId: 1, after: '，让投资更省心。\n标的指数覆盖沪深两市 500 家中小市值公司，行业分布均衡，成长属性突出。\n通过定投方式分批布局，可平滑短期市场波动带来的影响。' },
      { title: '第 6–7 页 · 策略与渠道', text: '投资策略：采用完全复制法，按照标的指数成份股及其权重构建组合，力争日均跟踪偏离度绝对值不超过 0.35%。\n渠道支持：提供路演材料、线上直播、客户沙龙及投顾培训等多种服务形式。\n材料使用要求：对外宣传前须完成合规审核，不得对收益作出任何形式承诺。' },
      { title: '第 8 页 · 产品数据', before: '截至报告期末，基金资产净值及持有人户数等数据如下（', mark: '截止日期：2023 年 Q2', issueId: 3, after: '）。\n数据来源：基金管理人定期报告；如与最新披露信息不一致，以最新公告为准。' }
    ],
    issues: [
      { id: 1, level: 'high', label: '高风险', page: 5, title: '使用保证收益类表述', content: '第 5 页使用了“保本保收益”表述，涉及对投资收益的承诺。', advice: '删除“保本保收益”，改为“本产品为非保本浮动收益型基金”，并补充风险提示。' },
      { id: 2, level: 'medium', label: '中风险', page: 4, title: '业绩比较数据来源不完整', content: '第 4 页业绩对比未标明数据来源、统计区间与截止日期。', advice: '补充数据来源（如 Wind）、完整统计区间和截止日期，确保口径一致。' },
      { id: 3, level: 'low', label: '低风险', page: 8, title: '部分数据未及时更新', content: '第 8 页规模数据截止日期为 2023 年 Q2，时效性不足。', advice: '核验并更新至最新已披露数据，同步注明截止日期。' }
    ]
  },
  flyer: {
    sections: [
      { title: '第 1 页 · 封面', text: '{product} · 产品宣传单页\n一页读懂产品亮点，快速了解投资机会' },
      { title: '第 2 页 · 产品亮点', before: '宣传语：', mark: '稳健增值、稳赚不赔', issueId: 1, after: '，适合追求稳健回报的投资者。\n产品聚焦优质成长企业，历史业绩表现亮眼，是资产配置的优选之选。' },
      { title: '第 3 页 · 业绩展示', text: '近一年净值增长率 8.6%，同类排名前 1/4。\n过去三年年化收益率 12.3%，显著跑赢业绩比较基准。' },
      { title: '第 4 页 · 费率结构', text: '管理费 0.60%/年，托管费 0.10%/年，申购费 1.20%。\n持有满 7 日赎回费 0.50%，持有满 30 日免收赎回费。' },
      { title: '第 5 页 · 产品要素', before: '风险收益特征：', mark: '未列示完整风险提示与免责声明', issueId: 2, after: '。\n基金类型：混合型 ｜ 风险等级：R3 ｜ 运作方式：契约型开放式 ｜ 基金经理：李文博（10 年从业经验）。' },
      { title: '第 6 页 · 投资团队', text: '基金经理具备 10 年以上投研经验，擅长自下而上精选个股。\n投研团队覆盖宏观、策略及重点行业，为组合管理提供系统支持。' },
      { title: '第 7 页 · 风险提示', text: '基金有风险，投资须谨慎。\n过往业绩不代表未来表现，基金管理人管理的其他基金业绩不构成对本基金业绩表现的保证。' },
      { title: '第 8 页 · 购买方式', text: '可通过直销柜台及各代销渠道申购。\n线上申购支持手机银行、券商 APP 及第三方基金销售平台。' }
    ],
    issues: [
      { id: 1, level: 'high', label: '高风险', page: 2, title: '宣传语暗示稳赚不赔', content: '第 2 页使用“稳赚不赔”等暗示本金安全的表述。', advice: '删除“稳赚不赔”等表述，改为“基金有风险，投资须谨慎”，并补充完整风险提示。' },
      { id: 2, level: 'medium', label: '中风险', page: 5, title: '缺少完整风险提示语', content: '第 5 页产品要素处未列示完整风险提示与免责声明。', advice: '在显著位置补充完整风险提示语及免责声明，避免投资者误读。' }
    ]
  },
  manual: {
    sections: [
      { title: '第 1 页 · 封面', text: '{product} · 投资者教育手册\n基金基础知识概览 · 帮助投资者树立理性投资理念' },
      { title: '第 2 页 · 基金基础知识', text: '基金份额净值、申购赎回与分红方式说明。\n基金份额净值是每一基金份额的资产净值，投资者申购与赎回均以当日净值为基础计算；分红可选择现金红利或红利再投资。' },
      { title: '第 3 页 · 风险等级说明', before: '产品风险等级与投资者类型：', mark: '未说明 R3 产品与 C3 投资者适配关系', issueId: 1, after: '。\n请在申购前完成风险测评，并如实填写个人风险承受能力信息。' },
      { title: '第 4 页 · 风险收益特征', text: '中风险（R3），适合风险承受能力 C3 及以上的投资者。\n产品预期收益与风险水平高于货币市场基金和债券型基金，低于股票型基金。' },
      { title: '第 5 页 · 费用说明', text: '申购费、赎回费、管理费与托管费的计收方式。\n逐笔计算的费用将直接从申购或赎回金额中扣除；管理费和托管费按日计提，按净值折算。' },
      { title: '第 6 页 · 行业数据', before: '权益类基金规模：', mark: '数据未标注来源与统计口径', issueId: 2, after: '，较上一年增长明显。\n投资者可通过公开渠道关注行业整体发展情况。' },
      { title: '第 7 页 · 常见问答', text: '如何查询持仓、如何提交赎回申请？\n持仓信息可在持有份额/资产查询中查看；赎回申请一般于 T+1 确认，资金到账时间因渠道不同而略有差异。' },
      { title: '第 8 页 · 理性投资提示', text: '基金过往业绩不代表未来表现，也不构成收益承诺。\n投资者应充分了解产品风险，结合自身风险承受能力与投资期限，审慎做出投资决策。' }
    ],
    issues: [
      { id: 1, level: 'medium', label: '中风险', page: 3, title: '投资者适当性表述不完整', content: '第 3 页未说明产品风险等级与适配投资者类型的对应关系。', advice: '补充产品风险等级（R3）与适配投资者（C3 及以上）的对应说明。' },
      { id: 2, level: 'low', label: '低风险', page: 6, title: '数据引用缺少出处', content: '第 6 页行业统计未标注数据来源与统计口径。', advice: '为行业数据补充权威来源、统计区间与截止日期。' }
    ]
  }
};
const sampleVariant = file => file?.variant || ({ '0': 'main', '1': 'flyer', '2': 'manual' })[String(file?.uid || '').split('-').pop()] || 'main';
function ParsedDocument({ record, variant = 'main', selected, locate }) {
  const { sections, issues } = SAMPLE_DOCS[variant] || SAMPLE_DOCS.main;
  const fill = s => (s || '').replace('{product}', record.product || '基金投资');
  return <article className="document-paper"><h3 className="paper-title">{record.product || '基金投资者教育'} · {record.purpose}材料</h3>
    {sections.map((sec, i) => { const issue = sec.issueId ? issues.find(item => item.id === sec.issueId) : null; return <div key={i} id={issue ? `document-page-${issue.page}` : undefined} className={`paper-line ${issue && selected === issue.id ? 'focused' : ''}`}><strong>{sec.title}</strong><br />{fill(sec.before)}{!issue && fill(sec.text)}{issue && <mark onClick={() => locate(issue.id)}>{fill(sec.mark)}</mark>}{fill(sec.after)}</div>; })}
  </article>;
}
function AIPanel({ sample, status, selected, locate, issues = [] }) {
  const count = useCountUp(sample ? issues.length : 0);
  return <aside id="detail-ai-result" className="ai-panel"><div className="ai-panel-head"><span className="ai-panel-title"><RobotOutlined /> AI 审核结果</span>{sample && <span className="ai-count">共 {count} 条</span>}</div>{!sample && <div className="ai-caption">未接入 AI 服务，不会对上传文件生成真实审核结论。</div>}
    {sample ? <>{issues.map(issue => { const isSelected = selected === issue.id; const meta = issue.content.replace(/^第\s*\d+\s*页[，,：:]?\s*/, ''); return <div key={issue.id} className={`issue-card ${isSelected ? 'selected' : ''}`}><div className="issue-row"><div className="issue-main"><div className="issue-top"><span className="issue-title">{issue.title}</span><Tag color={{ high: 'error', medium: 'warning', low: 'processing' }[issue.level]} className="tag-filled">{issue.label}</Tag></div><div className="issue-meta">第 {issue.page} 页 · {meta}</div></div></div><div className="issue-detail"><div className="issue-suggestion"><strong>建议：</strong>{issue.advice}</div><Button type="link" icon={<ArrowRightOutlined />} onClick={() => locate(issue.id)}>定位原文</Button></div></div>; })}</> : status === 'ai' ? <div className="empty-wrap"><Spin tip="正在模拟预审流程"><div style={{ height: 90 }} /></Spin></div> : <EmptyState type="data" title="真实审核尚未执行" />}
  </aside>;
}
function AttachmentViewer({ record, fileIndex = 0, full = false }) {
  const [selected, setSelected] = useState(0);
  const frame = useRef(null);
  const safeIndex = Math.min(fileIndex, Math.max(record.files.length - 1, 0));
  const file = record.files[safeIndex] || record.files[0];
  const local = file && fileRegistry.get(file.uid);
  const variant = sampleVariant(file);
  const doc = SAMPLE_DOCS[variant] || SAMPLE_DOCS.main;
  useEffect(() => { setSelected(0); }, [safeIndex]);
  const locate = id => { setSelected(id); const page = doc.issues.find(i => i.id === id)?.page; requestAnimationFrame(() => frame.current?.querySelector(`#document-page-${page}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); };
  if (!file) return <EmptyState type="data" title="还未添加附件" />;
  return <div ref={frame} className={full ? 'preview-full' : ''}><div className="viewer-frame"><div className="preview-area"><div className="document-review"><div className="paper-zone">{file.sample ? <ParsedDocument record={record} variant={variant} selected={selected} locate={locate} /> : local && file.name.toLowerCase().endsWith('.pdf') ? <iframe title={file.name} src={local.url} className="pdf-preview" /> : <div className="document-paper"><EmptyState type="data" title={local ? 'PPT 原文件暂不支持在线预览' : '原附件已不在当前会话中'}><p className="muted">{local ? '演示环境仅支持 PDF 在线预览。' : '原附件只在当前会话保留，请重新上传。'}</p></EmptyState></div>}</div><AIPanel sample={!!file.sample} status={record.status} selected={selected} locate={locate} issues={doc.issues} /></div></div>
  </div></div>;
}
function Workflow({ record }) {
  const stage = { draft: -1, returned: -1, ai: 0, department: 2, review: 3, gm: 4, archiveWait: 5, archived: 6 }[record.status];
  const steps = [
    { stage: 0, title: '提交材料', person: record.author },
    { stage: 2, title: '部门内审批', person: record.approver },
    { stage: 3, title: '合规审核', person: record.compliance || '周明' },
    { stage: 4, skip: !record.manager, title: '部门总经理审批', person: ROLES.gm.name },
    { stage: 5, title: '起草人归档', person: record.author }
  ];
  const history = record.history || [];
  const lastLog = history.at(-1);
  const rejectedLog = record.status === 'returned' && lastLog?.stage >= 2 ? lastLog : null;
  const rejectedStage = rejectedLog ? rejectedLog.stage : -1;
  const effectiveStage = rejectedStage >= 0 ? rejectedStage : stage;
  const nodes = steps.map((s, i) => {
    const rejected = s.stage === rejectedStage;
    const completed = !rejected && s.stage < effectiveStage;
    const active = !rejected && s.stage === stage;
    if (s.skip && !completed) return null;
    const log = history.filter(h => h.stage === s.stage).at(-1);
    const time = rejected ? rejectedLog.time : completed ? (log?.time || (s.stage === 0 ? record.time : null)) : null;
    let action = null, comment = null, tone = 'wait';
    if (rejected) { tone = 'error'; action = ['reject', '退回']; comment = rejectedLog.comment || '退回修改。'; }
    else if (active) { tone = 'active'; action = ['active', '进行中']; }
    else if (completed) {
      tone = 'done';
      if (s.skip) { action = ['skip', '已跳过']; comment = log?.comment || '本节点已跳过。'; }
      else if (s.stage === 0) { action = ['submit', '提交']; comment = log?.comment || record.description || null; }
      else if (s.stage === 5) { action = ['agree', '已归档']; comment = log?.comment || null; }
      else { action = ['agree', '审批通过']; comment = log?.comment || null; }
    }
    const src = AVATARS[s.person];
    const dot = rejected ? <span className="flow-dot flow-dot--error"><CloseCircleOutlined /></span> : completed ? <span className="flow-dot flow-dot--done"><CheckOutlined /></span> : active ? <span className="flow-dot flow-dot--active">{i + 1}</span> : <span className="flow-dot flow-dot--wait">{i + 1}</span>;
    return { key: s.stage, tone, active, dot, title: s.title, person: s.person, src, action, comment, time };
  }).filter(Boolean);
  return <aside id="detail-workflow" className="flow-panel oula-card-enter" style={{ animationDelay: '160ms' }}><h2 className="section-title">流程进度</h2>
    <ol className="flow-list">{nodes.map(n => <li key={n.key} className={`flow-node flow-node--${n.tone}`}>
      <div className="flow-node-head">{n.dot}<span className="flow-node-title">{n.title}</span>{n.active && <span className="flow-current">当前</span>}</div>
      <div className="flow-node-body"><div className="flow-actor"><Avatar size={24} src={n.src} icon={!n.src ? <UserOutlined /> : undefined}>{!n.src && n.person.slice(-1)}</Avatar><span className="flow-actor-name">{n.person}</span>{n.action && <span className={`flow-action flow-action--${n.action[0]}`}>{n.action[1]}</span>}{n.time && <span className="flow-time">{dayjs(n.time).format('YYYY/MM/DD HH:mm')}</span>}</div>{n.comment && <div className="flow-comment" title={n.comment}>{n.comment}</div>}</div>
    </li>)}</ol>
  </aside>;
}
function DetailPage({ record, back, role, openEditor, updateRecord }) {
  const { modal, message } = AntApp.useApp();
  const [full, setFull] = useState(false);
  const [fileIndex, setFileIndex] = useState(0);
  const [comment, setComment] = useState('');
  const [acting, setActing] = useState(null);
  const own = record.author === ROLES[role].name;
  const canApprove = role === 'compliance' && record.status === 'review' || role === 'department' && record.status === 'department' || role === 'gm' && record.status === 'gm';
  const opinionTitle = role === 'compliance' ? '合规审核意见' : role === 'gm' ? '总经理审批意见' : '部门审批意见';
  const act = direction => { setActing(direction); setTimeout(() => { const stage = record.status === 'department' ? 2 : record.status === 'gm' ? 4 : 3; const next = direction === 'return' ? 'returned' : record.status === 'department' ? 'review' : record.status === 'gm' ? 'archiveWait' : record.manager ? 'gm' : 'archiveWait'; updateRecord(record.id, { status: next, history: [...record.history, { stage, time: now(), comment: comment.trim() || (direction === 'return' ? '退回修改。' : '同意，审核通过。'), actor: ROLES[role].name, result: direction === 'return' ? 'reject' : 'approve' }] }); setActing(null); message.success(direction === 'return' ? '已退回起草人修改' : '审核意见已保存，已进入下一节点'); }, 500); };
  const archive = () => modal.confirm({ title: '确认归档此材料？', content: '归档后材料及审核意见将保留，不能继续修改。', onOk: () => { updateRecord(record.id, { status: 'archived', history: [...record.history, { stage: 5, time: now(), comment: '已确认最终材料并归档。' }] }); message.success('材料已归档'); } });
  const withdraw = () => modal.confirm({ title: '撤回本次提交？', content: '材料将恢复为草稿；原审批记录保留，重新提交后启动新一轮流程。', onOk: () => { updateRecord(record.id, { status: 'returned', history: [...record.history, { stage: 0, time: now(), comment: '起草人撤回了材料。' }] }); message.success('已撤回，可重新编辑'); } });
  const files = record.files || [];
  const currentIndex = Math.min(fileIndex, Math.max(files.length - 1, 0));
  const file = files[currentIndex];
  const isPdf = !!file?.name.toLowerCase().endsWith('.pdf');
  const switchFile = next => setFileIndex(Math.max(0, Math.min(files.length - 1, next)));
  const summaryItems = [
    { key: 'purpose', label: '材料用途', children: <span className="summary-purpose">{record.purpose}</span> },
    { key: 'product', label: '产品名称', children: record.product || '-' },
    { key: 'submitter', label: '提交人', children: `${record.author} · ${record.dept} · ${record.time}` },
    { key: 'approver', label: '部门内审批人', children: record.approver || '-' },
    { key: 'desc', label: '说明', children: record.description || '请协助审核材料内容与表述，如有修改意见请退回并说明。' }
  ];
  return <main className="page detail-page"><div className="page-heading"><div className="title-line"><Button className="back-btn" type="text" icon={<LeftOutlined />} onClick={back} aria-label="返回材料列表" title="返回材料列表" /><h1>{record.title}</h1><StatusTag status={record.status} /></div></div>
    <Card id="detail-summary" className="detail-summary oula-card-enter" style={{ animationDelay: '40ms' }}>
      <FileTextOutlined className="summary-deco" />
      <div className="summary-head">
        <span className={`summary-file-icon ${isPdf ? 'pdf' : ''}`}>{isPdf ? <FilePdfOutlined /> : <FilePptOutlined />}<span className="summary-file-badge">{isPdf ? 'PDF' : 'PPT'}</span></span>
        <div className="summary-file-text">
          <div className="summary-file-name" title={file?.name}>{file?.name || '暂无附件'}</div>
          {(file && record.status !== 'draft' && record.status !== 'ai' || files.length > 1) && <div className="summary-file-meta">{file && record.status !== 'draft' && record.status !== 'ai' && <Tag color="cyan" className="summary-file-tag">已AI预审</Tag>}{files.length > 1 && <div className="file-flip"><button type="button" className="file-flip-btn" aria-label="上一份资料" title="上一份资料" disabled={currentIndex === 0} onClick={() => switchFile(currentIndex - 1)}><LeftOutlined /></button><span className="file-flip-count" aria-live="polite">{currentIndex + 1} / {files.length}</span><button type="button" className="file-flip-btn" aria-label="下一份资料" title="下一份资料" disabled={currentIndex >= files.length - 1} onClick={() => switchFile(currentIndex + 1)}><RightOutlined /></button></div>}</div>}
        </div>
      </div>
      <div className="summary-grid">{summaryItems.map(item => <div key={item.key} className={`summary-item summary-item--${item.key}`}><span className="summary-label">{item.label}</span><div className="summary-value">{item.children}</div></div>)}</div>
    </Card>
    <div className="detail-workspace">
      <section id="detail-material" className="detail-content-card oula-card-enter" style={{ animationDelay: '100ms' }}><div className="detail-card-head"><h2 className="section-title">材料内容</h2><Tooltip title="放大预览"><Button type="text" className="card-expand-btn" aria-label="放大预览" icon={<FullscreenOutlined />} onClick={() => setFull(true)} /></Tooltip></div><AttachmentViewer record={record} fileIndex={currentIndex} /></section>
      <Workflow record={record} />
    </div>
    {canApprove ? <section id="detail-opinion" className="action-section oula-card-enter" style={{ animationDelay: '180ms' }}><h2 className="section-title">处理意见</h2><div className="action-box"><div className="action-box-head"><EditOutlined /> {opinionTitle}</div><Input.TextArea aria-label={opinionTitle} rows={4} maxLength={1000} placeholder="请输入审批意见（可选）" value={comment} onChange={e => setComment(e.target.value)} /><div className="action-box-actions"><Button danger loading={acting === 'return'} disabled={acting === 'approve'} onClick={() => act('return')}>退回</Button><Button type="primary" loading={acting === 'approve'} disabled={acting === 'return'} onClick={() => act('approve')}>审批通过</Button></div></div></section> : <div className="detail-bottom oula-card-enter" id="detail-bottom" style={{ animationDelay: '180ms' }}><Space size={8}><Button onClick={back}>取消</Button>{own && ['draft', 'returned'].includes(record.status) && <Button type="primary" onClick={() => openEditor(record)}>编辑并重新提交</Button>}{own && ['ai', 'department', 'review', 'gm'].includes(record.status) && <Button onClick={withdraw}>撤回提交</Button>}{own && record.status === 'archiveWait' && <Button type="primary" onClick={archive}>确认归档</Button>}</Space></div>}
    <Modal title="附件预览" open={full} width="94vw" footer={null} onCancel={() => setFull(false)} destroyOnHidden><AttachmentViewer record={record} fileIndex={currentIndex} full /></Modal>
  </main>;
}
function SubmissionModal({ editor, close, save, role }) {
  const { message, modal } = AntApp.useApp();
  const [form] = Form.useForm();
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const editing = editor?.record;
  useEffect(() => { if (editor) { form.resetFields(); form.setFieldsValue(editing || { purpose: '品牌宣传', approver: '王五', manager: false }); setFiles((editing?.files || []).map(f => ({ ...f, status: 'done', originFileObj: fileRegistry.get(f.uid)?.file }))); setDirty(false); } }, [editor]);
  const cancel = () => { if (busy) return; if (dirty) modal.confirm({ title: '放弃未保存的修改？', content: '本次填写内容尚未保存。', okText: '放弃修改', cancelText: '继续编辑', onOk: close }); else close(); };
  const submit = async draft => {
    let values;
    try { values = draft ? await form.validateFields(['title']) : await form.validateFields(); } catch { return; }
    values = { ...form.getFieldsValue(), ...values };
    if (!draft && !files.length) return message.warning('请至少添加一个附件');
    if (!draft && files.some(f => !f.sample && !f.originFileObj && !fileRegistry.has(f.uid))) return message.warning('原附件已不在会话中，请移除后重新上传');
    setBusy(true);
    const descriptors = files.map(f => {
      if (f.originFileObj && !fileRegistry.has(f.uid)) fileRegistry.set(f.uid, { file: f.originFileObj, url: URL.createObjectURL(f.originFileObj) });
      return { uid: f.uid, name: f.name, size: f.size || 0, pages: f.pages, variant: f.variant, sample: !!f.sample };
    });
    const record = { ...editing, ...values, id: editing?.id || uid(), title: values.title.trim(), author: editing?.author || ROLES[role].name, dept: editing?.dept || ROLES[role].dept, time: now(), files: descriptors, status: draft ? 'draft' : 'ai', sample: descriptors.length > 0 && descriptors.every(f => f.sample), risk: editing ? (editing.risk ?? null) : (draft ? null : 'low'), history: draft ? editing?.history || [] : [] };
    setTimeout(() => { save(record, draft); setBusy(false); setDirty(false); close(); }, 350);
  };
  return <Modal title={editing ? '编辑材料' : '新建提交'} open={!!editor} width={660} onCancel={cancel} maskClosable={false} footer={<Space size={8}><Button disabled={busy} onClick={cancel}>取消</Button><Button loading={busy} onClick={() => submit(true)}>保存草稿</Button><Button type="primary" loading={busy} onClick={() => submit(false)}>提交审核</Button></Space>}>
    <Form form={form} layout="vertical" validateTrigger={['onBlur']} onValuesChange={() => setDirty(true)}><Form.Item name="title" label="材料标题" rules={[{ required: true, whitespace: true, message: '请输入材料标题' }, { max: 100, message: '标题最多 100 个字符' }]}><Input aria-label="材料标题" placeholder="例如：南方新能源产业趋势混合A-品牌宣传" maxLength={100} /></Form.Item><Row gutter={16}><Col span={12}><Form.Item name="purpose" label="材料用途" rules={[{ required: true, message: '请选择材料用途' }]}><Select options={PURPOSES.map(p => ({ value: p, label: p }))} /></Form.Item></Col><Col span={12}><Form.Item name="product" label="产品名称"><Select showSearch allowClear placeholder="请选择关联基金产品" options={PRODUCTS.map(p => ({ value: p, label: p }))} /></Form.Item></Col></Row><Row gutter={16}><Col span={12}><Form.Item name="approver" label="部门内审批人" rules={[{ required: true, message: '请选择审批人' }]}><Select options={[{ label: '王五 · 产品部', value: '王五' }]} /></Form.Item></Col><Col span={12}><Form.Item label="部门负责人审批"><Checkbox disabled checked={false}>首版流程默认跳过</Checkbox></Form.Item></Col></Row><Form.Item name="description" label="说明"><Input.TextArea aria-label="材料说明" rows={2} maxLength={500} placeholder="说明使用场景、投放渠道或需要关注的内容" /></Form.Item><h3 className="modal-section">附件材料</h3>
      {files.some(f => !f.sample && !f.originFileObj && !fileRegistry.has(f.uid)) && <Alert type="warning" showIcon title="部分原附件未保留，请移除后重新上传。" style={{ marginBottom: 'var(--space-md)' }} />}
      <Upload.Dragger accept=".ppt,.pptx,.pdf" multiple fileList={files} maxCount={5} beforeUpload={file => { if (!/\.(pptx?|pdf)$/i.test(file.name)) { message.error('仅支持 PPT、PPTX、PDF 文件'); return Upload.LIST_IGNORE; } if (file.size > 30 * 1048576 || file.size === 0) { message.error('文件不能为空，且不能超过 30 MB'); return Upload.LIST_IGNORE; } return false; }} onChange={({ fileList }) => { setFiles(fileList); setDirty(true); }}><p className="ant-upload-drag-icon"><img src="./vendor/empty-svg/data.svg" alt="" /></p><p className="upload-title">点击上传，或将文件拖拽到此处</p><p className="upload-help">支持 PPT / PPTX / PDF，最多 5 个文件，单个不超过 30 MB</p></Upload.Dragger>
    </Form>
  </Modal>;
}
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: false }; }
  static getDerivedStateFromError() { return { error: true }; }
  render() { return this.state.error ? <div className="page"><EmptyState type="network" title="页面加载异常"><Button onClick={() => location.reload()}>重新加载</Button></EmptyState></div> : this.props.children; }
}
function Application() {
  const { message, modal } = AntApp.useApp();
  const [initial] = useState(loadRecords);
  const [records, setRecords] = useState(initial.records);
  const [role, setRoleState] = useState(() => { try { return localStorage.getItem(ROLE_KEY) || 'author'; } catch { return 'author'; } });
  const setRole = value => { setRoleState(value); try { localStorage.setItem(ROLE_KEY, value); } catch {} };
  const [filters, setFilters] = useState({ scope: role === 'author' ? 'mine' : 'department', keyword: '', purpose: undefined, status: undefined, page: 1, pageSize: 20 });
  const [selectedId, setSelectedId] = useState(() => PAGE === 'detail' ? new URLSearchParams(location.search).get('id') : null);
  const [editor, setEditor] = useState(null);
  const [loading, setLoading] = useState(false);
  const timers = useRef(new Set());
  const [storageWarning, setStorageWarning] = useState(initial.error);
  const record = records.find(r => r.id === selectedId);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(records)); } catch { setStorageWarning(true); } }, [records]);
  useEffect(() => {
    if (PAGE !== 'detail') return;
    const url = new URL(location.href);
    if (!url.searchParams.has('preview')) return;
    url.searchParams.delete('preview');
    history.replaceState(null, '', url.pathname + url.search);
    const target = records.find(r => r.id === selectedId && r.status === 'ai');
    if (!target) return;
    const timer = setTimeout(() => { setRecords(prev => prev.map(r => r.id === target.id && r.status === 'ai' ? { ...r, status: 'department', history: [{ stage: 0, time: r.time, comment: '起草人提交材料。' }, { stage: 1, time: now(), comment: '预审流程模拟完成；未执行真实文件解析与审核。' }] } : r)); timers.current.delete(timer); }, 1600);
    timers.current.add(timer);
  }, []);
  useEffect(() => { const onUnload = () => fileRegistry.forEach(f => URL.revokeObjectURL(f.url)); window.addEventListener('beforeunload', onUnload); return () => { timers.current.forEach(clearTimeout); window.removeEventListener('beforeunload', onUnload); onUnload(); }; }, []);
  useEffect(() => {
    const over = e => { const el = e.target instanceof Element ? e.target.closest('.paper-zone, .ai-panel') : null; if (el && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) el.classList.add('is-hover'); };
    const out = e => { const el = e.target instanceof Element ? e.target.closest('.paper-zone, .ai-panel') : null; if (el && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) el.classList.remove('is-hover'); };
    document.addEventListener('mouseover', over, true); document.addEventListener('mouseout', out, true);
    return () => { document.removeEventListener('mouseover', over, true); document.removeEventListener('mouseout', out, true); };
  }, []);
  const updateRecord = (id, changes) => setRecords(prev => prev.map(r => r.id === id ? { ...r, ...changes } : r));
  const save = (saved, draft) => {
    const next = records.some(r => r.id === saved.id) ? records.map(r => r.id === saved.id ? saved : r) : [saved, ...records];
    setRecords(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { setStorageWarning(true); }
    if (!draft) {
      message.success('已提交，正在模拟预审流程');
      if (PAGE === 'list') { location.href = `./detail.html?id=${encodeURIComponent(saved.id)}&preview=1`; return; }
      setSelectedId(saved.id);
      const timer = setTimeout(() => { setRecords(prev => prev.map(r => r.id === saved.id && r.status === 'ai' ? { ...r, status: 'department', history: [{ stage: 0, time: saved.time, comment: '起草人提交材料。' }, { stage: 1, time: now(), comment: '预审流程模拟完成；未执行真实文件解析与审核。' }] } : r)); timers.current.delete(timer); }, 1600);
      timers.current.add(timer);
    } else message.success('草稿已保存');
  };
  const removeRecord = r => modal.confirm({ title: '删除这份草稿？', content: `“${r.title}”删除后不可恢复。`, okText: '删除', cancelText: '取消', okButtonProps: { danger: true }, onOk: () => { setRecords(prev => prev.filter(item => item.id !== r.id)); setFilters(f => ({ ...f, page: 1 })); message.success('草稿已删除'); } });
  const openEditor = r => setEditor({ record: r });
  const refresh = () => { setLoading(true); setTimeout(() => { setLoading(false); message.success('本地列表已刷新'); }, 500); };
  const openRecord = id => { location.href = './detail.html?id=' + encodeURIComponent(id); };
  const back = () => { if (PAGE === 'detail') location.href = './index.html'; else setSelectedId(null); };
  return <div className="app-shell">{!record && <header className="app-header"><div className="brand"><span className="brand-title">宣传材料审核</span></div><div className="user-block"><span className="muted user-label">当前用户：{ROLES[role].name}（{ROLES[role].dept}）</span><Tooltip title="切换演示角色以体验审批流程"><Select aria-label="当前角色" value={role} style={{ width: 132 }} options={Object.entries(ROLES).map(([value, r]) => ({ value, label: r.label }))} onChange={value => { setRole(value); setSelectedId(null); setFilters(f => ({ ...f, scope: value === 'author' ? 'mine' : 'department', page: 1 })); }} /></Tooltip></div></header>}
    {storageWarning && <Alert title="浏览器数据存储不可用或记录异常。当前仍可操作，新增数据可能无法跨刷新保留。" type="warning" showIcon closable />}
    {record ? <DetailPage key={record.id} record={record} back={back} role={role} openEditor={openEditor} updateRecord={updateRecord} /> : PAGE === 'detail' ? <main className="page detail-page"><Card><EmptyState type="search" title="未找到对应的材料"><Button type="primary" onClick={() => { location.href = './index.html'; }}>返回材料列表</Button></EmptyState></Card></main> : ['department', 'compliance', 'gm'].includes(role) ? <ApprovalListPage key={role} kind={role} records={records} role={role} openRecord={openRecord} /> : <ListPage records={records} filters={filters} setFilters={setFilters} role={role} openRecord={openRecord} openEditor={openEditor} removeRecord={removeRecord} loading={loading} refresh={refresh} />}
    <SubmissionModal editor={editor} close={() => setEditor(null)} save={save} role={role} />
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<ConfigProvider theme={antdTheme}><AntApp><ErrorBoundary><Application /></ErrorBoundary></AntApp></ConfigProvider>);
