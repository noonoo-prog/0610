// The daily schedule lives in the existing romance save. Old saves join on their current day.
const voices={
 momo:['오늘 구운 첫 빵, 네 몫 남겨 둘까?','네 컵만 꺼내 놨는데. 다른 사람이랑 있었구나.','내일도 첫 손님 해 줄래? 평생이면 더 좋고.','진짜? 방금 소금 대신 설탕 두 번 넣었어.','딸기잼',1],
 rui:['책 사이에 쪽지를 넣었어. 직접 가져갈래?','같이 있는 거 봤어. 쪽지는 안 읽어도 돼.','마지막 장에 썼어. 좋아한다고.','책을 거꾸로 들고 한참을 고개만 끄덕였다.','책갈피',2],
 sion:['오늘 해 질 때 옥상 어때? 카메라 두고 갈게.','둘이 웃는 모습이 좋더라. 사진은 안 찍었어.','풍경보다 네가 먼저 보여. 우리 만나자.','잠깐, 그 표정 그대로 있어 봐.','필름',2],
 doha:['강변 갈래? 자전거 바람 넣어 놨어.','그 사람이 데려다줘? 그럼 난 먼저 갈게.','오늘부터 매일 데리러 가도 돼? 좋아해.','……나도. 뒷자리에 헬멧 하나 더 있잖아.','장갑',1],
 eden:['오늘 가게 일찍 닫을까? 너만 오면 되는데.','나랑 있을 때보다 더 웃던데ㅋㅋ 잘 들어갔어?','오늘은 농담 안 할게. 나 너 좋아해.','잠깐. 나 지금 얼굴 빨개졌어?','와인잔',0],
 haejun:['영화 끝나고 자막 다 올라갈 때까지 같이 있어 줄래?','팝콘 두 개 샀는데… 하나는 내일 먹지 뭐.','친구 역할 너무 오래 했다. 다음 편엔 네 애인 할래.','컷! 잠깐만. 심장 소리 너무 크게 녹음됐어.','영화표',3]
};
const ids=CAST.map(c=>c.id), townPick=a=>a[Math.floor(Math.random()*a.length)], nm=id=>cast(id).name;
function town(){
 const t=state.town??={people:{},cash:10000,news:[],pairs:[],ex:[],since:state.day};
 gallery.finals??={};
 return t;
}
function person(id){return town().people[id]??={spark:0,hurt:0,envy:0,care:0}}
const paired=id=>town().pairs.find(p=>p.includes(id));
function logDay(id,title,text){
 state.history.unshift({id,title,text,day:state.day});state.history.length=Math.min(70,state.history.length);
 town().news.unshift(text);town().news.length=Math.min(4,town().news.length);
}
function ending(id,title,text){
 gallery.finals[title+' · '+nm(id)]=text;saveGallery();logDay(id,'엔딩 · '+title,'✦ '+title+' — '+text);
}
function startLove(id){
 let t=town();t.since=state.day;t.defer=0;t.momentDay=0;t.milestones=[];t.married=false;t.ex=t.ex.filter(x=>x!==id);t.rival=null;t.offer=null;
 Object.assign(person(id),{hurt:0,envy:0});
 gallery[id]=true;saveGallery();
}
function split(reason){
 let id=state.partner;if(!id)return;
 town().ex.push(id);state.partner=null;town().married=false;town().offer=null;
 person(id).spark=0;ending(id,reason,nm(id)+'의 채팅방에 마지막 인사가 남았다. “잘 지내.”');
}
hearts=function(id){
 const p=person(id);
 let hint=paired(id)?nm(paired(id).find(x=>x!==id))+'의 연인':p.hurt>=2?'답장이 눈에 띄게 짧아졌다':p.envy?'다른 사람 얘기에 말이 없다':state.partner===id?(town().married?'함께 사는 사이':'연애 '+(state.day-town().since+1)+'일째'):town().ex.includes(id)?'헤어진 사이':p.spark>=4?'자꾸 내 손을 바라본다':p.spark>=2?'먼저 내일 일정을 묻는다':level(id);
 return '<div class="aff-text">'+hint+'</div>';
};
const baseLevel=level;
level=id=>paired(id)?'친구':town().ex.includes(id)?'옛 연인':baseLevel(id);
function ready(id){const p=person(id);return !paired(id)&&p.hurt<2&&p.envy<3&&trust(id)+p.care>=3&&p.spark>=2}
function townScene(id,type,d){
 const p=person(id);
 if(type==='confession'&&(!ready(id)||town().ex.includes(id))){
 const why=town().ex.includes(id)?'다시 시작하고 싶으면 밤에 전화해 줘.':paired(id)?'나 지금 만나는 사람 있잖아.':p.hurt>=2||p.envy>=3?'우리 서운했던 얘기부터 하면 안 될까?': '조금 더 시간을 같이 보내고 싶어.';
 return {...d,title:'한 걸음 앞선 마음',lines:[['나','나 너 좋아해. 우리 사귈래?'],[nm(id),why]],acceptChoices:[],choices:[['알겠어. 말해 줘서 고마워.',0,'오늘은 친구로 돌아섰다.'],['내 마음만큼은 진심이야.',0,'대답을 재촉하지 않기로 했다.']],declined:true};
 }
 if(type==='event'&&chapter(id)===1)return {...d,lines:[...d.lines,[nm(id),'잠깐, 그런데 넌 이상형이 어떻게 돼?']],choices:[['지금 내 앞에 있는 사람.',2,voices[id][3]],['약속 잘 지키는 사람.',1,'“그럼 오늘부터 달력 써야겠다.”'],['혼자 있는 시간도 존중해 주는 사람.',1,'말없이 나란히 걷는 시간이 길어졌다.'],['일단 통장 잔고부터 보여줘.',id==='eden'||id==='haejun'?2:0,id==='eden'?'“적금도 포함이야?” 이든이 진지하게 은행 앱을 켰다.':id==='haejun'?'“영화관 포인트로 합산 가능?”':'“……쿠폰은 열 장 모았어.”']]};
 return d;
}
function townChoice(id,type,ch,i){
 const t=town(),p=person(id);
 if(type==='confession'&&scene.data.acceptChoices?.includes(i)===false)town().offer=null;
 if(scene.data.declined)ending(id,'짝사랑',nm(id)+'에게 마음을 전했지만 아직 때가 아니었다.');
 if(type==='friend'&&i===0)ending(id,'평생 친구','둘이서 매년 오늘 만나기로 했다.');
 if(ch[1]>0||scene.data.declined){p.spark++;if(!t.plan||t.plan===id)p.hurt=Math.max(0,p.hurt-1)}
 if(type==='event'&&chapter(id)===1&&i===voices[id][5])p.spark+=2;
 if(t.plan===id){p.care++;p.spark++;p.hurt=0;t.plan=null;scene.note=' “약속 기억했네.” 주머니에서 작은 선물을 꺼내 내 손에 쥐여 준다.'}
 if(t.gift===id){p.care+=2;p.envy=0;t.gift=null;scene.note=(scene.note||'')+' “내가 '+voices[id][4]+' 좋아하는 건 어떻게 알았어?”'}
}
function townAfter(id){
 let t=town();
 let rival=[state.partner,t.plan,...ids.filter(x=>person(x).spark>=3)].find(x=>x&&x!==id&&!paired(x)&&!t.ex.includes(x));
 if(rival&&!t.rival&&!t.seen&&(state.partner||t.plan||Math.random()<.5)){
 t.rival={id,rival};t.seen=true;person(rival).envy++;scene.note=(scene.note||'')+' 길 건너에서 '+nm(rival)+'에게 문자가 왔다. “'+voices[rival][1]+'”';
 }
 if(ids.every(x=>person(x).spark>=4)&&!t.all){t.all=true;ending(id,'동네의 인기인','여섯 명에게서 같은 날 생일 파티 초대가 왔다.')}
}
function morning(){
 const t=town();if(t.day===state.day)return;
 Object.assign(t,{day:state.day,seen:false,work:false,call:false,game:false,shop:false,mail:[],news:[],plan:null,encounter:null});
 const free=ids.filter(id=>!paired(id)&&!t.ex.includes(id));
 const pool=[...free].sort((a,b)=>person(b).spark-person(a).spark);
 const first=state.partner||(person(pool[0]||ids[0]).spark?pool[0]:free[(state.day-1)%free.length])||ids[0];
 for(const id of [first,townPick(ids.filter(x=>x!==first))]){
 let v=voices[id],p=person(id);
 let msg=paired(id)?'오늘 다 같이 동네 한 바퀴 어때?':t.ex.includes(id)?'잘 지내? 가끔 네 생각이 나.':p.hurt?'어제부터 좀 서운했어. 얼굴 보고 얘기할까?':[v[0],'오늘 저녁 비었어? '+v[4]+' 보다가 네 생각 났어.','나 지금 네 동네야. 저녁까지 기다릴까?', '보냈다가 지웠는데… 봤어? 보고 싶다고 썼어.'][(state.day-1)%4];
 t.mail.push({id,msg});
 }
 if(state.day%2===0)t.encounter=townPick(ids);
 if(!state.partner){
 t.offer=pool.find(x=>chapter(x)>=5&&person(x).spark>=6&&ready(x)&&state.day>(person(x).later||0));
 }else if(state.day-t.since>=14&&!t.milestones?.includes(15)){
 t.offer=pool.find(x=>x!==state.partner&&chapter(x)>0);
 }
 save();
}

sleepDay=function(){
 const t=town();
 if(t.rival){openTalk(t.rival.rival);return}
 if(t.plan&&!confirm(nm(t.plan)+'와의 약속을 어기고 잠들까요?'))return;
 const broken=t.plan;
 if(broken)person(broken).hurt+=2;
 if(ids.every(x=>person(x).hurt>=2)&&!t.alone){t.alone=true;ending(ids[0],'모두에게 차인 날','단체 채팅방에 내 인사만 남았다.')}
 for(const m of t.mail)if(!m.reply&&chapter(m.id)>0)person(m.id).hurt++;
 const lover=state.partner;
 const changes=[];
 if(lover&&person(lover).hurt+person(lover).envy>=5){split('이별');changes.push(nm(lover)+'에게 이별 문자가 왔다. 인연 노트를 확인해 봐.')}
 if(state.day%4===0){
 let pool=ids.filter(x=>x!==state.partner&&!paired(x)&&!t.ex.includes(x)&&state.day-(state.last[x]||0)>=3&&person(x).spark<3);
 if(t.pairs.length&&(t.pairs.length>=2||Math.random()<.35)){
 const pair=t.pairs.shift();changes.push(pair.map(nm).join(' ♥ ')+' 두 사람이 친구로 돌아갔대.');
 }else if(pool.length>=2){let a=townPick(pool),b=townPick(pool.filter(x=>x!==a));t.pairs.push([a,b]);changes.push(nm(a)+' ♥ '+nm(b)+' 오늘부터 사귄대!')}
 }
 state.day++;state.energy=2;morning();
 if(broken)logDay(broken,'빈자리',nm(broken)+' “기다렸는데… 무슨 일 있었어?”');
 changes.forEach(x=>logDay(lover||ids[0],'동네 소식',x));refresh();
};
function refresh(){save();render()}
const dlg=document.createElement('dialog');dlg.className='townDialog';document.body.append(dlg);
function ask(title,body,options){
 dlg.innerHTML='<button class="btn" style="float:right" aria-label="닫기">×</button><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>';
 dlg.firstChild.onclick=()=>dlg.close();
 for(const [label,fn] of options){let b=document.createElement('button');b.className='btn';b.textContent=label;b.onclick=()=>{fn();dlg.close();refresh()};dlg.append(b)}
 dlg.showModal();
}
function reply(m){
 let t=town(),id=m.id,p=person(id),late=state.energy<2;
 function send(text,response){m.reply=text;m.answer=response;logDay(id,text,nm(id)+' “'+response+'”')}
 const opts=[];
 if(state.energy&&state.last[id]!==state.day&&!t.plan)opts.push(['저녁에 만나자',()=>{t.plan=id;send('저녁에 만나자',late?'늦게라도 연락 줘서 다행이다. 기다릴게.':'약속! 내가 먼저 가 있을게.')}]);
 opts.push(['보고 싶었어',()=>{if(!paired(id)&&!t.ex.includes(id)){p.spark+=id==='eden'?2:1;send('보고 싶었어',voices[id][3])}else send('보고 싶었어','우리 천천히 얘기하자.')}],
 ['오늘은 푹 쉬어',()=>{p.care++;p.hurt=Math.max(0,p.hurt-1);send('오늘은 푹 쉬어',id==='rui'||id==='sion'?'그 말이 참 편하다. 고마워.':'응. 다음엔 꼭 보자.')}],
 ['읽고 답장하지 않기',()=>{p.hurt+=id==='momo'?2:1;m.reply='읽음';m.answer='…'}]);
 return opts
}
function triangle(asOptions=false){
 let t=town(),{id,rival:r}=t.rival,p=person(r);
 function finish(text){logDay(r,'길 건너의 시선',text);t.rival=null}
 if(!asOptions)return openTalk(r);
 const opts=[
 ['지금 만나서 설명할게',()=>{p.envy=0;p.hurt=0;person(id).hurt++;finish(nm(r)+' “사실 좀 질투했어.”')}],
 ['셋이 같이 먹을까?',()=>{p.envy=Math.max(0,p.envy-1);finish('셋이 앉은 테이블에서 마지막 감자튀김만 식어 갔다.')}],
 ['보란 듯이 손을 잡는다',()=>{p.hurt+=2;person(id).spark++;if(state.partner===r)split('양다리 발각');finish(nm(r)+' “아… 무슨 뜻인지 알겠어.”')}]
 ];return opts
}
function offer(){
 const t=town(),id=t.offer;
 function end(){t.offer=null;person(id).later=state.day+5;if(state.partner)(t.milestones??=[]).push(15)}
 ask(nm(id)+'의 고백',voices[id][2],[
 [state.partner?'지금 연인과 헤어지고 받아들인다':'나도 좋아해',()=>{if(state.partner)split('엇갈린 마음');end();startLove(id);state.partner=id;ending(id,'먼저 온 고백',voices[id][3])}],
 ['오래 친구로 남자',()=>{end();person(id).spark=0;ending(id,'평생 친구','“그래도 가끔은 같이 걷자.”')}],
 ['생각할 시간을 줘',()=>{end();logDay(id,'유예','“기다릴게. 이번에는 네가 말해 줘.”')}]
 ])
}
const moments=[
 [1,'둘만의 애칭','내 이름, 너만 다르게 불러 주면 좋겠어.','자기야','그럼 넌 내 짝꿍','둘만 아는 이름이 생겼다.'],
 [3,'손끝','걸을 때마다 손등이 스친다.','손 잡아도 돼?','새끼손가락만 걸자','집까지 멀리 돌아갔다.'],
 [5,'커플 아이템','둘이 같은 걸 하나 고를까?','색이 다른 머그컵','반쪽짜리 열쇠고리','물건 하나에 둘만의 이야기가 생겼다.'],
 [7,'첫 다툼','왜 속상한 건 항상 나중에 알려 줘?','지금부터 얘기할게','오늘은 그만하자','밤이 깊도록 서로의 이야기를 들었다.'],
 [10,'첫 입맞춤','나 지금 키스해도 돼?','응, 눈 감을게','오늘은 안아 줘','코끝이 닿자 둘 다 웃음이 터졌다.'],
 [20,'첫 여행','한 정거장 더 가면 바다래.','바다 보러 가자','여기서 내려서 골목 탐험','처음 보는 풍경에 둘의 발자국이 나란히 찍혔다.'],
 [30,'청혼','우리 이제 같은 집으로 돌아갈까?','응, 결혼하자','조금 더 연애하자','둘의 우편함에 이름 두 개를 붙였다.']
];
function milestone(id,m){
 const t=town(),p=person(id),[day,title,words,a,b,res]=m;
 function choose(yes){
 if(day===30&&yes&&(p.hurt||p.envy)){logDay(id,title,'“마음에 걸리는 게 있어. 밤에 전화로 얘기하자.”');return}
 if(day!==30||yes)(t.milestones??=[]).push(day);
 else t.defer=state.day+3;
 if(day===7&&!yes)p.hurt+=2;else p.care++;
 if(day===30&&yes){t.married=true;ending(id,'결혼',res)}
 else logDay(id,title,yes?res:['', '“짝꿍, 내일도 잘 부탁해.”', '', '손가락 하나만으로도 충분히 따뜻했다.'][day]||({5:'열쇠를 맞대면 작은 하트가 된다.',7:'각자 집으로 돌아갔다. 전화로 마음을 풀어 볼까?',10:'말없이 한참 서로를 안았다.',20:'작은 골목 끝에서 둘만의 빵집을 찾았다.',30:'“서두르지 말자.” 사흘 뒤 다시 이야기하기로 했다.'})[day]);
 t.momentDay=state.day;
 }
 ask(title,words,[[a,()=>choose(true)],[b,()=>choose(false)]])
}
function photo(id){
 const t=town();t.game=true;save();
 ask('둘이 찍는 네 컷','하트가 분홍 구간에 들어오면 셔터를 눌러요.',[['찰칵!',()=>{
 let x=dlg.querySelector('i').getAnimations()[0]?.effect.getComputedTiming().progress;
 const ok=x>=.35&&x<=.65;if(ok)person(id).spark+=2;
 logDay(id,'네 컷 사진',ok?'♥ 동시에 눈을 맞춘 순간이 찍혔다.':'둘 다 눈을 감았다. “이건 우리만 보자.”')
 }]]);
 dlg.querySelector('p').insertAdjacentHTML('afterend','<div class="shutter"><i>♥</i></div>');
 dlg.onclose=()=>{dlg.onclose=null;refresh()}
}
function chooseWho(title,fn,filter=()=>true){ask(title,'누구에게 마음을 전할까?',ids.filter(filter).map(id=>[nm(id),()=>fn(id)]))}
function actions(root){
 const t=town(),a=state.partner,e=state.energy;
 function btn(label,fn,hot=false){
 const b=document.createElement('button');b.className='btn'+(hot?' primary':'');b.textContent=label;b.onclick=fn;root.append(b)
 }
 if(t.rival)btn('💬 '+nm(t.rival.rival)+'의 질투 문자',()=>openTalk(t.rival.rival),true);
 if(t.offer&&!paired(t.offer))btn('편지 · '+nm(t.offer)+'의 고백',offer,true);
 if(t.encounter&&e&&state.last[t.encounter]!==state.day)btn('우연히 마주친 '+nm(t.encounter),()=>{
 let id=t.encounter;ask(nm(id),'갑자기 비가 온다. 둘 사이에 작은 우산 하나.',[['어깨를 붙여 같이 쓴다',()=>{person(id).spark++;t.encounter=null;logDay(id,'소나기','“네 쪽으로 더 기울여. 나 이미 젖었어.”')}],['우산을 건네고 뛴다',()=>{person(id).care++;t.encounter=null;logDay(id,'소나기','“야! 같이 가!” 빗속에서 둘 다 웃었다.')}]] )});
 if(e===2&&!t.work)btn('카페 알바 +1만원',()=>{t.work=true;state.energy--;t.cash+=10000;logDay('momo','알바','마감까지 끝내니 벌써 저녁이다.');if(t.cash>=100000&&!t.rich){t.rich=true;ending('momo','연애보다 통장','첫 10만 원을 모았다.')}refresh()});
 if(e&&!t.shop&&!t.gift&&t.cash>=5000&&ids.some(x=>state.last[x]!==state.day))btn('선물 준비 5천원',()=>chooseWho('다음 만남에 전달할 선물',id=>{t.shop=true;t.cash-=5000;t.gift=id},id=>state.last[id]!==state.day));
 if(!e&&!t.call)btn('밤 전화',()=>chooseWho('잠들기 전 전화',id=>{t.call=true;let p=person(id);p.hurt=0;p.envy=0;p.care++;logDay(id,'통화',nm(id)+' “목소리 들으니까 마음이 풀린다. 잘 자.”')}),true);
 if(!a)for(const id of t.ex)if(!paired(id)&&person(id).spark>=2)btn(nm(id)+'에게 재회 신청',()=>ask('다시 만날까?',nm(id)+' “우리가 달라질 수 있을까?”',[['처음부터 다시 시작하자',()=>{if(person(id).hurt||person(id).envy)return logDay(id,'재회','“먼저 전화로 오해를 풀고 싶어.”');startLove(id);state.partner=id;ending(id,'재회','같은 길을 다시 손잡고 걸었다.')}]]));
 if(a){
 const m=moments.find(([d])=>state.day-t.since+1>=d&&!t.milestones?.includes(d)&&(d!==30||!(t.defer>state.day)));
 if(m&&t.momentDay!==state.day)btn('♥ '+m[1],()=>milestone(a,m),true);
 if(!t.game)btn('네 컷 사진 찍기',()=>photo(a));
 btn('관계 이야기',()=>ask(nm(a),'우리 잠깐 이야기할까?',[['계속 함께하자',()=>logDay(a,'약속','“응, 내일도 같이 걷자.”')],['이별을 말한다',()=>split('이별')]]));
 }
}
const chatPane=document.createElement('dialog');
chatPane.className='talkPane';
chatPane.setAttribute('aria-label','거봉톡');
document.body.append(chatPane);
const talkIcon=(name)=>'<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+({back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',talk:'M21 11a9 8 0 1 0-15 6l-1 4 5-2a9 8 0 0 0 11-8Z',arrow:'M9 6l6 6-6 6',send:'M12 20V4M5 11l7-7 7 7'})[name]+'"/></svg>';
const talkFace=id=>'<span class="talkFace" style="background:'+cast(id).bg+'">'+portrait({...cast(id),cg:null})+'</span>';
function syncTalk(){
 const t=town();t.chats??={};t.seq??=0;
 function record(id,key,msg,clock){
 const list=t.chats[id]??=[];
 let entry=list.findLast(x=>x.day===state.day&&x.key===key);
 if(!entry){
 entry={day:state.day,key,msg,clock,order:++t.seq};list.push(entry);
 if(list.length>80)list.shift();
 }
 return entry;
 }
 for(const [i,m] of t.mail.entries()){
 const row=record(m.id,'mail',m.msg,i?'오전 8:23':'오전 8:12');
 if(m.reply&&!row.reply){
 Object.assign(row,{reply:m.reply,answer:m.answer,seen:true,order:++t.seq,time:['오후 10:10','오후 6:30','오전 9:05'][state.energy]});
 }
 }
 if(t.rival)record(t.rival.rival,'rival',voices[t.rival.rival][1],state.energy?'오후 5:40':'오후 9:45');
 save();
}
function talkList(root,limit){
 const t=town();
 const all=Object.keys(t.chats).filter(id=>ids.includes(id)&&t.chats[id].length).sort((a,b)=>t.chats[b].at(-1).order-t.chats[a].at(-1).order);
 for(const id of all.slice(0,limit)){
 const rows=t.chats[id],last=rows.at(-1),count=rows.filter(x=>!x.seen).length;
 const b=document.createElement('button');b.className='talkRow';
 const preview=last.reply==='읽음'?last.msg:last.answer||last.msg;
 b.innerHTML=talkFace(id)+'<span class="talkSummary"><strong>'+nm(id)+'</strong><span>'+esc(preview)+'</span></span><span class="talkTail">'+(last.day===state.day?last.time||last.clock:last.day===state.day-1?'어제':'DAY '+last.day)+(count?'<b>'+count+'</b>':'')+'</span>';
 b.onclick=()=>openTalk(id);root.append(b);
 }
}
function openTalk(id){
 syncTalk();const t=town(),rows=t.chats[id];
 rows.forEach(row=>row.seen=true);save();
 chatPane.className='talkPane thread';
 chatPane.innerHTML='<header><button aria-label="채팅 목록">'+talkIcon('back')+'</button><strong>'+nm(id)+'</strong><button aria-label="닫기">'+talkIcon('close')+'</button></header><section class="talkLog" aria-live="polite"></section><footer></footer>';
 chatPane.querySelector('button').onclick=openInbox;
 chatPane.querySelector('header button:last-child').onclick=()=>chatPane.close();
 const log=chatPane.querySelector('.talkLog'),foot=chatPane.querySelector('footer');
 let day;
 const events=rows.flatMap(r=>[{...r,side:'in',text:r.msg,stamp:r.clock},...(r.reply?[{...r,side:'out',text:r.reply,stamp:r.time},...(r.answer&&r.reply!=='읽음'?[{...r,side:'in',text:r.answer,stamp:r.time}]:[])]:[])]);
 function minutes(e){const [h,m]=e.stamp.slice(3).split(':').map(Number);return (e.stamp.startsWith('오후')?720:0)+h*60+m}
 events.sort((a,b)=>a.day-b.day||minutes(a)-minutes(b));
 for(const e of events){
 if(day!==e.day){day=e.day;log.insertAdjacentHTML('beforeend','<div class="talkDate">'+(day===state.day?'오늘 · ':'')+'DAY '+day+'</div>')}
 if(e.side==='out'&&e.text==='읽음'){log.insertAdjacentHTML('beforeend','<div class="talkDate">읽고 답장하지 않았어요</div>');continue}
 const mine=e.side==='out';
 log.insertAdjacentHTML('beforeend','<div class="bubbleLine '+e.side+'">'+(mine?'':talkFace(id))+'<div>'+(mine?'':'<small>'+nm(id)+'</small>')+'<p>'+esc(e.text)+'</p></div><time>'+(mine?'<span>읽음</span>':'')+e.stamp+'</time></div>');
 }
 const mail=t.mail.find(m=>m.id===id&&!m.reply);
 const conflict=t.rival?.rival===id;
 const options=conflict?triangle(true):mail?reply(mail):[];
 foot.innerHTML='<div class="talkPrompt">'+(options.length?(conflict?'질투 문자에 답장하기':'보낼 답장을 골라 주세요'):'새 메시지가 오면 답장할 수 있어요')+'</div>';
 for(const [label,fn] of options){
 const b=document.createElement('button');b.className='talkSend';b.innerHTML='<span>'+esc(label)+'</span>'+talkIcon('send');
 b.onclick=()=>{
 if(conflict){const r=rows.findLast(x=>x.key==='rival');r.reply=label;r.time=state.energy?'오후 5:45':'오후 9:50';r.order=++t.seq}
 fn();if(conflict)rows.findLast(x=>x.key==='rival').answer=t.news[0];
 syncTalk();openTalk(id)
 };foot.append(b)
 }
 if(!chatPane.open)chatPane.showModal();
 log.scrollTop=log.scrollHeight;
}
function openInbox(){
 chatPane.className='talkPane';
 chatPane.innerHTML='<header><strong>채팅</strong><button aria-label="닫기">'+talkIcon('close')+'</button></header><section class="talkLog"></section>';
 chatPane.querySelector('button').onclick=()=>chatPane.close();talkList(chatPane.querySelector('section'));
 if(!chatPane.open)chatPane.showModal()
}
chatPane.onclose=()=>render();
chatPane.addEventListener('click',e=>{if(e.target===chatPane){const r=chatPane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chatPane.close()}});
function townHome(box){
 const t=town();syncTalk();
 const n=Object.values(t.chats).flat().filter(x=>!x.seen).length;
 box.innerHTML='<div class="talkPreview"><button class="talkHead"><span>'+talkIcon('talk')+'채팅 '+(n?'<b>'+n+'</b>':'')+'</span><small>전체 보기 '+talkIcon('arrow')+'</small></button><div class="talkRows"></div></div><div class="townPlan"><div class="townBar"><b>'+['밤 · 잠들기 전','저녁 · 약속 시간','아침 · 오늘 할 일'][state.energy]+'</b><span>'+t.cash.toLocaleString('ko-KR')+'원</span></div><div class="townBtns"></div></div>';
 box.querySelector('.talkHead').onclick=openInbox;talkList(box.querySelector('.talkRows'),2);
 actions(box.querySelector('.townBtns'));
 for(const text of [t.plan&&'저녁 약속 · '+nm(t.plan)+' 만나기',t.gift&&'선물 준비 완료 · '+nm(t.gift)+'의 '+voices[t.gift][4],...t.news].filter(Boolean)){
 let p=document.createElement('p');p.textContent=text;box.querySelector('.townPlan').append(p)
 }
}

const shellBeforeTown=mainShell;
mainShell=function(html){
 const t=town();shellBeforeTown(html);
 if(page==='album'){
 let box=document.createElement('section');box.className='panel';box.innerHTML='<h2>우리의 결말</h2>'+ (Object.entries(gallery.finals).map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('')||'선택에 따라 달라진 결말이 여기에 남아요.');document.querySelector('.menu').after(box);return;
 }
 const strip=document.querySelector('.day-strip');if(!strip)return;
 morning();
 let box=document.createElement('section');box.className='townBox';
 townHome(box);
 strip.before(box);
};
const css=document.createElement('style');
css.textContent='.townBox,.townDialog{background:#fffaf6;color:#493445;border:1px solid #eddae2;border-radius:22px;padding:18px;margin:14px auto;font:inherit;line-height:1.6}.townDialog{margin:auto;width:min(390px,90vw);box-sizing:border-box}.townDialog::backdrop{background:#28173380}.townDialog .btn:not(:first-child){width:100%;margin:4px 0;white-space:normal}.townBar,.townBtns{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.townBar{justify-content:space-between}.townMail{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px;margin:12px 0}.townMsg{text-align:left;cursor:pointer;border:1px solid #f1dbe5;background:white;border-radius:15px;color:#483442;font:inherit;font-size:14px;padding:12px;line-height:1.7;word-break:keep-all}.townMsg b,.townMsg span{color:#a13563}.townMsg:disabled{cursor:default;background:#f6eff2;opacity:1}.townMsg:enabled:hover{border-color:#c55a86}.townBox p{font-size:14px;margin:8px 0 0}.shutter{background:linear-gradient(90deg,#eee 35%,#ffb8cb 35% 65%,#eee 65%);border-radius:20px;margin:15px}.shutter i{display:block;width:10%;text-align:center;animation:beatTown 1s infinite alternate linear;color:#a03564}@keyframes beatTown{from{transform:translateX(0)}to{transform:translateX(900%)}}';
css.textContent+=`body:has(.townBox){background:#f6f5f2;color:#302f35}
body:has(.talkPane[open]){overflow:hidden}
.wrap:has(.townBox) .section-header{display:none}
.wrap:has(.townBox) .menu{margin:8px 0 14px}
.wrap:has(.townBox) .top{margin-bottom:10px}
.wrap:has(.townBox) .grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.wrap:has(.townBox) .npc{box-shadow:none;border-color:#e9e5e2}
.wrap:has(.townBox) .day-strip{background:white;border:1px solid #eae6e3;margin:16px 0}
.townBox{display:grid;grid-template-columns:1.12fr 1fr;gap:16px;background:none;margin:0 auto;padding:0;border:none}
.talkPreview,.townPlan{min-width:0;background:white;border:1px solid #eae6e3;border-radius:20px;padding:17px 20px}
.townPlan{background:#fffaf0}
.townBar{margin-bottom:15px;font-size:17px}
.townBar span{font-variant-numeric:tabular-nums;font-size:14px}
.townBtns .btn{background:#fff;border:1px solid #eae2d4;font-size:14px;white-space:normal;padding:10px 13px;min-height:40px;color:#393238;box-shadow:none}
.townBtns .btn.primary,.townBtns .btn:hover{background:#ffe557;color:#302a1c}
.talkPane,.talkPreview{font:15px/1.45 system-ui,-apple-system,"Malgun Gothic",sans-serif;color:#202127;letter-spacing:-.3px}
.talkPane button,.talkPreview button{appearance:none;background:none;color:inherit;font:inherit;border:none;padding:0;cursor:pointer;box-shadow:none;letter-spacing:inherit}
.talkPane button:focus-visible,.talkPreview button:focus-visible{outline:2px solid #417299;outline-offset:-2px}
.talkHead,.talkHead span,.talkHead small,.talkRow,.talkPane header,.talkPane header button,.talkSend{display:flex;align-items:center}
.talkPreview .talkHead{width:100%;justify-content:space-between;font-weight:800;font-size:19px;margin-bottom:4px}
.talkHead span{gap:7px}
.talkHead span svg{background:#ffe500;border-radius:9px;padding:6px;width:31px;height:31px;box-sizing:border-box}
.talkHead small{color:#74757b;font-weight:500;font-size:13px}
.talkHead small svg{width:16px}
.talkHead b,.talkTail b{font-size:12px;background:#f54b43;border-radius:20px;min-width:19px;height:19px;line-height:19px;text-align:center;color:white;padding:0 5px}
.talkPreview .talkRow,.talkPane .talkRow{width:100%;gap:12px;text-align:left;padding:12px 2px;border-radius:12px}
.talkRow:hover{background:#f6f6f6}
.talkFace{width:50px;height:50px;border-radius:38%;overflow:hidden;flex:none;display:grid;place-items:center}
.talkFace .avatar{width:100%;height:100%;display:grid;place-items:center;background:transparent}
.talkFace .avatar .sprite{width:94%;filter:none}
.talkSummary{flex:1;min-width:0}
.talkSummary strong{display:block;font-size:16px;margin-bottom:3px}
.talkSummary span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#696970;font-size:14px}
.talkTail{display:flex;flex-direction:column;align-items:flex-end;align-self:stretch;gap:5px;font-size:12px;color:#777982;padding-top:2px}
.talkPane{width:min(440px,96vw);height:min(750px,92dvh);max-width:none;max-height:none;margin:auto;border:none;padding:0;background:white;border-radius:22px;overflow:hidden;box-shadow:0 25px 80px #1e20353b}
.talkPane[open]{display:flex;flex-direction:column}
.talkPane::backdrop{background:#191e2b72}
.talkPane.thread{background:#b2c7da}
.talkPane header{justify-content:space-between;flex:none;padding:10px 12px;font-size:18px}
.talkPane:not(.thread) header strong{font-size:23px;margin-left:9px}
.talkPane header button{width:40px;height:40px;justify-content:center}
.talkLog{overflow:auto;flex:1;min-height:0;padding:0 18px 18px;overscroll-behavior:contain}
.thread .talkLog{padding:0 14px 16px}
.talkDate{width:fit-content;background:#42576987;color:white;margin:8px auto 19px;border-radius:24px;font-size:12px;padding:4px 13px}
.bubbleLine{display:flex;gap:9px;margin-bottom:15px;align-items:flex-start}
.bubbleLine .talkFace{width:40px;height:40px}
.bubbleLine>div{max-width:65%;min-width:0}
.bubbleLine small{display:block;font-size:13px;margin:0 0 4px 2px;color:#283648}
.bubbleLine p{position:relative;background:#fff;border-radius:12px;font-size:15px;color:#141414;line-height:1.5;margin:0;padding:9px 12px;overflow-wrap:anywhere;word-break:keep-all}
.bubbleLine p:before{content:'';position:absolute;left:-6px;top:8px;border-top:9px solid #fff;border-left:9px solid transparent}
.bubbleLine time{align-self:flex-end;color:#364758;font-size:11px;white-space:nowrap}
.bubbleLine.out{flex-direction:row-reverse}
.bubbleLine.out p{background:#fee500}
.bubbleLine.out p:before{left:auto;right:-6px;border-left:0;border-right:9px solid transparent;border-top-color:#fee500}
.bubbleLine time span{display:block;text-align:right;font-weight:700}
.talkPane footer{flex:none;max-height:46%;overflow:auto;background:#fff;padding:11px 15px calc(12px + env(safe-area-inset-bottom));display:grid;gap:6px}
.talkPrompt{color:#686870;font-size:13px;text-align:center;padding:2px}
.talkPane .talkSend{border-radius:16px;padding:6px 8px 6px 15px;background:#f4f4f5;justify-content:space-between;text-align:left;min-height:42px;font-size:14px}
.talkSend svg{padding:5px;box-sizing:border-box;width:28px;height:28px;border-radius:50%;background:#fee500}
.talkPane .talkSend:hover{background:#fff5ae}
@media(max-width:760px){.townBox{grid-template-columns:1fr;gap:10px}.talkPreview,.townPlan{padding:13px 15px}.wrap:has(.townBox) .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.townBar{margin-bottom:9px}.townBtns .btn{font-size:13px}.talkPreview .talkRow{padding:8px 0}}
@media(max-width:520px){.talkPane{width:100vw;height:100dvh;border-radius:0}.talkPane header{padding-top:calc(8px + env(safe-area-inset-top))}.talkPane footer{max-height:49%}.talkFace{width:44px;height:44px}}
`;
document.head.append(css);
render();
