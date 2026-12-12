
/* Navigation, local language preference and public links. Personal inputs never enter a link. */
(() => {
  const init = () => {
    const by = id => document.getElementById(id);
    const all = sel => Array.from(document.querySelectorAll(sel));
    const root = document.documentElement;
    const prefs = 'freekit.career.language';
    const params = new URLSearchParams(location.search);
    let preferred = params.get('lang');
    if (!['en','zh','zh-CN'].includes(preferred)) {
      try { preferred = localStorage.getItem(prefs); } catch {}
    }
    let english = preferred === 'en' || (!preferred && !/^zh/i.test(navigator.language || 'zh'));
    const t = (zh,en) => english ? en : zh;
    const locale = by('locale');
    const canonical = document.querySelector('link[rel="canonical"]').href;
    const title = document.title;
    const summary = document.querySelector('meta[name=description]');
    const abstract = summary.content;
    const menu = by('quick-menu'), toggle = by('show-menu');
    const close = () => { toggle.setAttribute('aria-expanded','false'); menu.hidden=true; };
    toggle.onclick = () => {
      if (!menu.hidden) return close();
      menu.hidden=false;
      toggle.setAttribute('aria-expanded','true');
    };
    document.addEventListener('click', e => { if (!toggle.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key==='Escape' && !menu.hidden) { close(); toggle.focus(); }
    });
    by('mast').addEventListener('focusout', e => { if (!by('mast').contains(e.relatedTarget)) close(); });
    const back = by('return-link');
    const setBack = () => { back.hidden = scrollY < window.innerHeight; };
    setBack();
    addEventListener('scroll', setBack, {passive:true});
    const handle=by('copy-handle'), copyLabel=handle.querySelector('[data-en]');
    const notice=by('copied');
    let timer;
    function clearCopyFeedback(){
      clearTimeout(timer);
      if(copyLabel.hasAttribute('data-zh')) copyLabel.textContent=t(copyLabel.dataset.zh,copyLabel.dataset.en);
      notice.textContent='';
    }
    const copy = async (value, message, button) => {
      if(button.hasAttribute('aria-busy')) return;
      clearCopyFeedback();
      button.setAttribute('aria-busy','true');
      const waiting=setTimeout(()=>{ notice.textContent=t('正在复制…','Copying…'); },200);
      try {
        await navigator.clipboard.writeText(value);
        notice.textContent=message();
        if(button===handle) copyLabel.textContent=t('已复制 AIPMAndy','Copied AIPMAndy');
      } catch {
        notice.textContent='';
        if(button===handle) copyLabel.textContent=t('手动复制 AIPMAndy','Select AIPMAndy');
        by('manual-text').value=value;
        by('manual').showModal();
        by('manual-text').focus();
        by('manual-text').select();
      } finally {
        clearTimeout(waiting);
        button.removeAttribute('aria-busy');
        clearTimeout(timer);
        timer=setTimeout(clearCopyFeedback,2600);
      }
    };
    by('manual-close').onclick = () => by('manual').close();
    handle.onclick=()=>copy('AIPMAndy',()=>t('已复制微信号 AIPMAndy','Copied WeChat ID AIPMAndy'),handle);
    const choices = all('#lead [data-choice]');
    const pick = params.get('topic');
    let active = choices.findIndex(b=>b.dataset.choice===pick);
    if (active<0) active=Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
    by('public-link').onclick = () => {
      const url = new URL(canonical);
      if (choices.length) url.searchParams.set('topic',choices[active].dataset.choice);
      url.searchParams.set('lang',t('zh','en'));
      copy(url.href, ()=>t('已复制公开链接，不含个人记录','Public link copied. Your records stay private.'),by('public-link'));
    };
    function choose(n) {
      active=(n + choices.length) % choices.length;
      choices.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
      all('#lead [data-panel]').forEach((p,i) => {p.hidden=i!==active;});
      update();
    }
    choices.forEach((b,i) => b.addEventListener('click', () => choose(i)));
    const change = node => node.dispatchEvent(new Event('change',{bubbles:true}));
    const resetSearch = node => { node.value=''; node.dispatchEvent(new Event('input',{bubbles:true})); };
    by('clear-query').onclick=()=>{const field=by('role-search');resetSearch(field);field.focus();};

    function update(){}
    by('copy-line').onclick=()=>copy(all('#lead blockquote')[active].textContent,()=>t('话术已复制，记得替换括号里的内容','Copied. Personalise the bracketed details.'),by('copy-line'));


    // Localize the original tools while preserving form values, native listeners and saved data.
    const strings = {
    "没找到匹配方向，试试更宽泛的关键词。": "No matching roles. Try a broader search.",
    "原来的说法": "Before",
    "「我经常加班，也帮了很多同事，领导说我很靠谱。」": "“I often work late and help my colleagues. My manager says I’m reliable.”",
    "更有说服力的说法": "With evidence",
    "「我负责【范围】，解决【问题】，通过【动作】推动【可核验结果】。这里是复盘材料。」": "“I owned [scope]. I addressed [problem] by [action], which led to [verified result]. Here is the review.”",
    "这是一组写法示意，括号内请填写自己的真实经历和证据。": "Replace each example with work you did and evidence you can share.",
    "升职、谈薪、面试、抢回成果归因、拒绝无边界加活。每个场景都给可编辑的话术和使用条件。": "Practise asking for a promotion or a raise, interviewing, explaining your contribution and setting limits on extra work. Adapt each script to your situation.",
    "⚑ 括号【】是必须替换的内容。所有示例仅作沟通模板，不建议虚构业绩、薪酬信息或其他 Offer。": "Replace the bracketed text with facts. Only mention real results, pay and offers.",
    "「月薪 3 万」和「月薪 2.7 万」未必能直接比。薪数、现金奖金、社保福利、股权归属、绩效波动，都可能改变结果。先把确定的现金项拆开看。": "A monthly base of ¥30,000 can be hard to compare with ¥27,000. Check the number of payments, bonuses, benefits and equity terms. Start with guaranteed cash.",
    "基本工资 × 一年发薪月数": "Multiply monthly base pay by the number of payments.",
    "加上可合理估算的年度现金奖金": "Add your estimated annual cash bonus.",
    "单独评估股权、补贴、福利和风险": "Weigh equity, allowances, benefits and risk separately.",
    "打开完整 Offer 对比模板 ↗": "Full offer comparison template ↗",
    "￥ / 万元": "Units of ¥10,000",
    "目前岗位": "Current job",
    "目标 / 新 Offer": "New offer",
    "计算不含税费、个税、社保、公积金、股票和福利；奖金按手动输入值计算，不保证实际发放。数据仅在本地页面计算，不上传服务器。": "This local estimate excludes taxes, social insurance, housing fund payments, shares and benefits. Any bonus you enter is an estimate. No figures are uploaded.",
    "把抽象建议变成具体文档。所有工具模板和参考来源都开源，可在 GitHub 里直接复制。": "Use the templates directly or copy them from GitHub.",
    "复盘项目、厘清贡献、建立加薪谈判依据。": "Review a project and document your part in the results.",
    "写清结果、职责、目标职级和评估节点。": "Set out results, responsibilities, the level you want and a date to review it.",
    "用 PAR 讲结果，避免自我评价和空话。": "Use problem, action and result to describe your work.",
    "综合薪资、职责、成长、风险与生活成本。": "Weigh pay, responsibilities, growth, risk and living costs.",
    "不承诺 30 天涨薪。先做出 7 份关键材料，跑完一次「定位—证据—争取—复盘」闭环。": "Build seven practical documents over the next month. A raise is not guaranteed.",
      "任务状态存在此设备的浏览器中。更换设备或清除浏览器数据会丢失；可点击「导出我的清单」留存文本。": "Progress stays in this browser. Export a copy before clearing site data or changing devices.",
      "保存失败：浏览器可能禁止本地存储": "Not saved. Storage is unavailable. Export your checklist before leaving.",
      "进度已重置": "Progress reset",
      "行动清单已生成": "Checklist downloaded",
      "摸清自己的定价": "Assess your market value",
      "让价值被看见": "Show your impact",
      "主动争取机会": "Seek opportunities",
      "谈价值，也谈边界": "Negotiate and review",
    "全部": "All",
    "全部章节": "All chapters",
    "复制微信号": "Copy WeChat ID",
    "微信": "WeChat",
    "微信 AIPMAndy": "WeChat AIPMAndy",
    "微信 AIPMAndy · 复制": "WeChat AIPMAndy · Copy",
    "个人官网": "Personal site",
    "公司官网": "Company site",
    "星觉科技官网": "Company site",
    "个人网站": "Personal site",
    "作者官网": "About Andy",
    "个人网站 ↗": "Personal site ↗",
    "GitHub 项目 ↗": "GitHub ↗",
    "咨询与陪跑 ↗": "Coaching ↗",
    "AI 酋长 Andy": "Andy",
    "导出进度": "Export",
    "导入进度": "Import",
    "打印": "Print",
    "完成凭证": "Evidence",
    "完成凭证：": "Evidence",
    "具体怎么做": "Action",
    "卡住怎么办": "If you get stuck",
    "受阻怎么办": "If you get stuck",
    "阅读本章完整攻略 ↗": "Read this chapter in Chinese ↗",
    "搜索任务": "Search tasks",
    "搜索任务、行动或困难": "Search tasks",
    "筛选章节": "Filter by chapter",
    "章节筛选": "Filter by chapter",
    "行动卡": "Task cards",
    "辅助决策工具": "Decision tools",
    "没有符合条件的任务，换个关键词试试。": "No matching tasks. Try another keyword.",
    "重置筛选": "Clear filters",
    "电影": "Films",
    "书籍": "Books",
    "电视剧": "Series",
    "纪录片": "Documentaries",
    "关闭详情": "Close details",
    "♡ 加入收藏": "♡ Save",
    "♥ 已收藏": "♥ Saved",
    "♥ 取消收藏": "♥ Unsave",
    "○ 标记已完成": "○ Mark done",
    "✓ 取消完成": "✓ Undo",
    "✓ 已完成": "✓ Done",
    "全部作品": "All titles",
    "联系 Andy": "Contact Andy",
    "完整攻略": "Full guide",
    "打开模板 ↗": "Open template ↗",
    "入门": "Beginner",
    "进阶": "Intermediate",
    "挑战": "Advanced",
    "管理": "Management",
    "面试": "Interviews",
    "跳槽": "Switch jobs",
    "谈薪": "Negotiation",
    "晋升": "Promotion",
    "保证发薪月数": "Guaranteed pay periods",
    "复制话术": "Copy script",
    "关闭": "Close",
    "深色模式": "Dark mode",
    "浅色模式": "Light mode",
    "最后整理：2026-10-12。薪酬和职位的法律、商业与个案限制须自行核对。": "Updated 12 October 2026. Check the terms and rules for your own situation.",
    "知道自己应该卖什么": "Choose a service",
    "知道第一单怎么成交": "Win a first order",
    "知道什么时候该停下来": "Know when to pause",
    "明确卖什么": "Define your service",
    "准备成交材料": "Prepare your pitch",
    "接触真实客户": "Speak to potential clients",
    "报价、交付或复盘": "Quote, deliver or review",
    "每天具体做什么": "Daily steps",
    "已经有技能，但不知道怎样卖到海外": "Have a skill you want to offer overseas?",
    "个人网站与微信": "Website and WeChat",
    "当前条件下没有任务，可重置筛选查看全部任务。": "No matches. Clear filters to see all tasks.",
    "下载原始异常记录": "Download original records",
    "确认替换旧记录": "Confirm replacement",
    "手动标记岗位当前阶段，系统保存你曾达到的最高阶段，粗略展示各环节推进情况。": "Update each application by hand. The tracker remembers the furthest stage you reached.",
    "以你手动标记的「曾到达最高阶段」统计；它假定流程逐级推进，跳步会高估中间阶段，不能算真实转化率。": "Counts assume you went through each earlier stage. Skipping steps can overstate intermediate totals.",
    "第1周期初可动用现金（元）": "Cash at the start of week 1 (CNY)",
    "导出我填的13周CSV ↓": "Export my 13 weeks (CSV) ↓",
    "📅 13周真实现金流表": "13-week cash flow",
    "成果证据台账": "Evidence log",
    "升职加薪一页纸": "One-page promotion case",
    "面试案例卡": "Interview story cards",
    "Offer 对比决策表": "Offer comparison",
    "轻量开始": "A quick start",
    "长期积累": "Long-term practice",
    "微信 AIPMAndy ↗": "WeChat AIPMAndy ↗",
    "20条岗位定价表": "Compare 20 roles",
    "STAR成果故事": "STAR examples",
    "晋升沟通话术": "Promotion script",
    "谈薪话术": "Salary script",
    "Offer核对清单": "Offer checklist",
    "5行结果周报": "Five-line weekly update",
    "拿高薪，先抓住": "Six factors",
    "这 6 个杠杆。": "that shape pay",
    "从第一性原理出发，薪酬受岗位需求、可证明的贡献、替代成本与谈判空间共同影响。先检查能改变的变量。": "Look at demand for your role, your contribution, the cost of replacing your skills and your room to negotiate.",
    "职业定位": "Career direction",
    "你擅长什么、市场愿意为什么付钱、你有没有证据。三个圈重合的地方，才值得重点投入。": "Look for work you do well, that people pay for and that you can demonstrate.",
    "完整方法 ↗": "Full guide ↗",
    "岗位定价": "Market rates",
    "比对同城市、行业、职级的岗位要求和总包。先知道自己在哪个价格区间。": "Compare roles at the same level in your city and industry.",
    "成果证据": "Evidence",
    "把「我做了很多」升级为「我解决了什么问题，对哪个指标产生什么影响」。": "Name the problem you solved and what changed.",
    "影响范围": "Scope",
    "从交付个人任务，逐渐承担跨团队、跨流程和可复用的经营结果。": "Expand from individual tasks to shared outcomes across teams.",
    "谈判筹码": "Leverage",
    "凭市场证据、过往成绩和明确的替代选择去谈薪，避免只凭情绪开价。": "Bring market data, past outcomes and realistic alternatives.",
    "边界与续航": "Boundaries",
    "管理优先级和精力消耗。无边界的额外付出通常很难变成长期议价权。": "Clarify priorities and protect your time and energy.",
    "关于 INFJ：": "About INFJ",
    "它是组织这份内容的阅读标签，不等于职业测评结论。没有哪个 MBTI 类型天生适合或不适合高薪岗位，不能单凭类型预测工作表现。参考": "This label helps readers navigate. Personality type alone cannot tell you how someone will perform or what they will earn.",
    "MBTI 官方说明 ↗": "MBTI information ↗",
    "高薪岗位怎么选？": "Choosing a role",
    "先看商业价值。": "Look at business value.",
    "这里是值得探索的方向，不是「INFJ 专属职业」排名。具体薪资取决于市场、经验、地域和岗位级别。": "Explore ten possibilities. Pay varies with experience, market, location and scope.",
    "全部 10": "All 10",
    "产品": "Product",
    "策略": "Strategy",
    "商业": "Business",
    "专业": "Specialist",
    "最值得练的能力，": "Describe",
    "是把付出说成": "what changed ",
    "价值。": "because of your work.",
    "12 个关键时刻，": "12 conversations",
    "直接照着练。": "to practise",
    "复制这段话术 ↗": "Copy script ↗",
    "升职加薪": "Promotion",
    "谈薪 Offer": "Offer",
    "求职面试": "Interview",
    "成果表达": "Recognition",
    "边界管理": "Boundaries",
    "别只看月薪。": "Compare cash",
    "看年现金总包。": "over a full year.",
    "月固定薪资（万元）": "Monthly base (¥10k)",
    "发薪月数": "Pay periods",
    "年度现金奖金（万元）": "Annual bonus (¥10k)",
    "年度现金总包": "Annual cash",
    "当前估算年现金": "Current annual cash",
    "目标估算年现金": "New annual cash",
    "年现金差额 / 变化幅度": "Difference / change",
    "请填写两边月薪": "Enter both monthly salaries",
    "30 天，把事情": "A month of",
    "一件件做起来。": "small steps",
    "行动完成度": "Progress",
    "导出我的清单 ↗": "Export progress ↗",
    "重置进度": "Reset",
    "定价自己": "Market value",
    "争取机会": "Opportunities",
    "谈判与复盘": "Negotiate",
    "摸清自己的定价": "Assess your market value",
    "再送你一套": "Templates",
    "能直接复用的工具。": "to reuse",
    "你值得被看见，": "Make your work visible",
    "也需要学会": "and ask for",
    "争取。": "what you need.",
    "搜岗位、能力、关键词…": "Search roles…",
    "搜索职业方向": "Search roles",
    "例如 2.0": "e.g. 2.0",
    "例如 2.5": "e.g. 2.5",
    "不确定可填 0": "Use 0 if unknown",
    "一键复制微信号 ↗": "Copy WeChat ID ↗",
    "AI 产品经理": "AI product manager",
    "用户研究 / 体验策略": "User research and experience strategy",
    "商业分析 / 战略运营": "Business analyst",
    "B 端客户成功负责人": "B2B customer success",
    "解决方案顾问 / 售前": "Solutions consultant",
    "组织发展 / HRBP": "People operations",
    "品牌战略 / 内容增长": "Brand strategy and growth",
    "企业 AI 落地负责人": "Enterprise AI lead",
    "项目 / 项目群负责人": "Programme manager",
    "专业顾问 / 独立咨询": "Independent consultant",
    "向领导正式提出加薪": "Ask for a raise",
    "问清楚晋升条件": "Clarify promotion criteria",
    "做完项目后争取成果归因": "Claim credit fairly",
    "临时加活时谈优先级": "Set priorities",
    "会议上表达不同意见": "Disagree in a meeting",
    "面试时讲出你的商业价值": "Describe your impact",
    "HR 问期望薪资": "Discuss salary expectations",
    "拿到 Offer 后合理还价": "Make a counteroffer",
    "拒绝没有范围的额外工作": "Limit extra work",
    "转岗时讲清可迁移能力": "Explain transferable skills",
    "领导说「今年没有预算」": "When there is no budget",
    "主动联系目标岗位的从业者": "Reach out to a peer",
    "我想约您 20 分钟，复盘一下我这段时间负责的业务成果，并讨论接下来岗位职责和薪酬的匹配度。过去【时间】我承担了【职责】，做出了【可核验结果】。结合我后续准备负责的【范围】，我希望了解晋升 / 薪酬调整的标准、流程和时间点。": "Could we take 20 minutes to review my recent results and discuss how my pay matches my responsibilities? Over [period], I owned [scope] and delivered [verified result]. As I take on [new scope], what criteria, process and timing apply to a raise or promotion?",
    "我希望在【时间】前具备【目标职级】的要求。能不能一起确认三件事：第一，这个职级具体对业务结果和影响范围有哪些要求；第二，我当前最关键的两项差距是什么；第三，我们能否定下【日期】的评估节点？我会按这个标准准备成果材料。": "I’m aiming to meet the requirements for [level] by [date]. Could we agree on the outcomes and reach expected, my two biggest gaps, and a review date? I’ll bring evidence against those criteria.",
    "这次项目我们一起完成了【项目成果】。为了下次复用，我把关键决策、交付分工和最终指标整理成了一页复盘，其中我负责的是【模块 / 决策】，解决了【关键难题】。我想在例会上用 5 分钟分享，也欢迎大家补充。": "Our team delivered [result]. I’ve put the decisions, responsibilities and final numbers on one page. I owned [part] and resolved [problem]. Could I take five minutes to share the review at our next meeting and invite additions?",
    "可以，我理解【新任务】的紧急程度。现在手里有 A、B、C 三件事，按原计划交付分别是【日期】。如果今天优先做新任务，我建议 A 延后到【日期】或者由【角色】支持。您希望我先保哪一项？": "I understand why [new request] is urgent. I’m due to deliver A, B and C on [dates]. If I start today, I suggest moving A to [date] or bringing in [role]. Which commitment should I protect first?",
    "我补一个风险点。目前方案在【假设】上依赖比较重，可能影响【指标 / 交付】。我建议用【低成本验证】在【日期】前确认一下。如果验证成立，我们再按原方案走，这样整体风险更可控。": "I see a risk around [assumption] that could affect [metric or deadline]. Could we test it with [small experiment] by [date]? If it holds, we can proceed as planned.",
    "这个项目当时遇到的问题是【业务问题 / 指标】。我负责【职责范围】，先判断【关键原因】，然后推动【核心动作】。最后用【口径】衡量，得到【真实结果】，同时也暴露了【反思】。如果重新做，我会优先优化【下一步】。": "We faced [problem]. I owned [area], identified [cause] and led [action]. Using [measure], we saw [actual result]. We also learnt [lesson]. Next time I’d work on [improvement] first.",
    "我更希望先对齐岗位职责、职级和整体薪酬结构。结合我对【岗位】的理解和目前掌握的同城市同级别市场信息，我预期的年现金总包在【有依据的区间】。如果岗位范围更大，我们也可以综合固定薪资、奖金、长期激励和福利一起讨论。": "Could we confirm scope, level and the pay structure? Based on my understanding of [role] and similar positions in this city, I’m targeting [range] in annual cash compensation. For a broader role, I’d be open to discussing base, bonus, long-term incentives and benefits together.",
    "谢谢团队认可，我对【职责 / 项目】很感兴趣。结合岗位预期承担的【关键结果】、我的【相关成果】及同类岗位信息，我希望把【具体薪酬项】讨论到【目标值】。如果固定薪资预算受限，也想了解签字费、绩效规则或半年复核机制是否有空间。": "Thank you for the offer. I’m excited about [area]. Given [required results], my experience delivering [result] and comparable roles, could we bring [component] to [amount]? If base pay is fixed, could we discuss a signing bonus, the bonus formula or a review in six months?",
    "这件事我能支持【具体范围】。但如果长期由我负责，需要一起明确交付标准、资源和它与我当前【核心目标】的优先级。我建议先做【最小支持方案】，再决定是否正式纳入职责。": "I can help with [specific part]. If I’m to own it long term, let’s agree on standards, resources and where it sits alongside [main goal]. Could we start with [limited support] and review ownership later?",
    "虽然我的岗位名称之前是【原岗位】，但我已经有三项与目标岗位直接相关的经验：【能力A + 证据】、【能力B + 证据】、【能力C + 证据】。我最近还补做了【小项目 / 作品集】，希望在【目标岗位】承担【具体业务任务】。": "My previous title was [role]. My experience with [skill and evidence A], [B] and [C] maps directly to this position. I’ve also built [project]. In [target role] I’d like to own [specific task].",
    "理解今年预算限制。为了避免下一轮还是没有依据，我想确认这是否代表今年薪资冻结，还是我的职级 / 绩效还没达到标准？如果是时间问题，下一次评估在什么时候；如果是能力或结果问题，您希望我补齐哪两项证据？": "I understand the budget is tight. Is pay frozen this year, or are there expectations I haven’t met? If it’s a timing issue, when is the next review? If it’s performance, what two results should I bring next time?",
    "你好，我最近在研究【方向】的职业发展。看了你分享的【具体项目 / 文章】，对【一个具体问题】很有启发。如果方便，想向你请教两个关于【岗位能力 / 业务挑战】的问题。我已经把背景整理成几句话，不会占用太多时间。谢谢！": "Hi, I’m exploring careers in [area]. Your [specific work] helped me think through [question]. Could I ask two short questions about [skills or challenge]? I’ve condensed the context to a few lines. Thanks for your time.",
    "适用：已拿到可量化成果，打算约一次薪酬讨论": "You have results to discuss.",
    "适用：老板说你很重要，但一直没有职位变化": "Praise hasn’t led to a promotion.",
    "适用：一个跨部门项目落地，但你的贡献没有被看见": "Your part in a project went unnoticed.",
    "适用：领导又交来一项任务，原有工作已经满负荷": "Your manager has added a task to a full week.",
    "适用：看到明显风险，又怕提出反对伤关系": "You want to raise a risk without damaging trust.",
    "适用：面试官问「说说你最有价值的一个项目」": "An interviewer asks about your best project.",
    "适用：尚未了解岗位级别、奖金与工作范围": "You still need details on level, bonus and scope.",
    "适用：岗位想去，但固定薪资低于目标": "You like the job but the base falls short.",
    "适用：重复承担看不见价值的琐事": "Small invisible tasks keep coming your way.",
    "适用：想从支持型岗位转向产品、运营或咨询": "You’re moving from support into product, operations or consulting.",
    "适用：加薪窗口错过，但你想明确后续路径": "You missed the pay review and want a clear next step.",
    "适用：想了解真实岗位，不想上来就求人内推": "You want an inside view of a role.",
    "✳ 当面追问：谁决定、看哪三项标准、何时复盘。不要只说「我很辛苦」。": "Ask who decides, which criteria matter and when you can review.",
    "✳ 会后发书面纪要。标准如果一直模糊，需重新评估机会成本。": "Send written notes. Reassess your options if the criteria stay vague.",
    "✳ 重点是事实和可查记录，不要贬低同事。": "Use verifiable facts and give colleagues credit.",
    "✳ 把冲突转成资源与优先级决策。": "Discuss resources and priorities.",
    "✳ 反对方案时，给一个可验证的替代动作。": "Offer a small test of an alternative.",
    "✳ 不要把团队所有成果写成个人成绩，讲清你的贡献边界。": "Explain exactly which part you owned.",
    "✳ 用年现金总包比较。期权、股票、签字费、绩效奖金分别核对兑现条件。": "Compare annual cash and check the terms of each other component.",
    "✳ 有明确数字和依据，再开口。不要编造竞争 Offer。": "Bring a figure you can back up. Never invent a competing offer.",
    "✳ 区分临时互助和长期职责扩张。": "Separate temporary help from an ongoing responsibility.",
    "✳ 弱化人格标签，强调岗位任务与证据匹配。": "Show how your experience fits the work.",
    "✳ 得到时间线与可操作条件，再决定是否留任。": "Clarify conditions and timing before deciding whether to stay.",
    "✳ 先尊重对方时间，不群发一模一样的求内推私信。": "Respect their time and personalise the request.",
    "列出近 12 个月的 5 个真实项目和本人负责范围": "List five projects from the past year and your responsibilities.",
    "从项目中提取 3 条「问题—行动—结果」证据链": "Describe three problems, your actions and the results.",
    "写下目标城市、行业、岗位、职级与不能接受的条件": "Set your target city, industry, role, level and deal-breakers.",
    "收集 10 个有代表性的目标岗位 JD，提取核心要求": "Compare the requirements in ten target job descriptions.",
    "找同城市、同职级、同口径的公开薪酬信息交叉对照": "Check comparable public pay data for the same level and city.",
    "选出一个最值得补齐的能力缺口，设计小项目": "Choose one skill gap and design a small project.",
    "复盘：选一个主攻岗位和一个备选岗位": "Pick a main role and a backup.",
    "将简历前两段改成具体贡献，删除空泛自评": "Rewrite the first two résumé paragraphs around contributions.",
    "整理 2 个 STAR / PAR 面试故事并录音复述": "Record yourself telling two STAR or PAR stories.",
    "制作 1 页项目成果说明，展示关键指标及归因": "Summarise one project, its metrics and your contribution on one page.",
    "向上同步一项可复用的方法或业务结论": "Share a reusable method or finding with your manager.",
    "筛出 3 个愿意提供真实反馈的行业联系人": "Identify three peers who can give honest feedback.",
    "进行 1 次模拟面试，记录回答中的证据缺口": "Run a mock interview and list gaps in your evidence.",
    "复盘：根据反馈删掉不成立的优势假设": "Remove claims that don’t stand up to feedback.",
    "判断留任晋升还是外部跳槽的机会成本": "Weigh the costs of staying for promotion and leaving.",
    "与领导或招聘方对齐岗位要求和评估标准": "Confirm expectations with your manager or recruiter.",
    "准备 3 条可追溯的加薪或定级依据": "Gather three traceable reasons for a raise or level change.",
    "模拟回应「预算不足」「级别不够」等异议": "Practise responding to budget and level objections.",
    "正式提出一次机会沟通或发起有针对性的投递": "Start a career conversation or submit a tailored application.",
    "记录每次沟通后的下一步、负责人和日期": "Record a next step, owner and date after every conversation.",
    "复盘：判断是证据、岗位选择还是表达的问题": "Check whether the issue is evidence, targeting or delivery.",
    "把新的工作请求按业务收益与优先级分类": "Rank new requests by business benefit and priority.",
    "实践一次「可以做，但需要取舍」的沟通": "Agree on what to defer to take on a request.",
    "补齐薪酬对比：固定、奖金、股权、福利和风险": "Compare base, bonus, equity, benefits and risk.",
    "复核期望薪资是否有足够市场与业绩依据": "Check your target against the market and your results.",
    "明确一条 BATNA：谈不成时的可执行选择": "Pick a realistic alternative if talks fail.",
    "决定下一轮持续投递 / 晋升评估 / 技能补强动作": "Choose your next applications, promotion review or training steps.",
    "追踪沟通结果，不把「口头承诺」当成交付": "Check what has actually happened since the conversation.",
    "邀请一位可信同行审阅成果与薪资逻辑": "Ask a trusted peer to review your results and pay reasoning.",
    "复盘行动与实际变化，选下一个 30 天指标": "Assess what changed and set one measure for the next month.",
    "交付：个人项目清单": "Project list",
    "交付：成果证据卡": "Evidence cards",
    "交付：岗位约束表": "Role constraints",
    "交付：JD 对照表": "Job comparison",
    "交付：薪酬信息表": "Pay benchmarks",
    "交付：能力补差计划": "Learning plan",
    "交付：一页定位结论": "One-page positioning",
    "交付：成果版简历": "Revised résumé",
    "交付：面试案例库": "Interview stories",
    "交付：成果一页纸": "One-page summary",
    "交付：一次有效汇报": "Manager update",
    "交付：反馈名单": "Feedback list",
    "交付：面试改进清单": "Interview notes",
    "交付：简历第二版": "Second draft",
    "交付：双路径判断表": "Two-path review",
    "交付：标准记录": "Agreed criteria",
    "交付：谈薪证据单": "Pay evidence",
    "交付：谈判脚本": "Negotiation script",
    "交付：行动记录": "Action log",
    "交付：推进看板": "Tracker",
    "交付：瓶颈诊断": "Diagnosis",
    "交付：优先级清单": "Priority list",
    "交付：边界沟通记录": "Scope agreement",
    "交付：总包对比表": "Pay comparison",
    "交付：目标区间": "Target range",
    "交付：备选方案": "Backup plan",
    "交付：90 天计划": "90-day plan",
    "交付：会议纪要": "Meeting notes",
    "交付：外部反馈": "Peer feedback",
    "交付：月度复盘": "Monthly review",
    "有项目经验再切入": "Project experience helpful",
    "研究能力可迁移": "Build on research skills",
    "需要数据基本功": "Data skills needed",
    "适合有客户协作经验者探索": "Client experience helps",
    "需要领域与方案能力": "Needs domain knowledge",
    "优先有组织管理经验": "People management helps",
    "作品与增长数据优先": "Show work and growth data",
    "复合型进阶方向": "Advanced hybrid role",
    "先做复杂项目交付": "Own complex projects first",
    "建议先验证付费需求": "Test paid demand first",
    "能把用户问题、模型能力与商业结果串起来": "Connect user pain, model capabilities and business results.",
    "擅长理解复杂需求，并愿意用访谈和数据校准直觉": "Test your understanding of users through interviews and data.",
    "能拆经营指标，把模糊问题转成行动方案": "Turn business metrics into an actionable plan.",
    "愿意长期经营客户关系，也敢讨论续约和收入": "Build client relationships and discuss renewals and revenue.",
    "能深入理解行业痛点并清楚表达业务价值": "Understand a sector’s needs and explain the value of a solution.",
    "能在同理心与经营约束之间做平衡": "Balance empathy and business constraints.",
    "能洞察用户，也愿意面向分发与销售结果": "Connect audience insight to distribution and sales.",
    "理解业务流程，能推动跨部门试点与上线": "Understand operations and lead a cross-team pilot.",
    "擅长协调多角色，并能承担优先级与冲突决策": "Coordinate roles and make decisions when priorities conflict.",
    "有可复用的行业专长，愿意接触真实客户": "Apply repeatable expertise to real clients.",
    "选一个真实业务，完成需求诊断 → MVP → 指标复盘": "Show a real problem, a small product and its results.",
    "拿出研究问题、样本方法、洞察和被采纳的改动": "Describe the question, sample, insights and change adopted.",
    "做一份问题树、指标拆解与方案实验报告": "Prepare an issue tree, metric breakdown and experiment report.",
    "整理客户风险预警、续约动作和量化结果": "Show early warning signals, renewal actions and outcomes.",
    "制作一套行业客户诊断与 ROI 假设模型": "Develop a client assessment and a model of expected returns.",
    "写一份业务组织问题诊断和效果衡量方案": "Diagnose an organisational problem and propose a measure.",
    "拿出从内容到线索的漏斗与 2 次优化记录": "Show the path from content to leads and two improvements.",
    "选择一段流程，做上线前后可比较的试点指标": "Compare a process before and after a pilot.",
    "列出项目范围、关键决策、风险处理与成本收益": "Document scope, decisions, risks, costs and benefits.",
    "从 3 个真实问题形成服务清单、范围和验收标准": "Define services and acceptance criteria for three real problems.",
    "用上线功能、渗透率、节省工时、营收贡献证明价值": "Track usage, hours saved and revenue from a shipped feature.",
    "从「做访谈」升级为「影响产品决策和商业指标」": "Show how findings changed decisions and metrics.",
    "承担对收入、利润、留存或效率有可核对影响的议题": "Own a measurable change in revenue, margin, retention or efficiency.",
    "从服务满意度转为续约率、扩容和客户生命周期价值": "Measure renewals, expansion and customer lifetime value.",
    "将技术理解转化为成单率、客单价及复杂项目推进能力": "Track deal size, win rate and complex project progress.",
    "用关键人才保留、组织效率和业务经营成果证明贡献": "Connect retention and team efficiency to business outcomes.",
    "打通用户洞察、内容生产、线索和成交链路": "Trace the path from insights to content, leads and sales.",
    "负责端到端落地，验证效率、质量、成本和采纳率": "Measure quality, cost, efficiency and adoption after rollout.",
    "从追进度升级为预算、风险、交付、客户结果的负责人": "Take responsibility for budget, risk, delivery and client results.",
    "把经验产品化，形成能验证结果的咨询交付": "Turn expertise into a service with measurable results.",
    "只谈「懂用户」和共情，却讲不清取舍与收益": "Leaving trade-offs and benefits unexplained.",
    "报告很漂亮，但没说明决策改变了什么": "A polished report with no visible change to decisions.",
    "停留在建议层，没有落地闭环": "Recommendations without follow-through.",
    "事事响应，最后成了无边界客服": "Taking every service request with no limits.",
    "只讲功能，不敢问预算、决策链与采购时间": "Skipping budget, decision makers and purchasing dates.",
    "被动接情绪，没有决策影响力": "Hearing concerns without influencing a decision.",
    "有传播没有归因，难以争取更高预算": "Reach without a way to attribute results.",
    "用模型名和工具数量代替真实业务改善": "Counting models and tools instead of tracking improvements.",
    "协调很多人，却没有明确的业务责任": "Coordinating people with no clear accountability.",
    "只有知识分享，没有客户、定价与交付边界": "Sharing knowledge with no defined customer, price or scope.",
    "适合探索的条件：": "Good fit •",
    "议价杠杆：": "Impact •",
    "拿什么证明：": "Evidence •",
    "常见陷阱：": "Risk •",
    "第一步 · 先写 1 页业务问题定义，再做可测试的原型": "First step · Write a one-page problem brief and test a prototype.",
    "话术已复制，记得替换【】里的内容": "Script copied. Replace the text in brackets.",
    "微信号 AIPMAndy 已复制，可打开微信搜索添加": "Copied WeChat ID AIPMAndy",
    "第1天：列出近 12 个月的 5 个真实项目和本人负责范围": "Day 1 — List five projects from the past year and your responsibilities.",
    "第2天：从项目中提取 3 条「问题—行动—结果」证据链": "Day 2 — Describe three problems, your actions and the results.",
    "第3天：写下目标城市、行业、岗位、职级与不能接受的条件": "Day 3 — Set your target city, industry, role, level and deal-breakers.",
    "第4天：收集 10 个有代表性的目标岗位 JD，提取核心要求": "Day 4 — Compare the requirements in ten target job descriptions.",
    "第5天：找同城市、同职级、同口径的公开薪酬信息交叉对照": "Day 5 — Check comparable public pay data for the same level and city.",
    "第6天：选出一个最值得补齐的能力缺口，设计小项目": "Day 6 — Choose one skill gap and design a small project.",
    "第7天：复盘：选一个主攻岗位和一个备选岗位": "Day 7 — Pick a main role and a backup.",
    "第8天：将简历前两段改成具体贡献，删除空泛自评": "Day 8 — Rewrite the first two résumé paragraphs around contributions.",
    "第9天：整理 2 个 STAR / PAR 面试故事并录音复述": "Day 9 — Record yourself telling two STAR or PAR stories.",
    "第10天：制作 1 页项目成果说明，展示关键指标及归因": "Day 10 — Summarise one project, its metrics and your contribution on one page.",
    "第11天：向上同步一项可复用的方法或业务结论": "Day 11 — Share a reusable method or finding with your manager.",
    "第12天：筛出 3 个愿意提供真实反馈的行业联系人": "Day 12 — Identify three peers who can give honest feedback.",
    "第13天：进行 1 次模拟面试，记录回答中的证据缺口": "Day 13 — Run a mock interview and list gaps in your evidence.",
    "第14天：复盘：根据反馈删掉不成立的优势假设": "Day 14 — Remove claims that don’t stand up to feedback.",
    "第15天：判断留任晋升还是外部跳槽的机会成本": "Day 15 — Weigh the costs of staying for promotion and leaving.",
    "第16天：与领导或招聘方对齐岗位要求和评估标准": "Day 16 — Confirm expectations with your manager or recruiter.",
    "第17天：准备 3 条可追溯的加薪或定级依据": "Day 17 — Gather three traceable reasons for a raise or level change.",
    "第18天：模拟回应「预算不足」「级别不够」等异议": "Day 18 — Practise responding to budget and level objections.",
    "第19天：正式提出一次机会沟通或发起有针对性的投递": "Day 19 — Start a career conversation or submit a tailored application.",
    "第20天：记录每次沟通后的下一步、负责人和日期": "Day 20 — Record a next step, owner and date after every conversation.",
    "第21天：复盘：判断是证据、岗位选择还是表达的问题": "Day 21 — Check whether the issue is evidence, targeting or delivery.",
    "第22天：把新的工作请求按业务收益与优先级分类": "Day 22 — Rank new requests by business benefit and priority.",
    "第23天：实践一次「可以做，但需要取舍」的沟通": "Day 23 — Agree on what to defer to take on a request.",
    "第24天：补齐薪酬对比：固定、奖金、股权、福利和风险": "Day 24 — Compare base, bonus, equity, benefits and risk.",
    "第25天：复核期望薪资是否有足够市场与业绩依据": "Day 25 — Check your target against the market and your results.",
    "第26天：明确一条 BATNA：谈不成时的可执行选择": "Day 26 — Pick a realistic alternative if talks fail.",
    "第27天：决定下一轮持续投递 / 晋升评估 / 技能补强动作": "Day 27 — Choose your next applications, promotion review or training steps.",
    "第28天：追踪沟通结果，不把「口头承诺」当成交付": "Day 28 — Check what has actually happened since the conversation.",
    "第29天：邀请一位可信同行审阅成果与薪资逻辑": "Day 29 — Ask a trusted peer to review your results and pay reasoning.",
    "第30天：复盘行动与实际变化，选下一个 30 天指标": "Day 30 — Assess what changed and set one measure for the next month.",
    "产品 · 01": "Product · 01",
    "产品 · 02": "Product · 02",
    "产品 · 03": "Product · 03",
    "产品 · 04": "Product · 04",
    "产品 · 05": "Product · 05",
    "产品 · 06": "Product · 06",
    "产品 · 07": "Product · 07",
    "产品 · 08": "Product · 08",
    "产品 · 09": "Product · 09",
    "产品 · 10": "Product · 10",
    "策略 · 01": "Strategy · 01",
    "策略 · 02": "Strategy · 02",
    "策略 · 03": "Strategy · 03",
    "策略 · 04": "Strategy · 04",
    "策略 · 05": "Strategy · 05",
    "策略 · 06": "Strategy · 06",
    "策略 · 07": "Strategy · 07",
    "策略 · 08": "Strategy · 08",
    "策略 · 09": "Strategy · 09",
    "策略 · 10": "Strategy · 10",
    "商业 · 01": "Business · 01",
    "商业 · 02": "Business · 02",
    "商业 · 03": "Business · 03",
    "商业 · 04": "Business · 04",
    "商业 · 05": "Business · 05",
    "商业 · 06": "Business · 06",
    "商业 · 07": "Business · 07",
    "商业 · 08": "Business · 08",
    "商业 · 09": "Business · 09",
    "商业 · 10": "Business · 10",
    "管理 · 01": "Management · 01",
    "管理 · 02": "Management · 02",
    "管理 · 03": "Management · 03",
    "管理 · 04": "Management · 04",
    "管理 · 05": "Management · 05",
    "管理 · 06": "Management · 06",
    "管理 · 07": "Management · 07",
    "管理 · 08": "Management · 08",
    "管理 · 09": "Management · 09",
    "管理 · 10": "Management · 10",
    "专业 · 01": "Specialist · 01",
    "专业 · 02": "Specialist · 02",
    "专业 · 03": "Specialist · 03",
    "专业 · 04": "Specialist · 04",
    "专业 · 05": "Specialist · 05",
    "专业 · 06": "Specialist · 06",
    "专业 · 07": "Specialist · 07",
    "专业 · 08": "Specialist · 08",
    "专业 · 09": "Specialist · 09",
    "专业 · 10": "Specialist · 10",
    "复制向领导正式提出加薪的话术": "Copy script — Ask for a raise",
    "复制问清楚晋升条件的话术": "Copy script — Clarify promotion criteria",
    "复制做完项目后争取成果归因的话术": "Copy script — Claim credit fairly",
    "复制临时加活时谈优先级的话术": "Copy script — Set priorities",
    "复制会议上表达不同意见的话术": "Copy script — Disagree in a meeting",
    "复制面试时讲出你的商业价值的话术": "Copy script — Describe your impact",
    "复制HR 问期望薪资的话术": "Copy script — Discuss salary expectations",
    "复制拿到 Offer 后合理还价的话术": "Copy script — Make a counteroffer",
    "复制拒绝没有范围的额外工作的话术": "Copy script — Limit extra work",
    "复制转岗时讲清可迁移能力的话术": "Copy script — Explain transferable skills",
    "复制领导说「今年没有预算」的话术": "Copy script — When there is no budget",
    "复制主动联系目标岗位的从业者的话术": "Copy script — Reach out to a peer"
};
    const original = new WeakMap();
    function lookup(s) {
      if(/^第0[1-9]天：/.test(s)) s=s.replace('第0','第');
      if (Object.prototype.hasOwnProperty.call(strings,s)) return strings[s];

      return s
        .replace(/^([+−-]?\d+\.\d+) 万( \/ .+)?$/,(_,amount,pct)=>amount+' × ¥10k'+(pct||'').replace('基数为 0','zero base'))
        .replace(/^更新 (.+) 的状态$/, 'Update the stage for $1')
        .replace(/^删除记录 (.+)$/, 'Remove record for $1')
        .replace(/^(\d+ \/ \d+) 个结果$/, '$1 results')
        .replace(/^证据累计 (\d+) \/ 24；当前证据最少：(.+)。这是自评.*$/,(_,score,names)=>score+' / 24 points. Practise '+names.split('、').map(n=>strings[n]).join(' and ')+'. This is a self-assessment, not a promotion prediction.')
        .replace(/^持续年度保底税前现金：(.+)\n首年如签字费符合兑现条件：(.+)\n另有非保证浮动奖金预估：(.+)（不计入保底）$/,'Guaranteed annual gross pay $1\nFirst year with eligible signing bonus $2\nAdditional variable bonus $3')
        .replace(/^显示 (\d+) 项 · 总计 (\d+) 项$/, 'Showing $1 of $2 tasks')
        .replace(/^已完成 (\d+) \/ (\d+) 项$/, '$1 of $2 done')
        .replace(/^当前显示\s*(\d+) 项$/, '$1 shown')
        .replace(/^(\d+)项$/, '$1 tasks')
        .replace(/^第(\d+)周$/, 'Week $1')
        .replace(/^(\d+(?:\.\d+)?)个月$/, '$1 months')
        .replace(/^约 ([\d,]+) 元$/, 'About ¥$1')
        .replace(/^(\d+ \/ \d+) 天$/, '$1 days')
        .replace(/^(\d+) 薪$/, '$1 months')
        .replace(/^找到 (\d+) \/ (\d+) 部 \/ 本作品$/, '$1 of $2 titles')
        .replace(/^第(\d+)章 · (.*?) · (\d+\/\d+)$/,(_,n,x,f)=>n+' · '+(strings[x]||x)+' · '+f)
        .replace(/^S(\d+-\d+) · (定位|简历|渠道|面试|入职)$/,(_,id,x)=>'S'+id+' · '+strings[x])
        .replace(/^(?:完成：?|标记完成：?)(.*)$/, (z,k)=>strings[k]?'Mark complete — '+strings[k]:z)
        .replace(/(◈ |▥ |▤ |◎ |↗ )?(电影|电视剧|纪录片|书籍|系统思维|决策判断|情绪与自洽|职业与商业|沟通与关系|执行与成长|职业定位|向上管理|价值表达|影响力与协作|带队与晋升|边界与谈判)(?= · |$| \/ )/g, (z,icon,k)=>(icon||'')+(strings[k]||k));
    }
    window.guideTerm = s => english ? lookup(s) : s;
    function translateNode(node){
      const parent=node.parentElement;
      if(!parent || parent.closest('script,style,textarea,svg,#lead,#mast,#support,#manual,.notice-pop,[data-en],[contenteditable]')) return;
      if(parent.closest('#jobRows td') && !parent.matches('option,button') && !parent.hasAttribute('colspan')) return;
      if(original.has(node)){
        const [zh,en]=original.get(node);
        if(node.data===en || node.data===zh){
          const next=t(zh,en);
          if(next!==node.data)node.data=next;
          return;
        }
        original.delete(node);
      }
      if(!english || !/[\u4e00-\u9fff]/.test(node.data))return;
      const source=node.data, s=source.trim();
      const translation=lookup(s);
      if(s===translation) return;
      if(parent.tagName==='OPTION' && !parent.hasAttribute('value'))parent.value=parent.value;
      const en=source.replace(s,()=>translation);
      original.set(node,[source,en]);
      node.data=en;
    }

    // A separate tab keeps the current exercise and scroll position while reading Chinese material.
    const sourceLinks = new WeakMap();
    function setReadingLink(a) {
      if (!sourceLinks.has(a)) {
        const ref = a.getAttribute('href') || '';
        if (!/^(?!https?:|\/|#)[^?#]+\.(?:html|md|pdf)(?:#.*)?$/i.test(ref)) return;
        sourceLinks.set(a, ['href','target','rel','title'].map(name=>[name,a.getAttribute(name)]));
      }
      const saved=sourceLinks.get(a);
      if (!english) {
        for(const [name,value] of saved) {
          if (value===null) a.removeAttribute(name); else a.setAttribute(name,value);
        }
        return;
      }
      a.target='_blank';
      a.relList.add('noopener');
      a.title='Original in Chinese · Close the new tab to return';
    }
    function localizeReader(scope){
      if(scope.nodeType===1) {
        if(scope.matches('a[href]')) setReadingLink(scope);
        scope.querySelectorAll('a[href]').forEach(setReadingLink);
      }
      if(scope.nodeType===3) return translateNode(scope);
      if(scope.nodeType!==1 || scope.matches('script,style,textarea,svg,#lead,#mast,#support,#manual,[data-en]'))return;
      const nodes=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
      while(nodes.nextNode())translateNode(nodes.currentNode);
      for (const el of [scope,...scope.querySelectorAll('[placeholder],[aria-label]')]) {
        if (el.closest('#lead,#mast,#support,#manual,[data-label-en]'))continue;
        for(const attr of ['placeholder','aria-label']) {
          if (!el.hasAttribute(attr)) continue;
          const key='data-original-'+attr;
          const value=el.getAttribute(key)||el.getAttribute(attr);
          const en=lookup(value);
          if(value!==en){
            el.setAttribute(key,value);
            el.setAttribute(attr,t(value,en));
          }
        }
      }
    }
    new MutationObserver(records=>{
      if(!english)return;
      for(const record of records){
        if(record.type==='characterData')translateNode(record.target);
        else record.addedNodes.forEach(localizeReader);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true});


    function applyLanguage() {
      clearCopyFeedback();
      root.lang=t('zh-CN','en');
      document.title=t(title,"INFJ salary conversations · Andy");
      summary.content=t(abstract,"Practise asking for a raise, getting credit and negotiating an offer. Copy 12 scripts, compare pay or follow the 30-day guide.");
      locale.textContent=t('EN','中文');
      locale.lang=t('en','zh-CN');
      locale.setAttribute('aria-label',t('EN · Switch to English','中文 · 切换为中文'));
      all('[data-en]').forEach(el => {
        if (!el.hasAttribute('data-zh')) el.dataset.zh=el.textContent;
        el.textContent=t(el.dataset.zh,el.dataset.en);
      });
      all('[data-label-en]').forEach(el => {
        if (!el.dataset.labelZh) el.dataset.labelZh=el.getAttribute('aria-label');
        el.setAttribute('aria-label',t(el.dataset.labelZh,el.dataset.labelEn));
      });
      by('en-hint').hidden=!english;
      if (choices.length) choose(active);
      else update();
      by('en-hint').textContent="Chinese originals open in a new tab. Close that tab to return to this exercise.";
      localizeReader(document.body);
    }
    locale.onclick = () => {
      english=!english;
      try { localStorage.setItem(prefs,t('zh','en')); } catch {}
      if (params.has('lang')) {
        const here=new URL(location.href);
        here.searchParams.delete('lang');
        try { history.replaceState(null,'',here); } catch {}
      }
      applyLanguage();
    };
    applyLanguage();
  };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
