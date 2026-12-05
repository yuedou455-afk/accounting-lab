/* 练习中心的专题与题目标签：只做组织与展示，不改判题数据
 * extra：进阶题在分录正确后追加的一步计算/判断；基础题没有。
 */
window.PRACTICE_TOPICS = [
  { id: "basics", title: "会计基础与科目识别", goal: "从“谁投入、谁欠谁”出发，为业务选出正确科目。",
    cases: ["owner", "collect", "repay"] },
  { id: "journal", title: "复式记账与会计分录", goal: "把业务写成借贷平衡的分录，并处理复合分录与赊销。",
    cases: ["credit", "machine"] },
  { id: "accrual", title: "权责发生制与跨期调整", goal: "分清现金收付与收入费用确认，完成四类期末调整。",
    cases: ["prepay", "earn", "wage", "interest", "adjust"] },
  { id: "statements", title: "财务报表与现金流", goal: "理解结账后为什么归零，以及利润与现金为何不同。",
    cases: ["close", "invest"] },
  { id: "receivables", title: "应收账款与坏账", goal: "用备抵法处理计提与核销，不重复确认费用。",
    cases: ["allow", "writeoff"] },
  { id: "inventory", title: "存货与成本流转", goal: "在永续盘存下同时记录销售收入与销货成本。",
    cases: ["sellcost"] },
  { id: "fixed", title: "固定资产与折旧", goal: "处理设备出售时的现金、累计折旧与处置损益。",
    cases: ["dispose"] },
  { id: "notes", title: "票据与跨期利息", goal: "拆分本金、旧利息与新收入，完成跨期收款。",
    cases: ["note"] },
  { id: "equity", title: "股东权益与债券", goal: "处理库存股再发行与折价债券的首期利息。",
    cases: ["treasury", "bond"] },
  { id: "ratios", title: "财务比率与综合", goal: "用一笔业务解释流动比率的变化。",
    cases: ["ratio"] }
];

window.PRACTICE_CASE_META = {
  owner: { title: "股东投入为什么不是收入", level: "基础" },
  collect: { title: "收回旧欠款与新增收入的区别", level: "基础" },
  repay: { title: "偿还应付账款的借贷方向", level: "基础" },

  credit: {
    title: "服务完成但客户下月付款", level: "进阶", needsPeriod: true,
    extra: { type: "number", q: "这笔业务使 9 月利润增加多少元？", answer: 2600,
      explain: "收入 2,600 全部计入 9 月；10 月收款只把应收换成现金，不再增加利润。" }
  },
  machine: {
    title: "现金、赊欠与票据购置设备", level: "进阶",
    extra: { type: "number", q: "设备应入账的成本是多少元？", answer: 12000,
      explain: "设备按全部取得成本入账：现金 3,000 + 赊欠 4,000 + 票据 5,000。" }
  },
  prepay: {
    title: "预付保险费：付款与耗用分开", level: "进阶",
    extra: { type: "number", q: "本年 12 月应确认的保险费用是多少元？", answer: 0,
      explain: "保障从次年 1 月开始，12 月尚未受益，付款只形成预付资产。" }
  },
  earn: {
    title: "按完成进度确认预收收入", level: "进阶",
    extra: { type: "number", q: "年末应确认的收入是多少元？", answer: 2000,
      explain: "8,000 × 1/4 = 2,000；时间经过半年不等于完成一半。" }
  },
  wage: {
    title: "跨月工资：旧应付与新费用", level: "进阶",
    extra: { type: "number", q: "本月新增的工资费用是多少元？", answer: 1200,
      explain: "付款 3,000 中，1,800 冲减旧应付，1,200 才是本月新费用。" }
  },
  interest: {
    title: "利息收款：旧应收与新收入", level: "进阶",
    extra: { type: "number", q: "本次收款中属于新期间的利息收入是多少元？", answer: 100,
      explain: "收款 300 中，200 冲减已确认应收，100 是新赚取的收入。" }
  },
  adjust: {
    title: "年末两项调整：保险与利息", level: "综合",
    extra: { type: "number", q: "两项调整对税前利润的净影响是多少元？（减少用负数）", answer: -200,
      explain: "费用增加 300、收入增加 100，税前利润净减少 200。" }
  },
  close: {
    title: "收入结账后为什么归零", level: "进阶",
    extra: { type: "number", q: "结账后服务收入账户的余额是多少元？", answer: 0,
      explain: "结账把收入结转留存收益，临时性账户归零，不再产生新的收入或现金。" }
  },
  invest: {
    title: "购买长期投资的现金流分类", level: "进阶",
    extra: { type: "choice", q: "这笔支出在现金流量表中属于哪类活动？", options: ["经营活动", "投资活动", "筹资活动"], answer: 1,
      explain: "购买长期资产属于投资活动，不是本期经营费用。" }
  },
  allow: {
    title: "坏账准备为借方余额时的计提", level: "进阶",
    extra: { type: "number", q: "本次应计提的坏账费用是多少元？", answer: 3500,
      explain: "目标准备 3,000 − 调整前借余 (−500) = 3,500。" }
  },
  writeoff: { title: "核销坏账为何不再计费用", level: "基础" },

  sellcost: {
    title: "销售时同时结转成本", level: "进阶",
    extra: { type: "number", q: "应结转的销货成本是多少元？", answer: 500,
      explain: "收入是售价 800，费用是售出商品成本 500；毛利 300。" }
  },
  dispose: {
    title: "出售设备的现金与处置损益", level: "进阶",
    extra: { type: "number", q: "处置产生利得或损失多少元？（损失用负数）", answer: 200,
      explain: "账面价值 3,000 − 2,600 = 400；售价 600，所以利得 200。" }
  },
  note: {
    title: "跨期票据：本金、利息与收款", level: "综合",
    extra: { type: "number", q: "本次收款中应确认的新利息收入是多少元？", answer: 100,
      explain: "收款 10,300 中，10,000 是本金、200 冲旧应收利息，100 是新收入。" }
  },
  treasury: {
    title: "库存股高于成本再发行", level: "进阶",
    extra: { type: "number", q: "再发行使资本公积增加多少元？", answer: 200,
      explain: "售价 1,200 − 库存股成本 1,000 = 200，计入相关资本公积。" }
  },
  bond: {
    title: "折价债券的首期利息", level: "综合",
    extra: { type: "number", q: "第一期利息费用是多少元？", answer: 500,
      explain: "现金票息 400 + 折价摊销 100 = 利息费用 500。" }
  },
  ratio: {
    title: "偿还应付账款对流动比率的影响", level: "综合",
    extra: { type: "number", q: "偿还后的流动比率是多少？（保留两位小数）", answer: 2.25, tolerance: 0.01,
      explain: "流动资产 180 ÷ 流动负债 80 = 2.25。" }
  }
};
