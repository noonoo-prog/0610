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
function split(reason){
 let id=state.partner;if(!id)return;
 town().ex.push(id);state.partner=null;town().married=false;town().offer=null;
 person(id).spark=0;ending(id,reason,nm(id)+'의 채팅방에 마지막 인사가 남았다. “잘 지내.”');
}
function townChoice(id,type,ch,i){
 const t=town(),p=person(id);
 if(type==='confession'&&scene.data.acceptChoices?.includes(i)===false)town().offer=null;
 if(scene.data.declined)ending(id,'짝사랑',nm(id)+'에게 마음을 전했지만 아직 때가 아니었다.');
 
 if(ch[1]>0||scene.data.declined){p.spark++;if(!t.plan||t.plan===id)p.hurt=Math.max(0,p.hurt-1)}
 if(type==='event'&&chapter(id)===1&&i===voices[id][5]%3)p.spark++;
 if(t.plan===id){p.care++;p.spark++;p.hurt=0;t.plan=null;scene.note=' “약속 기억했네.” 주머니에서 작은 선물을 꺼내 내 손에 쥐여 준다.'}
 if(t.gift===id){p.care+=2;p.envy=0;t.gift=null;scene.note=(scene.note||'')+' “내가 '+voices[id][4]+' 좋아하는 건 어떻게 알았어?”'}
}
function townAfter(id){
 let t=town();
 let rival=[state.partner,t.plan,...ids.filter(x=>person(x).spark>=3)].find(x=>x&&known(x)&&x!==id&&!paired(x)&&!t.ex.includes(x));
 if(rival&&!t.rival&&!t.seen&&(state.partner||t.plan||Math.random()<.5)){
 t.rival={id,rival};t.seen=true;person(rival).envy++;scene.note=(scene.note||'')+' 길 건너에서 '+nm(rival)+'에게 문자가 왔다. “'+voices[rival][1]+'”';
 }
 if(ids.every(x=>person(x).spark>=4)&&!t.all){t.all=true;ending(id,'동네의 인기인','여섯 명에게서 같은 날 생일 파티 초대가 왔다.')}
}
function morning(){
 const t=town();if(t.day===state.day)return;
 Object.assign(t,{day:state.day,seen:false,work:false,call:false,game:false,shop:false,mail:[],news:[],plan:null,encounter:null});
 const free=ids.filter(id=>known(id)&&!paired(id)&&!t.ex.includes(id));
 const pool=[...free].sort((a,b)=>person(b).spark-person(a).spark);
 const first=state.partner||(person(pool[0]||ids[0]).spark?pool[0]:free[(state.day-1)%free.length])||ids.find(known);
 for(const id of [first,townPick(ids.filter(x=>known(x)&&x!==first))].filter(Boolean)){
 t.mail.push(prepareLetter(id));
 }
 if(state.day%2===0)t.encounter=townPick(ids.filter(known));
 t.offer=null;save();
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
 if(state.day%4===0){
 let pool=ids.filter(x=>known(x)&&x!==state.partner&&!paired(x)&&!t.ex.includes(x)&&state.day-(state.last[x]||0)>=3&&person(x).spark<3);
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
const missLines={
momo:[
'나도!! 아 느낌표 하나만 쓰려고 했는데 손이 먼저 갔어 ㅎㅎ',
'잠깐만 나 지금 너무 웃고 있어서 손님이 좋은 일 있냐고 물어봐',
'나 오늘 빵 예쁘게 나온 거 전부 네 앞에만 진열하고 싶었잖아',
'그럼 우리 잠깐 볼까? 나 앞치마만 풀면 돼!',
'나도 보고 싶었어. 사실 이 말 하려고 빵 사진 세 장이나 보냈어',
'방금 식빵한테 나도라고 대답했어… 주방에 아무도 없어서 다행이다',
'어쩐지 오늘 자꾸 문 열리는 소리에 고개가 돌아가더라',
'오늘 내 기분은 네가 다 책임져. 엄청 좋거든 ☀️',
'너 그 말 음성으로도 해 줄 수 있어? 알람으로 쓰고 싶어 ㅋㅋ',
'같이 일할 땐 맨날 봐서 몰랐는데 하루가 이렇게 길었나?',
'나도 ㅠㅠ 오늘 혼자 마감하면 의자 올릴 때 네 생각 엄청 나겠다',
'내가 더! …이거 이겨도 되는 거지?',
'너 오면 주려고 쿠키 구웠는데 자꾸 하나씩 줄어들어. 구조 요청합니다',
'나 지금 네가 좋아하는 거 만들고 있어. 힌트는 나 말고 먹는 거!',
'어떡하지 얼굴 보면 다 티 날 텐데. 뭐가냐고 묻지 마 더 티 나니까',
'그 말 들으니까 갑자기 쉬는 시간 10분이 너무 아깝다. 전화할래?',
'나도 아까 네 컵 꺼냈다가 다시 넣었어. 두 번이나',
'지금 만나면 나 좀 안아도 돼? 밀가루는 털고 갈게!',
'나 버스 창문에 비친 내 얼굴 보고 놀랐어. 입이 귀까지 가 있네',
'방금까지 피곤했는데 다 나았다. 내일도 한 번만 더 처방해 줘 ㅎㅎ'],
rui:[
'나도. 길게 적었는데 결국 이 두 글자더라.',
'방금 같은 줄을 네 번 읽었어. 무슨 뜻인지 아직도 모르겠네.',
'도서관이라 다행이야. 목소리는 못 숨겼을 것 같아.',
'지금 옆자리 비었어. 가방 치운 지는 꽤 됐고.',
'나도 보고 싶었어. 이번엔 지우기 전에 보낼게.',
'혹시 통화 돼? 잠깐 계단으로 나갈게.',
'이런 건 미리 예고 좀 해 줘. 안경을 떨어뜨렸어.',
'네가 자주 앉던 쪽으로 자꾸 눈이 가. 오늘은 창가에 앉았는데도.',
'읽음만 뜨고 답이 늦었지. 좀 좋아하느라.',
'오늘 일기에 쓸 게 생겼네. 한 문장 그대로 옮겨도 돼?',
'나한테 한 말 맞지? 맞으면 더 물어볼 건 없어.',
'책 덮었어. 어디로 가면 돼?',
'이상하네. 헤어진 지 얼마나 됐다고 벌써 같은 생각을 하지.',
'나 그 말 기다렸나 봐. 알림 뜨자마자 봤어.',
'좋아하는 문장에 밑줄 긋는 버릇이 있는데 여긴 그게 안 되네.',
'너한테는 솔직해지기가 어렵다. 조금이라고 쓰면 거짓말이라.',
'잠깐 얼굴 볼래? 반납할 책은 내일 갖다 줘도 되니까.',
'답장 열심히 고르고 있었는데 그냥 네가 보고 싶다.',
'네 이름만 봐도 웃는다고 옆에서 친구가 자리를 옮겼어.',
'다음에는 내가 먼저 말할래. 오늘도 아깝게 늦었거든.'],
sion:[
'야 그거 반칙 ㅋㅋ 나 지금 양손 다 키보드에 있었는데',
'나도. 아 이거 전체 채팅 아니지?',
'잠깐 마이크 껐어. 지금 목소리 들키면 일주일 놀림감임',
'보고 싶으면 파티 초대 좀. 오늘은 현실 서버로',
'너 접속할까 봐 괜히 로비에서 빙빙 돌던 사람 나야',
'캡처했다. 이의 신청은 직접 만나서 받습니다',
'그 말 듣고 방금 벽에다 궁 썼다. 책임져 ㅋㅋ',
'나도 보고 싶었어. …와 이거 쓰는 게 보스보다 어렵네',
'나 지금 웃은 거 어떻게 알았냐. 카메라 꺼져 있는데',
'오늘 방송 제목 정했다. 평정심 잃은 사람의 솔로 플레이',
'너 알림만 소리 다르게 해 놨거든. 방금 의자에서 튀어 오름',
'아 좀만 일찍 말하지. 머리 감기 전에 모자부터 써 버렸잖아',
'내가 먼저 보내려고 채팅창 켰는데 선빵을 맞네',
'잠깐만. 나 지금 네 말투 상상하다가 부활 시간 놓침',
'그럼 디코 들어올래? 게임은 안 켜도 돼',
'내가 더 보고 싶었다에 전 재산 건다. 일단 골드로',
'저장 지점 여기로 할래. 기분 안 좋을 때마다 돌아오게',
'한 번만 더 말해 봐. 아니 잘 들었는데 한 번 더 듣고 싶어서',
'나 지금 진짜 진지해. 너 만나러 갈 때 후드 검정이냐 회색이냐',
'오늘은 네가 로그아웃 인사 먼저 하지 마. 조금만 더 같이 있자'],
doha:[
'어디야. 내가 갈게.',
'나도. 지금은 장갑 벗고 제대로 답하는 중.',
'잠깐 볼까. 십 분이어도 좋아.',
'그 말 직접 듣고 싶다.',
'나 방금 자전거 다시 꺼냈어.',
'오늘은 돌아가는 길로 걸을래?',
'나도 보고 싶었어. 말이 좀 늦었네.',
'시간 돼? 저녁 아직이면 같이 먹자.',
'괜히 공기압 두 번 확인했네. 너한테 연락할 핑계 찾다가.',
'너희 집 앞 그 벤치 아직 있지? 거기서 볼까.',
'통화할래? 손 씻고 바로 걸게.',
'오늘 운동 한 세트 덜 해도 되겠다.',
'나 지금 웃고 있대. 옆에서 왜 그러냐는데.',
'보고 싶다고 해도 되는 거였어? 나 계속 참았는데.',
'우리 엄마한테는 비밀이다. 벌써부터 날짜 잡으실라.',
'응. 나도 많이.',
'데리러 갈까? 혼자 걷고 싶으면 전화만 하고.',
'네가 좋아하던 붕어빵집 열었어. 두 봉지 살까?',
'문자로 하니까 쉽네. 얼굴 보면 또 딴소리 할 것 같아.',
'그럼 다음에 헤어질 때 다음 약속부터 잡자.'],
eden:[
'이거 참. 멋있게 답장하고 싶었는데 나도요밖에 안 떠올라요.',
'방금 단골손님이 나한테 팁 줬어요. 그렇게 웃으니까 보기 좋다고.',
'그 말 한 번 더 해 주면 오늘 마감은 제가 아니라 동생이 합니다.',
'보고 싶었던 사람끼리 저녁 한 끼 어때요?',
'나도요. 이번엔 장난 하나도 안 섞었어요.',
'번호 따길 잘했네. 그날의 나한테 한 잔 사야겠어요.',
'어쩌지. 직접 들으면 더 좋을 것 같은데.',
'오늘 예약 한 자리 남았어요. 바깥쪽 말고 제 옆이요.',
'지금 전화하면 목소리 떨릴 것 같아서요. 한 10초만 줘요.',
'원래 이런 말 잘해요? 나 지금 물 따르다 잔 넘쳤는데.',
'내가 먼저 말하려고 했는데. 다음번엔 양보해 줘요.',
'이렇게 불쑥 들어오면 저는 어디로 숨으라고요 ㅋㅋ',
'오늘 제일 비싼 메뉴보다 그 한마디가 더 반갑네요.',
'나도 보고 싶었어요. 괜히 휴대폰 뒤집어 놨다가 또 보고.',
'그쪽이 보고 싶은 게 저 맞죠? 지난번에 준 치즈케이크 말고?',
'지금 거울 봤는데요. 나 귀까지 빨개지는 거 처음 알았어요.',
'보고 싶을 때마다 말해 주면 안 돼요? 하루에 몇 번이라도.',
'이 말은 읽고도 안 읽은 척하고 싶네요. 알림창에 좀 더 두게.',
'내가 데리러 가도 돼요? 오늘은 손님 말고 데이트 상대로.',
'한 가지 고백할까요. 오늘 선곡 전부 그쪽 취향이에요.'],
haejun:[
'야 우리 어제도 봤… 이라고 쓰다가 지웠다. 나도.',
'이거 영화부 단톡에 안 보내고 나한테 보낸 거 맞지? 다행이다.',
'잠깐만. 방금 대사 너무 좋아서 한 번만 더 갈게요. 큐.',
'나도 보고 싶었어. 이 말 하는 데 고등학교 졸업하고 몇 년이 걸렸냐.',
'너 없는 날에도 팝콘 반반으로 시키는 병이 생겼어.',
'지금 영사실인데 나 혼자 로맨스 찍고 있음',
'내가 이래서 너랑 친구 하기 어렵다고 했잖아 ㅋㅋ',
'전화해도 돼? 오랜만에 네가 먼저 끊어 하는 거 해 보자.',
'오늘 동아리 영상 정리하다 네 부분만 세 번 돌려 봤어. 편집 때문에 두 번. 한 번은 그냥.',
'그 말 하려고 이렇게 오래 뜸 들였어? 나는 아침부터 쓰고 지웠는데.',
'우리 옛날에 쓰던 캠코더 아직 돼. 오늘부터 2편 찍을래?',
'지금 네 자리 옆에 누가 앉아서 괜히 서운해. 표 판 사람은 난데.',
'나도. 이상하게 좋은 장면 나오면 화면보다 옆을 먼저 보게 돼.',
'영화 끝나면 나올래? 오늘은 엔딩 크레딧 건너뛸 수 있어.',
'와 너 아직도 사람 방심할 때 훅 들어오는 거 똑같다.',
'그럼 만나자. 이번엔 동창들한테 몇 시 되냐고 안 물어볼게.',
'너 지금 웃고 있지. 나도 똑같은 표정일걸.',
'이거 내 인생 명대사 1위 바뀌었는데?',
'보고 싶다길래 셀카 찍었다가 포기했어. 실물로 보자.',
'다음 장면은 둘이 편의점 앞에서 컵라면 먹는 걸로 어때? 그때처럼.']
};
function missReply(id){
 const p=person(id),lines=missLines[id];
 if(!p.missBag?.length){
  const bag=lines.map((_,i)=>i);
  for(let i=bag.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [bag[i],bag[j]]=[bag[j],bag[i]];
  }
  if(bag[bag.length-1]===p.lastMiss)[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];
  p.missBag=bag;
 }
 p.lastMiss=p.missBag.pop();
 const msg=lines[p.lastMiss];
 if(id==='sion'&&person(id).revealed==null)return msg.replace('마이크 껐어','음성 채팅 껐어').replace('전체 채팅','길드 채팅').replace('오늘 방송 제목 정했다.','오늘 내 상태 메시지 정했다.');
 return msg;
}

function reply(m){
 let t=town(),id=m.id,p=person(id),late=state.energy<2;
 function send(text,response){m.reply=text;m.answer=response;logDay(id,text,nm(id)+' “'+response+'”')}
 const opts=[];
 if(state.energy&&state.last[id]!==state.day&&!t.plan)opts.push(['저녁에 만나자',()=>{t.plan=id;send('저녁에 만나자',(late?'이제 봤구나. ':'')+tone[id][0])}]);
 opts.push(['보고 싶었어',()=>{if(!blocked(id)){p.spark+=id==='eden'?2:1;send('보고 싶었어',missReply(id))}else send('보고 싶었어','우리 천천히 얘기하자.')}],
 ['오늘은 푹 쉬어',()=>{p.care++;p.hurt=Math.max(0,p.hurt-1);send('오늘은 푹 쉬어',tone[id][2])}],
 ['읽고 답장하지 않기',()=>{p.hurt+=id==='momo'?2:1;m.reply='읽음';m.answer='…'}]);
 if(state.partner===id&&current(id)===10)return [['시간 내서 같이 얘기하자',()=>send('시간 내서 같이 얘기하자',tone[id][0])],['생각할 시간이 필요해',()=>send('생각할 시간이 필요해','…')]];
 if(m.first){m.joke=introResponses[id][0];m.payoff=introResponses[id][1];opts[opts.length-3]=['연락 줘서 반가워',()=>{p.care++;send('연락 줘서 반가워',{momo:'나도! 내일은 같이 출근하자 ㅎㅎ',rui:'저도요. 저장해도 되죠?',sion:'게임 밖에서 톡하니까 괜히 어색하네 ㅋㅋ',doha:'응. 잘 자.',eden:'다행이에요. 저 혼자 들뜬 줄 알았어요.',haejun:'내 번호 아직도 영화부 막내로 저장돼 있는 거 아니지?'}[id])}]}
 if(!m.first&&!blocked(id)&&state.partner!==id&&chapter(id)>=2){
 const react={momo:'누나???? 누구랑요? 저 지금 빵집 앞인데요 ㅠㅠ',rui:'목적이 서로 알아가는 거라면 내가 대신하면 안 되는 거야?',sion:'ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ\n…몇 시에 끝나는데',doha:'하지 마. …나랑 밥 먹자.',eden:'좋은 분이면 좋겠네요. 거짓말이에요.',haejun:'아 그래? 잘하고 와 ㅋㅋ\n…끝나면 전화해도 돼?'};
 opts.push(['나 오늘 소개팅해',()=>{p.envy++;send('나 오늘 소개팅해',react[id])}])
 }
 if(m.joke)opts.splice(1,0,[m.joke,()=>{p.spark+=['haejun','eden'].includes(id)?2:1;p.care++;send(m.joke,m.payoff)}]);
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
function chooseWho(title,fn,filter=()=>true){ask(title,'누구에게 마음을 전할까?',ids.filter(known).filter(filter).map(id=>[nm(id),()=>fn(id)]))}
function actions(root){
 const t=town(),a=state.partner,e=state.energy;
 function btn(label,fn,hot=false){
 const b=document.createElement('button');b.className='btn'+(hot?' primary':'');b.textContent=label;b.onclick=fn;root.append(b)
 }
 if(t.rival)btn('💬 '+nm(t.rival.rival)+'의 질투 문자',()=>openTalk(t.rival.rival),true);
 if(t.encounter&&e&&state.last[t.encounter]!==state.day)btn('우연히 마주친 '+nm(t.encounter),()=>{
 let id=t.encounter;ask(nm(id),'갑자기 비가 온다. 둘 사이에 작은 우산 하나.',[['어깨를 붙여 같이 쓴다',()=>{person(id).spark++;t.encounter=null;logDay(id,'소나기','“네 쪽으로 더 기울여. 나 이미 젖었어.”')}],['우산을 건네고 뛴다',()=>{person(id).care++;t.encounter=null;logDay(id,'소나기','“야! 같이 가!” 빗속에서 둘 다 웃었다.')}]] )});
 if(e===2&&!t.work)btn('카페 알바 +1만원',()=>{t.work=true;state.energy--;t.cash+=10000;logDay('momo','알바','마감까지 끝내니 벌써 저녁이다.');if(t.cash>=100000&&!t.rich){t.rich=true;ending('momo','연애보다 통장','첫 10만 원을 모았다.')}refresh()});
 if(ids.some(x=>known(x)&&state.last[x]!==state.day)&&e&&!t.shop&&!t.gift&&t.cash>=5000&&ids.some(x=>state.last[x]!==state.day))btn('선물 준비 5천원',()=>chooseWho('다음 만남에 전달할 선물',id=>{t.shop=true;t.cash-=5000;t.gift=id},id=>state.last[id]!==state.day));
 if(ids.some(known)&&!e&&!t.call)btn('밤 전화',()=>chooseWho('잠들기 전 전화',id=>{t.call=true;let p=person(id);p.hurt=0;p.envy=0;p.care++;logDay(id,'통화',nm(id)+' “목소리 들으니까 마음이 풀린다. 잘 자.”')}),true);
 if(!a)for(const id of t.ex)if(!paired(id)&&person(id).care>=2)btn(nm(id)+'에게 재회 신청',()=>ask('다시 만날까?',nm(id)+' “우리가 달라질 수 있을까?”',[['처음부터 다시 시작하자',()=>{if(person(id).hurt||person(id).envy)return logDay(id,'재회','“먼저 전화로 오해를 풀고 싶어.”');startLove(id);state.partner=id;ending(id,'재회','같은 길을 다시 손잡고 걸었다.')}]]));
 if(a){
 if(!t.game)btn('네 컷 사진 찍기',()=>photo(a));
 btn('관계 이야기',()=>ask(nm(a),'우리 잠깐 이야기할까?',[['계속 함께하자',()=>logDay(a,'약속','“응, 내일도 같이 걷자.”')],['이별을 말한다',()=>split('이별')]]));
 }
}
const chatPane=document.createElement('dialog');
chatPane.className='talkPane';
chatPane.setAttribute('aria-label','거봉톡');
document.body.append(chatPane);
const talkIcon=(name)=>'<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+({back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6L6 18',talk:'M21 11a9 8 0 1 0-15 6l-1 4 5-2a9 8 0 0 0 11-8Z',arrow:'M9 6l6 6-6 6',send:'M12 20V4M5 11l7-7 7 7'})[name]+'"/></svg>';
const talkFace=id=>'<span class="talkFace">'+faceTile(id)+'</span>';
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
 const row=record(m.id,'mail',m.msg,m.at||(i?'오전 8:23':'오전 8:12'));if(m.fromMe)row.fromMe=true;
 if(m.reply&&!row.reply){
 Object.assign(row,{reply:m.reply,answer:m.answer,seen:true,order:++t.seq,time:['오후 10:10','오후 6:30','오전 9:05'][state.energy]});
 }
 }
 if(t.rival)record(t.rival.rival,'rival',voices[t.rival.rival][1],state.energy?'오후 5:40':'오후 9:45');
 save();
}
function talkList(root,limit){
 const t=town();
 const all=Object.keys(t.chats).filter(id=>known(id)&&ids.includes(id)&&t.chats[id].length).sort((a,b)=>t.chats[b].at(-1).order-t.chats[a].at(-1).order);
 if(!all.length)root.innerHTML='<p>첫 만남이 끝나면 여기에 연락이 와요.<br>아래에서 먼저 만나고 싶은 사람을 골라 보세요.</p>';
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
 const events=rows.flatMap(r=>[...(r.fromMe?[{...r,side:'out',text:'뭐 해?',stamp:r.clock}]:[]),{...r,side:'in',text:r.msg,stamp:r.clock},...(r.reply?[{...r,side:'out',text:r.reply,stamp:r.time},...(r.answer&&r.reply!=='읽음'?[{...r,side:'in',text:r.answer,stamp:r.time}]:[])]:[])]);
 function minutes(e){const [h,m]=e.stamp.slice(3).split(':').map(Number);return (e.stamp.startsWith('오후')?720:0)+h*60+m}
 events.sort((a,b)=>a.day-b.day||minutes(a)-minutes(b));
 for(const e of events){
 if(day!==e.day){day=e.day;log.insertAdjacentHTML('beforeend','<div class="talkDate">'+(day===state.day?'오늘 · ':'')+'DAY '+day+'</div>')}
 if(e.side==='out'&&e.text==='읽음'){log.insertAdjacentHTML('beforeend','<div class="talkDate">읽고 답장하지 않았어요</div>');continue}
 const mine=e.side==='out';
 log.insertAdjacentHTML('beforeend','<div class="bubbleLine '+e.side+'">'+(mine?'':talkFace(id))+'<div>'+(mine?'':'<small>'+nm(id)+'</small>')+'<p>'+esc(e.text).replaceAll('\n','</p><p>')+'</p></div><time>'+(mine?'<span>읽음</span>':'')+e.stamp+'</time></div>');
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
 const list=chatPane.querySelector('section');
 list.insertAdjacentHTML('beforebegin','<p class="firstHint">프로필을 눌러 대화 열기 · 오늘 연락이 없던 친구에게는 “뭐 해?”를 보내요.</p>');
 list.before(friendsBar());
 chatPane.querySelector('button').onclick=()=>chatPane.close();talkList(chatPane.querySelector('section'));
 if(!chatPane.open)chatPane.showModal()
}
chatPane.onclose=()=>render();
chatPane.addEventListener('click',e=>{if(e.target===chatPane){const r=chatPane.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)chatPane.close()}});
function townHome(box){
 const t=town();t.mail=t.mail.filter(m=>known(m.id)||m.reply);syncTalk();
 const n=ids.filter(known).flatMap(id=>t.chats[id]||[]).filter(x=>!x.seen).length;
 box.innerHTML='<div class="talkPreview"><button class="talkHead"><span>'+talkIcon('talk')+'채팅 '+(n?'<b>'+n+'</b>':'')+'</span><small>먼저 톡 · 전체 보기 '+talkIcon('arrow')+'</small></button><div class="talkRows"></div></div><div class="townPlan"><div class="townBar"><b>'+['밤 · 잠들기 전','저녁 · 약속 시간','아침 · 오늘 할 일'][state.energy]+'</b><span>'+t.cash.toLocaleString('ko-KR')+'원</span></div><div class="townBtns"></div></div>';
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
// Topic, five exchanges per topic. Each row contains an invitation, a comic reply and its payoff.
const letterBook={
momo:[["누나, 오늘 딸기 타르트 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 소금빵 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 밤식빵 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 버터 쿠키 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["복숭아 파이 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 레몬 마들렌 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 초코 스콘 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 호두 파이 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 꿀 카스텔라 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["고구마 케이크 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 바닐라 라테 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 자몽 에이드 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 딸기 우유 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 따뜻한 코코아 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["유자차 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 연유 커피 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 복숭아 아이스티 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 말차 라테 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 사과 주스 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["밀크티 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나한테 제일 먼저 딸기 타르트 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 소금빵 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 밤식빵 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["버터 쿠키 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 복숭아 파이 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 레몬 마들렌 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 초코 스콘 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 호두 파이 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["꿀 카스텔라 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 고구마 케이크 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 바닐라 라테 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 자몽 에이드 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 딸기 우유 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["따뜻한 코코아 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 유자차 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 연유 커피 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 복숭아 아이스티 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 말차 라테 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["사과 주스 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 밀크티 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["오늘 딸기 타르트 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 소금빵 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["밤식빵 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 버터 쿠키 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 복숭아 파이 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 레몬 마들렌 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 초코 스콘 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["호두 파이 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 꿀 카스텔라 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 고구마 케이크 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 바닐라 라테 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 자몽 에이드 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["딸기 우유 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 따뜻한 코코아 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 유자차 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 연유 커피 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 복숭아 아이스티 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["말차 라테 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 사과 주스 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 밀크티 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["누나 오면 딸기 타르트 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["소금빵 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 밤식빵 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 버터 쿠키 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 복숭아 파이 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 레몬 마들렌 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["초코 스콘 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 호두 파이 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 꿀 카스텔라 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 고구마 케이크 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 바닐라 라테 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["자몽 에이드 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 딸기 우유 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 따뜻한 코코아 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 유자차 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 연유 커피 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["복숭아 아이스티 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 말차 라테 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 사과 주스 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 밀크티 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["딸기 타르트 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 소금빵 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 밤식빵 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 버터 쿠키 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 복숭아 파이 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["레몬 마들렌 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 초코 스콘 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 호두 파이 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 꿀 카스텔라 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 고구마 케이크 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["바닐라 라테 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 자몽 에이드 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 딸기 우유 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 따뜻한 코코아 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 유자차 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"],["연유 커피 하나 포장해 놨어요. 누나 거예요!","포장비는 웃음으로","방금 너무 많이 내셨어요 ㅎㅎ"],["누나, 오늘 복숭아 아이스티 남겨 둘까요?","사장님 결재 받았어?","누나가 제 최종 결재자예요!"],["누나한테 제일 먼저 말차 라테 보여 주려고 사진 찍었어요!","시급은 빵으로 받을게","제 몫까지 드릴게요"],["오늘 사과 주스 담당은 저예요. 누나 심사 부탁해요","선배님 믿어도 되죠?","오늘은 명찰 똑바로 달았어요"],["누나 오면 밀크티 같이 먹고 싶어요 ㅎㅎ","내 몫은 두 배야","저도 두 배로 보고 싶었어요"]],
rui:[
'추리소설|시집|여행 에세이|단편집|그림책|고전 소설|동화집|산문집|사진집|희곡집',
'첫 문장|마지막 장|작가의 말|표지 그림|헌사|첫 번째 삽화|제목|목차|머리말|뒤표지 문구',
[
['새로 온 @, 네가 좋아할 것 같아. …사실 같이 읽고 싶어서 두 권 샀어.','@ 한 권은 베개로 써도 돼?','응. 잠들 때까진 내가 읽어 줄게.'],
['@ 읽다가 네 웃음소리가 들린 것 같아. 가게에 나 혼자였는데.','@에 오디오북 기능이 자동 탑재됐나 봐','네 목소리 버전이면… 살 것 같아.'],
['@ 반납일은 지났어. 근데 네가 다시 올 핑계도 사라질까 봐 연장했어.','@ 연체료 대신 내 노동력 어때?','그럼 같이 책 정리해 줘. 천천히. 아주 천천히.'],
['@ 사이에 쪽지 넣었어. 내가 없는 데서 읽어 줘. 얼굴 관리가 안 될 것 같아서.','@ 압수. 저자 공개 낭독을 요청합니다','…불 끄고 읽으면 안 돼?'],
['@ 한 권 읽는 동안 네 어깨에 기대도 될까? 오늘은 글자가 잘 안 들어와.','@ 완독 예상 시간 32년. 괜찮아?','응. 다음 권도 있어.'],
['이 책의 @, 네 생각이 났어. 왜인지 설명하려니까 고백 같네.','@ 담당자 불러. 내 초상권은?','내 머릿속에만 있어서… 나랑 합의해야 돼.'],
['네가 좋다고 했던 @, 나도 이제 좋아해. 네 표정이 같이 떠올라.','@보다 내 얼굴이 더 잘 팔릴 텐데','한정판으로 부탁해. 한 부만.'],
['@ 얘기로 시작하면 자연스러울 줄 알았어. 음… 오늘 시간 있어?','@ 토론회 드레스코드는 잠옷인가요?','담요까지 챙겨 오시면 앞자리예요. 내 옆.'],
['@ 보다가 연필로 네 이름 쓸 뻔했어. 공용 책인데.','@ 옆에 공동 저자로 데뷔할게','그럼 내 이름 옆에 네 이름이 오네. 좋다.'],
['@ 기억나? 너랑 의견 갈렸던 거. 그날 네가 계속 생각나서 다시 봤어.','@ 재판을 신청합니다. 증인은 고양이 한 마리','판결은 보류할게. 또 만나야 하니까.']
]],
sion:[["오늘 2인 던전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["보스전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["낚시 대회 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 점프 맵 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["숨바꼭질 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 속도전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["카트 경주 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["길드전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 협동 퍼즐 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["미니 게임 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 장비 강화 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["타임 어택 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["커플 퀘스트 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 밤샘 레이드 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["랭크전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 주간 도전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["신규 맵 탐방 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["길드 퀘스트 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 요리 대회 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["아이템 파밍 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["2인 던전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["보스전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 낚시 대회 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["점프 맵 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 숨바꼭질 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["속도전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["카트 경주 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 길드전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["협동 퍼즐 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 미니 게임 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["장비 강화 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["타임 어택 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 커플 퀘스트 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["밤샘 레이드 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 랭크전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["주간 도전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["신규 맵 탐방 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 길드 퀘스트 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["요리 대회 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 아이템 파밍 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["2인 던전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 보스전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["낚시 대회 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 점프 맵 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["숨바꼭질 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["속도전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 카트 경주 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["길드전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 협동 퍼즐 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["미니 게임 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["장비 강화 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 타임 어택 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["커플 퀘스트 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 밤샘 레이드 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["랭크전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["주간 도전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 신규 맵 탐방 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["길드 퀘스트 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 요리 대회 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["아이템 파밍 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["나 2인 던전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["보스전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 낚시 대회 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["점프 맵 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["숨바꼭질 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 속도전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["카트 경주 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 길드전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["협동 퍼즐 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["미니 게임 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 장비 강화 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["타임 어택 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 커플 퀘스트 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["밤샘 레이드 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["랭크전 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 주간 도전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["신규 맵 탐방 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 길드 퀘스트 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["요리 대회 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["아이템 파밍 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["2인 던전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 보스전 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["낚시 대회 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["점프 맵 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 숨바꼭질 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["속도전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 카트 경주 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["길드전 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["협동 퍼즐 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 미니 게임 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["장비 강화 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 타임 어택 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["커플 퀘스트 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["밤샘 레이드 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 랭크전 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"],["주간 도전 끝나면 전화해도 돼? 할 얘기 있음","또 내 장비 빌리려고?","아니 그냥 목소리 듣고 싶어서"],["오늘 신규 맵 탐방 도전할 사람? 딱 한 자리 남음","버스비 얼마야","네가 운전해 난 탈게"],["길드 퀘스트 연습하다 네 기록 봤어. 이게 사람이냐 ㅋㅋ","오늘은 궁수가 힐해라","활에 물약 묶어 볼게"],["요리 대회 같이 할래? 나 오늘 진짜 얌전히 할게","녹음해 뒀다","증거 인멸 얼마면 됩니까"],["나 아이템 파밍 하다가 웃겨서 의자에서 넘어질 뻔함","의자는 무사하고?","내 자존심만 입원함"]],
doha:[
'강변|소방서 앞|편의점 옆|학교 뒤|골목 입구|다리 밑|큰길 건너|공원 안|분수대 쪽|시장 끝',
'목도리|손난로|장갑|우산|물병|보조 배터리|간식|무릎 담요|손수건|바람막이',
[
['@ 도착. 천천히 와. 기다리는 것도 좋아.','@에서 망부석 되면 내가 닦아 줄게','응. 일단 살아 있을 때 봐.'],
['@ 쪽으로 돌아가자. 십 분 더 걸려. 너랑.','@ 우회 요금은 애교로 결제돼?','돼. 선불.'],
['@에서 네 뒷모습인 줄 알고 손 흔들었어. …다른 사람이었어.','@에 내 복제인간 풀어 놓은 거 들켰네','원본 와. 확인하게.'],
['@ 지나가다 멈췄어. 여기서 네가 처음 내 이름 불렀잖아.','@ 일대에 도하 기념비 세우자','이름 두 개 새겨.'],
['@에 자전거 세웠어. 오늘은 걸을래. 손 비워 놨어.','@ 자전거가 유기 신고하면 어떡해','데려오지 뭐. 한 손이면 돼.'],
['@ 챙겼어. 네 거 먼저. 내 건 남으면.','@ 복지까지? 정규직 애인 뽑아?','응. 한 자리.'],
['@ 필요하면 말해. 사실 그냥 불러도 돼.','@ 없이 도하만 주문할게. 배송비 얼마야?','직접 받으면 무료.'],
['내 가방에 @ 있어. 네가 지난번에 찾길래.','@ 말고 금괴 찾았던 건 기억 안 나?','그건 아직 모으는 중.'],
['@ 두 개 샀어. 같은 색. 싫으면 내가 바꿀게.','@ 커플템이라니. 동네방네 소문낼 거야','내가 먼저 냈어.'],
['@ 돌려주는 건 다음 주에 해. 또 보게.','@ 인질극이네. 몸값은 국밥 두 그릇?','좋아. 깍두기도.']
]],
eden:[["오늘 창가 자리 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["바 한가운데 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["테라스 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 안쪽 소파 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["계단 옆 테이블 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 주방 앞 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["작은 방 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["벽난로 앞 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 정원 벤치 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["루프톱 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 치즈 플래터 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["올리브 절임 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["복숭아 소다 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 버섯 피자 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["트러플 감자튀김 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 레몬 셔벗 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["토마토 파스타 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["새우 감바스 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 무화과 샐러드 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["포도 주스 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["창가 자리 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["바 한가운데 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 테라스 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["안쪽 소파 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 계단 옆 테이블 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["주방 앞 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["작은 방 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 벽난로 앞 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["정원 벤치 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 루프톱 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["치즈 플래터 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["올리브 절임 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 복숭아 소다 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["버섯 피자 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 트러플 감자튀김 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["레몬 셔벗 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["토마토 파스타 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 새우 감바스 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["무화과 샐러드 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 포도 주스 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["창가 자리 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 바 한가운데 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["테라스 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 안쪽 소파 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["계단 옆 테이블 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["주방 앞 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 작은 방 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["벽난로 앞 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 정원 벤치 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["루프톱 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["치즈 플래터 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 올리브 절임 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["복숭아 소다 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 버섯 피자 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["트러플 감자튀김 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["레몬 셔벗 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 토마토 파스타 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["새우 감바스 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 무화과 샐러드 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["포도 주스 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["오늘 추천은 창가 자리 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["바 한가운데 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 테라스 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["안쪽 소파 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["계단 옆 테이블 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 주방 앞 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["작은 방 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 벽난로 앞 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["정원 벤치 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["루프톱 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 치즈 플래터 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["올리브 절임 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 복숭아 소다 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["버섯 피자 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["트러플 감자튀김 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 레몬 셔벗 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["토마토 파스타 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 새우 감바스 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["무화과 샐러드 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["포도 주스 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["창가 자리 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 바 한가운데 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["테라스 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["안쪽 소파 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 계단 옆 테이블 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["주방 앞 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 작은 방 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["벽난로 앞 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["정원 벤치 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 루프톱 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["치즈 플래터 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 올리브 절임 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["복숭아 소다 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["버섯 피자 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 트러플 감자튀김 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."],["레몬 셔벗 어때요? 같이 있으면 더 좋겠는데.","옆자리도 포함인가요?","그건 제 자리로 남겨 주세요."],["오늘 토마토 파스타 어떠세요?","계산기부터 챙길게요","그 얘기 평생 하실 거죠?"],["새우 감바스 준비해 뒀어요. 편하실 때 들러요.","예약명은 VIP로요","이미 그렇게 적어 놨어요."],["무화과 샐러드 때문에 그쪽 생각이 났어요.","사장님 영업 잘하시네요","이번엔 진심인데 억울하네요."],["오늘 추천은 포도 주스 입니다. 제 취향도 조금 넣었어요.","별점 미리 드려요?","같이 드신 다음에요."]],
haejun:[
'로맨스|추리극|공포 영화|우주 영화|뮤지컬|재난 영화|동물 다큐|시간 여행 영화|액션 영화|무성 영화',
'팝콘 통|낡은 영화표|엔딩 자막|매표소 시계|영사기|빨간 의자|손전등|빈 필름 통|상영 시간표|극장 포스터',
[
['@ 보러 갈래? 네가 웃으면 나도 웃을 거라 장르는 사실 상관없음.','@ 보다가 내가 코 골면 효과음으로 써 줘','좋지. 대신 내 어깨 쪽으로 자야 마이크에 잡힘.'],
['@ 예고편보다 네가 보낸 ㅋㅋ 두 글자가 더 재밌어. 큰일이다.','@ 흥행 참패 원인으로 내 자음 두 개가?','ㅇㅇ 차기작도 부탁해. 이번엔 ㅎㅎ로.'],
['오늘 @ 촬영 끝. 조감독 퇴근합니다. 너 뭐 해? 참고로 나임.','@ 관객 환불은 네 월급으로 해','괜찮아. 예매자 우리 둘임.'],
['@ 찍는 꿈 꿨는데 네가 내 손 잡자마자 깼어. 이어서 찍자.','@ 출연 계약서에 낮잠 조항 넣어 줘','낮잠 두 시간 보장. 손은 장면 연결 때문에 계속 잡아야 됨.'],
['@ 명장면 맞혀 봐. 내 기준 네가 어두워지자마자 내 팔 찾은 순간.','@ 감독판에 팔 저린 장면도 넣어','세 시간 참았다. 올해의 남우주연상 줘.'],
['오늘 @ 보다가 네 생각났어. 이제 극장 안에 안전지대가 없어.','@ 압수하면 증상 호전되나요?','아니요. 환자가 지금 압수하러 올 사람 기다림.'],
['@ 앞에서 사진 찍자. 어릴 때 우리랑 똑같은 구도로. 이번엔 손잡고.','@ 특별 출연인데 분장비는 누가 내?','내가 수염 그려 줄게. 너 고양이 역할 잘했잖아.'],
['@ 때문에 웃던 거 기억해? 난 그날부터 너한테 웃긴 애로 남고 싶었어.','@한테 개그 과외라도 받았어?','응. 방금 수석 졸업함. 네가 웃어서.'],
['@ 옆에 비밀 쪽지 숨김. 힌트는 너고 정답은 나랑 저녁 먹기.','@ 수색 전 스포일러로 범인 검거 완료','자수할게. 같이 밥 먹고 싶었습니다.'],
['@ 얘기로 전화 걸면 받아 줄래? 보고 싶다고 바로 말하기엔 우린 너무 오래 친구라.','@ 다큐 8부작으로 통화할 준비 됐어','1부 제목 정했다. 친구인 척하기 어려웠던 10년.']
]]
};
const tone={
momo:['누나, 마감하고 바로 갈게요!','저도요!','누나도 푹 쉬세요!','누나 오늘은 잠깐 시간 돼요?','잘 지내셨어요?','다 같이 빵 먹을래요?'],
rui:['입구에서 두 번째 책장. …거기서 기다릴게.','한 줄 쓰고 지우기를 세 번 했어. 나도.','응. 오늘은 책 한 권만 읽고 잘게.','말로 하긴 어려워서 적어 뒀어. 만나서 읽어 줄래?','빌려 간 책은 천천히 돌려줘. 잘 지내고 있지?','독서회 빈자리 있어. 친구들이랑 같이 올래?'],
sion:['좋아. 접속 말고 직접 만나자 ㅋㅋ','나도','ㅇㅋ 너도 푹 쉬어','요즘 우리 왜 이렇게 타이밍이 안 맞냐','오랜만이네. 요즘도 게임 해?','길드 모임 올 거지?'],
doha:['응. 데리러 갈게.','나도. 많이.','알았어. 너도 일찍 자.','기다렸어. 다음엔 미리 말해 줘.','잘 지내지. 두고 간 물건 챙겨 놨어.','다들 강변이야. 시간 되면 와.'],
eden:['좋아요. 저녁은 제가 살게요.','저도요.','네. 오늘은 일찍 닫을게요.','저 오늘은 조금 서운했어요.','잘 지내셨어요?','다 같이 식사하실래요?'],
haejun:['두 자리 확보. 가운데 팔걸이는 협상하자.','나 지금 이 톡 열일곱 번째 재생 중.','오늘의 상영은 여기까지. 꿈에서 쿠키 영상 있음.','웃기게 말할 자신이 없어. 이번엔 진지하게 들어 줄래?','길에서 우리 옛날 단골집 봤어. 아직 그대로더라.','오늘 단체 관람! 맨 뒷줄 비어 있음.']
};
function extraLine(id,index){
 if(letterBook[id].length===100)return letterBook[id][index%100];
 const [a,b,templates]=letterBook[id],n=index%100;
 const topic=n%20,kind=(Math.floor(n/20)+topic*3+Math.floor(topic/10)*2)%5;
 const item=(topic%2?b:a).split('|')[Math.floor(topic/2)];
 return templates[kind+(topic%2?5:0)].map(x=>x.replaceAll('@',item).replace('포크 둘','자리 둘'))
}
function nextLetter(id){
 const p=person(id),n=p.letterNo??0;
 p.letterNo=(n+1)%100;
 return extraLine(id,n);
}
function prepareLetter(id,fromMe=false){
 const t=town(),v=tone[id],p=person(id);
 if(blocked(id))return {id,fromMe,msg:v[t.ex.includes(id)?4:5]};
 const status=paired(id)?5:t.ex.includes(id)?4:p.hurt>=2?3:0;
 if(state.partner===id&&current(id)===10)return {id,fromMe,msg:({momo:'누나, 오늘은 제가 먼저 들을게요.',rui:'어제 못 한 이야기, 마저 해도 될까?',sion:'오늘은 마이크 끄고 제대로 얘기하자.',doha:'시간 비워 뒀어. 얼굴 보고 얘기하자.',eden:'편한 시간에 얘기 나눌 수 있을까요?',haejun:'이번엔 농담 안 할게. 얘기하자.'})[id]};
 const [msg,joke,payoff]=status?[v[status]]:nextLetter(id);
 return {id,msg,joke,payoff,fromMe,at:fromMe?['오후 9:55','오후 6:12','오전 9:01'][state.energy]:null};
}
function startLetter(id){if(!known(id))return;
 const t=town();
 if(!t.mail.some(m=>m.id===id))t.mail.push(prepareLetter(id,true));
 openTalk(id)
}
function friendsBar(){
 const nav=document.createElement('nav');nav.className='firstTalk';nav.setAttribute('aria-label','먼저 톡 보내기');
 for(const id of ids.filter(known)){
 const b=document.createElement('button'),sent=town().mail.some(m=>m.id===id);
 b.innerHTML=talkFace(id)+'<span>'+nm(id)+'</span>';b.ariaLabel=nm(id)+(sent?' 대화 열기':'에게 뭐 해? 보내기');
 b.onclick=()=>startLetter(id);nav.append(b)
 }
 return nav;
}
const dateStyle=document.createElement('style');
dateStyle.textContent=`
.story-scene:has(.dateFrame){min-height:0;display:block;background:#fff9f4}
.story-scene:has(.dateFrame):after{display:none}
.dateFrame{position:relative;max-width:580px;margin:auto}
.dateStill{position:relative;overflow:hidden;aspect-ratio:3/2;width:100%;border-radius:17px}
.dateStill>div{position:absolute;inset:-2%;background-repeat:no-repeat}
.dateCompanion{position:absolute;bottom:4%;left:3%;border:3px solid white;box-shadow:0 4px 13px #30162044;border-radius:38%;width:18%;aspect-ratio:1;display:grid;place-items:center}
.dateCompanion .faceTile{width:100%}.story-scene .dateCompanion .avatar{width:94%;transform:none;filter:none}
.townDialog .dateStill{margin:8px auto}
.firstTalk{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:0 9px 13px;border-bottom:1px solid #eee}
.firstTalk button{display:grid;justify-items:center;gap:4px;font-size:13px}
.firstTalk .talkFace{width:min(12vw,48px);height:min(12vw,48px)}
.firstTalk button:hover .talkFace{box-shadow:0 0 0 2px #f8cb00}
.talkPane .firstHint{margin:0 16px 10px;font-size:13px;color:#64616b}
.talkPane .talkSend svg{flex-shrink:0}
.talkPane .talkSend span{word-break:keep-all;overflow-wrap:anywhere}
.talkPane.thread footer{max-height:48%}
`;
document.head.append(dateStyle);

const preRelations=renderRelations;
renderRelations=function(){
 preRelations();
 document.querySelectorAll('.relation').forEach((el,i)=>{
 const id=ids[i];if(!id||!known(id))return;
 const b=document.createElement('button');b.className='btn';b.textContent='지난 회차 보기';b.onclick=()=>{
 const p=person(id),max=state.partner===id?current(id)+(p.after?1:0):chapter(id)+(p.revealed!=null?1:0);
 ask(nm(id)+'의 이야기','다시 보기는 만남 횟수를 쓰지 않아요.',routes[id].slice(0,max).map((d,n)=>[d.title,()=>setTimeout(()=>{
 const choice=d.choices[p.answers?.[n]];
 ask(d.title,[...d.lines.map(([a,x])=>a+'　'+x),...(choice?['나　'+choice[0],choice[2]]:[])].join('\n\n'),[['닫기',()=>{}]]);
 dlg.querySelector('p').style.whiteSpace='pre-line'
 },0)]))
 };el.lastElementChild.append(b);
 })
};
function firstPing(id,index){
 const t=town();
 t.mail=t.mail.filter(m=>m.id!==id);
 const old=t.chats?.[id]?.find(x=>x.day===state.day&&x.key==='mail');if(old)old.key='archive';
 const first=past[id][4][index];
 t.mail.push({id,msg:first[2],first:true,at:state.energy?'오후 5:20':'오후 9:20'});
 scene.note=' 새 메시지가 도착했다.';
}
const introResponses={
 momo:['선배님, 수습 기간에 커피 무제한인가요?','네! 대신 저랑 쉬는 시간도 무조건 세트예요 ㅎㅎ'],
 rui:['도서관에서는 심장 소리도 민폐인가요?','…제 쪽이 더 시끄러울 수도 있어요.'],
 sion:['현실에서도 길드장이 밥 사 줘?','길드장 지갑은 현실에서도 비어 있습니다 ㅋㅋ'],
 doha:['우리 엄마한테도 이 톡 보고해야 돼?','아니. 이번엔 우리끼리.'],
 eden:['이거 계산기로 보내신 거 아니죠?','ㅋㅋㅋ 0 하나도 안 빼고 잘 도착했네요. 다행이다.'],
 haejun:['감독 권한으로 NG. 한 번 더 만나자.','재촬영 무제한 계약서 가져갈게.']
};
dateStyle.textContent+=`
.faceTile,.animalTile{display:block;aspect-ratio:1;width:100%;flex:none;background-image:url(./assets/town/resident-faces.webp);background-size:200% 300%;background-repeat:no-repeat;border-radius:inherit}
.animalTile{background-image:url(./assets/town/resident-pixels.webp);background-size:300% 200%}
.lineup .npc .avatar,.pickFace .avatar{padding:0;width:min(94cqh,96cqw);height:auto}
.talkFace .animalTile{width:92%}
.story-scene:has(.originArt){display:block;min-height:0}
.story-scene:has(.originArt):after{display:none}
.originArt{width:100%;aspect-ratio:2.25;background-image:url(./assets/town/first-meetings.webp);background-size:201% 302%;background-repeat:no-repeat;display:flex;align-items:center;justify-content:flex-end;padding:0 3%;box-sizing:border-box;border-radius:17px}
.originArt .faceTile{width:40%;border-radius:20px;border:3px solid #fffc;box-shadow:0 6px 24px #25133355}
.townDialog{max-height:90dvh;overflow:auto}
.townDialog .originArt{margin:10px auto}
.lineup .npc .quote{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;flex:none;height:2.9em}
.lineup .npc .aff-text{margin-top:auto;padding-top:6px}
.lineup .npc .pill{word-break:keep-all}
@media(min-width:901px) and (max-height:810px){.lineup .npc .quote{display:none}}
@media(max-width:600px){.originArt{aspect-ratio:1.9}.originArt .faceTile{width:48%}}
`;

const beforePastNotes=renderRelations;
renderRelations=function(){
 beforePastNotes();
 document.querySelectorAll('.relation').forEach((el,i)=>{
 const id=ids[i];if(!id)return;
 const b=document.createElement('button');b.className='btn';b.disabled=!canRecall(id);
 b.textContent=b.disabled?'다섯 번째 만남 후 공개':(person(id).revealed!=null?'다시 보기 · ':'✦ ')+recollections[id][0];
 b.onclick=()=>flashback(id);el.lastElementChild.append(b)
 })

};
load();migrate();
