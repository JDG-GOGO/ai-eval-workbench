'use strict';
const $=s=>document.querySelector(s), uid=()=>crypto.randomUUID().replaceAll('-','').slice(0,16);
const paths={
 target:'M22 12a10 10 0 1 1-10-10 10 10 0 0 1 10 10 M18 12a6 6 0 1 1-6-6 6 6 0 0 1 6 6 M14 12a2 2 0 1 1-2-2 2 2 0 0 1 2 2',
 products:'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
 dims:'m2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
 runs:'M8 4H5v17h14V4h-3 M9 2h6v4H9z M8 13l3 3 5-6',
 report:'M5 3h10l4 4v14H5z M9 16v-3 M12 16V9 M15 16v-5',
 team:'M3 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M16 4a3.5 3.5 0 0 1 0 7 M18 14q4 1 4 6',
 save:'M8 18H6A5 5 0 0 1 6 8a7 7 0 0 1 13 1 5 5 0 0 1-1 9h-2 M9 14l2.5 2.5L16 12',
 light:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9z M10 22h4',
 folder:'M2 6V4h7l3 3h10v13H2z M2 10h20',
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 flask:'M9 3h6 M10 3v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3 M8 14h8',
 tick:'m5 12 4 4L19 6', adjust:'M3 6h9m4 0h5M3 17h3m4 0h11M12 3h4v6h-4zM6 14h4v6H6z',
 rocket:'M8 13Q10 3 21 3q0 11-10 13zM8 10H5l-3 4h5m7 2v3l-4 3v-5M6 17l-3 4 M16 8h.1',
 check:'M4 5h16v14H4z M8 12l3 3 5-6'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const esc=x=>String(x??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
const steps=['明确目标','选择竞品','评测维度','执行评测','生成报告'],titles=['明确评测目标','选择对比产品','定义评测维度','记录同题对测','小组评测报告'],icons=['target','products','dims','runs','report'];
const purposes=['工具选型','功能优化','上线评估','竞品分析'], kinds=['直接竞品','间接竞品','潜在竞品'], pass=['可用','不可用'], grade=['高','中','低'],gsb=['G · A 更好','S · 相当','B · B 更好'];
const tips=[
 ['怎样定义好目标？','先想清楚谁在什么场景下使用产品。拿掉产品名称后，用户最终想完成哪件事？','会议纪要助手','散会后，负责人要把任务直接分给同事。可以用实际采用 AI 纪要的会议场次占比衡量效果。'],
 ['谁能替代它？','假如今天用不了这款产品，用户会换谁来完成同一件事？','选择对比对象','可以比较两款会议助手，也可以对比录音转写加人工整理。后一种要计入人工操作时间。'],
 ['场景和维度怎么分？','场景决定出什么题，维度决定怎么判。尽量写出可观察的高、中、低三档标准。','示例 · 分工准确性','高为所有分工正确，中为遗漏次要说明，低为错派负责人或编造截止时间。'],
 ['先判可用，再比优劣','两款产品使用相同输入、附件和可比权限。先单独判断是否可用，再做 GSB 比较。','复测也要留证据','同一题复测时另建一条记录，区分轮次。两款都不可用时，仍可以判断哪款更接近要求。'],
 ['如何汇报结论？','先写建议和适用范围，再用数据和典型案例解释理由。','注意统计口径','只统计完成双侧判定与胜负比较的记录。重复运行分别计数，线下可用率不能代表真实用户采用率。']
];
const params=new URLSearchParams(location.hash.slice(1)),key=params.get('group'),team=!!key,test=params.get('test')==='1';
const endpoint='https://eval-notes-sync-jdg.glacialbarge8.chatgpt.site/sync';
const blank=()=>({purpose:purposes[0],pA:'1',pB:'1','pB.kind':kinds[0],d1:'1',c1:'1','c1.vs':'pB'});
const sample={...blank(),title:'AI 会议纪要助手对测（示例）',user:'项目负责人',scene:'项目例会结束后',need:'分清谁负责、交给谁、何时交',goal:'无需修改即可发到群里分工',metric:'每周实际采用 AI 纪要的会议数 ÷ 需要纪要的会议数',
 'pA.name':'纪要助手甲','pB.name':'纪要助手乙','pB.why':'同样支持会议转写和任务提取','pA.flow':'上传录音，生成纪要后分发','pB.flow':'录音转写后生成待办','d1.name':'分工准确性','d1.rule':'高：负责人和期限正确。中：次要信息遗漏。低：负责人或日期错误。','d1.pA':'支持','d1.pB':'支持',
 'c1.task':'M01 · 改口分工','c1.query':'小李写报告，改一下，小王写，小李验收。周四改到周五 17 点前。请提取待办。','c1.ideal':'小王周五 17 点前交给小李验收','c1.a':'小王周五 17 点前交小李验收','c1.b':'小李周四交给小王','c1.pa':pass[0],'c1.pb':pass[1],'c1.win':gsb[0],'c1.d1a':'高','c1.d1b':'低','c1.tag':'未识别改口','c1.note':'乙沿用了已撤回的分工。','decision':'模拟结果仅供练习。甲在这一题可用，还需要更多会议样本。','plan':'增加多次改口、仅改时间和日期未定的复测题。'};
let mem={},storeOK=true;
function read(k,f){try{return JSON.parse(localStorage.getItem('eval3:'+k))??f}catch{return mem[k]??f}}
function put(k,v){mem[k]=v;try{localStorage.setItem('eval3:'+k,JSON.stringify(v))}catch{storeOK=false}}
let doc=read('current','main'),list=read('list',['main']),author=read('author',''),step=0,ready=!team,busy=false,offline=false;
const localKey=()=>team?'team'+key.slice(-16)+test:doc;
let {data:d,base,rev,by,stamp}=read(localKey(),{data:blank(),base:blank(),rev:0});
let dirty=false;
function ids(type,obj=d){return Object.keys(obj).filter(k=>new RegExp('^'+type+'(?:A|B|1|[a-f0-9]{16}).test(k)&&obj[k]==='1')}
function status(){
 let m=$('#saved');m.className=!storeOK||offline?'warn':'';
 m.innerHTML= !storeOK?'本机保存失败':offline?'同步失败':!team?icon('save')+'已存本机':busy?'正在提交':!ready?'正在连接':dirty?'草稿待提交':icon('save')+'已同步';
}
function save(){
 dirty=team&&[...new Set([...Object.keys(base),...Object.keys(d)])].some(k=>d[k]!==base[k]);
 put(localKey(),{data:d,base,rev,by,stamp});status();
 const el=$('#submit');if(el)el.disabled=busy||!ready||!dirty;
}
let timer;
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4000)}
const btn=(act,text,cls='line',id='')=>'<button data-act="'+act+'" data-id="'+esc(id)+'" class="'+cls+'">'+text+'</button>';
function field(k,label,ph='',type='text',full=false){
 const val=d[k]||'',attrs=' data-key="'+k+'"';
 return '<label class="'+(full?'full':'')+'">'+esc(label)+(Array.isArray(type)?'<select'+attrs+'><option value="">请选择</option>'+type.map(t=>{const [v,s]=Array.isArray(t)?t:[t,t];return '<option value="'+esc(v)+'" '+(v===val?'selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select>':type==='area'?'<textarea rows="2"'+attrs+' placeholder="'+esc(ph)+'">'+esc(val)+'</textarea>':'<input'+attrs+' placeholder="'+esc(ph)+'" value="'+esc(val)+'">')+'</label>'
}
const wide=(k,l,p,t)=>field(k,l,p,t,true),area=(k,l,p)=>wide(k,l,p,'area');
function box(head,id,content,remove=true){return '<section class="box"><div class="sectiontop"><h3>'+esc(head)+'</h3>'+(remove?btn('remove','移除','plain danger',id):'')+'</div><div class="fields">'+content+'</div></section>'}
function goals(){return '<div class="fields">'+wide('title','评测项目名称','例如，AI 会议纪要助手横向评测')+'<div class="full"><span class="legend">评测目的</span><div class="choices">'+purposes.map((p,i)=>btn('purpose',icon(['products','adjust','rocket','report'][i])+p,d.purpose===p?'on':'',p)).join('')+'</div></div>'+field('user','目标用户','谁会使用这款产品？')+field('scene','使用场景','用户在什么时候使用？')+field('need','核心需求','用户想解决什么问题？','area')+field('goal','理想结果','怎样才算把事情办好？','area')+wide('metric','北极星指标','用一个可量化的指标衡量用户获得的价值')+'</div>'}
const prodName=p=>d[p+'.name']||(p==='pA'?'主评产品':'竞品 '+ids('p').indexOf(p));
function products(){return ids('p').map((p,i)=>box(i?'对比产品 B'+(i>1?i:''):'主评产品 A',p,field(p+'.name','产品名称','填写产品名')+field(p+'.version','版本与测试条件','版本、模式、日期、权限')+(i?field(p+'.kind','竞品类型','',kinds)+field(p+'.why','入选理由','哪些任务可以替代？'):'')+area(p+'.flow','核心功能与操作流程','记录从输入到交付的关键步骤'),i>1)).join('')+btn('add','＋ 添加竞品','tint','p')}
function dimensions(){return area('scenes','测试场景','每行一个场景，例如多人发言、临时改口、时间待定')+ids('d').map((k,i)=>box('维度 '+(i+1),k,wide(k+'.name','维度或功能','例如，分工准确性')+area(k+'.rule','评分标准','高、中、低分别满足什么条件？哪些错误不可接受？')+ids('p').map(p=>field(k+'.'+p,prodName(p)+' · 支持情况','',['支持','部分支持','不支持','未验证'])).join(''),i>0)).join('')+btn('add','＋ 添加维度','tint','d')}
function runs(){return ids('c').map((k,i)=>{
 let vs=d[k+'.vs']||'pB',A=prodName('pA'),B=prodName(vs);
 return box('对测记录 '+(i+1),k,field(k+'.task','题号、场景与轮次','M01 · 改口 · 第 1 轮')+field(k+'.vs','对比产品 B','',ids('p').slice(1).map(p=>[p,prodName(p)]))+area(k+'.query','原始输入或任务','粘贴给两款产品的相同指令')+wide(k+'.ideal','理想结果与通过条件','哪些条件必须满足？')+field(k+'.a','A · '+A,'实际输出、耗时或链接','area')+field(k+'.b','B · '+B,'实际输出、耗时或链接','area')+ids('d').map((m,j)=>['a','b'].map(x=>field(k+'.'+m+x,x.toUpperCase()+' · '+(d[m+'.name']||'维度 '+(j+1)),'',grade)).join('')).join('')+field(k+'.pa','A 是否可用','',pass)+field(k+'.pb','B 是否可用','',pass)+field(k+'.win','相对判断（A 对 B）','',gsb)+field(k+'.tag','问题标签','指令遗漏、事实错误等')+area(k+'.note','判定依据','标明具体偏差以及对用户的影响')+(team?attachments(k):''))}).join('')+btn('add','＋ 新增对测','tint','c')}
function attachments(k){return '<div class="full"><div class="tools">'+btn('upload','＋ 上传证据','line',k)+'<small>图片、PDF 或 TXT，单个不超过 5 MB</small></div>'+Object.keys(d).filter(f=>f.startsWith(k+'.file')&&d[f]).map(f=>'<div class="row">'+btn('download',icon('download')+esc(d[f]),'plain file',f)+btn('unlink','移除','plain danger',f)+'</div>').join('')+'</div>'}
const done=k=>d[k+'.task']?.trim()&&pass.includes(d[k+'.pa'])&&pass.includes(d[k+'.pb'])&&gsb.includes(d[k+'.win']);
function report(){
 const rows=ids('c').filter(done),f=(k)=>d[k]||'待填写', parts=[];
 function line(h,body){parts.push([h,body])}
 line(d.title||'AI 产品评测报告', ['评测目的','目标用户','场景','需求','理想结果','核心指标'].map((x,i)=>x+'　'+f(['purpose','user','scene','need','goal','metric'][i])).join('\n'));
 line('结论与建议',f('decision')+'\n后续复测　'+f('plan'));
 line('产品与测试条件',ids('p').map(p=>[prodName(p),d[p+'.version'],d[p+'.kind'],d[p+'.why'],d[p+'.flow']].filter(Boolean).join(' · ')).join('\n'));
 line('场景与功能矩阵',f('scenes')+'\n'+ids('d').map(m=>f(m+'.name')+'　'+f(m+'.rule')+'\n'+ids('p').map(p=>prodName(p)+'　'+(d[m+'.'+p]||'未验证')).join(' / ')).join('\n'));
 line('对测统计', '已完成 '+rows.length+' 次，未完成 '+(ids('c').length-rows.length)+' 次。按运行次数统计。\n'+ids('p').slice(1).map(p=>{
 const set=rows.filter(k=>d[k+'.vs']===p),n=set.length;
 const rate=x=>(set.filter(k=>d[k+'.p'+x]===pass[0]).length/n*100).toFixed(1)+'%';
 return prodName('pA')+' 对 '+prodName(p)+'　'+(n?'共 '+n+' 次，A 胜 / 平 / B 胜为 '+gsb.map(v=>set.filter(k=>d[k+'.win']===v).length).join(' / ')+'。可用率 A '+rate('a')+'，B '+rate('b'):'暂无完整对测');
 }).join('\n'));
 ids('c').forEach((k,i)=>line((i+1)+'. '+f(k+'.task')+(done(k)?'':'（未完成）'),['任务　'+f(k+'.query'),'标准　'+f(k+'.ideal'),'A '+prodName('pA')+'（'+f(k+'.pa')+'）　'+f(k+'.a'),'B '+prodName(d[k+'.vs'])+'（'+f(k+'.pb')+'）　'+f(k+'.b'),...ids('d').map(m=>f(m+'.name')+'　A '+f(k+'.'+m+'a')+' / B '+f(k+'.'+m+'b')),'判断　'+f(k+'.win')+'　'+(d[k+'.tag']||''),'证据　'+f(k+'.note'),...Object.keys(d).filter(x=>x.startsWith(k+'.file')&&d[x]).map(x=>'附件　'+d[x])].join('\n')));
 return parts;
}
function reportHTML(){return report().map(([a,b])=>'<h3>'+esc(a)+'</h3><p>'+esc(b)+'</p>').join('')}
function results(){const rows=ids('c').filter(done);return '<div class="stats">'+['完整对测','A 胜','平局','B 胜'].map((x,i)=>'<div><strong>'+(i?rows.filter(k=>d[k+'.win']===gsb[i-1]).length:rows.length)+'</strong>'+x+'</div>').join('')+'</div><p class="hint">填写题号、双方可用性和相对判断后计入统计。</p><div class="fields box">'+area('decision','核心结论与建议','推荐哪个产品？适用范围与风险是什么？')+area('plan','优先改进与复测','记录后续行动和验收条件')+'</div><div class="tools">'+btn('md','导出 Markdown','primary')+btn('print','打印 / 存为 PDF')+'</div><div class="report">'+reportHTML()+'</div>'}
function render(){
 const t=tips[step];
 $('#projects').innerHTML=icon(team?'team':'folder')+'<span>'+(team?'小组协作':'我的项目')+'</span>';
 $('#backup').innerHTML=icon('download')+'<span class="wide">导出与备份</span>';$('#backup').ariaLabel='导出与备份';$('#projects').ariaLabel=team?'小组协作':'我的项目';
 $('#demo').innerHTML=team?icon('team')+'分享链接':icon('flask')+'体验示例';
 $('#privacy').innerHTML=icon('lock')+(team?'持链接者可查看和编辑，提交后共享。':'草稿仅保存在当前浏览器。');
 $('#fresh').textContent=team?'个人工作台':'＋ 新建评测';
 $('nav').innerHTML=steps.map((x,i)=>(i?'<i></i>':'')+btn('step','<b>'+(i<step?icon('tick'):i+1)+'</b>'+x,step===i?'active':i<step?'done':'',i)).join('');
 $('nav .active').setAttribute('aria-current','step');
 $('#work').innerHTML=(team&&!ready?'<div class="notice">正在读取小组评测。'+btn('poll','重新连接')+'</div>':'')+
 '<div class="layout"><section class="card"><div class="heading"><span>'+icon(icons[step])+'</span><h2>'+(step===4&&!team?'评测报告':titles[step])+'</h2><small>步骤 '+(step+1)+' / 5</small></div><div id="form" '+(team&&!ready?'inert':'')+'>'+[goals,products,dimensions,runs,results][step]()+'</div>'+
 '<div class="actions">'+(step?btn('step','上一步','line',step-1):'<span class="hint">'+(team?'提交后全组可见':'可随时返回修改')+'</span>')+'<div class="tools">'+(team?'<button class="line" id="submit" data-act="submit">提交小组</button>':'')+(step<4?btn('step','下一步 · '+steps[step+1],'primary',step+1):btn('md','导出报告','primary'))+'</div></div></section>'+
 '<div class="side">'+(team?'<section class="activity"><h3>'+icon('team')+'小组协作</h3><p class="hint">'+(rev?'版本 '+rev+' · '+esc(by)+' 提交<br>'+new Date(stamp).toLocaleString():'还没有人提交')+'</p><label>我的署名<input id="author" maxlength="30" placeholder="输入姓名或昵称" value="'+esc(author)+'"></label><button class="primary" data-act="submit">提交小组</button><div class="tools">'+btn('history','查看历史版本','tint')+'</div></section>':'')+
 '<aside>'+(step===0?'<img alt="" src="target.svg">':'')+'<h3>'+icon('light')+t[0]+'</h3><p>'+t[1]+'</p><div class="example"><b>'+t[2]+'</b><p>'+t[3]+'</p></div></aside></div></div>';
 save();
}
const dialog=$('dialog');
function modal(title,html){$('#modal').innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','关闭','plain')+'</div>'+html;if(!dialog.open)dialog.showModal()}
function go(i){step=i;render();scrollTo(0,0)}
function openDoc(id,values){if(!list.includes(id)){list.push(id);put('list',list)}doc=id;put('current',id);d=values||read(id,{}).data||blank();dialog.close();go(0)}
function output(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportFile(md){const t=md?report().map(([h,c],i)=>(i?'## ':'# ')+h+'\n\n'+c).join('\n\n'):JSON.stringify(d,null,2);output(new Blob([t],{type:'text/plain;charset=utf-8'}),(d.title||'产品评测').slice(0,60)+(md?'.md':'.json'));dialog.close()}
function valid(x){return x&&typeof x==='object'&&x.pA==='1'&&x.pB==='1'&&Object.entries(x).every(([k,v])=>/^[a-zA-Z][a-zA-Z0-9.-]{0,110}$/.test(k)&&typeof v==='string')}
document.addEventListener('input',e=>{
 const k=e.target.dataset.key;
 if(k){d[k]=e.target.value;save();if(step===4&&$('.report'))$('.report').innerHTML=reportHTML()}
 if(e.target.id==='author'){author=e.target.value;put('author',author)}
});
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{const data=JSON.parse(await file.text());if(!valid(data))throw Error();openDoc(uid(),data)}catch{alert('请导入从工作台导出的 JSON 备份。')}e.target.value='';
};
async function api(payload){
 const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({...payload,key,test}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)});
 if(payload.op==='file'&&res.ok)return res.blob();
 const x=await res.json();if(!res.ok&&!x.conflict)throw Error(x.error||'同步请求失败');return x
}
function applyRemote(x,values){base=x.data||blank();d={...values};rev=x.rev;by=x.author;stamp=x.stamp;ready=true;offline=false;render()}
let reading=false;
async function poll(manual=false){
 if(!team||busy||reading||dialog.open)return;
 reading=true;const from=rev;
 try{const x=await api({op:'get',rev:from});if(rev!==from||busy)return;
 offline=false;
 if(x.unchanged||x.rev===rev){if(!ready){ready=true;render()}else status();if(manual)toast('已连接小组');return}
 if(x.data&&!valid(x.data))throw Error('无法识别小组数据');
 if(dirty||document.activeElement?.dataset.key||document.activeElement?.id==='author'||dialog.open){
 if(!ready){ready=true;render()}
 $('#saved').textContent='小组有更新';return}
 applyRemote(x,x.data||blank());toast('已更新至小组版本 '+rev);
 }catch(e){offline=true;status();if(manual||!ready)toast('同步失败，请检查网络及链接后重试')}finally{reading=false}
}
function fieldTitle(k){return [...document.querySelectorAll('[data-key]')].find(el=>el.dataset.key===k)?.parentNode.firstChild.textContent||k}
async function submit(){
 if(!ready||busy)return;if(!dirty)return toast('没有待提交的修改');
 if(!author.trim()){modal('填写你的署名','<input id="name" maxlength="30" placeholder="姓名或昵称">'+btn('named','确认并提交','primary'));return}
 busy=true;status();
 try{
  const x=await api({op:'get',rev});
  if(!x.unchanged&&x.rev!==rev){
   const merged={...x.data},conflicts=[];
   for(const k of new Set([...Object.keys(d),...Object.keys(base)])){
    if(d[k]===base[k])continue;
    if(x.data[k]!==base[k]&&d[k]!==x.data[k])conflicts.push(k);
    if(d[k]===undefined)delete merged[k];else merged[k]=d[k]
   }
   if(conflicts.length){
    modal('同一项有不同修改','<p>请选择要保留的内容。未冲突的修改会自动合并。</p>'+conflicts.map((k,i)=>'<h3>'+esc(fieldTitle(k))+'</h3><p class="clip">小组　'+esc(x.data[k]||'（空）')+'\n我的　'+esc(d[k]||'（空）')+'</p><select id="conf'+i+'"><option value="group">保留小组内容</option><option value="mine">保留我的内容</option></select>').join('')+'<div class="actions"><button class="primary" id="merge">合并到草稿</button></div>');
    $('#merge').onclick=()=>{conflicts.forEach((k,i)=>{if($('#conf'+i).value==='group'){if(k in x.data)merged[k]=x.data[k];else delete merged[k]}});applyRemote(x,merged);dialog.close();toast('已合并，请核对后提交')};return
   }
   applyRemote(x,merged);
  }
  const sent={...d},y=await api({op:'save',rev,data:sent,author});
  if(y.conflict)return toast('刚刚出现新版本，请再次提交以合并');
  applyRemote({...y,author,data:sent},d);toast('已提交版本 '+rev+'，组员可查看');
 }catch(e){offline=true;toast('未提交，草稿已保留。'+e.message)}finally{busy=false;save()}
}
async function upload(k){
 const input=document.createElement('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.pdf,.txt';
 input.onchange=async()=>{
 const f=input.files[0];if(!f)return;if(f.size>5*1024*1024||!f.size)return toast('文件须非空且不超过 5 MB');
 const fr=new FileReader();fr.onload=async()=>{try{toast('正在上传…');const x=await api({op:'upload',mime:f.type,bytes:fr.result.split(',')[1]});d[k+'.file'+x.id]=f.name;render();toast('已附加，提交小组后可见')}catch(e){toast(e.message)}};fr.readAsDataURL(f)
 };input.click()
}
async function historyView(){
 const rows=await api({op:'history'});
 modal('最近 30 个版本',rows.map(x=>btn('version','版本 '+x.rev+' · '+esc(x.author)+'<small>'+new Date(x.stamp).toLocaleString()+'</small>','entry',x.rev)).join('')||'<p>还没有提交记录。</p>')
}
let past;
async function act(a,id){
 if(a==='close')dialog.close();
 if(a==='submit')await submit();
 if(a==='poll')await poll(true);
 if(a==='history')await historyView();
 if(a==='version'){
  past=(await api({op:'version',rev:Number(id)})).data;
  if(!past)return toast('版本已过期');
  modal('版本 '+id,'<p class="clip">'+esc([past.title,past.user,past.scene,past.decision].filter(Boolean).join('\n')||'未填写项目摘要')+'</p>'+btn('restore','载入为本机草稿','primary')+'<p class="hint">提交前不会改变组内版本。</p>')
 }
 if(a==='restore'&&confirm('用这个版本替换本机未提交的草稿？')){d={...past};dialog.close();go(0)}
 if(a==='named'){
  author=$('#name').value.trim();if(!author)return;
  put('author',author);$('#author').value=author;dialog.close();await submit()
 }
 if(a==='backup')modal('导出与备份','<p>报告包含当前填写内容。JSON 备份保存所有文字和附件索引，附件原件请单独下载。</p><div class="tools">'+btn('md','导出报告','primary')+btn('json','备份 JSON')+(team?'':btn('import','导入为新项目'))+'</div>');
 if(a==='md'||a==='json')exportFile(a==='md');
 if(a==='import')$('#file').click();
 if(a==='print')window.print();
 if(a==='fresh'){if(team)window.open(location.pathname,'_blank','noopener');else openDoc(uid(),blank())}
 if(a==='projects'&&!team)modal('我的项目',list.map(x=>btn('open',esc(read(x,{}).data?.title||'未命名评测')+(x===doc?'（当前）':''),'entry',x)).join('')+btn('fresh','＋ 新建评测','primary'));
 if(a==='open')openDoc(id);
 if((a==='projects'||a==='demo')&&team)modal('分享小组评测','<p>将完整链接发给另外 6 位组员。持链接者都可以查看、提交和恢复历史版本，请勿公开转发。</p><input id="link" readonly value="'+esc(location.href)+'"><div class="tools">'+btn('copy','复制小组链接','primary')+btn('history','历史版本')+'</div>');
 if(a==='copy'){try{await navigator.clipboard.writeText(location.href);dialog.close();toast('已复制链接')}catch{$('#link').select()}}
 if(a==='demo'&&!team)openDoc(uid(),{...sample});
 if(a==='step')go(Number(id));
 if(a==='purpose'){d.purpose=id;render()}
 if(a==='add'){const k=id+uid();d[k]='1';if(id==='p')d[k+'.kind']=kinds[0];if(id==='c')d[k+'.vs']='pB';render();const last=[...document.querySelectorAll('.card .box')].pop();last.scrollIntoView({block:'start'});last.querySelector('input')?.focus({preventScroll:true})}
 if(a==='remove'){
  if(id[0]==='p'&&ids('c').some(c=>d[c+'.vs']===id))return toast('该产品仍有对测记录，请先修改关联产品');
  if(confirm('确定从草稿移除这一项？')){d[id]='0';render()}
 }
 if(a==='upload')upload(id);
 if(a==='download'){const blob=await api({op:'file',id:id.split('.file')[1]});output(blob,d[id])}
 if(a==='unlink'&&confirm('从此条记录移除附件？历史版本仍可访问。')){d[id]='';render()}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;act(b.dataset.act||b.id,b.dataset.id).catch(err=>{if(dialog.open)dialog.close();toast(err.message||'操作失败，请重试')})});
window.addEventListener('hashchange',()=>location.reload());
render();
if(team){poll(true);setInterval(()=>{if(!document.hidden)poll()},6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()})}).test(k)&&obj[k]==='1')}
function status(){
 let m=$('#saved');m.className=!storeOK||offline?'warn':'';
 m.innerHTML= !storeOK?'本机保存失败':offline?'同步失败':!team?icon('save')+'已存本机':busy?'正在提交':!ready?'正在连接':dirty?'草稿待提交':icon('save')+'已同步';
}
function save(){
 dirty=team&&[...new Set([...Object.keys(base),...Object.keys(d)])].some(k=>d[k]!==base[k]);
 put(localKey(),{data:d,base,rev,by,stamp});status();
 const el=$('#submit');if(el)el.disabled=busy||!ready||!dirty;
}
let timer;
function toast(msg){$('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',4000)}
const btn=(act,text,cls='line',id='')=>'<button data-act="'+act+'" data-id="'+esc(id)+'" class="'+cls+'">'+text+'</button>';
function field(k,label,ph='',type='text',full=false){
 const val=d[k]||'',attrs=' data-key="'+k+'"';
 return '<label class="'+(full?'full':'')+'">'+esc(label)+(Array.isArray(type)?'<select'+attrs+'><option value="">请选择</option>'+type.map(t=>{const [v,s]=Array.isArray(t)?t:[t,t];return '<option value="'+esc(v)+'" '+(v===val?'selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select>':type==='area'?'<textarea rows="2"'+attrs+' placeholder="'+esc(ph)+'">'+esc(val)+'</textarea>':'<input'+attrs+' placeholder="'+esc(ph)+'" value="'+esc(val)+'">')+'</label>'
}
const wide=(k,l,p,t)=>field(k,l,p,t,true),area=(k,l,p)=>wide(k,l,p,'area');
function box(head,id,content,remove=true){return '<section class="box"><div class="sectiontop"><h3>'+esc(head)+'</h3>'+(remove?btn('remove','移除','plain danger',id):'')+'</div><div class="fields">'+content+'</div></section>'}
function goals(){return '<div class="fields">'+wide('title','评测项目名称','例如，AI 会议纪要助手横向评测')+'<div class="full"><span class="legend">评测目的</span><div class="choices">'+purposes.map((p,i)=>btn('purpose',icon(['products','adjust','rocket','report'][i])+p,d.purpose===p?'on':'',p)).join('')+'</div></div>'+field('user','目标用户','谁会使用这款产品？')+field('scene','使用场景','用户在什么时候使用？')+field('need','核心需求','用户想解决什么问题？','area')+field('goal','理想结果','怎样才算把事情办好？','area')+wide('metric','北极星指标','用一个可量化的指标衡量用户获得的价值')+'</div>'}
const prodName=p=>d[p+'.name']||(p==='pA'?'主评产品':'竞品 '+ids('p').indexOf(p));
function products(){return ids('p').map((p,i)=>box(i?'对比产品 B'+(i>1?i:''):'主评产品 A',p,field(p+'.name','产品名称','填写产品名')+field(p+'.version','版本与测试条件','版本、模式、日期、权限')+(i?field(p+'.kind','竞品类型','',kinds)+field(p+'.why','入选理由','哪些任务可以替代？'):'')+area(p+'.flow','核心功能与操作流程','记录从输入到交付的关键步骤'),i>1)).join('')+btn('add','＋ 添加竞品','tint','p')}
function dimensions(){return area('scenes','测试场景','每行一个场景，例如多人发言、临时改口、时间待定')+ids('d').map((k,i)=>box('维度 '+(i+1),k,wide(k+'.name','维度或功能','例如，分工准确性')+area(k+'.rule','评分标准','高、中、低分别满足什么条件？哪些错误不可接受？')+ids('p').map(p=>field(k+'.'+p,prodName(p)+' · 支持情况','',['支持','部分支持','不支持','未验证'])).join(''),i>0)).join('')+btn('add','＋ 添加维度','tint','d')}
function runs(){return ids('c').map((k,i)=>{
 let vs=d[k+'.vs']||'pB',A=prodName('pA'),B=prodName(vs);
 return box('对测记录 '+(i+1),k,field(k+'.task','题号、场景与轮次','M01 · 改口 · 第 1 轮')+field(k+'.vs','对比产品 B','',ids('p').slice(1).map(p=>[p,prodName(p)]))+area(k+'.query','原始输入或任务','粘贴给两款产品的相同指令')+wide(k+'.ideal','理想结果与通过条件','哪些条件必须满足？')+field(k+'.a','A · '+A,'实际输出、耗时或链接','area')+field(k+'.b','B · '+B,'实际输出、耗时或链接','area')+ids('d').map((m,j)=>['a','b'].map(x=>field(k+'.'+m+x,x.toUpperCase()+' · '+(d[m+'.name']||'维度 '+(j+1)),'',grade)).join('')).join('')+field(k+'.pa','A 是否可用','',pass)+field(k+'.pb','B 是否可用','',pass)+field(k+'.win','相对判断（A 对 B）','',gsb)+field(k+'.tag','问题标签','指令遗漏、事实错误等')+area(k+'.note','判定依据','标明具体偏差以及对用户的影响')+(team?attachments(k):''))}).join('')+btn('add','＋ 新增对测','tint','c')}
function attachments(k){return '<div class="full"><div class="tools">'+btn('upload','＋ 上传证据','line',k)+'<small>图片、PDF 或 TXT，单个不超过 5 MB</small></div>'+Object.keys(d).filter(f=>f.startsWith(k+'.file')&&d[f]).map(f=>'<div class="row">'+btn('download',icon('download')+esc(d[f]),'plain file',f)+btn('unlink','移除','plain danger',f)+'</div>').join('')+'</div>'}
const done=k=>d[k+'.task']?.trim()&&pass.includes(d[k+'.pa'])&&pass.includes(d[k+'.pb'])&&gsb.includes(d[k+'.win']);
function report(){
 const rows=ids('c').filter(done),f=(k)=>d[k]||'待填写', parts=[];
 function line(h,body){parts.push([h,body])}
 line(d.title||'AI 产品评测报告', ['评测目的','目标用户','场景','需求','理想结果','核心指标'].map((x,i)=>x+'　'+f(['purpose','user','scene','need','goal','metric'][i])).join('\n'));
 line('结论与建议',f('decision')+'\n后续复测　'+f('plan'));
 line('产品与测试条件',ids('p').map(p=>[prodName(p),d[p+'.version'],d[p+'.kind'],d[p+'.why'],d[p+'.flow']].filter(Boolean).join(' · ')).join('\n'));
 line('场景与功能矩阵',f('scenes')+'\n'+ids('d').map(m=>f(m+'.name')+'　'+f(m+'.rule')+'\n'+ids('p').map(p=>prodName(p)+'　'+(d[m+'.'+p]||'未验证')).join(' / ')).join('\n'));
 line('对测统计', '已完成 '+rows.length+' 次，未完成 '+(ids('c').length-rows.length)+' 次。按运行次数统计。\n'+ids('p').slice(1).map(p=>{
 const set=rows.filter(k=>d[k+'.vs']===p),n=set.length;
 const rate=x=>(set.filter(k=>d[k+'.p'+x]===pass[0]).length/n*100).toFixed(1)+'%';
 return prodName('pA')+' 对 '+prodName(p)+'　'+(n?'共 '+n+' 次，A 胜 / 平 / B 胜为 '+gsb.map(v=>set.filter(k=>d[k+'.win']===v).length).join(' / ')+'。可用率 A '+rate('a')+'，B '+rate('b'):'暂无完整对测');
 }).join('\n'));
 ids('c').forEach((k,i)=>line((i+1)+'. '+f(k+'.task')+(done(k)?'':'（未完成）'),['任务　'+f(k+'.query'),'标准　'+f(k+'.ideal'),'A '+prodName('pA')+'（'+f(k+'.pa')+'）　'+f(k+'.a'),'B '+prodName(d[k+'.vs'])+'（'+f(k+'.pb')+'）　'+f(k+'.b'),...ids('d').map(m=>f(m+'.name')+'　A '+f(k+'.'+m+'a')+' / B '+f(k+'.'+m+'b')),'判断　'+f(k+'.win')+'　'+(d[k+'.tag']||''),'证据　'+f(k+'.note'),...Object.keys(d).filter(x=>x.startsWith(k+'.file')&&d[x]).map(x=>'附件　'+d[x])].join('\n')));
 return parts;
}
function reportHTML(){return report().map(([a,b])=>'<h3>'+esc(a)+'</h3><p>'+esc(b)+'</p>').join('')}
function results(){const rows=ids('c').filter(done);return '<div class="stats">'+['完整对测','A 胜','平局','B 胜'].map((x,i)=>'<div><strong>'+(i?rows.filter(k=>d[k+'.win']===gsb[i-1]).length:rows.length)+'</strong>'+x+'</div>').join('')+'</div><p class="hint">填写题号、双方可用性和相对判断后计入统计。</p><div class="fields box">'+area('decision','核心结论与建议','推荐哪个产品？适用范围与风险是什么？')+area('plan','优先改进与复测','记录后续行动和验收条件')+'</div><div class="tools">'+btn('md','导出 Markdown','primary')+btn('print','打印 / 存为 PDF')+'</div><div class="report">'+reportHTML()+'</div>'}
function render(){
 const t=tips[step];
 $('#projects').innerHTML=icon(team?'team':'folder')+'<span>'+(team?'小组协作':'我的项目')+'</span>';
 $('#backup').innerHTML=icon('download')+'<span class="wide">导出与备份</span>';$('#backup').ariaLabel='导出与备份';$('#projects').ariaLabel=team?'小组协作':'我的项目';
 $('#demo').innerHTML=team?icon('team')+'分享链接':icon('flask')+'体验示例';
 $('#privacy').innerHTML=icon('lock')+(team?'持链接者可查看和编辑，提交后共享。':'草稿仅保存在当前浏览器。');
 $('#fresh').textContent=team?'个人工作台':'＋ 新建评测';
 $('nav').innerHTML=steps.map((x,i)=>(i?'<i></i>':'')+btn('step','<b>'+(i<step?icon('tick'):i+1)+'</b>'+x,step===i?'active':i<step?'done':'',i)).join('');
 $('nav .active').setAttribute('aria-current','step');
 $('#work').innerHTML=(team&&!ready?'<div class="notice">正在读取小组评测。'+btn('poll','重新连接')+'</div>':'')+
 '<div class="layout"><section class="card"><div class="heading"><span>'+icon(icons[step])+'</span><h2>'+(step===4&&!team?'评测报告':titles[step])+'</h2><small>步骤 '+(step+1)+' / 5</small></div><div id="form" '+(team&&!ready?'inert':'')+'>'+[goals,products,dimensions,runs,results][step]()+'</div>'+
 '<div class="actions">'+(step?btn('step','上一步','line',step-1):'<span class="hint">'+(team?'提交后全组可见':'可随时返回修改')+'</span>')+'<div class="tools">'+(team?'<button class="line" id="submit" data-act="submit">提交小组</button>':'')+(step<4?btn('step','下一步 · '+steps[step+1],'primary',step+1):btn('md','导出报告','primary'))+'</div></div></section>'+
 '<div class="side">'+(team?'<section class="activity"><h3>'+icon('team')+'小组协作</h3><p class="hint">'+(rev?'版本 '+rev+' · '+esc(by)+' 提交<br>'+new Date(stamp).toLocaleString():'还没有人提交')+'</p><label>我的署名<input id="author" maxlength="30" placeholder="输入姓名或昵称" value="'+esc(author)+'"></label><button class="primary" data-act="submit">提交小组</button><div class="tools">'+btn('history','查看历史版本','tint')+'</div></section>':'')+
 '<aside>'+(step===0?'<img alt="" src="target.svg">':'')+'<h3>'+icon('light')+t[0]+'</h3><p>'+t[1]+'</p><div class="example"><b>'+t[2]+'</b><p>'+t[3]+'</p></div></aside></div></div>';
 save();
}
const dialog=$('dialog');
function modal(title,html){$('#modal').innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','关闭','plain')+'</div>'+html;if(!dialog.open)dialog.showModal()}
function go(i){step=i;render();scrollTo(0,0)}
function openDoc(id,values){if(!list.includes(id)){list.push(id);put('list',list)}doc=id;put('current',id);d=values||read(id,{}).data||blank();dialog.close();go(0)}
function output(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function exportFile(md){const t=md?report().map(([h,c],i)=>(i?'## ':'# ')+h+'\n\n'+c).join('\n\n'):JSON.stringify(d,null,2);output(new Blob([t],{type:'text/plain;charset=utf-8'}),(d.title||'产品评测').slice(0,60)+(md?'.md':'.json'));dialog.close()}
function valid(x){return x&&typeof x==='object'&&x.pA==='1'&&x.pB==='1'&&Object.entries(x).every(([k,v])=>/^[a-zA-Z][a-zA-Z0-9.-]{0,110}$/.test(k)&&typeof v==='string')}
document.addEventListener('input',e=>{
 const k=e.target.dataset.key;
 if(k){d[k]=e.target.value;save();if(step===4&&$('.report'))$('.report').innerHTML=reportHTML()}
 if(e.target.id==='author'){author=e.target.value;put('author',author)}
});
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{const data=JSON.parse(await file.text());if(!valid(data))throw Error();openDoc(uid(),data)}catch{alert('请导入从工作台导出的 JSON 备份。')}e.target.value='';
};
async function api(payload){
 const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({...payload,key,test}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)});
 if(payload.op==='file'&&res.ok)return res.blob();
 const x=await res.json();if(!res.ok&&!x.conflict)throw Error(x.error||'同步请求失败');return x
}
function applyRemote(x,values){base=x.data||blank();d={...values};rev=x.rev;by=x.author;stamp=x.stamp;ready=true;offline=false;render()}
let reading=false;
async function poll(manual=false){
 if(!team||busy||reading||dialog.open)return;
 reading=true;const from=rev;
 try{const x=await api({op:'get',rev:from});if(rev!==from||busy)return;
 offline=false;
 if(x.unchanged||x.rev===rev){if(!ready){ready=true;render()}else status();if(manual)toast('已连接小组');return}
 if(x.data&&!valid(x.data))throw Error('无法识别小组数据');
 if(dirty||document.activeElement?.dataset.key||document.activeElement?.id==='author'||dialog.open){
 if(!ready){ready=true;render()}
 $('#saved').textContent='小组有更新';return}
 applyRemote(x,x.data||blank());toast('已更新至小组版本 '+rev);
 }catch(e){offline=true;status();if(manual||!ready)toast('同步失败，请检查网络及链接后重试')}finally{reading=false}
}
function fieldTitle(k){return [...document.querySelectorAll('[data-key]')].find(el=>el.dataset.key===k)?.parentNode.firstChild.textContent||k}
async function submit(){
 if(!ready||busy)return;if(!dirty)return toast('没有待提交的修改');
 if(!author.trim()){modal('填写你的署名','<input id="name" maxlength="30" placeholder="姓名或昵称">'+btn('named','确认并提交','primary'));return}
 busy=true;status();
 try{
  const x=await api({op:'get',rev});
  if(!x.unchanged&&x.rev!==rev){
   const merged={...x.data},conflicts=[];
   for(const k of new Set([...Object.keys(d),...Object.keys(base)])){
    if(d[k]===base[k])continue;
    if(x.data[k]!==base[k]&&d[k]!==x.data[k])conflicts.push(k);
    if(d[k]===undefined)delete merged[k];else merged[k]=d[k]
   }
   if(conflicts.length){
    modal('同一项有不同修改','<p>请选择要保留的内容。未冲突的修改会自动合并。</p>'+conflicts.map((k,i)=>'<h3>'+esc(fieldTitle(k))+'</h3><p class="clip">小组　'+esc(x.data[k]||'（空）')+'\n我的　'+esc(d[k]||'（空）')+'</p><select id="conf'+i+'"><option value="group">保留小组内容</option><option value="mine">保留我的内容</option></select>').join('')+'<div class="actions"><button class="primary" id="merge">合并到草稿</button></div>');
    $('#merge').onclick=()=>{conflicts.forEach((k,i)=>{if($('#conf'+i).value==='group'){if(k in x.data)merged[k]=x.data[k];else delete merged[k]}});applyRemote(x,merged);dialog.close();toast('已合并，请核对后提交')};return
   }
   applyRemote(x,merged);
  }
  const sent={...d},y=await api({op:'save',rev,data:sent,author});
  if(y.conflict)return toast('刚刚出现新版本，请再次提交以合并');
  applyRemote({...y,author,data:sent},d);toast('已提交版本 '+rev+'，组员可查看');
 }catch(e){offline=true;toast('未提交，草稿已保留。'+e.message)}finally{busy=false;save()}
}
async function upload(k){
 const input=document.createElement('input');input.type='file';input.accept='.png,.jpg,.jpeg,.webp,.pdf,.txt';
 input.onchange=async()=>{
 const f=input.files[0];if(!f)return;if(f.size>5*1024*1024||!f.size)return toast('文件须非空且不超过 5 MB');
 const fr=new FileReader();fr.onload=async()=>{try{toast('正在上传…');const x=await api({op:'upload',mime:f.type,bytes:fr.result.split(',')[1]});d[k+'.file'+x.id]=f.name;render();toast('已附加，提交小组后可见')}catch(e){toast(e.message)}};fr.readAsDataURL(f)
 };input.click()
}
async function historyView(){
 const rows=await api({op:'history'});
 modal('最近 30 个版本',rows.map(x=>btn('version','版本 '+x.rev+' · '+esc(x.author)+'<small>'+new Date(x.stamp).toLocaleString()+'</small>','entry',x.rev)).join('')||'<p>还没有提交记录。</p>')
}
let past;
async function act(a,id){
 if(a==='close')dialog.close();
 if(a==='submit')await submit();
 if(a==='poll')await poll(true);
 if(a==='history')await historyView();
 if(a==='version'){
  past=(await api({op:'version',rev:Number(id)})).data;
  if(!past)return toast('版本已过期');
  modal('版本 '+id,'<p class="clip">'+esc([past.title,past.user,past.scene,past.decision].filter(Boolean).join('\n')||'未填写项目摘要')+'</p>'+btn('restore','载入为本机草稿','primary')+'<p class="hint">提交前不会改变组内版本。</p>')
 }
 if(a==='restore'&&confirm('用这个版本替换本机未提交的草稿？')){d={...past};dialog.close();go(0)}
 if(a==='named'){
  author=$('#name').value.trim();if(!author)return;
  put('author',author);$('#author').value=author;dialog.close();await submit()
 }
 if(a==='backup')modal('导出与备份','<p>报告包含当前填写内容。JSON 备份保存所有文字和附件索引，附件原件请单独下载。</p><div class="tools">'+btn('md','导出报告','primary')+btn('json','备份 JSON')+(team?'':btn('import','导入为新项目'))+'</div>');
 if(a==='md'||a==='json')exportFile(a==='md');
 if(a==='import')$('#file').click();
 if(a==='print')window.print();
 if(a==='fresh'){if(team)window.open(location.pathname,'_blank','noopener');else openDoc(uid(),blank())}
 if(a==='projects'&&!team)modal('我的项目',list.map(x=>btn('open',esc(read(x,{}).data?.title||'未命名评测')+(x===doc?'（当前）':''),'entry',x)).join('')+btn('fresh','＋ 新建评测','primary'));
 if(a==='open')openDoc(id);
 if((a==='projects'||a==='demo')&&team)modal('分享小组评测','<p>将完整链接发给另外 6 位组员。持链接者都可以查看、提交和恢复历史版本，请勿公开转发。</p><input id="link" readonly value="'+esc(location.href)+'"><div class="tools">'+btn('copy','复制小组链接','primary')+btn('history','历史版本')+'</div>');
 if(a==='copy'){try{await navigator.clipboard.writeText(location.href);dialog.close();toast('已复制链接')}catch{$('#link').select()}}
 if(a==='demo'&&!team)openDoc(uid(),{...sample});
 if(a==='step')go(Number(id));
 if(a==='purpose'){d.purpose=id;render()}
 if(a==='add'){const k=id+uid();d[k]='1';if(id==='p')d[k+'.kind']=kinds[0];if(id==='c')d[k+'.vs']='pB';render();const last=[...document.querySelectorAll('.card .box')].pop();last.scrollIntoView({block:'start'});last.querySelector('input')?.focus({preventScroll:true})}
 if(a==='remove'){
  if(id[0]==='p'&&ids('c').some(c=>d[c+'.vs']===id))return toast('该产品仍有对测记录，请先修改关联产品');
  if(confirm('确定从草稿移除这一项？')){d[id]='0';render()}
 }
 if(a==='upload')upload(id);
 if(a==='download'){const blob=await api({op:'file',id:id.split('.file')[1]});output(blob,d[id])}
 if(a==='unlink'&&confirm('从此条记录移除附件？历史版本仍可访问。')){d[id]='';render()}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;act(b.dataset.act||b.id,b.dataset.id).catch(err=>{if(dialog.open)dialog.close();toast(err.message||'操作失败，请重试')})});
window.addEventListener('hashchange',()=>location.reload());
render();
if(team){poll(true);setInterval(()=>{if(!document.hidden)poll()},6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()})}
