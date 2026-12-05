const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const dir=path.join(__dirname,'../design-demos');
const ctx={window:{}};vm.createContext(ctx);
for(const f of ['courses-data.js','practice-data.js','practice-topics.js','course.js','course-content.js','course-content-b.js','immersive-data.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx);
const {AccountingMath:m,COURSES:lessons,PRACTICE_CASES:cases,PRACTICE_ACCOUNTS:accounts,PRACTICE_TOPICS:topics,PRACTICE_CASE_META:caseMeta,COURSE_CONTENT,COURSE_DIAGRAMS,COURSE_EXAM_POINTS,COURSE_QUIZ,COURSE_PITFALLS}=ctx.window;

// 练习与计算
assert.equal(lessons.length,19);assert.equal(cases.length,20);
for(const c of cases){const g=m.grade(c.rows,c.rows,c.period,c.period);assert(g.balanced&&g.journalCorrect&&g.periodCorrect,c.id);for(const r of c.rows)assert(accounts.some(a=>a.id===r.account),r.account);assert(lessons.some(l=>l.id===c.lesson));}
let s=m.timeline(240000,12,3,2,true);assert.equal(s.current,20000);assert.equal(s.cumulative,60000);assert.equal(s.correctBalance,180000);assert.equal(s.bookBalance,200000);assert.equal(s.bookCumulative,40000);assert.equal(s.difference,20000);
s=m.timeline(240000,12,3,0,true);assert.equal(s.difference,60000);assert.equal(s.bookBalance,240000);
s=m.timeline(240000,12,0,0,false);assert.equal(s.current,0);assert.equal(s.supplement,0);
s=m.timeline(600000,12,12,11,false);assert.equal(s.correctBalance,0);assert.equal(s.supplement,50000);
s=m.timeline(10000,3,3,2,false);assert.equal(s.current,3333);assert.equal(s.cumulative,10000);
assert.throws(()=>m.timeline(100,0,1,0,true));assert.throws(()=>m.timeline(100,12,3,4,false));
const c=cases.find(c=>c.id==='machine'),wrong=c.rows.map(r=>({...r,side:r.side==='借'?'贷':'借'}));assert(m.grade(wrong,c.rows,c.period,c.period).balanced);assert(!m.grade(wrong,c.rows,c.period,c.period).journalCorrect);
assert(!m.grade(c.rows,c.rows,'收付款月份',c.period).periodCorrect);

// 教学正文、图解、考点与习题
const validBlock=new Set(['p','note','ul','ol','table','journal','callout','poll','sim']);
for(const l of lessons){
  const content=COURSE_CONTENT[l.id];
  assert(content&&Array.isArray(content.sections),'缺少正文：'+l.id);
  assert(content.sections.length>=4,'正文过短：'+l.id);
  for(const sec of content.sections){
    assert(sec.title&&sec.title.length>3,l.id+' 小节缺标题');
    assert(Array.isArray(sec.blocks)&&sec.blocks.length>=1,l.id+' 空小节');
    for(const b of sec.blocks){
      assert(validBlock.has(b.t),l.id+' 未知块类型 '+b.t);
      if(b.t==='sim'){assert(['prepaid','unearned'].includes(b.kind),l.id+' sim kind');assert(b.total>0&&b.periods>0,l.id+' sim 参数');}
      if(b.t==='poll'){assert(b.q&&b.options.length>=2,l.id+' poll 不完整');assert(b.correct>=0&&b.correct<b.options.length,l.id+' poll 答案越界');}
      if(b.t==='table')assert(Array.isArray(b.head)&&Array.isArray(b.rows),l.id+' 表格不完整');
      if(b.t==='journal'){assert(Array.isArray(b.lines)&&b.lines.length>=2,l.id+' 分录不完整');for(const line of b.lines)assert(line.length===3,l.id+' 分录行需三段');}
    }
  }
  const flat=JSON.stringify(content);
  assert(!/课件定位|\bP\d+\s*p\d+|来源[：:]\s*(P\d|M\s*p|第\d+章)/i.test(flat),l.id+' 仍有课件定位');
  assert(COURSE_DIAGRAMS[l.id],l.id+' 缺少图解');
  assert((COURSE_EXAM_POINTS[l.id]||[]).length>=2,l.id+' 考点不足');
  assert((COURSE_QUIZ[l.id]||[]).length===1,l.id+' 第二道习题缺失');
  assert((COURSE_PITFALLS[l.id]||[]).length>=2,l.id+' 易错点不足');
}
// 主线案例金额
const flatAll=JSON.stringify(COURSE_CONTENT);
for(const key of ['60,000','24,000','30,000','18,000','12,000','6,000','10,300'])assert(flatAll.includes(key),'缺少案例金额 '+key);

// 练习专题：每题恰好归入一个专题，标题与难度齐全
assert(topics&&topics.length>=8,'练习专题不足');
const seen=new Set();for(const t of topics){for(const id of t.cases){assert(!seen.has(id),'题目重复归入专题：'+id);seen.add(id);assert(cases.some(c=>c.id===id),'专题含不存在题目：'+id);assert(caseMeta[id]&&caseMeta[id].title,'题目缺少展示标题：'+id);assert(caseMeta[id].level,'题目缺少难度：'+id);
    const ex=caseMeta[id].extra;
    if(ex){if(ex.type==='choice'){assert(Array.isArray(ex.options)&&ex.answer>=0&&ex.answer<ex.options.length,'进阶选择题答案越界：'+id);}else{assert(typeof ex.answer==='number'&&Number.isFinite(ex.answer),'进阶计算答案无效：'+id);assert(!!ex.explain,'进阶题缺少解释：'+id);}}}}
assert.equal(seen.size,cases.length,'有题目未归入专题');
assert.equal(caseMeta.credit.needsPeriod,true,'跨期题应要求确认期间');

console.log('19课、20题标准分录平衡；漏调、累计、期初、末期尾差、错误期间、平衡但方向错误等检查通过。');
console.log('19课正文为分节结构（每节≥4小节），图解、考点、2道习题、易错点齐全；未发现课件页码定位。');
