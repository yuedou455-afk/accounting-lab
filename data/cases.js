/* 练习案例（课件原题，美元金额保持原币种）
 * accounts[].delta: +1 = 该科目增加，-1 = 减少
 * lines: 标准分录，按课件口径
 */
window.CASES = [
  {
    id: "ins_prepay",
    title: "预付一年保险费",
    date: "2024-12-01",
    currency: "美元",
    prompt: "公司于 12 月 1 日签发支票，支付自 1 月 1 日起为期一年的保险费 2400 美元。",
    concepts: ["预付款项还是费用", "确认期间"],
    sources: ["ch4_p08"],
    accounts: [
      { accountId: "prepaid_expense", delta: 1 },
      { accountId: "cash", delta: -1 }
    ],
    lines: [
      { accountId: "prepaid_expense", side: "借", amount: 2400 },
      { accountId: "cash", side: "贷", amount: 2400 }
    ],
    reasoning: "付款时保险服务尚未开始，未来一年受益，属于资产（预付费用）；现金减少。不能因为“钱花出去了”就在付款当期确认保险费用。",
    hints: [
      "先问：12 月 1 日付款时，这项保险服务已经被“用掉”了吗？",
      "如果未来还能受益，它符合资产定义还是费用定义？",
      "再想：对应减少的是什么？它是什么性质的账户？"
    ]
  },
  {
    id: "truck",
    title: "购置卡车（现金 + 票据）",
    date: "2024-01-05",
    currency: "美元",
    prompt: "购入一辆卡车，价款 15000 美元，其中支付现金 2000 美元，其余 13000 美元开具应付票据。",
    concepts: ["复合分录", "资产增加"],
    sources: ["ch3_p18"],
    accounts: [
      { accountId: "equipment", delta: 1 },
      { accountId: "cash", delta: -1 },
      { accountId: "notes_payable", delta: 1 }
    ],
    lines: [
      { accountId: "equipment", side: "借", amount: 15000 },
      { accountId: "cash", side: "贷", amount: 2000 },
      { accountId: "notes_payable", side: "贷", amount: 13000 }
    ],
    reasoning: "卡车作为设备资产增加 15000（借）；付现使现金减少 2000（贷）；未付部分形成应付票据 13000（贷）。三行分录，借方合计等于贷方合计。",
    hints: [
      "这笔业务一共有几个账户发生变化？",
      "卡的入账价值是 15000，还是只记付现的 2000？",
      "没付的 13000 形成了什么义务？"
    ]
  },
  {
    id: "rent_unearned",
    title: "预收一年租金",
    date: "2024-12-31",
    currency: "美元",
    prompt: "公司预收租户一年租金 6000 美元，租期自次年 1 月 1 日起，每月租金 500 美元。",
    concepts: ["收到现金不等于收入", "递延收入"],
    sources: ["ch4_p20"],
    accounts: [
      { accountId: "cash", delta: 1 },
      { accountId: "unearned_revenue", delta: 1 }
    ],
    lines: [
      { accountId: "cash", side: "借", amount: 6000 },
      { accountId: "unearned_revenue", side: "贷", amount: 6000 }
    ],
    reasoning: "收到现金使资产增加（借）；但租期尚未开始，公司负有未来提供租赁的义务，是负债（递延收入）。收款不等于赚取收入。",
    hints: [
      "收到现金，公司是否已经“赚到”这 6000？",
      "如果还没履约，公司对租户承担什么？",
      "承担义务对应的科目属于什么要素？"
    ]
  },
  {
    id: "wages_accrual",
    title: "5 月底应计未付工资",
    date: "2024-05-31",
    currency: "美元",
    prompt: "月末结账时，员工本月已提供服务但尚未支付工资 3000 美元。",
    concepts: ["费用发生与付款分开", "应计费用"],
    sources: ["ch4_p25"],
    accounts: [
      { accountId: "wages_expense", delta: 1 },
      { accountId: "wages_payable", delta: 1 }
    ],
    lines: [
      { accountId: "wages_expense", side: "借", amount: 3000 },
      { accountId: "wages_payable", side: "贷", amount: 3000 }
    ],
    reasoning: "员工已提供服务，工资费用已发生，记入本期（借）；但尚未支付，形成应付工资义务（贷）。两个账户都“增加”，方向却相反——因为一个是费用，一个是负债。",
    hints: [
      "工资费用已经发生了吗？它属于本期还是下期？",
      "钱还没付，企业欠员工什么？",
      "费用增加记哪一方？负债增加记哪一方？"
    ]
  }
];

window.CASES_BY_ID = Object.fromEntries(window.CASES.map(c => [c.id, c]));

/* 四类跨期实验的默认参数（课件原题） */
window.EXPERIMENTS = [
  { id: "exp_prepaid", kind: "费用·先付后用", total: 2400, periods: 12, unit: "月",
    label: "预付保险费", source: "ch4_p08",
    asset: "prepaid_expense", expense: "insurance_expense", cash: "cash",
    story: "12 月 1 日支付 2400 美元一年期保险费，每月耗用 200 美元。" },
  { id: "rev_unearned", kind: "收入·先收后赚", total: 6000, periods: 12, unit: "月",
    label: "预收租金", source: "ch4_p20",
    cash: "cash", liability: "unearned_revenue", revenue: "rent_revenue",
    story: "1 月 1 日起出租一年，已预收租金 6000 美元，每月赚取 500 美元。" },
  { id: "exp_accrued", kind: "费用·先用后付", total: 3000, periods: 1, unit: "期",
    label: "应计工资", source: "ch4_p25",
    expense: "wages_expense", payable: "wages_payable", cash: "cash",
    followUp: 5000,
    story: "5 月底欠工资 3000 美元；6 月 2 日实际支付 5000 美元（含 6 月新增 2000）。" },
  { id: "rev_accrued", kind: "收入·先赚后收", total: 170, periods: 1, unit: "期",
    label: "应计利息", source: "ch4_p31",
    receivable: "interest_receivable", revenue: "interest_revenue", cash: "cash",
    followUp: 320,
    story: "1 月底已赚取未收利息 170 美元；2 月 15 日收到 320 美元（含本期新增 150）。" }
];
