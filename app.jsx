const { useState, useEffect, useMemo, useRef } = React;
const { ConfigProvider, App: AntApp, Button, Card, Table, Tabs, Tag, Space, Input, Select, Form, Segmented, Avatar, Tooltip, Modal, Upload, Row, Col, Descriptions, Timeline, Empty, Alert, Spin, Checkbox, DatePicker } = antd;
const { RangePicker } = DatePicker;
const { SettingOutlined, EditOutlined, PlusOutlined, SearchOutlined, ReloadOutlined, RobotOutlined, FilePptOutlined, FilePdfOutlined, FileTextOutlined, UserOutlined, ArrowLeftOutlined, DownloadOutlined, FullscreenOutlined, InboxOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, SendOutlined, ArrowRightOutlined, InfoCircleOutlined, WarningOutlined, ExclamationCircleOutlined, RightOutlined, CheckCircleFilled } = icons;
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
const KEY = 'cleardeck-demo-v4';
const fileRegistry = new Map();
const now = () => dayjs().format('YYYY-MM-DD HH:mm');
const uid = () => 'M-' + (window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2));
const sampleFile = (product, index) => ({ uid: 'sample-' + index, name: `${product || '投资者教育'}-${index % 2 ? '宣传资料.pdf' : '渠道培训材料.pptx'}`, size: index % 2 ? 2831155 : 5347738, sample: true });
const rows = [
  [0, '品牌宣传', 'review'], [1, '投资者教育', 'review'], [2, '自媒体号', 'returned'], [3, '投资者教育', 'archiveWait'], [4, 'ToB代销渠道', 'review'], [-1, 'ToC仅持有人', 'draft'],
  [5, '自媒体号', 'review'], [6, 'ToB机构客户', 'archived'], [4, '自媒体号', 'department'], [-1, '投资者教育', 'gm'], [0, 'ToB机构客户', 'archived'], [2, '品牌宣传', 'department'], [3, '自媒体号', 'review'], [1, 'ToB代销渠道', 'department']
];
const RISK_BY_ROW = ['low', 'low', 'medium', 'high', 'medium', null, 'low', 'low', 'medium', 'medium', 'low', 'high', 'low', 'low'];
const MOCK_DATA = rows.map(([p, purpose, status], i) => {
  const product = PRODUCTS[p] || '';
  const manager = i === 3 || i === 9 || i === 10;
  return { id: 'MAT-2026-' + String(i + 1).padStart(4, '0'), title: `${product ? product + '-' : ''}${purpose}`, purpose, product, author: [1, 5, 9, 13].includes(i) ? '刘洋' : '陈默', dept: '产品部', approver: '王五', compliance: i % 2 ? '林岚' : '周明', status, time: dayjs().subtract(Math.floor(i / 2), 'day').hour(10 + i % 5).minute(15 + i % 3 * 10).format('YYYY-MM-DD HH:mm'), description: i === 0 ? '新能源主题品牌形象材料，用于线下网点与公众号投放。' : `${purpose}材料，用于产品信息介绍及渠道培训，请协助审核内容与表述。`, manager, files: status === 'draft' ? [] : [sampleFile(product, i)], sample: true, risk: RISK_BY_ROW[i], history: [] };
});
const MOCK_RISK_BY_ID = Object.fromEntries(MOCK_DATA.map(r => [r.id, r.risk]));
function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => { let raf, start; const tick = t => { start ??= t; const p = Math.min((t - start) / 500, 1); setValue(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [target]);
  return value;
}
function relativeTime(time) { const mins = Math.floor((Date.now() - dayjs(time).valueOf()) / 60000); if (mins < 1) return '刚刚'; if (mins < 60) return `${mins}分钟前`; if (mins < 1440) return `${Math.floor(mins / 60)}小时前`; return `${Math.floor(mins / 1440)}天前`; }
const STATUS_COLOR = { draft: 'gold', returned: 'error', ai: 'cyan', department: 'purple', review: 'processing', gm: 'purple', archiveWait: 'warning', archived: 'success' };
function StatusTag({ status, outline }) { return <Tag color={STATUS_COLOR[status]} className={outline ? undefined : 'tag-filled'}>{STATUS[status]}</Tag>; }
const RISK_META = { high: { label: '高风险', color: 'error', icon: <WarningOutlined /> }, medium: { label: '中风险', color: 'warning', icon: <ExclamationCircleOutlined /> }, low: { label: '低风险', color: 'processing', icon: <InfoCircleOutlined /> } };
function RiskTag({ risk }) { if (!risk) return <span className="muted">-</span>; const meta = RISK_META[risk]; return <Tag color={meta.color} icon={meta.icon} className="tag-filled">{meta.label}</Tag>; }
function KpiCard({ label, value, icon, tone, delay }) { const shown = useCountUp(value); return <div className={`kpi-card kpi-card--${tone} oula-card-enter`} style={{ animationDelay: `${delay}ms` }}><span className="kpi-icon">{icon}</span><div className="kpi-text"><span className="kpi-label">{label}</span><span className="kpi-value">{shown}</span></div></div>; }
function Person({ name, dept, avatar = true }) { if (!name) return <span className="muted">-</span>; const src = AVATARS[name]; return <div className="person-cell">{avatar && <Avatar size={24} src={src} icon={!src ? <UserOutlined /> : undefined}>{!src && name.slice(-1)}</Avatar>}<div className="person-detail"><span>{name}</span>{dept && <span className="muted">{dept}</span>}</div></div>; }
function reviewer(record) { if (record.status === 'review') return [record.compliance || '周明', '合规部']; if (record.status === 'department') return [record.approver, '产品部']; if (record.status === 'gm') return [ROLES.gm.name, ROLES.gm.dept]; if (['returned', 'archiveWait'].includes(record.status)) return [record.author, record.dept]; if (record.status === 'ai') return ['AI 预审', '流程演示']; return ['', '']; }
function EmptyState({ title, children, type = 'search' }) { return <div className="empty-wrap"><Empty image={`./vendor/empty-svg/${type}.svg`} styles={{ image: { height: 80 } }} description={title}>{children}</Empty></div>; }
function downloadText(name, text) { const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function loadRecords() {
  try { const saved = JSON.parse(localStorage.getItem(KEY)); if (!saved) return { records: MOCK_DATA, error: false }; if (!Array.isArray(saved) || saved.some(r => !r.id || !Array.isArray(r.files) || !STATUS[r.status] || typeof r.title !== 'string')) throw new Error('记录格式错误'); return { records: saved.map(r => { const author = { '张三': '陈默', '李四': '刘洋' }[r.author] || r.author; return { ...r, author, risk: r.risk !== undefined ? r.risk : (MOCK_RISK_BY_ID[r.id] ?? null), status: r.status === 'ai' ? 'department' : r.status }; }), error: false }; }
  catch { return { records: MOCK_DATA, error: true }; }
}
function materialColumns(records, openRecord) {
  return [
    { title: '材料标题', dataIndex: 'title', width: 244, fixed: 'left', render: (title, r) => { const isPdf = r.files[0]?.name.endsWith('.pdf'); return <div className="material-cell"><span className={`file-icon ${isPdf ? 'pdf' : ''}`}>{isPdf ? <FilePdfOutlined /> : <FilePptOutlined />}</span><div className="material-text"><Tooltip title={title}><button className="material-title" onClick={() => openRecord(r.id)}>{title}</button></Tooltip></div></div>; } },
    { title: '材料用途', dataIndex: 'purpose', width: 116, render: p => p ? <span>{p}</span> : <span className="muted">-</span> },
    { title: '产品名称', dataIndex: 'product', width: 176, ellipsis: true, render: p => <Tooltip title={p}>{p || '-'}</Tooltip> },
    { title: '提交人', dataIndex: 'author', width: 104, filters: [...new Set(records.map(r => r.author))].map(name => ({ text: name, value: name })), onFilter: (value, r) => r.author === value, render: name => <Person name={name} /> },
    { title: '提交时间', dataIndex: 'time', width: 148, sorter: (a, b) => dayjs(a.time).valueOf() - dayjs(b.time).valueOf(), render: time => <Tooltip title={relativeTime(time)}><div style={{ whiteSpace: 'nowrap' }}>{dayjs(time).format('YYYY-MM-DD HH:mm')}</div></Tooltip> },
    { title: '风险等级', dataIndex: 'risk', width: 104, render: risk => <RiskTag risk={risk} /> },
    { title: '状态', dataIndex: 'status', width: 112, render: status => <StatusTag status={status} outline /> },
    { title: '当前处理人', width: 134, render: (_, r) => { const [name, dept] = reviewer(r); return <Person name={name} dept={dept} avatar={false} />; } }
  ];
}
function ListPage({ records, filters, setFilters, openRecord, openEditor, removeRecord, loading, refresh, role }) {
  const scoped = useMemo(() => records.filter(r => filters.scope === 'department' || r.author === ROLES[role].name), [records, filters.scope, role]);
  const kpi = useMemo(() => ({ total: scoped.length, high: scoped.filter(r => r.risk === 'high').length, medium: scoped.filter(r => r.risk === 'medium').length, low: scoped.filter(r => r.risk === 'low' && r.status !== 'archived').length, archived: scoped.filter(r => r.status === 'archived').length }), [scoped]);
  const filtered = useMemo(() => scoped.filter(r => {
    if (filters.keyword && !`${r.title} ${r.product}`.toLowerCase().includes(filters.keyword.trim().toLowerCase())) return false;
    if (filters.purpose && r.purpose !== filters.purpose) return false;
    if (filters.status && r.status !== filters.status) return false;
    if (filters.risk && r.risk !== filters.risk) return false;
    if (filters.dateRange?.[0] && filters.dateRange?.[1]) { const t = dayjs(r.time); if (t.isBefore(dayjs(filters.dateRange[0]).startOf('day')) || t.isAfter(dayjs(filters.dateRange[1]).endOf('day'))) return false; }
    return true;
  }).sort((a, b) => (STATUS_PRIORITY[a.status] ?? 99) - (STATUS_PRIORITY[b.status] ?? 99) || dayjs(b.time).valueOf() - dayjs(a.time).valueOf()), [scoped, filters]);
  const patch = values => setFilters(f => ({ ...f, ...values, page: 1 }));
  const reset = () => patch({ keyword: '', purpose: undefined, status: undefined, risk: undefined, dateRange: null });
  const columns = [...materialColumns(records, openRecord),
    { title: '操作', render: (_, r) => <Space size={4} className="row-actions">{!['draft', 'returned'].includes(r.status) && <Button type="link" onClick={() => openRecord(r.id)}>详情</Button>}{['draft', 'returned'].includes(r.status) && r.author === ROLES[role].name && <Button type="link" onClick={() => openEditor(r)}>编辑</Button>}{['draft', 'returned'].includes(r.status) && <Button type="link" danger onClick={() => removeRecord(r)}>删除</Button>}</Space> }
  ];
  return <main className="page list-page">
    <div className="list-hero oula-card-enter">
      <FileTextOutlined className="list-hero-deco" />
      <div className="list-hero-left"><h1>{filters.scope === 'mine' ? '我的提交' : '本部门材料'}</h1><Segmented aria-label="查看范围" value={filters.scope} onChange={scope => patch({ scope })} options={[{ label: '仅我的提交', value: 'mine' }, { label: '本部门全部', value: 'department' }]} /></div>
      <div className="list-kpi">
        <KpiCard label="全部材料" value={kpi.total} icon={<FileTextOutlined />} tone="total" delay={40} />
        <KpiCard label="高风险" value={kpi.high} icon={<WarningOutlined />} tone="high" delay={70} />
        <KpiCard label="中风险" value={kpi.medium} icon={<ExclamationCircleOutlined />} tone="medium" delay={100} />
        <KpiCard label="低风险" value={kpi.low} icon={<InfoCircleOutlined />} tone="low" delay={130} />
        <KpiCard label="已归档" value={kpi.archived} icon={<CheckCircleFilled />} tone="archived" delay={160} />
      </div>
    </div>
    <div className="filter-zone list-filter">
      <Form layout="inline" className="filter-form list-filter-form">
        <Form.Item><Input aria-label="关键词" prefix={<SearchOutlined />} placeholder="搜索材料标题 / 产品名称" allowClear style={{ width: 216 }} value={filters.keyword} onChange={e => patch({ keyword: e.target.value })} /></Form.Item>
        <Form.Item label="材料用途"><Select aria-label="材料用途筛选" placeholder="全部用途" allowClear style={{ width: 118 }} value={filters.purpose} onChange={purpose => patch({ purpose })} options={PURPOSES.map(p => ({ label: p, value: p }))} /></Form.Item>
        <Form.Item label="状态"><Select aria-label="状态筛选" placeholder="全部状态" allowClear style={{ width: 124 }} value={filters.status} onChange={status => patch({ status })} options={Object.entries(STATUS).map(([value, label]) => ({ value, label }))} /></Form.Item>
        <Form.Item label="风险等级"><Select aria-label="风险等级筛选" placeholder="全部等级" allowClear style={{ width: 108 }} value={filters.risk} onChange={risk => patch({ risk })} options={Object.entries(RISK_META).map(([value, meta]) => ({ value, label: meta.label }))} /></Form.Item>
        <Form.Item label="提交时间"><RangePicker aria-label="提交时间筛选" allowClear placeholder={['开始日期', '结束日期']} value={filters.dateRange} onChange={dateRange => patch({ dateRange })} style={{ width: 218 }} /></Form.Item>
        <Form.Item><Button icon={<ReloadOutlined />} onClick={reset}>重置</Button></Form.Item>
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
const ISSUES = [
  { id: 1, level: 'high', label: '高风险', page: 5, title: '使用保证收益类表述', content: '第 5 页使用了“保本保收益”表述，涉及对投资收益的承诺。', advice: '删除“保本保收益”，改为“本产品为非保本浮动收益型基金”，并补充风险提示。' },
  { id: 2, level: 'medium', label: '中风险', page: 4, title: '业绩比较数据来源不完整', content: '第 4 页业绩对比未标明数据来源、统计区间与截止日期。', advice: '补充数据来源（如 Wind）、完整统计区间和截止日期，确保口径一致。' },
  { id: 3, level: 'low', label: '低风险', page: 8, title: '部分数据未及时更新', content: '第 8 页规模数据截止日期为 2023 年 Q2，时效性不足。', advice: '核验并更新至最新已披露数据，同步注明截止日期。' }
];
function ParsedDocument({ record, selected, locate }) {
  return <article className="document-paper"><h3 className="paper-title">{record.product || '基金投资者教育'} · {record.purpose}材料</h3><div className="paper-subtitle">共 12 页 · 以下为文字解析示例，非真实附件解析</div>
    <div className="paper-line"><strong>第 1 页 · 封面</strong><br />{record.product || '基金投资'}——聚焦成长新动力</div>
    <div className="paper-line"><strong>第 2 页 · 目录</strong><br />产品概况 / 业绩回顾 / 投资策略 / 渠道政策</div>
    <div className="paper-line"><strong>第 3 页 · 产品概况</strong><br />产品定位、基金管理人及主要投资方向。</div>
    <div id="document-page-4" className={`paper-line ${selected === 2 ? 'focused' : ''}`}><strong>第 4 页 · 业绩回顾</strong><br />成立以来收益表现：<mark onClick={() => locate(2)}>业绩比较基准及区间来源待补充</mark></div>
    <div id="document-page-5" className={`paper-line ${selected === 1 ? 'focused' : ''}`}><strong>第 5 页 · 核心亮点</strong><br />精选优质成长标的，<mark onClick={() => locate(1)}>保本保收益</mark>，让投资更省心。</div>
    <div className="paper-line"><strong>第 6–7 页 · 策略与渠道</strong><br />自下而上选股，组合配置及渠道支持方案。</div>
    <div id="document-page-8" className={`paper-line ${selected === 3 ? 'focused' : ''}`}><strong>第 8 页 · 产品数据</strong><br />规模及持有人数据（<mark onClick={() => locate(3)}>截止日期：2023 年 Q2</mark>）。</div>
  </article>;
}
function AIPanel({ sample, status, selected, locate }) {
  const count = useCountUp(sample ? ISSUES.length : 0);
  const levelIcon = { high: <WarningOutlined />, medium: <InfoCircleOutlined />, low: <InfoCircleOutlined /> };
  return <aside id="detail-ai-result" className="ai-panel"><div className="ai-panel-head"><span className="ai-panel-title"><RobotOutlined /> AI 审核结果</span>{sample && <span className="ai-count">共 {count} 条</span>}</div>{!sample && <div className="ai-caption">未接入 AI 服务，不会对上传文件生成真实审核结论。</div>}
    {sample ? <><div className="risk-summary"><Tag color="error" className="tag-filled">高风险 1</Tag><Tag color="warning" className="tag-filled">中风险 1</Tag><Tag color="processing" className="tag-filled">低风险 1</Tag></div>{ISSUES.map(issue => { const isSelected = selected === issue.id; const meta = issue.content.replace(/^第\s*\d+\s*页[，,：:]?\s*/, ''); return <div key={issue.id} className={`issue-card ${isSelected ? 'selected' : ''}`} role="button" tabIndex={0} onClick={() => locate(issue.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); locate(issue.id); } }}><div className="issue-row"><span className={`issue-level-icon ${issue.level}`}>{levelIcon[issue.level]}</span><div className="issue-main"><div className="issue-top"><span className="issue-title">{issue.title}</span><Tag color={{ high: 'error', medium: 'warning', low: 'processing' }[issue.level]} className="tag-filled">{issue.label}</Tag></div><div className="issue-meta">第 {issue.page} 页 · {meta}</div></div><RightOutlined className="issue-arrow" /></div>{isSelected && <div className="issue-detail"><div className="issue-suggestion"><strong>修改建议：</strong>{issue.advice}</div><Button type="link" icon={<ArrowRightOutlined />} onClick={e => { e.stopPropagation(); locate(issue.id); }}>定位原文</Button></div>}</div>; })}</> : status === 'ai' ? <div className="empty-wrap"><Spin tip="正在模拟预审流程"><div style={{ height: 90 }} /></Spin></div> : <EmptyState type="data" title="真实审核尚未执行" />}
  </aside>;
}
function AttachmentViewer({ record, full = false, onFull }) {
  const { message } = AntApp.useApp();
  const [fileIndex, setFileIndex] = useState(0);
  const [mode, setMode] = useState('parsed');
  const [selected, setSelected] = useState(0);
  const frame = useRef(null);
  const file = record.files[fileIndex] || record.files[0];
  const local = file && fileRegistry.get(file.uid);
  const locate = id => { setSelected(id); setMode('parsed'); const page = ISSUES.find(i => i.id === id)?.page; requestAnimationFrame(() => frame.current?.querySelector(`#document-page-${page}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); };
  if (!file) return <EmptyState type="data" title="还未添加附件" />;
  const download = () => { if (file.sample) { downloadText(`${record.title}-解析示例.txt`, `${record.title}\n附件解析演示，非原文件\n${ISSUES.map(i => `第${i.page}页：${i.content}\n建议：${i.advice}`).join('\n\n')}`); message.success('已导出演示解析文本'); } else if (local) { const a = document.createElement('a'); a.href = local.url; a.download = file.name; a.click(); } else message.warning('原附件只在当前会话保留，请重新上传。'); };
  return <div ref={frame} className={full ? 'preview-full' : ''}><div className="viewer-frame"><div className="preview-area"><div className="viewer-toolbar"><Space size={8}>{record.files.length > 1 && <Select aria-label="选择附件" value={fileIndex} onChange={v => { setFileIndex(v); setSelected(0); setMode('parsed'); }} options={record.files.map((f, i) => ({ label: f.name, value: i }))} style={{ width: 200 }} />}<Segmented value={mode} onChange={setMode} options={[{ label: '附件解析', value: 'parsed' }, { label: '原文件', value: 'original' }]} /></Space><Space size={4}><Tooltip title={file.sample ? '导出解析示例' : '下载原附件'}><Button type="text" aria-label="下载附件" icon={<DownloadOutlined />} onClick={download} /></Tooltip>{onFull && <Tooltip title="展开预览"><Button type="text" aria-label="展开预览" icon={<FullscreenOutlined />} onClick={onFull} /></Tooltip>}</Space></div><div className="document-review"><div className="paper-zone">{mode === 'parsed' && file.sample ? <ParsedDocument record={record} selected={selected} locate={locate} /> : mode === 'original' && local && file.name.toLowerCase().endsWith('.pdf') ? <iframe title={file.name} src={local.url} className="pdf-preview" /> : <div className="document-paper"><EmptyState type="data" title={file.sample ? '演示附件未内置原文件' : mode === 'parsed' ? '当前版本未接入文件解析' : local ? 'PPT 原文件暂不支持在线预览' : '原附件已不在当前会话中'}><p className="muted">{file.sample ? '请切换“附件解析”查看演示内容。' : 'PDF 支持本地原文件预览；PPT 可下载查看。'}</p>{local && <Button icon={<DownloadOutlined />} onClick={download}>下载原文件</Button>}</EmptyState></div>}</div><AIPanel sample={!!file.sample} status={record.status} selected={selected} locate={locate} /></div></div>
  </div></div>;
}
function Workflow({ record }) {
  const stage = { draft: -1, returned: -1, ai: 1, department: 2, review: 3, gm: 4, archiveWait: 5, archived: 6 }[record.status];
  const steps = [
    { title: '提交材料', person: record.author, dept: record.dept }, { title: 'AI 预审', person: 'AI 审核助手', dept: '辅助审核' }, { title: '部门内审批', person: record.approver, dept: record.dept }, { title: '合规审核', person: record.compliance || '周明', dept: '合规部' }, { title: '部门总经理审批', skip: !record.manager, person: ROLES.gm.name, dept: record.dept }, { title: '起草人归档', person: record.author, dept: record.dept }
  ];
  const items = steps.map((s, i) => {
    const completed = stage > i;
    const active = stage === i;
    const meta = i === 0 ? record.time : s.skip && completed ? '本节点已跳过' : completed ? (i === 1 ? (record.sample ? '发现 3 条风险事项' : '流程模拟完成') : `${s.person} · ${s.dept}`) : active ? `${s.person} · ${s.dept}` : '等待处理';
    const dot = active ? <ClockCircleOutlined className="timeline-current" /> : completed ? <CheckCircleFilled style={{ color: 'var(--color-success-6)' }} /> : <ClockCircleOutlined style={{ color: 'var(--color-text-muted)' }} />;
    return { dot, children: <div className={`timeline-row ${active ? 'active' : ''}`}><div className="timeline-title"><span>{s.title}</span>{active && <Tag color="processing" className="tag-filled">处理中</Tag>}</div><div className="timeline-meta">{meta}</div></div> };
  });
  return <aside id="detail-workflow" className="flow-panel oula-card-enter" style={{ animationDelay: '160ms' }}><h2 className="section-title">流程进度</h2>{record.status === 'returned' && <Alert type="warning" showIcon title="材料已退回" description={record.history?.at(-1)?.comment || '请修改材料后重新提交。'} style={{ marginBottom: 'var(--space-base)' }} />}<Timeline items={items} /></aside>;
}
function DetailPage({ record, back, role, openEditor, updateRecord }) {
  const { modal, message } = AntApp.useApp();
  const [full, setFull] = useState(false);
  const [comment, setComment] = useState('');
  const [acting, setActing] = useState(null);
  const [nav, setNav] = useState('material');
  const own = record.author === ROLES[role].name;
  const canApprove = role === 'compliance' && record.status === 'review' || role === 'department' && record.status === 'department' || role === 'gm' && record.status === 'gm';
  const opinionTitle = role === 'compliance' ? '合规审核意见' : role === 'gm' ? '总经理审批意见' : '部门审批意见';
  const act = direction => { setActing(direction); setTimeout(() => { const stage = record.status === 'department' ? 2 : record.status === 'gm' ? 4 : 3; const next = direction === 'return' ? 'returned' : record.status === 'department' ? 'review' : record.status === 'gm' ? 'archiveWait' : record.manager ? 'gm' : 'archiveWait'; updateRecord(record.id, { status: next, history: [...record.history, { stage, time: now(), comment: comment.trim() || (direction === 'return' ? '退回修改。' : '同意，审核通过。'), actor: ROLES[role].name }] }); setActing(null); message.success(direction === 'return' ? '已退回起草人修改' : '审核意见已保存，已进入下一节点'); }, 500); };
  const archive = () => modal.confirm({ title: '确认归档此材料？', content: '归档后材料及审核意见将保留，不能继续修改。', onOk: () => { updateRecord(record.id, { status: 'archived', history: [...record.history, { stage: 5, time: now(), comment: '已确认最终材料并归档。' }] }); message.success('材料已归档'); } });
  const withdraw = () => modal.confirm({ title: '撤回本次提交？', content: '材料将恢复为草稿；原审批记录保留，重新提交后启动新一轮流程。', onOk: () => { updateRecord(record.id, { status: 'returned', history: [...record.history, { stage: 0, time: now(), comment: '起草人撤回了材料。' }] }); message.success('已撤回，可重新编辑'); } });
  const file = record.files[0];
  const isPdf = file?.name.toLowerCase().endsWith('.pdf');
  const sampleCount = file?.sample ? ISSUES.length : 0;
  const navItems = [
    { key: 'material', label: '材料内容', icon: <FileTextOutlined />, target: '#detail-material' },
    { key: 'ai', label: 'AI审核结果', icon: <RobotOutlined />, badge: sampleCount, target: '#detail-ai-result' },
    { key: 'opinion', label: '处理意见', icon: <EditOutlined />, target: canApprove ? '#detail-opinion' : '#detail-bottom' },
    { key: 'record', label: '相关记录', icon: <ClockCircleOutlined />, target: '#detail-summary' }
  ];
  const jumpTo = (key, target) => { setNav(key); document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const summaryItems = [
    { key: 'purpose', label: '材料用途', children: <span className="summary-purpose">{record.purpose}</span> },
    { key: 'product', label: '产品名称', children: record.product || '-' },
    { key: 'dept', label: '提交部门', children: record.dept },
    { key: 'author', label: '提交人', children: record.author },
    { key: 'time', label: '提交时间', children: record.time },
    { key: 'approver', label: '部门内审批人', children: record.approver }
  ];
  return <main className="page detail-page"><div className="page-heading"><div className="title-line"><Button className="back-btn" type="text" icon={<ArrowLeftOutlined />} onClick={back} aria-label="返回材料列表" title="返回材料列表" /><h1>{record.title}</h1><StatusTag status={record.status} /></div></div>
    <Card id="detail-summary" className="detail-summary oula-card-enter" style={{ animationDelay: '40ms' }}>
      <FileTextOutlined className="summary-deco" />
      <div className="summary-file"><span className={`summary-file-icon ${isPdf ? 'pdf' : ''}`}>{isPdf ? <FilePdfOutlined /> : <FilePptOutlined />}<span className="summary-file-badge">{isPdf ? 'PDF' : 'PPT'}</span></span><div className="summary-file-text"><div className="summary-file-name" title={file?.name}>{file?.name || '暂无附件'}</div><div className="summary-file-meta">{file ? `${(file.size / 1048576).toFixed(1)} MB  |  共 12 页` : '暂无附件'}</div></div></div>
      <Descriptions className="summary-desc" column={{ xs: 1, sm: 2, xl: 3 }} colon={false} items={summaryItems} />
    </Card>
    <div className="detail-workspace">
      <nav className="detail-side-nav oula-card-enter" style={{ animationDelay: '70ms' }} aria-label="详情导航">{navItems.map(item => <button key={item.key} type="button" className={`side-nav-item ${nav === item.key ? 'active' : ''}`} onClick={() => jumpTo(item.key, item.target)}><span className="side-nav-icon">{item.icon}</span><span>{item.label}</span>{item.badge > 0 && <span className="side-nav-badge">{item.badge}</span>}</button>)}</nav>
      <section id="detail-material" className="detail-content-card oula-card-enter" style={{ animationDelay: '100ms' }}><div className="detail-card-head"><h2 className="section-title">材料内容</h2></div><AttachmentViewer record={record} onFull={() => setFull(true)} /></section>
      <Workflow record={record} />
    </div>
    {canApprove ? <section id="detail-opinion" className="action-section oula-card-enter" style={{ animationDelay: '180ms' }}><h2 className="section-title">处理意见</h2><div className="action-box"><div className="action-box-head"><EditOutlined /> {opinionTitle}</div><Input.TextArea aria-label={opinionTitle} rows={4} maxLength={1000} placeholder="请输入审批意见（可选）" value={comment} onChange={e => setComment(e.target.value)} /><div className="action-box-actions"><Button onClick={back}>取消</Button><Button type="primary" loading={acting === 'approve'} disabled={acting === 'return'} onClick={() => act('approve')}>审批通过</Button></div></div></section> : <div className="detail-bottom oula-card-enter" id="detail-bottom" style={{ animationDelay: '180ms' }}><Space size={8}><Button onClick={back}>取消</Button>{own && ['draft', 'returned'].includes(record.status) && <Button type="primary" onClick={() => openEditor(record)}>编辑并重新提交</Button>}{own && ['ai', 'department', 'review', 'gm'].includes(record.status) && <Button onClick={withdraw}>撤回提交</Button>}{own && record.status === 'archiveWait' && <Button type="primary" icon={<CheckCircleOutlined />} onClick={archive}>确认归档</Button>}</Space></div>}
    <Modal title="附件预览" open={full} width="94vw" footer={null} onCancel={() => setFull(false)} destroyOnHidden><AttachmentViewer record={record} full /></Modal>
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
      return { uid: f.uid, name: f.name, size: f.size || 0, sample: !!f.sample };
    });
    const record = { ...editing, ...values, id: editing?.id || uid(), title: values.title.trim(), author: editing?.author || ROLES[role].name, dept: editing?.dept || ROLES[role].dept, time: now(), files: descriptors, status: draft ? 'draft' : 'ai', sample: descriptors.length > 0 && descriptors.every(f => f.sample), risk: editing ? (editing.risk ?? null) : (draft ? null : 'low'), history: draft ? editing?.history || [] : [] };
    setTimeout(() => { save(record, draft); setBusy(false); setDirty(false); close(); }, 350);
  };
  return <Modal title={editing ? '编辑材料' : '新建提交'} open={!!editor} width={660} onCancel={cancel} maskClosable={false} footer={<Space size={8}><Button disabled={busy} onClick={cancel}>取消</Button><Button loading={busy} onClick={() => submit(true)}>保存草稿</Button><Button type="primary" icon={<SendOutlined />} loading={busy} onClick={() => submit(false)}>提交审核</Button></Space>}>
    <Form form={form} layout="vertical" validateTrigger={['onBlur']} onValuesChange={() => setDirty(true)}><h3 className="modal-section">基础信息</h3><Form.Item name="title" label="材料标题" rules={[{ required: true, whitespace: true, message: '请输入材料标题' }, { max: 100, message: '标题最多 100 个字符' }]}><Input aria-label="材料标题" placeholder="例如：南方新能源产业趋势混合A-品牌宣传" maxLength={100} /></Form.Item><Row gutter={16}><Col span={12}><Form.Item name="purpose" label="材料用途" rules={[{ required: true, message: '请选择材料用途' }]}><Select options={PURPOSES.map(p => ({ value: p, label: p }))} /></Form.Item></Col><Col span={12}><Form.Item name="product" label="产品名称"><Select showSearch allowClear placeholder="请选择关联基金产品" options={PRODUCTS.map(p => ({ value: p, label: p }))} /></Form.Item></Col></Row><Row gutter={16}><Col span={12}><Form.Item name="approver" label="部门内审批人" rules={[{ required: true, message: '请选择审批人' }]}><Select options={[{ label: '王五 · 产品部', value: '王五' }]} /></Form.Item></Col><Col span={12}><Form.Item label="部门负责人审批"><Checkbox disabled checked={false}>首版流程默认跳过</Checkbox></Form.Item></Col></Row><Form.Item name="description" label="说明"><Input.TextArea aria-label="材料说明" rows={2} maxLength={500} placeholder="说明使用场景、投放渠道或需要关注的内容" /></Form.Item><h3 className="modal-section">附件材料</h3>
      {files.some(f => !f.sample && !f.originFileObj && !fileRegistry.has(f.uid)) && <Alert type="warning" showIcon title="部分原附件未保留，请移除后重新上传。" style={{ marginBottom: 'var(--space-md)' }} />}
      <Upload.Dragger accept=".ppt,.pptx,.pdf" multiple fileList={files} maxCount={5} beforeUpload={file => { if (!/\.(pptx?|pdf)$/i.test(file.name)) { message.error('仅支持 PPT、PPTX、PDF 文件'); return Upload.LIST_IGNORE; } if (file.size > 30 * 1048576 || file.size === 0) { message.error('文件不能为空，且不能超过 30 MB'); return Upload.LIST_IGNORE; } return false; }} onChange={({ fileList }) => { setFiles(fileList); setDirty(true); }}><p className="ant-upload-drag-icon"><InboxOutlined /></p><p className="upload-title">点击上传，或将文件拖拽到此处</p><p className="upload-help">支持 PPT / PPTX / PDF，最多 5 个文件，单个不超过 30 MB</p></Upload.Dragger>
      <div className="form-tip"><InfoCircleOutlined /> 当前为演示版：文件仅在本地会话中保留，不发送至服务器；提交后模拟审批流程，不执行真实文件解析或 AI 审核。</div>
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
  const [role, setRole] = useState('author');
  const [filters, setFilters] = useState({ scope: 'mine', keyword: '', purpose: undefined, status: undefined, risk: undefined, dateRange: null, page: 1, pageSize: 20 });
  const [selectedId, setSelectedId] = useState(null);
  const [editor, setEditor] = useState(null);
  const [loading, setLoading] = useState(false);
  const timers = useRef(new Set());
  const [storageWarning, setStorageWarning] = useState(initial.error);
  const record = records.find(r => r.id === selectedId);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(records)); } catch { setStorageWarning(true); } }, [records]);
  useEffect(() => { const onUnload = () => fileRegistry.forEach(f => URL.revokeObjectURL(f.url)); window.addEventListener('beforeunload', onUnload); return () => { timers.current.forEach(clearTimeout); window.removeEventListener('beforeunload', onUnload); onUnload(); }; }, []);
  const updateRecord = (id, changes) => setRecords(prev => prev.map(r => r.id === id ? { ...r, ...changes } : r));
  const save = (saved, draft) => {
    setRecords(prev => prev.some(r => r.id === saved.id) ? prev.map(r => r.id === saved.id ? saved : r) : [saved, ...prev]);
    if (!draft) { message.success('已提交，正在模拟预审流程'); setSelectedId(saved.id); const timer = setTimeout(() => { setRecords(prev => prev.map(r => r.id === saved.id && r.status === 'ai' ? { ...r, status: 'department', history: [{ stage: 0, time: saved.time, comment: '起草人提交材料。' }, { stage: 1, time: now(), comment: '预审流程模拟完成；未执行真实文件解析与审核。' }] } : r)); timers.current.delete(timer); }, 1600); timers.current.add(timer); } else message.success('草稿已保存');
  };
  const removeRecord = r => modal.confirm({ title: '删除这份草稿？', content: `“${r.title}”删除后不可恢复。`, okText: '删除', cancelText: '取消', okButtonProps: { danger: true }, onOk: () => { setRecords(prev => prev.filter(item => item.id !== r.id)); setFilters(f => ({ ...f, page: 1 })); message.success('草稿已删除'); } });
  const openEditor = r => setEditor({ record: r });
  const refresh = () => { setLoading(true); setTimeout(() => { setLoading(false); message.success('本地列表已刷新'); }, 500); };
  const openRecord = id => { setSelectedId(id); window.scrollTo({ top: 0 }); };
  return <div className="app-shell">{!record && <header className="app-header"><div className="brand"><span className="brand-title">宣传材料审核</span></div><div className="user-block"><span className="muted user-label">当前用户：{ROLES[role].name}（{ROLES[role].dept}）</span><Tooltip title="切换演示角色以体验审批流程"><Select aria-label="当前角色" value={role} style={{ width: 132 }} options={Object.entries(ROLES).map(([value, r]) => ({ value, label: r.label }))} onChange={value => { setRole(value); setSelectedId(null); setFilters(f => ({ ...f, scope: value === 'author' ? 'mine' : 'department', page: 1 })); }} /></Tooltip></div></header>}
    {storageWarning && <Alert title="浏览器数据存储不可用或记录异常。当前仍可操作，新增数据可能无法跨刷新保留。" type="warning" showIcon closable />}
    {record ? <DetailPage key={record.id} record={record} back={() => setSelectedId(null)} role={role} openEditor={openEditor} updateRecord={updateRecord} /> : ['department', 'compliance', 'gm'].includes(role) ? <ApprovalListPage key={role} kind={role} records={records} role={role} openRecord={openRecord} /> : <ListPage records={records} filters={filters} setFilters={setFilters} role={role} openRecord={openRecord} openEditor={openEditor} removeRecord={removeRecord} loading={loading} refresh={refresh} />}
    <SubmissionModal editor={editor} close={() => setEditor(null)} save={save} role={role} />
  </div>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<ConfigProvider theme={antdTheme}><AntApp><ErrorBoundary><Application /></ErrorBoundary></AntApp></ConfigProvider>);
