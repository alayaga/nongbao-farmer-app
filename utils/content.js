/**
 * 政策/文章正文展示与字段归一化
 */

const POLICY_CONTENT_BY_ID = {
  1: `<h2>补贴对象</h2><p>拥有耕地承包权的种地农民。</p><h2>补贴标准</h2><p>各县（市、区）根据补贴资金总量和核实的补贴面积，确定亩均补贴标准。一般每亩补贴50-120元。</p><h2>申报流程</h2><ol><li>村委会登记核实种植面积</li><li>乡镇政府审核汇总</li><li>县级农业农村部门确认</li><li>财政部门通过"一卡通"发放</li></ol>`,
  2: `<h2>补贴范围</h2><p>补贴机具种类包括：拖拉机、收割机、插秧机、植保无人机、粮食烘干机等15大类42个小类。</p><h2>补贴标准</h2><p>一般机具补贴额不超过购机价格的30%，单机补贴额不超过5万元；大型高端智能农机补贴额不超过60万元。</p><h2>申请条件</h2><p>从事农业生产的个人和经营组织均可申请，需提供身份证明、购机发票等材料。</p>`,
  3: `<h2>支持对象</h2><p>家庭农场、农民合作社、农业龙头企业等新型农业经营主体。</p><h2>贴息标准</h2><p>对符合条件的经营主体贷款，按贷款利率的50%给予贴息，单个主体年度贴息不超过20万元。</p><h2>申请流程</h2><ol><li>向县级农业农村部门提出申请</li><li>提交营业执照、贷款合同、付息凭证等材料</li><li>农业农村部门审核后报财政部门拨付</li></ol>`,
  4: `<h2>保险覆盖</h2><p>在稻谷、小麦、玉米三大粮食作物种植大省全面实施完全成本保险。</p><h2>保障水平</h2><p>完全成本保险覆盖物化成本、土地成本和人工成本。水稻每亩最高赔付1100元，小麦每亩最高赔付900元，玉米每亩最高赔付850元。</p><h2>保费补贴</h2><p>中央财政补贴45%，省级财政补贴25%，农户自缴不超过30%。</p>`
}

const ARTICLE_CONTENT_BY_ID = {
  1: `<h3>一、返青期管理</h3><p>春季是小麦生长的关键时期。及时追施氮肥，亩施尿素10-15公斤；根据墒情浇水；中耕除草促进根系发育。</p><h3>二、拔节期管理</h3><p>亩施尿素15-20公斤，重点防治纹枯病、蚜虫，旺长田可化控防倒。</p><h3>三、孕穗抽穗期</h3><p>保证水分供应，喷施磷酸二氢钾，开展"一喷三防"。</p>`,
  2: `<h3>一、农业防治</h3><p>选用抗病品种，轮作倒茬，清除病残体。</p><h3>二、物理防治</h3><p>安装杀虫灯、性诱剂，人工摘除病叶。</p><h3>三、化学防治</h3><p>根据虫情病情选药，注意轮换用药与安全间隔期。</p>`,
  3: `<h3>一、日常保养</h3><p>作业后清理机具，检查润滑油、滤芯、皮带。</p><h3>二、季节存放</h3><p>长期不用应放空燃油、电瓶断电、停放在干燥通风处。</p><h3>三、常见故障</h3><p>启动困难多查油路电路；异响漏油及时停机检修。</p>`
}

export function htmlToPlainText(html) {
  if (!html) return ''
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function normalizePolicy(raw) {
  if (!raw) return null
  const id = String(raw.id || '')
  const content = raw.content || POLICY_CONTENT_BY_ID[id] || ''
  return {
    id: raw.id,
    title: raw.title || '政策详情',
    type: raw.policyType || raw.type || '补贴',
    publishDept: raw.publishDept || '农业农村部',
    publishTime: raw.publishDate || raw.publishTime || '',
    content,
    plainText: htmlToPlainText(content) || '暂无政策正文，请稍后再试。'
  }
}

export function normalizeArticle(raw) {
  if (!raw) return null
  const id = String(raw.id || '')
  const content = raw.content || ARTICLE_CONTENT_BY_ID[id] || ''
  return {
    id: raw.id,
    title: raw.title || '文章详情',
    category: raw.category || '农技知识',
    author: raw.author || '农技专家',
    publishTime: raw.publishTime || raw.createTime || '',
    viewCount: raw.viewCount || 0,
    content,
    plainText: htmlToPlainText(content) || '暂无文章内容，请稍后再试。'
  }
}

export function unwrapApiData(res) {
  if (!res) return null
  if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
    if (res.data.id !== undefined || res.data.title !== undefined) {
      return res.data
    }
  }
  return res.data ?? res
}
