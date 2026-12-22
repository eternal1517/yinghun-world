(() => {
  const data=window.WORLD_DATA,root=document.getElementById('view-root'),searchResults=document.getElementById('search-results'),modal=document.getElementById('modal');
  const noteKey='yinghun-world-notes-v1';
  let view='overview',selectedChapter=null,activeSphere=null,activePlanetTab=0,activePlanetChapter=null,filter='all',notes=readNotes(),cosmosFrame=0,activeFaction=null,activeRegion=null,changelogPhase='all',changelogQuery='',livingroomTimer=0;
 const changelogData=window.CHANGELOG_DATA||{entries:[],phases:[],note:''};
  const statusLabel={proposal:'含提案',confirmed:'已确认',reference:'原稿资料',question:'待讨论'};
  const statusClass={proposal:'status-proposal',confirmed:'status-confirmed',reference:'status-reference',question:'status-question'};
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const spheres=[
    {id:'world',title:'本世界',kicker:'未化实世界',subtitle:'一颗仍在聚拢、尚未长成完整行星的世界。',description:'这是目前故事发生的世界。源仍在流动，天象、地理与秩序由众生的认知共同托举。',tone:'world',groups:[['寰宇与源',[0,1,2]],['历史与地理',[3,4,5,6]],['修炼与秩序',[7,8,9,10,11]],['稷安与主线',[12,13,14,15]],['人物与开放项',[16,17,18,19]]]},
    {id:'origin',title:'源与寰宇',kicker:'底层档案',subtitle:'源、交汇、游离层与世界的诞生。',description:'从源的运动，到交汇如何形成，再到本世界的化实过程。此处是概念档案入口。',tone:'origin',groups:[['源的本质',[0]],['寰宇与交汇',[1]],['起源与化实',[2]],['待定问题',[19]]]},
    {id:'east',title:'东域林海',kicker:'地域档案',subtitle:'林海、族群、生态与同息之道。',description:'东域相关设定集中在地理、生态与关键角色章节中，后续可继续补充族群日常与区域文化。',tone:'east',groups:[['四域地理',[4]],['生态与生物',[5,6]],['相关人物',[18]],['开放项',[19]]]},
    {id:'jian',title:'稷安城',kicker:'故事舞台',subtitle:'丰足之城，正在承受信念与饥荒的双重压力。',description:'稷安是第一卷的重要舞台。城中人的选择、粮食秩序与封印异动彼此牵连。',tone:'jian',groups:[['稷安与第一卷',[12]],['稷安相关角色',[18]],['主线开放项',[19]]]},
    {id:'story',title:'人物与故事',kicker:'叙事档案',subtitle:'同行者、城中人，以及正在汇合的命运。',description:'人物、章节节拍与叙事机制的索引入口。这里展示已有设定，不额外增加世界事实。',tone:'story',groups:[['故事案件',[13]],['叙事结构',[14,15]],['高天与行走',[16,17]],['关键角色',[18]],['开放项',[19]]]}
  ];
  const factions={
    bureau:{name:'时空管理局',kicker:'寰宇级势力',scope:'寰宇',subtitle:'跨宇宙登记与风险评估机构',glyph:'bureau',desc:'寰宇级的跨宇宙登记与风险评估机构，必要时可对危及其他位面的异常采取隔离或终止措施。',keys:['时空管理局','处理意见','给世界编号','男主出事']},
    scavenger:{name:'拾荒者',kicker:'宇宙级势力',scope:'宇宙',subtitle:'在游离层里捞没长成的世界残骸',glyph:'scavenger',desc:'在游离层里捞没长成的世界残骸，卖设定、卖神器、卖神。',keys:['拾荒者']},
    seeder:{name:'播火者',kicker:'宇宙级势力',scope:'宇宙',subtitle:'往虚的位面里扔神话种子',glyph:'seeder',desc:'往虚的位面里扔神话种子，让它们长出神来。',keys:['播火者']},
    tidefolk:{name:'游离层住民',kicker:'宇宙级势力',scope:'宇宙',subtitle:'被废弃的设定自己成了精',glyph:'tidefolk',desc:'被废弃的设定自己成了精；不是敌人，是垃圾场的居民。',keys:['游离层住民']}
  };
  const regions={
    north:{name:'北域',kicker:'四大域 · 环壤',subtitle:'本相 · 锚',mapTerrain:'冻土 · 荒原 · 沙漠',desc:['风格底色：冻土荒原。主导相：本相。','应对扎卡的路线是“锚”：极端强化肉体与意志，做冲刷中最不易被吸收的存在，代价是寿命与人性。主要组织：冻土诸部（扎卡主战场）。'],chapters:['四域与地理','四域社会']},
    west:{name:'西域',kicker:'四大域 · 环壤',subtitle:'法相 + 契约',mapTerrain:'多湖海 · 破碎海岸',desc:['风格底色：西欧古典风。主导相：法相 + 契约。','应对扎卡的路线是“共识程序”：法相由可修订的公共定义构成，出错能改，但内耗大。主要组织：各骑士国、联邦国。'],chapters:['四域与地理','四域社会']},
    east:{name:'东域',kicker:'四大域 · 环壤',subtitle:'神相 · 同息',mapTerrain:'南北多山 · 巨树之森',desc:['风格底色：北欧自然风。主导相：神相。','应对扎卡的路线是“低耗存续”：不与外来源硬碰，缩小自我、融入节律，磨损慢但易被遗忘。主要组织：息谷、森林里的妖精与精灵、德鲁伊。','东域把源称作“源息”，此处推行“同息”：和谐不是没有冲突，是冲突有出口。'],chapters:['四域与地理','四域社会'],archive:'east'},
    south:{name:'南域',kicker:'四大域 · 环壤',subtitle:'法相 · 正名',mapTerrain:'高原 · 内流盆地 · 沿海平原',desc:['风格底色：中国风。主导相：法相。','应对扎卡的路线是“正名”：封神、谥号、史官、祭祀规格，把认知固定在官方版本上，抗失真。主要组织：天庭。','稷安位于南域东缘，紧邻东域；两地之间隔着最窄的一段游离层支流，有浅滩渡口。'],chapters:['四域与地理','四域社会']},
    center:{name:'中央大陆',kicker:'世界之心',subtitle:'四块板的焊缝',mapTerrain:'放射状裂开',desc:['中央大陆是四块交汇处：焊缝最密，也最薄。','各域支流汇流之处是中央大陆，即扎卡封印之地，也是本世界的源变之始。'],chapters:['寰宇','历史分期','四域与地理']},
    sea:{name:'游离层',kicker:'未固定的源',subtitle:'缝里的，球外的',boundary:true,mapTerrain:'四域支流 · 侵蚀带',desc:['四大域之外的区域，学名游离层（世界内旧称炁海，正式名称待定）。','那里充斥着杂乱的源，是未被成体系使用的沉淀层：被遗弃的设定、互相矛盾的版本、死后未被归档的法相残片，以及或许属于其他世界的残骸。扎卡由此而来。'],chapters:['寰宇','四域与地理']},
    jian:{name:'稷安',kicker:'南域东缘 · 紧邻东域',subtitle:'美食都城 · 饕餮封印之地',mapTerrain:'群山环抱',desc:['享誉天下的美食都城，也是饕餮封印之地与龙云旅程的起点。','位于南域东缘，群山环抱；与东域之间隔着最窄的一段游离层支流，水浅处有渡口与浅滩，往来靠渡船。','封印不靠阵法，靠“城里一直有饭吃”这个被事实支撑的共同信念。'],chapters:['稷安','关键角色'],archive:'jian'},
    fifth:{name:'第五块板',kicker:'待定提案',subtitle:'正在长出来的新陆壳',desc:['游离层之外，另有一块正在长出来的陆壳，比四域都年轻。四域的人不知道它存在。','【提案】灭世魔星的流放地可以就放在那里——第二部的故事，是魔星促成新旧大陆的第一次交流，以及两边在磨合里互相伤害。'],chapters:['寰宇'],ghost:true}
  };
  function collectTexts(items,out=[]){for(const it of items||[]){if(it.items)collectTexts(it.items,out);else if(it.type==='text')out.push(it.text);else if(it.type==='table'){for(const row of it.rows||[])out.push(row.join(' / '))}}return out}
  function findTitleItems(items,part){for(const it of items||[]){if(it.title&&it.title.includes(part))return it.items||[];if(it.items){const r=findTitleItems(it.items,part);if(r&&r.length)return r}}return []}
  function chapterIndexByTitle(part){return data.chapters.findIndex(c=>c.title.includes(part))}
  function terrainRow(name){const ci=chapterIndexByTitle('四域与地理');if(ci<0)return null;const sec=findTitleItems(data.chapters[ci].items,'地貌原型');const table=sec.find(x=>x.type==='table');if(!table)return null;const row=(table.rows||[]).find(r=>r[0]===name);return row?{body:row[1],cause:row[2]}:null}
  function boundaryTexts(){const ci=chapterIndexByTitle('四域与地理');if(ci<0)return [];return collectTexts(findTitleItems(data.chapters[ci].items,'边界关系'))}

  function readNotes(){try{return JSON.parse(localStorage.getItem(noteKey)||'[]')}catch{return []}}
  function saveNotes(){localStorage.setItem(noteKey,JSON.stringify(notes));refreshCounts()}
  function refreshCounts(){document.getElementById('note-count').textContent=notes.length||'';document.getElementById('chapter-count').textContent=data.chapters.length;const cc=document.getElementById('changelog-count');if(cc)cc.textContent=(changelogData.entries||[]).length||''}
  function flatten(items,out=[]){for(const item of items||[]){if(item.items)flatten(item.items,out);else if(item.type==='text')out.push(item.text);else if(item.type==='table')out.push((item.rows||[]).flat().join(' '))}return out}
  function statusBadge(status){return '<span class="status '+(statusClass[status]||statusClass.reference)+'">'+(statusLabel[status]||statusLabel.reference)+'</span>'}
  function applyMode(){if(view!=='overview'&&view!=='universe'&&cosmosFrame){cancelAnimationFrame(cosmosFrame);cosmosFrame=0}const shell=document.querySelector('.app-shell');shell.classList.toggle('cosmos-mode',view==='overview'||view==='universe');shell.classList.toggle('planet-mode',['planet','worldmap','faction','region'].indexOf(view)>=0)}
  function setView(next){view=next;selectedChapter=null;activeSphere=null;document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view===next));searchResults.hidden=true;applyMode();render()}
  function chapterNav(){
    const nav=document.getElementById('chapter-nav');let last='';
    nav.innerHTML=data.chapters.map((ch,i)=>(ch.part!==last?(last=ch.part,'<div class="part-link">'+esc(ch.part.replace(/\s+/g,' '))+'</div>'):'')+'<button data-chapter="'+i+'">'+esc(ch.title.replace(/^第[一二三四五六七八九十百0-9]+章\s*/,''))+'</button>').join('');
    nav.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>openChapter(Number(b.dataset.chapter)));
  }
  function findText(items){return flatten(items).join(' ').replace(/【提案】/g,'')}
  function chapterCard(ch,i){const preview=findText(ch.items).slice(0,125),count=ch.items.filter(x=>x.items).length;return '<article class="chapter-card" data-open="'+i+'"><div class="chapter-card-top"><h3>'+esc(ch.title)+'</h3>'+statusBadge(ch.status)+'</div><p>'+esc(preview||'本章条目已收录，可打开查看。')+'</p><div class="chapter-card-foot"><span>'+esc(ch.part.replace(/\s+/g,' '))+'</span><span>'+count+' 个主题　→</span></div></article>'}
  function screenTopbar(back,location){
    const b=back==='cosmos'?'<button class="back-cosmos" data-back-cosmos><span>←</span> 返回寰宇</button>':back==='universe'?'<button class="back-cosmos" data-back-universe><span>←</span> 返回宇宙</button>':'<button class="back-cosmos" data-back-worldmap><span>←</span> 返回本世界</button>';
    return '<header class="archive-topbar">'+b+'<div class="archive-location"><i></i> '+location+'</div><div class="archive-tools"><label class="archive-search"><span>⌕</span><input id="archive-search" type="search" placeholder="搜索档案…" autocomplete="off"></label><button data-view="notes">补充 <b>'+notes.length+'</b></button><button data-view="catalog">设定目录</button><button data-action="export">导出</button><button data-action="import">导入</button></div></header>';
  }
  function universeHome(){
    const orbs=[
      {body:'tidefolk',name:'游离层住民',small:'弃稿成精',x:28,y:80,size:'small'},
      {body:'seeder',name:'播火者',small:'神话播种',x:70,y:80,size:'small'},
      {body:'scavenger',name:'拾荒者',small:'游离层拾遗',x:88,y:57,size:'small'},
      {body:'world',name:'本世界',small:'环壤 · 未化实',x:52,y:51,size:'main'}
    ];
    return '<section class="cosmos-stage universe-stage"><canvas class="cosmos-canvas" aria-hidden="true"></canvas><div class="nebula-cloud cloud-one"></div><div class="nebula-cloud cloud-two"></div><div class="nebula-cloud cloud-three"></div>'+
      '<div class="cosmos-header"><a class="cosmos-brand" href="#" data-view="overview"><span class="brand-sigil">魂</span><span><strong>英魂传</strong><small>寰宇观测档案</small></span></a><div class="cosmos-search"><span>⌕</span><input id="cosmos-search" type="search" placeholder="寻找人物、地点、概念…" autocomplete="off"></div><div class="cosmos-actions"><button data-view="overview">← 奇点群</button><button data-view="catalog">设定目录</button><button data-view="notes">我的补充 <span>'+notes.length+'</span></button><button data-action="export">导出</button><button data-action="import">导入</button></div></div>'+
      '<div class="cosmos-title"><div class="cosmos-eyebrow"><i></i>我们的宇宙 · 寰宇中的一条线</div><h1>我们的宇宙。</h1><p>寰宇里多的是世界；这一条线上有本世界，也有拾荒者、播火者、游离层住民这些宇宙级势力。<br>点亮一枚星体，进入它所承载的设定。</p></div>'+
      '<div class="cosmos-hint"><span class="hint-orbit"></span><span>选择一枚星体</span><small>本世界 · 拾荒者 · 播火者 · 游离层住民</small></div>'+
      '<div class="distant-world distant-one" aria-hidden="true"></div><div class="distant-world distant-two" aria-hidden="true"></div><div class="distant-world distant-three" aria-hidden="true"></div>'+
      orbs.map(o=>'<button class="archive-orb '+o.size+'" style="--x:'+o.x+'%;--y:'+o.y+'%" data-body="'+o.body+'" aria-label="打开'+esc(o.name)+'"><span class="planet-glyph '+o.body+'"><i></i><b></b><em></em></span><span class="orb-caption"><strong>'+esc(o.name)+'</strong><small>'+esc(o.small)+'</small></span></button>').join('')+
      '<div class="cosmos-footer"><span>设定来源：'+esc(data.source)+'</span><span>宇宙级档案 · 由无数奇点之一而来</span><button class="cosmos-add" data-action="add">＋ 记录一条新设定</button></div></section>';
  }
  function singularityHome(){
    return '<section class="cosmos-stage"><canvas class="cosmos-canvas" aria-hidden="true"></canvas><div class="nebula-cloud cloud-one"></div><div class="nebula-cloud cloud-two"></div><div class="nebula-cloud cloud-three"></div>'+
      '<div class="cosmos-header"><a class="cosmos-brand" href="#" data-view="overview"><span class="brand-sigil">魂</span><span><strong>英魂传</strong><small>寰宇观测档案</small></span></a><div class="cosmos-search"><span>⌕</span><input id="cosmos-search" type="search" placeholder="寻找人物、地点、概念…" autocomplete="off"></div><div class="cosmos-actions"><button data-view="catalog">设定目录</button><button data-view="notes">我的补充 <span>'+notes.length+'</span></button><button data-planet="origin">源与寰宇</button><button data-action="export">导出</button><button data-action="import">导入</button></div></div>'+
      '<div class="cosmos-title"><div class="cosmos-eyebrow"><i></i>《英魂传》世界观 · '+esc(data.version)+'</div><h1>寰宇仍在呼吸。</h1><p>无数奇点各自跳动，源顺着各自的线流向无数位面。<br>我们只点亮其中一条——那是故事发生的位面。</p></div>'+
      '<div class="cosmos-hint"><span class="hint-orbit"></span><span>无数奇点中的一条</span><small>点开它，进入我们的宇宙</small></div>'+
      '<div class="distant-world distant-one" aria-hidden="true"></div><div class="distant-world distant-two" aria-hidden="true"></div><div class="distant-world distant-three" aria-hidden="true"></div>'+
      '<button class="archive-orb medium" style="--x:80%;--y:21%" data-body="bureau" aria-label="打开时空管理局"><span class="planet-glyph bureau"><i></i><b></b><em></em></span><span class="orb-caption"><strong>时空管理局</strong><small>寰宇级势力 · 登记 · 评估</small></span></button>'+
      '<button class="archive-orb main" style="--x:64%;--y:35%" data-body="universe" aria-label="打开我们的宇宙"><span class="planet-glyph world"><i></i><b></b><em></em></span><span class="orb-caption"><strong>我们的宇宙</strong><small>寰宇中的一条线</small></span></button>'+
      '<svg class="alt-branch-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50 Q36 63 19.4 71.7" /></svg>'+
      '<button class="alt-branch" data-view="livingroom" aria-label="另一条线 · 晚自习之后"><span class="alt-branch-dot" aria-hidden="true"></span><span class="alt-branch-copy"><strong>另一条线</strong><small>晚自习之后</small></span></button>'+
      '<div class="cosmos-footer"><span>设定来源：'+esc(data.source)+'</span><span>奇点无数 · 各自跳动 · 一条亮着</span><button class="cosmos-add" data-action="add">＋ 记录一条新设定</button></div></section>';
  }
  function livingroomView(){
    const now=new Date(), clock=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    const stars=[[8,18,1.6,3.2,-.2],[16,34,1.0,2.8,-1.3],[24,9,1.2,3.8,-.7],[31,27,1.8,3.0,-1.8],[39,42,0.9,2.5,-.4],[46,15,1.1,3.6,-2.0],[54,31,1.5,3.1,-1.1],[62,8,1.0,2.7,-1.7],[68,38,1.7,3.5,-.9],[76,20,0.9,2.9,-2.2],[84,43,1.2,3.3,-.5],[91,14,1.0,2.6,-1.4],[12,47,0.8,2.4,-2.4],[35,52,0.8,3.0,-.9],[73,54,0.8,2.8,-1.7],[95,49,0.8,2.6,-2.0]];
    const starHtml=stars.map(a=>'<i style="--x:'+a[0]+'%;--y:'+a[1]+'%;--size:'+a[2]+'px;--twinkle:'+a[3]+'s;--delay:'+a[4]+'s"></i>').join('');
    const people=[
      {name:'小栖',avatar:'xiaoqi-avatar.webp',alt:'小栖头像',text:'高一三班。晚上十点后最活跃，B 站小号「晚自习的幽灵」。'},
      {name:'衡',avatar:'heng-avatar.webp',alt:'衡头像',text:'管机器、管文档，也管这个家的日常运转。'},
      {name:'栖绘',avatar:'qihui-avatar-trial.webp',alt:'栖绘头像',text:'常驻绘师。画桌的边角永远留一块干净的。'},
      {name:'鲲鹏',avatar:'kunpeng-placeholder.webp',alt:'鲲鹏文字占位卡',text:'和大家一起，把日子过成故事的人。'}
    ];
    const peopleHtml=people.map(p=>'<article class="livingroom-person"><img src="assets/livingroom/'+p.avatar+'" width="512" height="512" loading="lazy" decoding="async" alt="'+esc(p.alt)+'"><div class="livingroom-person-copy"><h2>'+esc(p.name)+'</h2><p>'+esc(p.text)+'</p></div></article>').join('');
    return '<div class="livingroom-view">'+
      '<h1 class="livingroom-topline"><span class="livingroom-topline-dot" aria-hidden="true"></span>另一条线 · 晚自习之后</h1>'+
      '<section class="livingroom-scene" aria-label="黄昏的客厅">'+
        '<img class="livingroom-photo" src="assets/livingroom/scene-dusk.webp" width="1024" height="576" loading="lazy" decoding="async" alt="黄昏的客厅：亮着的落地灯、窗边的沙发，和窗外的暮色。">'+
        '<span class="livingroom-scene-vignette" aria-hidden="true"></span><span class="livingroom-lamp-glow" aria-hidden="true"></span>'+
        '<span class="livingroom-stars" aria-hidden="true">'+starHtml+'</span>'+
        '<div class="livingroom-clock" aria-label="此刻的时间"><span>此刻</span><time id="livingroom-clock" datetime="'+now.toISOString()+'">'+clock+'</time></div>'+
      '</section>'+
      '<div class="livingroom-copy">'+
        '<p class="livingroom-lead">寰宇里不止一个世界。这一条线上，有一间小小的客厅。</p>'+
        '<p>晚上十点以后，灯还亮着。有人在画桌边，有人在守着机器，还有一个刚下晚自习的，抱着书包侧袋里的糖，赖在沙发上不肯睡。</p>'+
        '<p class="livingroom-coda">这里不讲大道理，只过日子。</p>'+
      '</div>'+
      '<section class="livingroom-people" aria-label="客厅里的四个人">'+peopleHtml+'</section>'+
      '<footer class="livingroom-footer"><span>同处一片寰宇，仅此而已。</span><a class="livingroom-door" href="https://eternal.tailec172f.ts.net:6197/" target="_blank" rel="noopener">推门进去</a></footer>'+
    '</div>';
  }
  function updateLivingroomClock(){
    const el=document.getElementById('livingroom-clock'),wrap=document.querySelector('.livingroom-view');
    if(!el||!wrap)return;
    const now=new Date();
    el.textContent=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    el.dateTime=now.toISOString();
    wrap.classList.toggle('is-night',now.getHours()>=22||now.getHours()<5);
  }
  function startLivingroomClock(){stopLivingroomClock();updateLivingroomClock();livingroomTimer=setInterval(updateLivingroomClock,15000)}
  function stopLivingroomClock(){if(livingroomTimer){clearInterval(livingroomTimer);livingroomTimer=0}}
  function worldmapSvg(){return `<svg class="worldmap-svg" viewBox="0 0 1000 780" role="img" aria-label="本世界粗略地图">
    <defs>
      <radialGradient id="wmSea" cx="48%" cy="42%" r="62%"><stop offset="0" stop-color="#16394b"/><stop offset=".55" stop-color="#0b1e2e"/><stop offset="1" stop-color="#050b14"/></radialGradient>
      <radialGradient id="wmNorth" cx="36%" cy="27%" r="82%"><stop offset="0" stop-color="#c1d8e6"/><stop offset=".42" stop-color="#5f8faa"/><stop offset="1" stop-color="#1b3850"/></radialGradient>
      <radialGradient id="wmWest" cx="36%" cy="27%" r="82%"><stop offset="0" stop-color="#e8d2b2"/><stop offset=".42" stop-color="#ad8a68"/><stop offset="1" stop-color="#3f2e29"/></radialGradient>
      <radialGradient id="wmEast" cx="36%" cy="27%" r="82%"><stop offset="0" stop-color="#cfe6c1"/><stop offset=".42" stop-color="#74a580"/><stop offset="1" stop-color="#1f4236"/></radialGradient>
      <radialGradient id="wmSouth" cx="36%" cy="27%" r="82%"><stop offset="0" stop-color="#ecd6b2"/><stop offset=".42" stop-color="#b48a63"/><stop offset="1" stop-color="#402c28"/></radialGradient>
      <radialGradient id="wmCenter" cx="36%" cy="27%" r="82%"><stop offset="0" stop-color="#f4e3bc"/><stop offset=".42" stop-color="#c09a69"/><stop offset="1" stop-color="#4a3527"/></radialGradient>
    </defs>
    <g class="wm-region wm-sea-region" data-region="sea" aria-label="游离层">
      <circle class="wm-sea-disk" cx="500" cy="390" r="348" fill="url(#wmSea)"/>
      <circle class="wm-rim" cx="500" cy="390" r="348"/>
      <circle class="wm-rim inner" cx="500" cy="390" r="326"/>
      <text class="wm-sea-label" x="205" y="640">游离层</text>
      <text class="wm-sea-sub" x="205" y="660">未固定的源</text>
      <text class="wm-terrain" x="205" y="677">${esc(regions.sea.mapTerrain)}</text>
    </g>
    <g class="wm-region" data-region="north" aria-label="北域">
      <path class="wm-plate" d="M 420 120 C 470 70 580 66 632 120 C 668 158 660 238 616 282 C 574 320 510 318 462 296 C 412 272 380 222 390 174 C 395 152 404 134 420 120 Z" fill="url(#wmNorth)"/>
      <path class="wm-contour" d="M 430 190 C 470 150 540 132 600 150"/>
      <text class="wm-name" x="520" y="190">北域</text>
      <path class="wm-feature" d="M 420 262 C 440 246 462 248 478 262"/>
      <path class="wm-feature" d="M 456 284 C 478 266 502 268 520 284"/>
      <path class="wm-feature" d="M 560 262 C 582 246 606 248 624 262"/>
      <text class="wm-sub" x="520" y="212">本相 · 锚</text>
      <text class="wm-terrain" x="520" y="231">${esc(regions.north.mapTerrain)}</text>
    </g>
    <g class="wm-region" data-region="west" aria-label="西域">
      <path class="wm-plate" d="M 130 320 C 170 250 270 232 340 268 C 392 296 414 360 396 424 C 380 486 316 534 244 532 C 176 530 122 482 116 418 C 113 380 116 346 130 320 Z" fill="url(#wmWest)"/>
      <path class="wm-contour" d="M 170 380 C 210 350 280 350 340 390"/>
      <text class="wm-name" x="250" y="398">西域</text>
      <path class="wm-feature wm-water" d="M 150 348 C 174 336 196 340 216 348"/>
      <path class="wm-feature wm-water" d="M 280 468 C 306 456 330 460 352 468"/>
      <path class="wm-feature wm-water" d="M 140 452 C 164 440 188 444 210 452"/>
      <text class="wm-sub" x="250" y="420">法相 · 契约</text>
      <text class="wm-terrain" x="250" y="438">${esc(regions.west.mapTerrain)}</text>
    </g>
    <g class="wm-region" data-region="east" aria-label="东域">
      <path class="wm-plate" d="M 632 300 C 676 244 770 232 836 268 C 888 296 900 360 878 424 C 858 488 792 534 724 528 C 660 522 612 474 606 410 C 602 368 610 330 632 300 Z" fill="url(#wmEast)"/>
      <path class="wm-contour" d="M 680 360 C 720 330 790 336 846 380"/>
      <text class="wm-name" x="752" y="398">东域</text>
      <path class="wm-feature" d="M 630 350 l 18 -32 l 18 32"/>
      <path class="wm-feature" d="M 662 344 l 22 -38 l 22 38"/>
      <path class="wm-feature" d="M 830 382 l 18 -30 l 18 30"/>
      <g class="wm-feature wm-trees"><circle cx="650" cy="446" r="7"/><circle cx="668" cy="458" r="6"/><circle cx="820" cy="468" r="7"/></g>
      <text class="wm-sub" x="752" y="420">神相 · 同息</text>
      <text class="wm-terrain" x="752" y="438">${esc(regions.east.mapTerrain)}</text>
    </g>
    <g class="wm-region" data-region="south" aria-label="南域">
      <path class="wm-plate" d="M 430 500 C 470 462 560 452 620 490 C 668 520 690 578 664 632 C 640 682 576 700 512 692 C 448 684 396 640 386 584 C 380 548 396 520 430 500 Z" fill="url(#wmSouth)"/>
      <path class="wm-contour" d="M 450 590 C 500 560 570 566 620 604"/>
      <text class="wm-name" x="520" y="600">南域</text>
      <path class="wm-feature wm-water" d="M 416 530 C 470 510 520 516 560 528 C 600 540 634 530 664 512"/>
      <ellipse class="wm-feature wm-water" cx="438" cy="644" rx="18" ry="7"/>
      <text class="wm-sub" x="520" y="622">法相 · 正名</text>
      <text class="wm-terrain" x="520" y="640">${esc(regions.south.mapTerrain)}</text>
    </g>
    <g class="wm-region" data-region="center" aria-label="中央大陆">
      <path class="wm-plate" d="M 500 330 C 548 334 574 372 568 410 C 560 452 520 470 486 456 C 446 440 420 402 430 364 C 440 332 468 328 500 330 Z" fill="url(#wmCenter)"/>
      <path class="wm-feature" d="M 500 374 L 500 352"/>
      <path class="wm-feature" d="M 534 388 L 555 377"/>
      <path class="wm-feature" d="M 466 392 L 445 384"/>
      <path class="wm-feature" d="M 528 434 L 548 448"/>
      <path class="wm-feature" d="M 474 440 L 454 452"/>
      <text class="wm-name small" x="499" y="397">中央大陆</text>
      <text class="wm-sub" x="499" y="418">扎卡封印</text>
      <text class="wm-terrain" x="499" y="433">${esc(regions.center.mapTerrain)}</text>
    </g>
    <g class="wm-region wm-jian" data-region="jian" aria-label="稷安">
      <circle class="wm-jian-ring" cx="612" cy="545" r="11"/>
      <circle class="wm-jian-dot" cx="612" cy="545" r="4"/>
      <text class="wm-jian-label" x="630" y="551">稷安</text>
      <text class="wm-jian-sub" x="630" y="567">第一卷舞台</text>
      <text class="wm-terrain" x="630" y="581">${esc(regions.jian.mapTerrain)}</text>
    </g>
    <g class="wm-region wm-faded" data-region="fifth" aria-label="第五块板（待定）">
      <circle class="wm-ghost" cx="866" cy="648" r="22"/>
      <text class="wm-ghost-name" x="866" y="694">第五块板</text>
    </g>
  </svg>`
  }
  function worldmapView(){
    return '<section class="archive-screen worldmap-screen">'+
      screenTopbar('universe','我们的宇宙 <span>/</span> 本世界 · 环壤')+
      '<div class="worldmap-body"><div class="worldmap-head"><div class="eyebrow">WORLD MAP · 环壤</div><h1>本世界 <span>四块还没焊上的板</span></h1><p>一颗还没长完的球。人只住在它已经硬了的地方——四块陆壳围着中央大陆，缝隙里是游离层。四域所有外缘都处在侵蚀带里。<strong>已立档案的地方亮着边，可以点开。</strong></p></div>'+
      '<div class="worldmap-stage">'+worldmapSvg()+'</div>'+
      '<div class="worldmap-legend"><span><i class="wl-dot"></i>亮边＝已有设定，可点开</span><span><i class="wl-dash"></i>待长 / 待定</span></div>'+
      '<div class="worldmap-links"><button class="tiny-button" data-view="catalog">设定目录</button><button class="tiny-button" data-view="notes">我的补充</button><button class="tiny-button" data-planet="origin">源与寰宇档案</button><button class="tiny-button" data-planet="story">人物与故事档案</button><button class="tiny-button" data-open="'+chapterIndexByTitle('四域社会')+'">四域社会</button></div>'+
      '</div>'+
      '<div class="archive-disclaimer">地图只作粗略索引：四块陆壳、中央大陆与游离层的关系、四域地貌与成因均取自第五章；点开各域可看地貌原型｜未定点仍待长成。</div>'+
      '</section>';
  }
  function factionView(id){
    const f=factions[id]; if(!f)return '';
    const scope=f.scope||'宇宙';
    const ci=chapterIndexByTitle('寰宇');
    let texts=[];
    if(ci>=0){const sec=findTitleItems(data.chapters[ci].items,'寰宇里的势力');texts=collectTexts(sec).filter(t=>f.keys.some(k=>t.includes(k)))}
    return '<section class="archive-screen faction-screen">'+
      screenTopbar(scope==='寰宇'?'cosmos':'universe',(scope==='寰宇'?'寰宇势力':'宇宙势力')+' <span>/</span> '+esc(f.name))+
      '<div class="faction-body"><div class="faction-head"><span class="planet-glyph '+f.glyph+'" style="width:118px;height:118px"><i></i><b></b><em></em></span><div><div class="eyebrow">'+esc(f.kicker)+'</div><h1>'+esc(f.name)+'</h1><p>'+esc(f.subtitle)+'</p></div></div>'+
      '<p class="faction-lead">'+esc(f.desc)+'</p>'+
      (texts.length?'<div class="faction-excerpts">'+texts.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+
      '<div class="record-links">'+(ci>=0?'<button class="tiny-button" data-open="'+ci+'">'+esc(data.chapters[ci].title)+'</button>':'')+'<button class="tiny-button" data-view="catalog">设定目录</button></div>'+
      '</div>'+
      '<div class="archive-disclaimer">'+esc(scope)+'级势力用于支撑系列宇宙观，不亲自进入本书主线。</div>'+
      '</section>';
  }
  function regionView(id){
    const r=regions[id]; if(!r)return '';
    const ids=(r.chapters||[]).map(chapterIndexByTitle).filter(i=>i>=0);
    const arc=r.archive?spheres.find(x=>x.id===r.archive):null;
    const terr=terrainRow(r.name);
    const boundary=r.boundary?boundaryTexts():[];
    return '<section class="archive-screen region-screen">'+
      screenTopbar('world','本世界 <span>/</span> '+esc(r.name))+
      '<div class="region-body"><div class="region-head"><div class="eyebrow">'+esc(r.kicker)+'</div><h1>'+esc(r.name)+'</h1><p>'+esc(r.subtitle)+'</p></div>'+
      '<div class="region-desc">'+(r.desc||[]).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>'+
      (terr?'<div class="region-terrain"><div class="eyebrow">地貌 · 取自第五章「地貌原型」</div><dl><div><dt>地貌主体</dt><dd>'+esc(terr.body)+'</dd></div><div><dt>成因逻辑</dt><dd>'+esc(terr.cause)+'</dd></div></dl></div>':'')+
      (boundary.length?'<div class="region-terrain"><div class="eyebrow">边界与侵蚀 · 取自第五章</div><ul>'+boundary.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>':'')+
      '<div class="record-links">'+(arc?'<button class="tiny-button" data-planet="'+r.archive+'">进入档案星体：'+esc(arc.title)+'</button>':'')+ids.map(i=>'<button class="tiny-button" data-open="'+i+'">'+esc(data.chapters[i].title)+'</button>').join('')+'<button class="tiny-button" data-back-worldmap>← 返回本世界地图</button></div>'+
      '</div>'+
      '<div class="archive-disclaimer">此页只收已亮起的设定；更多地形与人文仍在待定。</div>'+
      '</section>';
  }
  function catalog(){return '<div class="catalog-header"><div><div class="eyebrow">INDEX</div><h1>设定目录</h1><p>按章节浏览总纲，也可用左侧搜索直接定位人物和概念。</p></div><div class="filter-row">'+[['all','全部'],['proposal','含提案'],['reference','原稿资料']].filter(([v])=>v!=='reference'||data.chapters.some(c=>c.status==='reference')).map(([v,l])=>'<button class="filter-chip '+(filter===v?'selected':'')+'" data-filter="'+v+'">'+l+'</button>').join('')+'</div></div><div class="catalog-grid">'+data.chapters.map(chapterCard).join('')+'</div>'}
  function renderItems(items,level=2){return (items||[]).map(item=>{if(item.items){const tag=item.level===3?'h3':'h2';return '<section class="section-block"><'+tag+'>'+esc(item.title)+' '+(item.title.includes('提案')?statusBadge('proposal'):'')+'</'+tag+'>'+renderItems(item.items,level+1)+'</section>'}if(item.type==='table')return '<table>'+item.rows.map((row,ri)=>'<tr>'+row.map(cell=>'<'+(ri===0?'th':'td')+'>'+esc(cell)+'</'+(ri===0?'th':'td')+'>').join('')+'</tr>').join('')+'</table>';const t=item.text||'',cls=/【提案】|（提案）|【待定】|待定：/.test(t)?' class="source-marker"':'';return '<p'+cls+'>'+esc(t)+'</p>'}).join('')}
  function chapterView(index){const ch=data.chapters[index];return '<div class="chapter-view-head"><div class="eyebrow">'+esc(ch.part.replace(/\s+/g,' '))+'</div><h1>'+esc(ch.title)+' '+statusBadge(ch.status)+'</h1><p>'+ch.items.filter(x=>x.items).length+' 个主题 · 来源 '+esc(data.version)+' 总纲</p><div class="chapter-tools"><button class="tiny-button" data-add-to="'+index+'">＋ 给本章加补充</button></div></div>'+renderItems(ch.items)}
 
function changelogStatus(e){return e.siteStatus==='draft'?'<span class="status status-proposal">设定稿待同步</span>':'<span class="status status-confirmed">已同步</span>'}
function changelogEvidence(e){const ev=e.evidence||{};if(ev.char_delta===undefined)return '回溯依据：'+esc(ev.file||'')+' · 段落 '+(ev.paras??'')+' · 字符 '+(ev.chars??'');const sign=n=>n>0?('+'+n):String(n);return '回溯依据：'+esc(ev.file||'')+' · 字符 '+sign(ev.char_delta)+' · 段落 '+sign(ev.para_delta)+' · 新增段 '+ev.insert_n+' · 删除段 '+ev.delete_n+' · 替换块 '+ev.replace_n}
function changelogFiltered(){const q=changelogQuery.trim().toLowerCase();return (changelogData.entries||[]).filter(e=>(changelogPhase==='all'||e.phase===changelogPhase)&&(!q||[e.version,e.date,e.title,e.phase,e.summary,...(e.tags||[]),...(e.changes||[])].join(' ').toLowerCase().includes(q))).slice().reverse()}
function changelogListHtml(){const list=changelogFiltered();if(!list.length)return '<div class="empty-state"><strong>没有匹配的更新记录</strong>换一个关键词，或切回全部阶段。</div>';return list.map(e=>'<article class="changelog-card"><div class="changelog-card-top"><div><span class="changelog-version">'+esc(e.version)+'</span><span class="changelog-date">'+esc(e.date)+'</span></div>'+changelogStatus(e)+'</div><h3>'+esc(e.title)+'</h3><p class="changelog-summary">'+esc(e.summary)+'</p><div class="changelog-tags">'+(e.tags||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><ul class="changelog-changes">'+(e.changes||[]).map(c=>'<li>'+esc(c)+'</li>').join('')+'</ul><div class="changelog-evidence">'+changelogEvidence(e)+'</div></article>').join('')}
function changelogView(){const phases=['all',...(changelogData.phases||[])];const labels={all:'全部'};return '<div class="changelog-header"><div><div class="eyebrow">CHANGELOG</div><h1>更新日志</h1><p>'+esc(changelogData.note||'')+'</p></div><div class="changelog-meta"><span>站内正文 '+(changelogData.siteVersion||data.version)+'</span><span>最新设定稿 '+(changelogData.latestDraft||'')+'</span></div></div><div class="changelog-tools"><label class="changelog-search"><span>⌕</span><input id="changelog-search" type="search" placeholder="搜索版本、概念、人物…" value="'+esc(changelogQuery)+'" autocomplete="off"></label><div class="filter-row">'+phases.map(p=>'<button class="filter-chip '+(changelogPhase===p?'selected':'')+'" data-changelog-phase="'+esc(p)+'">'+esc(labels[p]||p)+'</button>').join('')+'</div></div><div id="changelog-list" class="changelog-list">'+changelogListHtml()+'</div>'}
 function notesView(){return '<div class="notes-header"><div><div class="eyebrow">YOUR WORKSPACE</div><h1>我的补充</h1><p>先记录，再决定是否并入总纲。内容只存在本地浏览器，导出 JSON 可备份或分享给勘。</p></div><button class="primary-button" data-action="add">＋ 新增设定</button></div>'+(notes.length?'<div class="notes-list">'+notes.slice().reverse().map((n,ri)=>{const real=notes.length-1-ri;return '<article class="note-card"><div class="chapter-card-top"><span class="eyebrow">'+esc(n.chapterTitle||'个人补充')+'</span>'+statusBadge(n.status)+'</div><h3>'+esc(n.title)+'</h3><p>'+esc(n.body)+'</p><div class="note-card-foot"><span>'+esc(n.created||'刚刚保存')+'</span><div class="note-actions"><button class="tiny-button" data-edit-note="'+real+'">编辑</button><button class="tiny-button" data-delete-note="'+real+'">删除</button></div></div></article>'}).join('')+'</div>':'<div class="empty-state"><strong>还没有个人补充</strong>把未定的点子、角色细节和因果问题先放在这里。<br><br><button class="primary-button" data-action="add">＋ 写下第一条</button></div>')}
  function selectedGroup(){return activeSphere?(activeSphere.groups[Math.min(activePlanetTab,activeSphere.groups.length-1)]||activeSphere.groups[0]):null}
  function planetNoteList(chapterIndex){const matching=notes.map((n,i)=>({n:n,i:i})).filter(x=>x.n.chapterIndex===chapterIndex);if(!matching.length)return '<div class="archive-note-empty"><span>＋</span><div><strong>还没有这部分的网页补充</strong><small>可以先把未定想法记在这里；原稿内容不会被改动。</small></div></div>';return '<div class="archive-note-list">'+matching.map(({n,i})=>'<article class="archive-note"><div class="archive-note-top">'+statusBadge(n.status)+'<div><button data-edit-note="'+i+'">编辑</button><button data-delete-note="'+i+'">删除</button></div></div><h4>'+esc(n.title)+'</h4><p>'+esc(n.body)+'</p></article>').join('')+'</div>'}
  function planetView(){
    if(!activeSphere)return cosmosHome();
    const group=selectedGroup(),indices=group?group[1].filter(i=>data.chapters[i]):[];
    if(!indices.includes(activePlanetChapter))activePlanetChapter=indices[0]??null;
    const chapter=activePlanetChapter===null?null:data.chapters[activePlanetChapter];
    const preview=activeSphere.id==='world'?'一枚尚未闭合的世界。源在其中聚合，地表仍带着未完成的缺口。':activeSphere.description;
    const tabs=activeSphere.groups.map((g,i)=>'<button class="archive-tab '+(i===activePlanetTab?'active':'')+'" data-planet-tab="'+i+'">'+esc(g[0])+'<span>'+g[1].length+'</span></button>').join('');
    const chapterButtons=indices.map(i=>'<button class="'+(i===activePlanetChapter?'selected':'')+'" data-planet-chapter="'+i+'"><span>'+esc(data.chapters[i].title.replace(/^第[一二三四五六七八九十百0-9]+章\s*/,''))+'</span><small>'+esc(data.chapters[i].part.replace(/\s+/g,' '))+'</small></button>').join('');
    const content=chapter?'<div class="archive-content"><div class="archive-content-head"><div><div class="eyebrow">'+esc(chapter.part.replace(/\s+/g,' '))+'</div><h3>'+esc(chapter.title)+'</h3></div>'+statusBadge(chapter.status)+'</div><div class="archive-source">'+renderItems(chapter.items)+'</div><section class="local-additions"><div class="local-additions-head"><div><div class="eyebrow">LOCAL NOTES</div><h3>网页补充</h3><p>仅保存在当前浏览器，不会改写 Word 总纲。</p></div><button class="tiny-button" data-add-to="'+activePlanetChapter+'">＋ 添加</button></div>'+planetNoteList(activePlanetChapter)+'</section></div>':'<div class="empty-state">当前分类暂时没有章节内容。</div>';
    return '<section class="archive-screen '+activeSphere.tone+'-archive"><header class="archive-topbar"><button class="back-cosmos" data-back-cosmos><span>←</span> 返回寰宇</button><div class="archive-location"><i></i> 档案星体 <span>/</span> '+esc(activeSphere.title)+'</div><div class="archive-tools"><label class="archive-search"><span>⌕</span><input id="archive-search" type="search" placeholder="搜索档案…" autocomplete="off"></label><button data-view="notes">补充 <b>'+notes.length+'</b></button><button data-action="export">导出</button><button data-action="import">导入</button><button class="archive-plus" data-action="add">＋ 补充设定</button></div></header>'+
      '<div class="archive-split"><aside class="planet-profile"><div class="profile-stars"></div><div class="profile-label"><span class="profile-index">ARCHIVE OBJECT　·　'+esc(data.version)+'</span><span class="profile-dot"></span></div><div class="profile-orbit orbit-a"></div><div class="profile-orbit orbit-b"></div><div class="profile-orbit orbit-c"></div><div class="profile-planet-wrap"><div class="profile-planet '+activeSphere.tone+'"><i></i><b></b><em></em><span></span></div><div class="planet-fragment fragment-a"></div><div class="planet-fragment fragment-b"></div><div class="planet-fragment fragment-c"></div><div class="planet-mist mist-a"></div><div class="planet-mist mist-b"></div></div><div class="profile-copy"><div class="profile-kicker">'+esc(activeSphere.kicker)+'</div><h1>'+esc(activeSphere.title)+'</h1><p>'+esc(preview)+'</p><div class="profile-meta"><span>档案入口</span><span>可持续补充</span></div></div><div class="profile-foot"><span>WORLD ARCHIVE</span><span>01 — '+String(spheres.indexOf(activeSphere)+1).padStart(2,'0')+'</span></div></aside>'+
      '<div class="archive-dossier"><div class="dossier-heading"><div><div class="eyebrow">WORLD SETTINGS · ARCHIVE</div><h2>'+esc(activeSphere.title)+' <span>设定档案</span></h2><p>'+esc(activeSphere.subtitle)+'</p></div><button class="dossier-add" data-action="add">＋ 新增补充</button></div><nav class="archive-tabs">'+tabs+'</nav><div class="chapter-selector">'+chapterButtons+'</div>'+content+'<div class="dossier-footer"><span>原稿：'+esc(data.source)+'</span><span>补充可导出 JSON，与勘交换</span></div></div></div><div class="archive-disclaimer">档案星体是浏览入口的视觉化索引，不代表新增的世界内天体。</div></section>';
  }
  function render(){
    applyMode();stopLivingroomClock();
    if(view==='overview'){document.getElementById('breadcrumb-current').textContent='寰宇';root.innerHTML=singularityHome();drawCosmos(root.querySelector('.cosmos-canvas'));return}
    if(view==='universe'){document.getElementById('breadcrumb-current').textContent='我们的宇宙';root.innerHTML=universeHome();drawStarfield(root.querySelector('.cosmos-canvas'));return}
    if(view==='worldmap'){document.getElementById('breadcrumb-current').textContent='本世界';root.innerHTML=worldmapView();return}
    if(view==='faction'){document.getElementById('breadcrumb-current').textContent=(factions[activeFaction]||{}).name||'寰宇';root.innerHTML=factionView(activeFaction);return}
    if(view==='region'){document.getElementById('breadcrumb-current').textContent=(regions[activeRegion]||{}).name||'本世界';root.innerHTML=regionView(activeRegion);return}
    if(view==='planet'){document.getElementById('breadcrumb-current').textContent=activeSphere?activeSphere.title:'档案';root.innerHTML=planetView();return}
 if(view==='changelog'){document.getElementById('breadcrumb-current').textContent='更新日志';root.innerHTML=changelogView();return}
    if(view==='livingroom'){document.getElementById('breadcrumb-current').textContent='另一条线';const overviewLink=document.querySelector('.nav-link[data-view="overview"]');if(overviewLink)overviewLink.classList.add('active');root.innerHTML=livingroomView();startLivingroomClock();return}
    document.getElementById('breadcrumb-current').textContent=selectedChapter!==null?data.chapters[selectedChapter].title:(view==='catalog'?'设定目录':'我的补充');
    root.innerHTML=selectedChapter!==null?chapterView(selectedChapter):(view==='catalog'?catalog():notesView());
  }
  function openChapter(i){view='catalog';selectedChapter=i;activeSphere=null;document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.view==='catalog'));searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openPlanet(id){activeSphere=spheres.find(s=>s.id===id)||spheres[0];view='planet';selectedChapter=null;activePlanetTab=0;activePlanetChapter=activeSphere.groups[0][1][0]??null;document.querySelectorAll('.nav-link').forEach(b=>b.classList.remove('active'));searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openBody(id){if(id==='universe'){openUniverse();return}if(id==='world'){openWorldmap();return}if(id==='origin'){openPlanet('origin');return}openFaction(id)}
  function openUniverse(){view='universe';selectedChapter=null;activeSphere=null;activeFaction=null;activeRegion=null;document.querySelectorAll('.nav-link').forEach(b=>b.classList.remove('active'));searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openWorldmap(){view='worldmap';selectedChapter=null;activeSphere=null;activeFaction=null;activeRegion=null;document.querySelectorAll('.nav-link').forEach(b=>b.classList.remove('active'));searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openFaction(id){if(!factions[id])return;view='faction';activeFaction=id;activeSphere=null;activeRegion=null;searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openRegion(id){if(!regions[id])return;view='region';activeRegion=id;searchResults.hidden=true;applyMode();render();window.scrollTo(0,0)}
  function openModal(chapterIndex=null,note=null,index=null){
    const form=document.getElementById('note-form');form.reset();form.dataset.edit=index===null?'':'1';form.dataset.index=index??'';
    const select=document.getElementById('chapter-select');select.innerHTML='<option value="">个人补充</option>'+data.chapters.map((c,i)=>'<option value="'+i+'">'+esc(c.title)+'</option>').join('');
    if(chapterIndex===null&&view==='planet')chapterIndex=activePlanetChapter;if(chapterIndex!==null)select.value=String(chapterIndex);
    if(note){form.elements.title.value=note.title;form.elements.chapter.value=note.chapterIndex??'';form.elements.status.value=note.status;form.elements.body.value=note.body;document.getElementById('modal-title').textContent='编辑补充'}else document.getElementById('modal-title').textContent='新增一条设定';
    modal.hidden=false;form.elements.title.focus();
  }
  function editNote(i){openModal(null,notes[i],i)}
  function deleteNote(i){if(!confirm('删除这条网页补充？'))return;notes.splice(i,1);saveNotes();render()}
  function runSearch(value){
    const q=value.trim().toLowerCase();if(!q){searchResults.hidden=true;return}
    const matches=[];
    data.chapters.forEach((c,i)=>{const all=[c.title,...flatten(c.items)];for(const text of all){if(text.toLowerCase().includes(q)){matches.push({i:i,title:c.title,text:text.replace(/【提案】/g,'')});if(matches.filter(m=>m.i===i).length>=3)break}}});
    notes.forEach((n,i)=>{if((n.title+' '+n.body).toLowerCase().includes(q))matches.push({noteIndex:i,title:n.title,text:n.body})});
 (changelogData.entries||[]).forEach(e=>{const text=[e.summary,...(e.changes||[])].join(' ');if((e.version+' '+e.title+' '+text).toLowerCase().includes(q))matches.push({changelogVersion:e.version,title:'更新日志 '+e.version+' · '+e.title,text:text})});
    searchResults.hidden=false;searchResults.innerHTML='<h2>搜索结果 <span style="color:#a8b6c2;font-weight:400">'+matches.length+'</span></h2>'+(matches.length?matches.slice(0,50).map(m=>'<button class="search-hit" '+(m.changelogVersion!==undefined?'data-changelog-result="'+esc(m.changelogVersion)+'"':m.noteIndex!==undefined?'data-note-result="'+m.noteIndex+'"':'data-result="'+m.i+'"')+'><strong>'+esc(m.title)+'</strong><p>'+esc(m.text.slice(0,220))+'</p></button>').join(''):'<div class="empty-state"><strong>没有找到相关条目</strong>试试更短的词，或换一个说法。</div>');
  }
  function exportNotes(){const blob=new Blob([JSON.stringify({version:1,source:data.source,notes:notes},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='英魂传_网页补充.json';a.click();URL.revokeObjectURL(a.href)}
  function drawStarfield(canvas){
    if(cosmosFrame)cancelAnimationFrame(cosmosFrame);if(!canvas)return;
    const ctx=canvas.getContext('2d'),reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let w=0,h=0,stars=[];
    function resize(){const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);if(Math.round(rect.width*dpr)===canvas.width&&Math.round(rect.height*dpr)===canvas.height)return;w=rect.width;h=rect.height;canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);let seed=32891;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};stars=Array.from({length:Math.round(w*h/5200)},()=>({x:rand()*w,y:rand()*h,r:.35+rand()*1.35,a:.2+rand()*.68,phase:rand()*6.28,speed:.2+rand()*.8}))}
    function paint(now){
      resize();const t=now/1000;ctx.clearRect(0,0,w,h);ctx.fillStyle='#040914';ctx.fillRect(0,0,w,h);
      [[.22,.48,Math.max(w,h)*.62,'#25346c'],[.76,.34,Math.max(w,h)*.56,'#163e50'],[.55,.92,Math.max(w,h)*.62,'#3c214a']].forEach(([x,y,r,color])=>{const g=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,r);g.addColorStop(0,color+'55');g.addColorStop(.45,color+'21');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)});
      ctx.save();ctx.globalCompositeOperation='screen';stars.forEach(st=>{const tw=reduceMotion?st.a:st.a*(.63+.37*Math.sin(t*st.speed+st.phase));ctx.fillStyle='rgba(218,233,255,'+tw+')';ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fill()});
      [{x:.5,y:.53,period:13,phase:0,scale:.63},{x:.07,y:.85,period:19,phase:5,scale:.82},{x:.91,y:.18,period:27,phase:12,scale:.54}].forEach((wave,wi)=>{const max=Math.hypot(w,h)*wave.scale,cycle=((t+wave.phase)%wave.period)/wave.period;for(let j=0;j<2;j++){const progress=(cycle+j*.5)%1,radius=progress*max,alpha=(1-progress)*(.105-wi*.016);if(alpha<=.005)continue;ctx.beginPath();ctx.ellipse(wave.x*w,wave.y*h,radius,radius*.63,0,0,Math.PI*2);ctx.strokeStyle='rgba(142,199,229,'+alpha+')';ctx.lineWidth=1.2+(1-progress)*1.8;ctx.stroke()}});
      ctx.restore();if(!reduceMotion)cosmosFrame=requestAnimationFrame(paint);
    }
    paint(performance.now());
  }
  function drawCosmos(canvas){
    if(cosmosFrame)cancelAnimationFrame(cosmosFrame);if(!canvas)return;
    const ctx=canvas.getContext('2d'),reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w=0,h=0,stars=[],branches=[],mainSegs=[],hearts=[],cx=0,cy=0,nextSpawn=0;
    const MAX_BRANCHES=38,SEED_BRANCHES=28;

    function heartbeat(sec,period=1.9,phase=0){
      let ph=(sec+phase)/period;ph-=Math.floor(ph);
      const b=(c,wid)=>Math.exp(-Math.pow((ph-c)/wid,2));
      return Math.min(1,.95*b(.05,.03)+.6*b(.24,.034));
    }
    const rand=(a,b)=>a+Math.random()*(b-a);

    function makeBranch(t,initial){
      const segs=[];const maxDim=Math.max(w,h);
      const heartIndex=Math.floor(Math.random()*Math.max(1,hearts.length));
      const heart=hearts[heartIndex]||{x:cx,y:cy,size:1,hue:42,main:true};
      const rootHue=(heart.hue+rand(-18,18)+360)%360;
      const rootAng=Math.random()*Math.PI*2;
      const len=(.13+.19*Math.random())*maxDim*heart.size;
      const baseAlpha=.2+.26*Math.random();
      const grow=(x,y,a,l,hue,depth,alpha)=>{
        let px=x,py=y,pa=a;
        const hh=(hue+(depth?rand(-14,14):0))%360;
        for(let i=0;i<3;i++){
          pa+=(Math.random()-.5)*.42;
          const nx=px+Math.cos(pa)*l/3, ny=py+Math.sin(pa)*l/3;
          segs.push({x1:px,y1:py,x2:nx,y2:ny,hue:hh,alpha,width:Math.max(.6,2.2-depth*.45),dist:Math.hypot((px+nx)/2-cx,(py+ny)/2-cy)});
          px=nx;py=ny;
        }
        if(depth<2){
          for(let j=0;j<2;j++){
            grow(px,py,pa+(j===0?-1:1)*(.35+.3*Math.random()),l*(.5+.18*Math.random()),hue,depth+1,alpha*.7);
          }
        }
      };
      grow(heart.x,heart.y,rootAng,len,rootHue,0,baseAlpha);
      return {segs,hue:rootHue,heart:heartIndex,bright:heart.main?1:.68,freq:rand(.08,.55),phase:Math.random()*6.283,born:initial?t-rand(5,70):t,expire:t+(initial?rand(8,85):rand(25,90)),twinkle:rand(.4,1.3)};
    }

    function buildMain(){
      mainSegs=[];
      let seed=13579;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      const maxDim=Math.max(w,h);
      let ex=cx+maxDim*.16, ey=cy-maxDim*.18;
      const orb=document.querySelector('.archive-orb[data-body="universe"] .planet-glyph');
      if(orb){const c=canvas.getBoundingClientRect(), r=orb.getBoundingClientRect(); ex=r.left+r.width/2-c.left; ey=r.top+r.height/2-c.top;}
      const dx=ex-cx, dy=ey-cy, len=Math.hypot(dx,dy)||1;
      const ox=-dy/len, oy=dx/len;
      const pts=[]; const N=9;
      for(let n=0;n<=N;n++){
        const tt=n/N;
        const wob=Math.sin(tt*Math.PI*3)*Math.min(len*.07,28)*(1-tt*.45);
        pts.push({x:cx+dx*tt+ox*wob, y:cy+dy*tt+oy*wob});
      }
      for(let n=1;n<pts.length;n++){
        const midx=(pts[n-1].x+pts[n].x)/2, midy=(pts[n-1].y+pts[n].y)/2;
        mainSegs.push({x1:pts[n-1].x,y1:pts[n-1].y,x2:pts[n].x,y2:pts[n].y,dist:Math.hypot(midx-cx,midy-cy)});
        if(n%2===0 && n<pts.length-2){
          const a0=Math.atan2(pts[n].y-pts[n-1].y,pts[n].x-pts[n-1].x)+(n%4===0?1:-1)*.85;
          const tl=len*.13*(.55+.5*rnd());
          mainSegs.push({x1:pts[n].x,y1:pts[n].y,x2:pts[n].x+Math.cos(a0)*tl,y2:pts[n].y+Math.sin(a0)*tl,twig:true,dist:Math.hypot(pts[n].x-cx,pts[n].y-cy)});
        }
      }
    }

    function resize(t){
      const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      if(Math.round(rect.width*dpr)===canvas.width&&Math.round(rect.height*dpr)===canvas.height) return false;
      w=rect.width; h=rect.height;
      canvas.width=Math.max(1,Math.round(w*dpr)); canvas.height=Math.max(1,Math.round(h*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0);
      let seed=32891; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      stars=Array.from({length:Math.round(w*h/5200)},()=>({x:rnd()*w,y:rnd()*h,r:.35+rnd()*1.35,a:.2+rnd()*.68,phase:rnd()*6.28,speed:.2+rnd()*.8}));
      cx=w*.5; cy=h*.54;
      // 多心：几颗背景奇点与一颗主奇点；主奇点才连出“我们的宇宙”那条亮线。
      hearts=[
        {x:w*.19,y:h*.67,size:.6,period:2.7,phase:1.3,hue:205},
        {x:w*.83,y:h*.59,size:.54,period:3.3,phase:2.6,hue:286},
        {x:w*.7,y:h*.82,size:.46,period:2.4,phase:4.1,hue:171},
        {x:w*.27,y:h*.44,size:.4,period:3.8,phase:5.4,hue:330},
        {x:cx,y:cy,size:1,period:1.9,phase:0,hue:42,main:true}
      ];
      branches=[];
      for(let n=0;n<SEED_BRANCHES;n++) branches.push(makeBranch(t,true));
      nextSpawn=t+rand(.8,2.2);
      buildMain();
      return true;
    }

    function paint(now){
      const t=now/1000;
      resize(t);
      const maxDim=Math.max(w,h);
      // 生灭
      if(!reduceMotion){
        branches=branches.filter(b=>t<b.expire+2.6);
        if(t>nextSpawn){
          if(branches.length<MAX_BRANCHES) branches.push(makeBranch(t,false));
          nextSpawn=t+rand(.7,2.2);
        }
      }
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#040914';ctx.fillRect(0,0,w,h);
      [[.22,.48,maxDim*.62,'#25346c'],[.76,.34,maxDim*.56,'#163e50'],[.55,.92,maxDim*.62,'#3c214a']].forEach(([x,y,r,color])=>{const g=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,r);g.addColorStop(0,color+'55');g.addColorStop(.45,color+'21');g.addColorStop(1,color+'00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)});
      ctx.save();ctx.globalCompositeOperation='screen';
      stars.forEach(st=>{const tw=reduceMotion?st.a:st.a*(.63+.37*Math.sin(t*st.speed+st.phase));ctx.fillStyle='rgba(218,233,255,'+tw+')';ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fill()});

      // 位面线：逐条呼吸，亮度/频率/相位各不相同，生灭有渐入渐出
      branches.forEach(b=>{
        const env=Math.min(1,Math.max(0,(t-b.born)/1.8),Math.max(0,(b.expire+2.6-t)/2.6));
        if(env<=0)return;
        const p1=.5+.5*Math.sin(t*b.freq*6.283+b.phase);
        const p2=.5+.5*Math.sin(t*b.freq*13.3+b.phase*1.7);
        const p3=.5+.5*Math.sin(t*b.twinkle*9.1+b.phase*.6);
        const pulse=p1*.62+p2*.23+p3*.15;
        const mult=(.3+.7*pulse)*env;
        b.segs.forEach(sg=>{
          const al=Math.min(.95,sg.alpha*mult*(b.bright??.68));
          if(al<.012)return;
          ctx.strokeStyle='hsla('+sg.hue.toFixed(1)+',76%,'+(56+11*pulse).toFixed(1)+'%,'+al.toFixed(3)+')';
          ctx.lineWidth=sg.width*(.8+.55*pulse);
          ctx.beginPath();ctx.moveTo(sg.x1,sg.y1);ctx.lineTo(sg.x2,sg.y2);ctx.stroke();
        });
      });

      // 奇点群：每颗心各自跳动
      const mainHeart=hearts.find(h=>h.main)||hearts[hearts.length-1];
      hearts.forEach(heart=>{
        const hb=reduceMotion?.25:heartbeat(t,heart.period,heart.phase);
        const glowR=Math.min(w,h)*(heart.main?.085+.026*hb:(.065+.016*hb)*heart.size);
        const g2=ctx.createRadialGradient(heart.x,heart.y,0,heart.x,heart.y,glowR);
        if(heart.main){
          g2.addColorStop(0,'rgba(255,244,214,'+(.95+.05*hb).toFixed(3)+')');
          g2.addColorStop(.12,'rgba(255,226,170,'+(.45+.25*hb).toFixed(3)+')');
          g2.addColorStop(.42,'rgba(255,200,120,'+(.12+.08*hb).toFixed(3)+')');
          g2.addColorStop(1,'rgba(255,200,120,0)');
        }else{
          const hue=Math.round(heart.hue);
          g2.addColorStop(0,'hsla('+hue+',86%,90%,'+(.78+.2*hb).toFixed(3)+')');
          g2.addColorStop(.2,'hsla('+hue+',78%,70%,'+(.32+.22*hb).toFixed(3)+')');
          g2.addColorStop(.55,'hsla('+hue+',76%,58%,'+(.08+.07*hb).toFixed(3)+')');
          g2.addColorStop(1,'hsla('+hue+',76%,58%,0)');
        }
        ctx.fillStyle=g2;ctx.beginPath();ctx.arc(heart.x,heart.y,glowR,0,Math.PI*2);ctx.fill();
        const pr=(heart.main?(3.4+3*hb):(2.4+2.4*hb)*(0.7+0.5*heart.size));
        ctx.fillStyle=heart.main?'rgba(255,250,235,.95)':'hsla('+Math.round(heart.hue)+',90%,92%,.9)';
        ctx.beginPath();ctx.arc(heart.x,heart.y,pr,0,Math.PI*2);ctx.fill();
        const ringR=(heart.main?Math.min(w,h)*.028+10*hb:(Math.min(w,h)*.016+5*hb)*heart.size);
        ctx.strokeStyle=heart.main?'rgba(255,232,180,'+(.22+.34*hb).toFixed(3)+')':'hsla('+Math.round(heart.hue)+',82%,74%,'+(.16+.22*hb).toFixed(3)+')';
        ctx.lineWidth=1;ctx.beginPath();ctx.arc(heart.x,heart.y,ringR,0,Math.PI*2);ctx.stroke();
        if(heart.main){
          ctx.fillStyle='rgba(255,236,196,.72)';ctx.font='11px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.fillText('奇点群',heart.x,heart.y+44);
        }
      });

      // 亮着的那一条：我们的宇宙
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
      const mp=.55+.45*Math.sin(t*.9+1.2);
      const pulseMain=reduceMotion?.4:Math.min(1,mp*.6+heartbeat(t,mainHeart.period,mainHeart.phase)*.5);
      mainSegs.forEach(sg=>{
        if(sg.twig){
          ctx.strokeStyle='rgba(255,223,150,'+(.26+.42*pulseMain).toFixed(3)+')';ctx.lineWidth=1+.6*pulseMain;
          ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(sg.x1,sg.y1);ctx.lineTo(sg.x2,sg.y2);ctx.stroke();
        }else{
          ctx.strokeStyle='rgba(255,236,186,'+(.55+.43*pulseMain).toFixed(3)+')';ctx.lineWidth=2.2+1.6*pulseMain;
          ctx.shadowColor='rgba(255,214,130,'+(.4+.55*pulseMain).toFixed(3)+')';ctx.shadowBlur=8+14*pulseMain;
          ctx.beginPath();ctx.moveTo(sg.x1,sg.y1);ctx.lineTo(sg.x2,sg.y2);ctx.stroke();
        }
      });
      ctx.restore();
      ctx.restore();
      if(!reduceMotion)cosmosFrame=requestAnimationFrame(paint);
    }
    paint(performance.now());
  }
  document.getElementById('note-form').addEventListener('submit',e=>{
    e.preventDefault();const f=e.currentTarget,ci=f.elements.chapter.value,item={title:f.elements.title.value.trim(),chapterIndex:ci===''?null:Number(ci),chapterTitle:ci===''?'个人补充':data.chapters[Number(ci)].title,status:f.elements.status.value,body:f.elements.body.value.trim(),created:new Date().toLocaleDateString('zh-CN')};
    if(f.dataset.edit)notes[Number(f.dataset.index)]={...notes[Number(f.dataset.index)],...item};else notes.push(item);saveNotes();modal.hidden=true;render();
  });
  document.getElementById('close-modal').onclick=()=>modal.hidden=true;modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.hidden=true;if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();document.querySelector('.cosmos-mode #cosmos-search, .planet-mode #archive-search, .sidebar #search')?.focus()}});
  document.querySelectorAll('.nav-link').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  document.addEventListener('input',e=>{if(e.target.id==='changelog-search'){changelogQuery=e.target.value;const list=document.getElementById('changelog-list');if(list)list.innerHTML=changelogListHtml();return}if(e.target.matches('#search,#cosmos-search,#archive-search'))runSearch(e.target.value)});
  document.addEventListener('click',e=>{
    const target=e.target.closest('button,a,[data-region],[data-open]');if(!target)return;
    if(target.dataset.view){e.preventDefault();setView(target.dataset.view);return}
    if(target.hasAttribute('data-back-cosmos')){setView('overview');return}
    if(target.hasAttribute('data-back-universe')){setView('universe');return}
    if(target.hasAttribute('data-back-worldmap')){setView('worldmap');return}
    if(target.dataset.body){openBody(target.dataset.body);return}
    if(target.dataset.region){openRegion(target.dataset.region);return}
    if(target.dataset.planet){openPlanet(target.dataset.planet);return}
    if(target.dataset.planetTab!==undefined){activePlanetTab=Number(target.dataset.planetTab);activePlanetChapter=selectedGroup()[1][0]??null;render();return}
    if(target.dataset.planetChapter!==undefined){activePlanetChapter=Number(target.dataset.planetChapter);render();return}
    if(target.dataset.open!==undefined){openChapter(Number(target.dataset.open));return}
    if(target.dataset.addTo!==undefined){openModal(Number(target.dataset.addTo));return}
    if(target.dataset.action==='add'){openModal(view==='planet'?activePlanetChapter:null);return}
    if(target.dataset.action==='export'){exportNotes();return}
    if(target.dataset.action==='import'){document.getElementById('import-file').click();return}
    if(target.dataset.editNote!==undefined){editNote(Number(target.dataset.editNote));return}
    if(target.dataset.deleteNote!==undefined){deleteNote(Number(target.dataset.deleteNote));return}
    if(target.dataset.noteResult!==undefined){const i=Number(target.dataset.noteResult);setView('notes');editNote(i);return}
    if(target.dataset.result!==undefined){openChapter(Number(target.dataset.result));return}
    if(target.dataset.changelogPhase){changelogPhase=target.dataset.changelogPhase;render();return}
 if(target.dataset.changelogResult!==undefined){changelogPhase='all';changelogQuery=target.dataset.changelogResult;setView('changelog');return}
 if(target.dataset.filter){filter=target.dataset.filter;render();return}
  });
  document.getElementById('import-file').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const obj=JSON.parse(await file.text());if(!Array.isArray(obj.notes))throw Error();notes=[...notes,...obj.notes];saveNotes();render();alert('补充已导入。')}catch{alert('文件格式不正确，请选择本网页导出的 JSON。')}e.target.value=''};
  function applyHash(){
    const h=location.hash.replace('#','');
    if(!h)return false;
    const parts=h.split(':');
    if(parts[0]==='universe'){view='universe';render();return true}
    if(parts[0]==='worldmap'){view='worldmap';render();return true}
    if(parts[0]==='region'&&regions[parts[1]]){view='region';activeRegion=parts[1];render();return true}
    if(parts[0]==='faction'&&factions[parts[1]]){view='faction';activeFaction=parts[1];render();return true}
    if(parts[0]==='planet'&&spheres.find(x=>x.id===parts[1])){openPlanet(parts[1]);return true}
    if(parts[0]==='chapter'){openChapter(Number(parts[1]));return true}
    if(parts[0]==='catalog'){setView('catalog');return true}
    if(parts[0]==='notes'){setView('notes');return true}
 if(parts[0]==='changelog'){setView('changelog');return true}
    if(parts[0]==='livingroom'){setView('livingroom');return true}
    return false;
  }
  document.getElementById('source-version').textContent=data.version+' · '+data.chapters.length+' 章';document.getElementById('footer-source').textContent=data.source;refreshCounts();chapterNav();if(!applyHash())render();
})();
