/* 资料来源映射
 * page 为 PPTX 幻灯片顺序（从 1 开始），不是页内印刷编号。
 * verified: "text" = 已从课件提取文字核对；"visual" = 已逐页看图核对；"pending" = 待核验。
 * 界面引用一律显示“文件·第X页”。
 */
window.SOURCES = [
  { id: "ch2_p09",  file: "第2章财务报表.pptx",           chapter: "第2章", page: 9,  verified: "text",
    excerpt: "资产定义；负债和权益分别见第11、12页" },
  { id: "ch2_p41",  file: "第2章财务报表.pptx",           chapter: "第2章", page: 41, verified: "text",
    excerpt: "科目名称及性质练习：预付费用、应收账款、应付利息、递延收入" },
  { id: "ch3_p01",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 1,  verified: "text",
    excerpt: "设备、留存收益、专利、普通股股本、存货、应收账款、应付利息、递延收入等分类复习" },
  { id: "ch3_p07",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 7,  verified: "text",
    excerpt: "JJ's 草坪护理服务公司十笔业务" },
  { id: "ch3_p09",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 9,  verified: "text",
    excerpt: "分类账与T型账户" },
  { id: "ch3_p11",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 11, verified: "text",
    excerpt: "资产、负债、权益的借贷规则（注意本页讲解语境为现金账户的收支）" },
  { id: "ch3_p16",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 16, verified: "text",
    excerpt: "投资、购置设备等业务的记录" },
  { id: "ch3_p18",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 18, verified: "text",
    excerpt: "15000 美元卡车，现金 2000、应付票据 13000（复合分录）" },
  { id: "ch3_p23",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 23, verified: "text",
    excerpt: "收入、费用的正常增减与借贷规则" },
  { id: "ch3_p26",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 26, verified: "text",
    excerpt: "现金服务收入 750 美元" },
  { id: "ch3_p32",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 32, verified: "text",
    excerpt: "会计期间、收入费用与配比原则" },
  { id: "ch3_p35",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 35, verified: "text",
    excerpt: "6月购存货1000、7月售一半售价800、8月收款800 的跨期业务" },
  { id: "ch3_p39",  file: "第3章会计循环.pptx",           chapter: "第3章", page: 39, verified: "text",
    excerpt: "年报刊 1200 元、每月 100 元" },
  { id: "ch4_p03",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 3,  verified: "text",
    excerpt: "期末调整的目的与确认期间" },
  { id: "ch4_p05",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 5,  verified: "text",
    excerpt: "现金收付与确认期间的前后关系；四类调整清单见第6页" },
  { id: "ch4_p08",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 8,  verified: "text",
    excerpt: "2400 美元一年保险，每月确认 200 美元" },
  { id: "ch4_p20",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 20, verified: "text",
    excerpt: "预收 6000 美元一年租金，每月确认 500 美元" },
  { id: "ch4_p25",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 25, verified: "text",
    excerpt: "5月底欠工资 3000 美元" },
  { id: "ch4_p28",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 28, verified: "text",
    excerpt: "6月2日支付工资 5000 美元（含本期新增 2000）" },
  { id: "ch4_p31",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 31, verified: "text",
    excerpt: "1月底应收利息 170 美元" },
  { id: "ch4_p34",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 34, verified: "text",
    excerpt: "2月15日收到利息 320 美元（含本期新增 150）" },
  { id: "ch4_p36",  file: "第4章会计循环2.pptx",          chapter: "第4章", page: 36, verified: "text",
    excerpt: "彼得公司综合题：两年保险 2000、预收 8000 完成四分之一、未付工资 1200、12月起月租 1000" }
];

window.SOURCES_BY_ID = Object.fromEntries(window.SOURCES.map(s => [s.id, s]));
