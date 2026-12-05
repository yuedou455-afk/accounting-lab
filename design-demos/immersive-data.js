/* 沉浸式课程数据：图解、示例、易错点、学习目标、链接别名 */
window.COURSE_SLUGS = {
  A1: "assumptions", A2: "elements", A3: "equation", A4: "journal",
  A5: "accrual-basis", A6: "prepaid", A7: "unearned",
  A8: "accrued-expense", A9: "accrued-revenue", A10: "adjustments",
  A11: "statements", A12: "cash-flow",
  B1: "receivables", B2: "inventory", B3: "fixed-assets",
  B4: "notes", B5: "equity", B6: "bonds", B7: "ratios"
};
window.SLUG_TO_ID = Object.fromEntries(Object.entries(window.COURSE_SLUGS).map(([id, s]) => [s, id]));

window.COURSE_GOALS = {
  A1: "分清会计假设、计量原则与四张报表各自回答什么问题。",
  A2: "从业务描述判断经济实质，选出恰当的会计科目。",
  A3: "掌握资产=负债+权益，以及性质→增减→借贷的判断顺序。",
  A4: "把业务写成借贷平衡的分录，并过账到 T 型账户。",
  A5: "分清现金收付与收入费用确认的两个时间轴。",
  A6: "把预付的支出先记资产，再随受益逐期转为费用。",
  A7: "把预收的款项先记负债，再随履约逐期转为收入。",
  A8: "费用先发生、后付款时，确认费用与偿付义务。",
  A9: "收入先赚取、后收款时，确认收入与收款权。",
  A10: "用四类调整检查漏调会把报表带偏到哪一边。",
  A11: "把调整后余额送入利润表、留存收益表和资产负债表。",
  A12: "分清经营、投资、筹资现金流，避免把利润当现金。",
  B1: "用备抵法处理坏账的计提、核销与收回。",
  B2: "按成本流转假设计算销货成本与期末存货。",
  B3: "计算折旧，并处理固定资产处置的利得与损失。",
  B4: "按单利拆分跨期利息，区分票息与利息收入。",
  B5: "处理股利、库存股与每股收益的股数口径。",
  B6: "理解债券折溢价发行与摊销。",
  B7: "计算常用财务比率，并解释比率变动。"
};

window.COURSE_PITFALLS = {
  A1: ["资产负债表是时点报表，不能当作期间经营成果。", "稳健性要求不高估资产和收益，但不是随意多计损失。", "四张报表互相衔接，净利润要经留存收益进入资产负债表。"],
  A2: ["现金流入不等于收入；收回旧欠款不再确认收入。", "预付费用是资产，付款当期不是费用。", "递延收入是负债，收到钱不等于已经赚到。"],
  A3: ["借贷不是“收付”，先判断性质，再判断增减，最后翻译方向。", "两边方向都写反，金额仍平衡，但分录是错的。", "累计折旧是资产抵减账户，增加记贷方。"],
  A4: ["发生额不是余额，余额=期初+本期净变动。", "复合分录不要求恰好两个科目，一借多贷也常见。", "试算平衡只能查借贷合计，查不出整笔漏记或对称错记。"],
  A5: ["付了钱不等于费用发生，收了钱不等于收入实现。", "按月平均分摊的前提是受益或履约逐月均匀。", "同一业务在付款方与收款方是两个视角，不能混用。"],
  A6: ["把累计确认额当成当月费用；本月、累计、余额要分开。", "漏调会让资产和利润高估、费用低估。", "科目名称里有“费用”二字，不代表未耗用部分不是资产。"],
  A7: ["收到租金就确认收入，漏掉履约义务。", "只调整当月，忘记此前月份累计。", "在同一主体里混用付款方与收款方的科目。"],
  A8: ["把支付的 5,000 全部记成 5 月费用。", "跨月支付不拆分旧应付与本期新增费用。", "漏记应付工资，导致负债和费用都低估。"],
  A9: ["把收到的 10,300 全部冲本金或全部记收入。", "漏记 6 月新赚的 100 利息收入。", "把应收利息直接当作收入。"],
  A10: ["四类调整的借贷方向记反。", "只看一张报表判断影响，忽略对利润的连带影响。", "漏调当成正常分录，重复确认收入或费用。"],
  A11: ["净利润不经过留存收益就直接进资产负债表。", "收入、费用等临时性账户期末没有结清。", "把递延收入当成已实现收入。"],
  A12: ["折旧减少利润，但不产生现金流出。", "出售资产的现金流入记投资活动，不是经营。", "间接法漏掉经营性应收、应付、存货的变化。"],
  B1: ["计提坏账与核销坏账混淆：核销本身通常不影响利润。", "准备账户是借方余额时，目标余额减去借余要按符号处理。", "销售百分比法估费用，账龄法估期末准备，两者不能混用。"],
  B2: ["把销售收入当销货成本，或把期末存货当费用。", "价格波动时套用“上涨就 LIFO 成本高”的结论。", "LIFO 在我国准则与 IFRS 下不允许使用。"],
  B3: ["折旧是成本分配，不是资产市价下跌。", "处置前忘记补提当期折旧。", "把出售收到的现金当成利得。"],
  B4: ["把票面利息当利息收入，忽略折溢价摊销。", "跨期计息不拆分已发生与后续期间。", "混用旧金融资产分类与现行分类。"],
  B5: ["宣告股利与支付股利重复减少权益。", "股票股利减少总权益（实际不减少）。", "EPS 分母不用加权平均股数。"],
  B6: ["折价摊销方向记反，账面价值应逐期上升。", "直线摊销与实际利率法混用。", "跨期票息全部计入付款当月。"],
  B7: ["只看分子或分母之一判断比率变化。", "速动资产口径不统一（是否扣预付费用）。", "用期末余额代替平均余额计算周转率。"]
};

/* 图解：html 为图示，example 为例题，pitfalls 为该图专属易错点 */
window.COURSE_DIAGRAMS = {
  A1: {
    title: "四张报表怎么连起来",
    html: `<div class="flow">
      <div class="node">利润表<span>特定期间 · 收入费用</span></div><span class="arrow">→</span>
      <div class="node">留存收益表<span>期间 · 净利润与股利</span></div><span class="arrow">→</span>
      <div class="node">资产负债表<span>特定时点 · 资产负债权益</span></div>
    </div>
    <p class="diag-note">现金流量表单独列示期间的现金来源与用途，与另外三张表相互印证。</p>`,
    example: "本期收入 7,000、工资费用 4,000 → 净利润 3,000；留存收益 8,000 + 3,000 − 股利 800 = 10,200。",
    pitfalls: ["资产负债表是时点报表，不是期间经营成果。", "四张表不是彼此独立，净利润要经留存收益进入资产负债表。"]
  },
  A3: {
    title: "会计恒等式与借贷方向",
    html: `<div class="eq-row">
      <div class="eq-box asset"><b>资产</b><span>增加记借 · 减少记贷</span></div>
      <div class="eq-op">=</div>
      <div class="eq-box liab"><b>负债</b><span>增加记贷 · 减少记借</span></div>
      <div class="eq-op">+</div>
      <div class="eq-box equity"><b>所有者权益</b><span>增加记贷 · 减少记借</span></div>
    </div>
    <p class="diag-note">收入使权益增加，记贷方；费用和股利使权益减少，记借方。</p>`,
    example: "工作室买设备 30,000（付现 18,000、票据 12,000）：设备 +30,000 记借；现金 −18,000、应付票据 +12,000 记贷。等式两边同时增加 12,000。",
    pitfalls: ["两边方向都写反时金额仍平衡，但分录错误。", "累计折旧是资产抵减账户，增加记贷方。"]
  },
  A4: {
    title: "T 型账户：左借右贷",
    html: `<div class="tacct">
      <div class="t-head">现金</div>
      <div class="t-grid">
        <div><b>借方</b><p>创始人投入 60,000</p><p>预收 6,000、借款 20,000、服务 8,000</p></div>
        <div><b>贷方</b><p>预付租金 24,000</p><p>设备 18,000、水电 600、工资 4,000</p></div>
      </div>
      <div class="t-foot">期末借方余额 47,400</div>
    </div>
    <p class="diag-note">记入的是发生额；余额 = 期初余额 + 本期借方发生额 − 本期贷方发生额（借方余额账户）。</p>`,
    example: "3 月现金：借方合计 94,000，贷方合计 46,600，期末借方余额 47,400。",
    pitfalls: ["把发生额当余额。", "复合分录只写两行，漏掉票据或现金部分。"]
  },
  A5: {
    title: "现金与确认的双时间轴",
    html: `<div class="quad">
      <div class="hd">现金在确认之前</div><div class="hd">现金在确认之后</div>
      <div><b>费用</b><p>先付钱：预付费用（资产）→ 随耗用转费用</p></div>
      <div><b>费用</b><p>先发生：费用 + 应付项目 → 后付款冲减负债</p></div>
      <div><b>收入</b><p>先收钱：递延收入（负债）→ 随履约转收入</p></div>
      <div><b>收入</b><p>先赚取：应收项目 + 收入 → 后收款冲减债权</p></div>
    </div>`,
    example: "工作室预付一年租金 24,000，每月转 2,000 租金费用。",
    pitfalls: ["付钱即费用、收钱即收入。", "超出已确认的部分仍冲减应收／应付，不确认新收入／费用。"]
  },
  A6: {
    title: "预付费用：付款 → 逐月耗用",
    html: `<div class="tl2">
      <div class="tl2-track"><div class="tl2-fill" style="width:25%"></div><i class="tl2-dot" style="left:0"></i><i class="tl2-dot" style="left:25%"></i><i class="tl2-dot" style="left:100%"></i></div>
      <div class="tl2-row"><span>3/1 付款 24,000</span><span>5 月底已耗 6,000</span><span>次年 2 月全部耗用</span></div>
    </div>
    <p class="diag-note">付款时场地尚未使用，先记资产；每月耗用 2,000，资产逐月转为费用。</p>`,
    example: "截至 5 月底：本月费用 2,000、累计 6,000、预付余额 18,000；若此前未调整，需补调 6,000。",
    pitfalls: ["把累计 6,000 当成当月费用。", "漏调导致资产高估、费用低估、利润高估。"]
  },
  A7: {
    title: "预收收入：收款 → 逐月履约",
    html: `<div class="tl2">
      <div class="tl2-track"><div class="tl2-fill" style="width:25%"></div><i class="tl2-dot" style="left:0"></i><i class="tl2-dot" style="left:25%"></i><i class="tl2-dot" style="left:100%"></i></div>
      <div class="tl2-row"><span>3/1 收款 6,000</span><span>5 月底已赚 1,500</span><span>次年 2 月底全部履约</span></div>
    </div>
    <p class="diag-note">收款时尚未履约，是负债；随服务期逐月把 500 转为收入。</p>`,
    example: "5 月底：累计收入 1,500、递延收入余额 4,500、当月收入 500。",
    pitfalls: ["收款当天就确认收入。", "同一主体里混用付款方与收款方科目。"]
  },
  A8: {
    title: "应计工资：先发生，后支付",
    html: `<div class="tl2">
      <div class="tl2-track"><i class="tl2-dot" style="left:0"></i><i class="tl2-dot" style="left:100%"></i></div>
      <div class="tl2-row"><span>4/30 确认费用 3,000</span><span>5/2 付款 5,000</span></div>
    </div>
    <p class="diag-note">4 月底已发生未支付，记工资费用与应付工资；5 月 2 日付款含旧应付 3,000 与新增 2,000。</p>`,
    example: "5/2：借应付工资 3,000、借工资费用 2,000；贷现金 5,000。",
    pitfalls: ["把 5,000 全部计入 5 月费用。", "漏记 4 月底应付，负债与费用双低估。"]
  },
  A9: {
    title: "应计利息：先赚取，后收款",
    html: `<div class="tl2">
      <div class="tl2-track"><i class="tl2-dot" style="left:0"></i><i class="tl2-dot" style="left:100%"></i></div>
      <div class="tl2-row"><span>5/31 确认收入 200</span><span>6/30 收 10,300</span></div>
    </div>
    <p class="diag-note">收款 10,300 中，10,000 冲本金、200 冲应收利息，100 是新赚的利息收入。</p>`,
    example: "6/30：借现金 10,300；贷应收票据 10,000、应收利息 200、利息收入 100。",
    pitfalls: ["把 10,300 全部冲本金或全部记收入。", "漏记新赚的 100 收入。"]
  },
  A10: {
    title: "漏做期末调整，报表往哪边偏",
    html: `<table class="diag-table">
      <tr><th>漏调类型</th><th>资产</th><th>负债</th><th>收入</th><th>费用</th><th>利润</th></tr>
      <tr><td>预付转费用</td><td class="up">高估</td><td>—</td><td>—</td><td class="down">低估</td><td class="up">高估</td></tr>
      <tr><td>递延转收入</td><td>—</td><td class="up">高估</td><td class="down">低估</td><td>—</td><td class="down">低估</td></tr>
      <tr><td>应计费用</td><td>—</td><td class="down">低估</td><td>—</td><td class="down">低估</td><td class="up">高估</td></tr>
      <tr><td>应计收入</td><td class="down">低估</td><td>—</td><td class="down">低估</td><td>—</td><td class="down">低估</td></tr>
    </table>`,
    example: "漏调年末软件费 1,200：资产高估 1,200、费用低估 1,200、税前利润高估 1,200，现金不变。",
    pitfalls: ["只看一张表判断影响。", "四类调整的借贷方向记反。"]
  },
  A11: {
    title: "从试算平衡表到三张表",
    html: `<div class="flow">
      <div class="node">调整后试算平衡表</div><span class="arrow">→</span>
      <div class="node">利润表</div><span class="arrow">→</span>
      <div class="node">留存收益表</div><span class="arrow">→</span>
      <div class="node">资产负债表</div>
    </div>
    <p class="diag-note">净利润先进入留存收益表，留存收益期末余额再进入资产负债表权益。</p>`,
    example: "净利润 3,000、股利 800：留存收益 8,000 + 3,000 − 800 = 10,200。",
    pitfalls: ["净利润不经过留存收益直接进资产负债表。", "收入费用账户期末未结清。"]
  },
  B2: {
    title: "FIFO 与 LIFO 的批次去向",
    html: `<div class="bars">
      <div class="bar-col"><b>FIFO</b>
        <div class="bar-seg" style="height:62%;background:#9fc4ea">出售 1,240</div>
        <div class="bar-seg" style="height:38%;background:#cfe0f3">期末 960</div>
      </div>
      <div class="bar-col"><b>LIFO</b>
        <div class="bar-seg" style="height:70%;background:#e2b6d6">出售 1,400</div>
        <div class="bar-seg" style="height:30%;background:#f0d9e9">期末 800</div>
      </div>
    </div>
    <p class="diag-note">例：打印店购 10 令@100、10 令@120，售 12 令。FIFO 先卖旧批次，LIFO 先卖新批次。</p>`,
    example: "FIFO：成本 1,240、期末 960；LIFO：成本 1,400、期末 800；加权平均：成本 1,320、期末 880。",
    pitfalls: ["把期末存货当费用。", "价格有涨有跌时套用“LIFO 成本更高”。"]
  },
  B3: {
    title: "直线法折旧：成本分摊到各年",
    html: `<div class="bars">
      <div class="bar-col"><b>第 1 年</b><div class="bar-seg" style="height:90%;background:#9fc4ea">5,400</div></div>
      <div class="bar-col"><b>第 2 年</b><div class="bar-seg" style="height:90%;background:#9fc4ea">5,400</div></div>
      <div class="bar-col"><b>第 3 年</b><div class="bar-seg" style="height:90%;background:#9fc4ea">5,400</div></div>
      <div class="bar-col"><b>第 4 年</b><div class="bar-seg" style="height:90%;background:#9fc4ea">5,400</div></div>
      <div class="bar-col"><b>第 5 年</b><div class="bar-seg" style="height:90%;background:#9fc4ea">5,400</div></div>
    </div>
    <p class="diag-note">直线法 =（成本 − 残值）÷ 寿命。工作室设备 30,000、残值 3,000、5 年，每年 5,400。</p>`,
    example: "第 2 年末累计折旧 10,800，账面价值 30,000 − 10,800 = 19,200。",
    pitfalls: ["把折旧当成资产市价下跌。", "处置前忘记补提当年折旧。"]
  },
  B7: {
    title: "比率 = 分子 ÷ 分母，比变动要看两边",
    html: `<div class="ratio-row">
      <div class="ratio-card"><b>流动比率</b><p>流动资产 ÷ 流动负债</p></div>
      <div class="ratio-card"><b>速动比率</b><p>（流动资产 − 存货 − 预付）÷ 流动负债</p></div>
      <div class="ratio-card"><b>毛利率</b><p>毛利 ÷ 净销售额</p></div>
    </div>`,
    example: "流动资产 200、流动负债 100，支付应付 20 后：180 ÷ 80 = 2.25，高于原来的 2。",
    pitfalls: ["只看分子或分母。", "口径不统一（速动是否扣预付费用）。"]
  }  ,
  A2: {
    title: "五类要素，各自装哪些科目",
    html: `<div class="el-map">
      <div><b>资产</b><p>现金、应收账款、预付费用、存货、设备</p></div>
      <div><b>负债</b><p>应付账款、应付工资、递延收入</p></div>
      <div><b>所有者权益</b><p>股本、留存收益；股利减少权益</p></div>
      <div><b>收入</b><p>服务收入、租金收入、利息收入</p></div>
      <div><b>费用</b><p>工资、保险、折旧、坏账费用</p></div>
    </div>
    <p class="diag-note">先判断企业取得、耗用或承担了什么，再落到科目。</p>`,
    example: "同样收到 5,000：股东投入→股本；完成服务收款→服务收入；提前收款→递延收入；收回旧欠款→应收账款减少。",
    pitfalls: ["按“收 / 付”的字面套科目。", "把股东投入当收入，把股利当费用。"]
  },
  A12: {
    title: "三类现金流各放什么",
    html: `<div class="ratio-row">
      <div class="ratio-card"><b>经营活动</b><p>销售收现、支付工资、支付利息（按课程口径）</p></div>
      <div class="ratio-card"><b>投资活动</b><p>购买或出售长期资产、长期投资</p></div>
      <div class="ratio-card"><b>筹资活动</b><p>发行股份、借款与还款、支付股利</p></div>
    </div>
    <p class="diag-note">折旧减少利润，但不是现金流出。</p>`,
    example: "净利润 1,000 + 折旧 200 − 应收增加 300 + 存货减少 100 + 应付增加 50 = 经营现金流 1,050。",
    pitfalls: ["把利润当经营现金流。", "出售固定资产的现金记入经营活动。"]
  },
  B1: {
    title: "应收与坏账准备：两个账户一起滚",
    html: `<div class="ledger2">
      <div class="tacct"><div class="t-head">应收账款</div><div class="t-grid"><div><b>借方</b><p>赊销、收回已核销</p></div><div><b>贷方</b><p>收款、核销</p></div></div><div class="t-foot">余额 50,000（借）</div></div>
      <div class="tacct"><div class="t-head">坏账准备</div><div class="t-grid"><div><b>借方</b><p>核销</p></div><div><b>贷方</b><p>计提、恢复</p></div></div><div class="t-foot">调整前余额 1,500（贷）</div></div>
    </div>
    <p class="diag-note">应收账款净额 = 应收账款 − 坏账准备。</p>`,
    example: "调整前准备贷余 1,500，计提 1,000 后为 2,500；核销 800 后准备 1,700、应收 49,200，净额 47,500 核销前后不变。",
    pitfalls: ["核销时又确认一次坏账费用。", "准备是借方余额时，目标余额减去借余按符号处理。"]
  },
  B4: {
    title: "应收票据：跨期确认利息",
    html: `<div class="tl2">
      <div class="tl2-track"><div class="tl2-fill" style="width:66%"></div><i class="tl2-dot" style="left:0"></i><i class="tl2-dot" style="left:66%"></i><i class="tl2-dot" style="left:100%"></i></div>
      <div class="tl2-row"><span>4/1 贷出 10,000</span><span>5/31 确认 200</span><span>6/30 收 10,300</span></div>
    </div>
    <p class="diag-note">年利率 12%、3 个月：5 月底已赚 200，6 月新增 100。</p>`,
    example: "利息 = 10,000 × 12% × 2/12 = 200；到期收 10,300，其中 100 是 6 月收入。",
    pitfalls: ["把 300 全部记成当年利息收入。", "票面票息与利息收入混淆。"]
  },
  B5: {
    title: "留存收益：净利润进、股利出",
    html: `<div class="flow">
      <div class="node">期初留存收益</div><span class="arrow">+</span>
      <div class="node">净利润</div><span class="arrow">−</span>
      <div class="node">股利</div><span class="arrow">=</span>
      <div class="node">期末留存收益</div>
    </div>
    <p class="diag-note">股本在发行时增加；股利减少留存收益，不是费用。</p>`,
    example: "留存收益 8,000 + 净利润 3,000 − 股利 800 = 10,200。",
    pitfalls: ["宣告与支付时重复减少权益。", "把股票股利当成费用。"],
  },
  B6: {
    title: "折价发行：现金票息 + 摊销 = 利息费用",
    html: `<div class="bars">
      <div class="bar-col"><b>第 1 期</b><div class="bar-seg" style="height:55%;background:#9fc4ea">400</div><div class="bar-seg" style="height:14%;background:#cfe0f3">100</div></div>
      <div class="bar-col"><b>第 2 期</b><div class="bar-seg" style="height:55%;background:#9fc4ea">400</div><div class="bar-seg" style="height:14%;background:#cfe0f3">100</div></div>
      <div class="bar-col"><b>第 3 期</b><div class="bar-seg" style="height:55%;background:#9fc4ea">400</div><div class="bar-seg" style="height:14%;background:#cfe0f3">100</div></div>
      <div class="bar-col"><b>第 4 期</b><div class="bar-seg" style="height:55%;background:#9fc4ea">400</div><div class="bar-seg" style="height:14%;background:#cfe0f3">100</div></div>
    </div>
    <p class="diag-note">面值 10,000、票率 8%、发行价 9,600：每期利息费用 500，其中现金 400、摊销 100。</p>`,
    example: "发行：借现金 9,600、借应付债券折价 400；贷应付债券 10,000。",
    pitfalls: ["折价摊销写成减少账面价值。", "直线摊销与实际利率法混用。"]
  }
};

/* 每节课的考试视角：会怎么问、常错在哪 */
window.COURSE_EXAM_POINTS = {
  A1: ["选择题常考四张报表的时点 / 期间口径，以及计量原则与业务的匹配。", "可能把重要性、配比、稳健性混在同一个选项组里。"],
  A2: ["给一笔收付业务，问应记哪个科目、是否确认收入或费用。", "同一现金方向下，股本、负债、收入、递延收入是常见干扰项。"],
  A3: ["判断账户性质、增减和借贷方向，专设“两边都写反”的干扰。", "备抵账户（累计折旧）与股利的方向是常考例外。"],
  A4: ["给业务写分录，包括一借多贷的复合分录。", "由发生额推余额，或问试算平衡能否发现某类错误。"],
  A5: ["给出付款日与履约日，问收入费用应归属哪个期间。", "区分“已经赚取”和“已经收到现金”。"],
  A6: ["算本月费用、累计费用、预付余额，以及漏调的影响。", "先付后用：付款记资产，耗用才转费用。"],
  A7: ["先收后赚：收款记负债，履约后才转收入。", "算累计收入与期末递延收入余额。"],
  A8: ["跨月支付要拆成旧应付和本期新增费用。", "漏提应计费用时，负债、费用、利润各自偏高还是偏低。"],
  A9: ["收款里含旧应收和新收入，必须分开。", "算本期新增收入、期末应收余额。"],
  A10: ["四类漏调分别把资产、负债、收入、费用、利润带偏到哪边。", "综合题先写调整分录，再判断报表净影响。"],
  A11: ["净利润 → 留存收益 → 资产负债表的勾稽关系。", "临时性账户结账后归零，不代表本期没有发生额。"],
  A12: ["经营、投资、筹资三类活动的归类。", "间接法从净利润出发，调整非现金项目和营运资本变动。"],
  B1: ["计提、核销、收回的分录，以及坏账准备的滚动。", "准备是借方余额时，目标余额的计算要带符号。"],
  B2: ["FIFO、LIFO、加权平均下的销货成本与期末存货。", "期末存货错报会同时影响本期和下期利润。"],
  B3: ["直线法、产量法、双倍余额递减的计算与残值下限。", "处置固定资产前先补提折旧，再算利得或损失。"],
  B4: ["单利跨期拆分：当年已赚取部分与次年新增部分。", "到期收款同时冲本金、应收利息，并确认新增收入。"],
  B5: ["宣告股利与支付股利对权益的不同影响。", "库存股再发行的差额去向，以及 EPS 的加权股数。"],
  B6: ["折价 / 溢价摊销方向，以及利息费用的构成。", "跨期付息要拆出已发生但未支付的利息。"],
  B7: ["比率公式，以及分子分母同时变化时的方向判断。", "速动资产口径、平均余额和周转天数的计算基础。"]
};

/* 每节第二道即时判分题（第一道来自课程数据） */
window.COURSE_QUIZ = {
  A1: [{ q: "按权责发生制，下面哪项应计入本期利润？", options: ["收到上月货款", "本月已提供服务但未收款", "预收下月租金"], correct: 1, reason: "收入看是否已赚取；收款和预收都不等于本期收入。" }],
  A2: [{ q: "12 月 1 日支付次年 1 月起的一年保险费，付款当天应记？", options: ["管理费用", "预付费用", "应付账款"], correct: 1, reason: "服务尚未耗用，未来仍能受益，先记资产（预付费用）。" }],
  A3: [{ q: "偿还应付账款 1,000，正确的方向是？", options: ["借现金，贷应付账款", "借应付账款，贷现金", "借应付账款，贷收入"], correct: 1, reason: "负债减少记借方，现金减少记贷方。" }],
  A4: [{ q: "购设备 15,000，付现 2,000，余款签票据。设备借方金额？", options: ["2,000", "13,000", "15,000"], correct: 2, reason: "资产按全部取得成本 15,000 入账，未付部分另记应付票据。" }],
  A5: [{ q: "收入应在什么时候确认？", options: ["收到现金时", "已赚取并满足确认条件时", "签订合同时"], correct: 1, reason: "确认看履约与赚取，不看现金是否到手。" }],
  A6: [{ q: "预付租金 24,000、12 个月，到 5 月底预付余额？", options: ["18,000", "6,000", "24,000"], correct: 0, reason: "每月 2,000，三个月耗 6,000，余额 24,000 − 6,000 = 18,000。" }],
  A7: [{ q: "预收租金 6,000、每月 500，3 个月后递延收入余额？", options: ["1,500", "4,500", "6,000"], correct: 1, reason: "每月转 500 收入，三个月转 1,500，负债剩 4,500。" }],
  A8: [{ q: "5 月 2 日付工资 5,000，其中 3,000 是 4 月已确认应付。付款时现金贷方金额？", options: ["2,000", "3,000", "5,000"], correct: 2, reason: "付款全额 5,000 记现金贷方；借记应付 3,000 与费用 2,000。" }],
  A9: [{ q: "5 月底应收利息 200，6 月 30 日收到 10,300。收款分录贷记应收利息多少？", options: ["100", "200", "300"], correct: 1, reason: "只冲已确认的应收 200；10,000 冲本金，100 是 6 月新收入。" }],
  A10: [{ q: "漏做预付费用转费用的调整，会使？", options: ["资产高估、费用低估", "资产低估、费用高估", "负债高估、收入低估"], correct: 0, reason: "预付资产未转出、费用少计，资产和利润偏高。" }],
  A11: [{ q: "净利润先进入哪张表，再到资产负债表？", options: ["现金流量表", "留存收益表", "试算平衡表"], correct: 1, reason: "净利润进入留存收益表，期末留存收益再进入资产负债表权益。" }],
  A12: [{ q: "购买设备支付的现金属于哪类活动？", options: ["经营活动", "投资活动", "筹资活动"], correct: 1, reason: "购买长期资产属于投资活动；日常销售收付才是经营。" }],
  B1: [{ q: "核销坏账 8,000 的分录是？", options: ["借坏账费用，贷应收账款", "借坏账准备，贷应收账款", "借应收账款，贷坏账准备"], correct: 1, reason: "核销冲减已计提的准备，通常不再确认费用。" }],
  B2: [{ q: "价格持续上涨、其他条件相同，LIFO 的销货成本通常比 FIFO？", options: ["更高", "更低", "相同"], correct: 0, reason: "LIFO 先卖新进的高价批次，销货成本更高、期末存货更低。" }],
  B3: [{ q: "设备成本 30,000、残值 3,000、5 年，直线法每年折旧？", options: ["5,400", "6,000", "6,600"], correct: 0, reason: "(30,000 − 3,000) ÷ 5 = 5,400。" }],
  B4: [{ q: "4 月 1 日贷出 10,000，年利率 12%，3 个月。5 月 31 日应确认利息？", options: ["100", "200", "300"], correct: 1, reason: "10,000 × 12% × 2/12 = 200，剩余 100 属 6 月。" }],
  B5: [{ q: "宣告现金股利会减少？", options: ["费用", "留存收益", "收入"], correct: 1, reason: "股利是权益的分配，减少留存收益，不是费用。" }],
  B6: [{ q: "面值 10,000、发行价 9,600，折价金额？", options: ["400", "9,600", "10,000"], correct: 0, reason: "折价 = 面值 10,000 − 发行价 9,600 = 400。" }],
  B7: [{ q: "流动资产 200、流动负债 100，偿还应付 20 后流动比率？", options: ["2.00", "2.25", "1.80"], correct: 1, reason: "180 ÷ 80 = 2.25；分子分母同减，比率高于原来的 2。" }]
};
