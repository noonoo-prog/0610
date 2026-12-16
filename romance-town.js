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
hearts=function(id){if(!known(id))return '<div class="aff-text">'+esc(past[id][2])+'</div>';
 const p=person(id);
 let hint=paired(id)?nm(paired(id).find(x=>x!==id))+'의 연인':p.hurt>=2?'답장이 눈에 띄게 짧아졌다':p.envy?'다른 사람 얘기에 말이 없다':state.partner===id?(town().married?'함께 사는 사이':'연애 '+(state.day-town().since+1)+'일째'):town().ex.includes(id)?'헤어진 사이':p.spark>=4?'자꾸 내 손을 바라본다':p.spark>=2?'먼저 내일 일정을 묻는다':level(id);
 return '<div class="aff-text">'+hint+'</div>';
};
const baseLevel=level;
level=id=>paired(id)?'친구':town().ex.includes(id)?'옛 연인':baseLevel(id);
function ready(id){const p=person(id);return !paired(id)&&p.hurt<2&&p.envy<3&&trust(id)+p.care>=3&&p.spark>=2}
function townScene(id,type,d){
 const p=person(id);
 if(p.echo&&p.revealed!=null)d={...d,lines:[[nm(id),recollections[id][3][p.revealed][2]],...d.lines]};
 if(type==='confession'&&(!ready(id)||town().ex.includes(id))){
 const why=town().ex.includes(id)?'다시 시작하고 싶으면 밤에 전화해 줘.':paired(id)?'나 지금 만나는 사람 있잖아.':p.hurt>=2||p.envy>=3?'우리 서운했던 얘기부터 하면 안 될까?': '조금 더 시간을 같이 보내고 싶어.';
 return {...d,title:'한 걸음 앞선 마음',lines:[['나','나 너 좋아해. 우리 사귈래?'],[nm(id),why]],acceptChoices:[],choices:[['알겠어. 말해 줘서 고마워.',0,'오늘은 친구로 돌아섰다.'],['내 마음만큼은 진심이야.',0,'대답을 재촉하지 않기로 했다.']],declined:true};
 }
 if(type==='confession')return {...d,lines:[[nm(id),past[id][6]],...d.lines]};
 return d;
}
function townChoice(id,type,ch,i){
 const t=town(),p=person(id);
 if(type==='confession'&&scene.data.acceptChoices?.includes(i)===false)town().offer=null;
 if(scene.data.lines.some(row=>row[1]===recollections[id][3][p.revealed]?.[2]))p.echo=false;
 if(type==='event'&&chapter(id)===0)firstPing(id,i);
 if(scene.data.declined)ending(id,'짝사랑',nm(id)+'에게 마음을 전했지만 아직 때가 아니었다.');
 if(type==='friend'&&i===0)ending(id,'평생 친구','둘이서 매년 오늘 만나기로 했다.');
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
 return lines[p.lastMiss];
}

function reply(m){
 let t=town(),id=m.id,p=person(id),late=state.energy<2;
 function send(text,response){m.reply=text;m.answer=response;logDay(id,text,nm(id)+' “'+response+'”')}
 const opts=[];
 if(state.energy&&state.last[id]!==state.day&&!t.plan)opts.push(['저녁에 만나자',()=>{t.plan=id;send('저녁에 만나자',(late?'이제 봤구나. ':'')+tone[id][0])}]);
 opts.push(['보고 싶었어',()=>{if(!paired(id)&&!t.ex.includes(id)){p.spark+=id==='eden'?2:1;send('보고 싶었어',missReply(id))}else send('보고 싶었어','우리 천천히 얘기하자.')}],
 ['오늘은 푹 쉬어',()=>{p.care++;p.hurt=Math.max(0,p.hurt-1);send('오늘은 푹 쉬어',tone[id][2])}],
 ['읽고 답장하지 않기',()=>{p.hurt+=id==='momo'?2:1;m.reply='읽음';m.answer='…'}]);
 if(m.first){m.joke=introResponses[id][0];m.payoff=introResponses[id][1];opts[opts.length-3]=['연락 줘서 반가워',()=>{p.care++;send('연락 줘서 반가워',{momo:'나도! 내일은 같이 출근하자 ㅎㅎ',rui:'저도요. 저장해도 되죠?',sion:'이쪽은 귓속말이 이렇게 오는구나. 신기하다!',doha:'응. 잘 자.',eden:'다행이다. 나 혼자 들뜬 줄 알았어요.',haejun:'내 번호 아직도 영화부 막내로 저장돼 있는 거 아니지?'}[id])}]}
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
 ask(title,words,[[a,()=>choose(true)],[b,()=>choose(false)]]);dlg.querySelector('p').insertAdjacentHTML('beforebegin',dateArt(title))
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
 if(t.offer&&!paired(t.offer))btn('편지 · '+nm(t.offer)+'의 고백',offer,true);
 if(t.encounter&&e&&state.last[t.encounter]!==state.day)btn('우연히 마주친 '+nm(t.encounter),()=>{
 let id=t.encounter;ask(nm(id),'갑자기 비가 온다. 둘 사이에 작은 우산 하나.',[['어깨를 붙여 같이 쓴다',()=>{person(id).spark++;t.encounter=null;logDay(id,'소나기','“네 쪽으로 더 기울여. 나 이미 젖었어.”')}],['우산을 건네고 뛴다',()=>{person(id).care++;t.encounter=null;logDay(id,'소나기','“야! 같이 가!” 빗속에서 둘 다 웃었다.')}]] )});
 if(e===2&&!t.work)btn('카페 알바 +1만원',()=>{t.work=true;state.energy--;t.cash+=10000;logDay('momo','알바','마감까지 끝내니 벌써 저녁이다.');if(t.cash>=100000&&!t.rich){t.rich=true;ending('momo','연애보다 통장','첫 10만 원을 모았다.')}refresh()});
 if(ids.some(x=>known(x)&&state.last[x]!==state.day)&&e&&!t.shop&&!t.gift&&t.cash>=5000&&ids.some(x=>state.last[x]!==state.day))btn('선물 준비 5천원',()=>chooseWho('다음 만남에 전달할 선물',id=>{t.shop=true;t.cash-=5000;t.gift=id},id=>state.last[id]!==state.day));
 if(ids.some(known)&&!e&&!t.call)btn('밤 전화',()=>chooseWho('잠들기 전 전화',id=>{t.call=true;let p=person(id);p.hurt=0;p.envy=0;p.care++;logDay(id,'통화',nm(id)+' “목소리 들으니까 마음이 풀린다. 잘 자.”')}),true);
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
momo:[
'딸기 타르트|소금빵|밤식빵|버터 쿠키|복숭아 파이|레몬 마들렌|초코 스콘|호두 파이|꿀 카스텔라|고구마 케이크',
'바닐라 라테|자몽 에이드|딸기 우유|따뜻한 코코아|유자차|연유 커피|복숭아 아이스티|말차 라테|사과 주스|밀크티',
[
['@! 맨 예쁜 거 따로 뒀어. 네가 고르는 척만 해 줘 ㅎㅎ','@ 오디션에 외모 심사도 있어?','응. 심사위원은 너야. 난 네가 웃는지만 볼래.'],
['오늘 @ 만들다 손에 밀가루 묻힌 채로 네 톡 열었어. 액정에 지문 대신 하트 생겼다?','@ 먹기 전에 내 지문부터 등록해 줘','출입은 평생 무료야. 설거지는 같이 해 줘야 돼!'],
['@ 한 입만 달라고 할 거지? 네 한 입 크기 이제 알아. 두 개 구웠어.','@ 앞에서 내 턱관절을 과소평가했군','세 개째는 내 거야 ㅋㅋ 반은 줄게.'],
['@ 포장하면 리본 묶는 데 오래 걸려. 네가 조금 더 있다 갔으면 해서.','@에 매듭 백 개 부탁해요','그럼 마감까지 걸려. 같이 퇴근할래?'],
['@ 냄새가 골목까지 나지? 이거 따라 나한테 오면 돼.','@ 냄새 따라왔더니 강아지 여덟 마리랑 경쟁 중','뒷문 열어 줄게. 넌 내 편이잖아.'],
['네가 좋아하는 @, 한 모금 마셔 봤어. 오늘부터 나도 이거 좋아할래.','@ 팬클럽 회비는 뽀뽀 한 번이야','어… 연회비 미리 내도 돼?'],
['@ 잔에 작은 하트 그렸는데 자꾸 커져. 오늘은 좀 많이 보고 싶나 봐.','@ 심장 비대 소견입니다','두근거려서 그래요 선생님. 잠깐 옆에 있어 주세요.'],
['오늘 @ 주문 들어올 때마다 문 쳐다봤어. 혹시 너일까 봐.','@ 스무 잔 배달시키면 분신술 가능?','스무 번 와도 다 알아볼 자신 있어!'],
['@ 들고 산책 갈까? 네가 들기 편한 쪽으로 뚜껑 돌려 놨어.','@보다 손잡이 달린 모모가 좋은데','손잡이는 두 개야. 어느 손 잡을래?'],
['@ 다 마신 뒤에 컵에 남은 얼룩까지 웃는 얼굴이야. 나도 지금 그래.','@ 컵이 나보다 먼저 웃겨 줬어? 질투 나','그럼 직접 와서 이겨 줘 ㅎㅎ']
]],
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
sion:[
'붉은 노을|분홍 구름|새벽 안개|반달|별똥별|비 갠 하늘|한낮의 무지개|햇무리|첫눈|주황빛 보름달',
'옥상 난간|은행나무 길|낡은 육교|버스 정류장|동네 꽃집|기찻길|강변 계단|놀이터 그네|언덕길|세탁소 간판',
[
['지금 밖에 @ 보여? 멀리 있어도 우리 같은 쪽 보고 있겠다.','@ 출연료는 누가 내?','내가. 너랑 같이 보려고 섭외했거든.'],
['@ 찍으러 나왔다가 폰만 봐. 네 답장이 더 귀한 장면이라서.','@한테 밀린 스케줄 사과부터 해','방금 사과했어. 둘이 보러 오라는데?'],
['오늘 사진 제목은 ‘@’. 근데 초점은 네 옆얼굴에 가 있어.','@ 주연인 줄 알았는데 내가 신스틸러네','처음부터 네 단독전이었는데?'],
['@ 색깔 물감으로 만들 수 있을까? 네가 웃을 때 뺨이 딱 그 빛이야.','@ 색상표에 내 볼따구도 등록해 줘','색 이름은 방금 너 생각. 품절 예정입니다.'],
['@ 보이면 소원 하나 빌자. 내 건 네가 오면 벌써 이뤄져.','@ 상대로 소원 리필 되나요?','내 거 하나 더 써. 난 지금 충분해.'],
['@ 앞에서 잠깐 멈췄어. 네가 여기 서면 진짜 예쁠 텐데.','@ 배경으로 여권 사진 가능?','규격 위반이야. 내가 옆에 끼어들 거라.'],
['내 지도에 @ 표시해 놨어. 다음엔 너랑 길 잃고 싶은 곳.','@ 근처에서 조난 신고하면 너 와?','구조대장 출발. 간식도 챙겼어.'],
['@ 지나는데 우리 둘 그림자 생각나. 그땐 그림자가 먼저 손잡았잖아.','@ CCTV에 그림자 연애 찍혔겠다','오늘은 본인들이 직접 출연하자.'],
['@ 사진 한 장 남았어. 그날 네가 카메라 밖에서 날 불렀던 목소리도 기억나.','@ 사진에 내 성대 출연료 붙여 줘','현물 지급할게. 산책 한 시간에 손잡기 포함.'],
['비 오면 @ 색이 확 바뀌어. 우산 하나만 가져와. 가까이서 보여 줄게.','@ 침수되면 오리배 타고 갈게','노는 내가 저을게. 넌 앞에서 웃어 줘.']
]],
doha:[
'강변|우체국 앞|편의점 옆|학교 뒤|골목 입구|다리 밑|큰길 건너|공원 안|분수대 쪽|시장 끝',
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
eden:[
'창가 자리|바 한가운데|테라스|안쪽 소파|계단 옆 테이블|주방 앞|작은 방|벽난로 앞|정원 벤치|루프톱',
'치즈 플래터|올리브 절임|복숭아 소다|버섯 피자|트러플 감자튀김|레몬 셔벗|토마토 파스타|새우 감바스|무화과 샐러드|포도 주스',
[
['@ 예약할래? 옵션에 사장님 동석 체크돼 있던데 ㅋㅋ','@만 예약하고 사장님은 당근에 올릴게','거래 장소는 네 집 앞? 지금 가면 돼?'],
['오늘 @ 쪽은 못 팔겠다. 네가 온다고 할까 봐 자꾸 비워 두네.','@ 공실 책임지고 내가 입주할게','보증금은 네 번호. 아 이미 받았네?'],
['@에서 나 보면서 웃어 봐. 내가 잔 몇 개 떨어뜨리나 세 보게.','@ 입장 전에 배상책임보험 들어야겠네','보험 처리는 내가 할게. 네가 웃기만 하면 돼.'],
['손님들이 @ 조명 예쁘대. 너 앉으면 예쁘라고 바꾼 건데.','@ 조명 감독님 연봉 협상해 드려','월급 대신 너랑 저녁 한 번. 주급으로 바꿀까?'],
['@ 앞만 지나가면 괜히 머리 만져. 너 거기 앉아 있던 날부터.','@에 거울 달아 줄까? 자아도취 전용','내 얼굴 말고 네 반응 보려고 그러는데 ㅋㅋ'],
['@ 시식해 줄래? 너한테 맛있단 말 들으려고 세 번 다시 만들었어.','@ 심사평은 별 다섯 개. 사장님은 보류','재심 청구할게. 단둘이 만나서.'],
['서비스로 @ 나가요. 너한테만. 다른 테이블엔 비밀.','@ 특혜 의혹으로 기자회견 열겠습니다','인정합니다. 좋아하는 사람한테 잘 보이고 싶었습니다.'],
['오늘 @ 주문한 사람한테 네 이름 부를 뻔했어. 영업 방해가 심하다?','@ 매출 손실은 내 미모로 메울게','그럼 흑자 전환인데. 매일 와 줄래?'],
['@ 먹으러 와. 솔직히 메뉴 핑계 안 대면 내가 좀 떨리거든.','@ 빼고 떨리는 사장님만 포장해 주세요','…너 요즘 어디서 그런 거 배워 와?'],
['@ 하나에 자리 둘. 이 정도면 내가 하고 싶은 말 알지?','@ 하나로 두 명 배부를 거라는 착각?','아 ㅋㅋ 두 개 시키자. 자리만 옆에 앉아.']
]],
haejun:[
'로맨스|추리극|공포 영화|우주 영화|뮤지컬|재난 영화|동물 다큐|시간 여행 영화|액션 영화|무성 영화',
'팝콘 통|낡은 영화표|엔딩 자막|매표소 시계|영사기|빨간 의자|손전등|빈 필름 통|상영 시간표|극장 포스터',
[
['@ 보러 갈래? 네가 웃으면 나도 웃을 거라 장르는 사실 상관없음.','@ 보다가 내가 코 골면 효과음으로 써 줘','좋지. 대신 내 어깨 쪽으로 자야 마이크에 잡힘.'],
['@ 예고편보다 네가 보낸 ㅋㅋ 두 글자가 더 재밌어. 큰일이다.','@ 흥행 참패 원인으로 내 자음 두 개가?','ㅇㅇ 차기작도 부탁해. 이번엔 ㅎㅎ로.'],
['오늘 @ 상영 취소. 영사기사가 너 보러 나가고 싶대. 참고로 나임.','@ 관객 환불은 네 월급으로 해','괜찮아. 예매자 우리 둘임.'],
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
momo:['창가 자리 비워 놨어. 오면 두 손부터 녹여 줄게 ☕','아… 방금 우유 거품 넘쳤어. 나도 보고 싶었어!','그럼 앞치마 풀고 쉴게. 너도 밥 꼭 챙겨 먹어.','식은 빵 다시 데우면서 기다렸어. 오늘은 와 줄래?','내가 먼저 웃어 버릴 것 같아. 다시 편하게 인사할까?','다 같이 빵 나눠 먹을래? 네 몫도 있어.'],
rui:['입구에서 두 번째 책장. …거기서 기다릴게.','한 줄 쓰고 지우기를 세 번 했어. 나도.','응. 오늘은 책 한 권만 읽고 잘게.','말로 하긴 어려워서 적어 뒀어. 만나서 읽어 줄래?','빌려 간 책은 천천히 돌려줘. 잘 지내고 있지?','독서회 빈자리 있어. 친구들이랑 같이 올래?'],
sion:['오늘 빛 좋다! 해 지기 전에 보자.','지금 내 표정 찍어 둘걸. 네가 보면 분명 웃을 텐데.','좋아. 혼자 걷다 좋은 풍경 만나면 보내 줄게.','어제 찍은 사진을 자꾸 지우게 돼. 우리 얘기 좀 하자.','예전에 찍은 사진 정리 중이야. 네 것도 보낼까?','오늘 단체 사진 찍자! 다들 옥상에 모이기로 했어.'],
doha:['응. 데리러 갈게.','나도. 많이.','알았어. 너도 일찍 자.','기다렸어. 다음엔 미리 말해 줘.','잘 지내지. 두고 간 물건 챙겨 놨어.','다들 강변이야. 시간 되면 와.'],
eden:['접수 완료. 오늘은 나도 손님 할래. 네 옆자리로 ㅋㅋ','그 말 직접 해 줄래? 이번엔 안 놀릴게. 진짜.','나 쉬는 거 보고 싶으면 가끔 이렇게 말해 줘. 잘 들을게.','웃고 넘기려다가 관뒀어. 나 진짜 좀 서운해.','잘 지냈어? 오랜만이라 첫마디 고르기가 어렵네.','단체 예약 들어왔어. 동네 친구들 모이는데 너도 낄래?'],
haejun:['두 자리 확보. 가운데 팔걸이는 협상하자.','나 지금 이 톡 열일곱 번째 재생 중.','오늘의 상영은 여기까지. 꿈에서 쿠키 영상 있음.','웃기게 말할 자신이 없어. 이번엔 진지하게 들어 줄래?','길에서 우리 옛날 단골집 봤어. 아직 그대로더라.','오늘 단체 관람! 맨 뒷줄 비어 있음.']
};
function extraLine(id,index){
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
 const status=paired(id)?5:t.ex.includes(id)?4:p.hurt>=2?3:0;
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
const storyArtTitles=['딸기 하나의 행방','오늘은 여섯 시에 닫습니다','내 이름을 틀린 컵','마감 후의 단골','쉼표가 세 개인 편지','범인은 몇 페이지에','말을 접어 두는 날','둘만의 독서회','얼굴 없는 우리 사진','전시가 끝난 벽','삼 초짜리 타이머','셔터 없는 산책','답장을 기다리는 벤치','길을 잃어 주는 사람','일요일의 초인종','배달 없는 일요일','아침 단골 두 명','오늘은 사장님도 앉아','예약표에서 내 이름을 지운 날','공 하나 남겨 둔 밤','빌려 쓰지 않은 말','목요일의 첫 상영','식권 열한 번째 장','불 한 번의 뜻','팝콘 한 통이면 돼','우리 집의 작은 상영관','불 끈 카페의 두 번째 잔','책방 셔터 아래의 빛','타이머 없는 옥상','막차 뒤의 정류장','첫 여행','청혼','둘만의 애칭','손끝','커플 아이템','첫 다툼','첫 입맞춤'];
storyArtTitles.push(...storyArtTitles.slice(26,30).map(x=>x+' · 첫 다툼 뒤'));
function dateArt(title){
 const i=storyArtTitles.indexOf(title);if(i<0)return '';
 const sheet=Math.floor(i/16),cols=sheet===2?3:4,k=i%16;
 return '<div class="dateStill" role="img" aria-label="'+esc(title)+'"><div style="background-image:url(./assets/town/date-sheet-'+sheet+'.webp);background-size:'+cols*100+'% '+cols*100+'%;background-position:'+100*(k%cols)/(cols-1)+'% '+100*Math.floor(k/cols)/(cols-1)+'%"></div></div>';
}
const oldDatePicture=scenePicture;
scenePicture=function(c,line){
 if(scene.type!=='date'||result?.momentId)return oldDatePicture(c,line);
 const art=dateArt(scene.data.title);
 if(!art)return oldDatePicture(c,line);
 return '<div class="dateFrame">'+art+'<div class="dateCompanion" style="background:'+c.bg+'">'+faceTile(c.id)+'</div></div>';
};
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

const past={
momo:['카페 알바 동기','첫 출근에 둘 다 신입','느린 커피 · 첫 근무',
['앞치마를 맨 남자가 나를 보자마자 공손하게 허리를 숙였다.','안녕하세요, 오늘부터 일할 모모입니다! 잘 부탁드려요, 선배님.','나도 오늘 처음인데요.','…그럼 방금 오신 열두 분한테 커피는 누가 내려요?','사장님의 문자가 도착했다. 「주문은 내가 받을게. 둘이 창고에서 컵만 꺼내 와.」 나란히 주저앉아 웃었다.','나 긴장하면 웃는 버릇 있어요. 아까 사실 진짜 무서웠어요. …다음 주에도 같은 시간에 나와요?'],
[['근무표 같이 맞출래요?','모모가 내 근무일에 작은 해를 그렸다. “이날은 출근하기 좋겠다.”','해 그려 둔 날 다 같이 일하게 됐어! 나 이번엔 진짜 좋아서 웃는 중이야.','근무표가 온통 노란 해로 가득했다.'],['일단 선배라고 한 번 더 불러 봐요.','“네, 입사 3분 선배님.” 웃다 쏟은 종이컵을 같이 주웠다.','선배님 ㅎㅎ 오늘은 제가 4분 일찍 왔어요. 이제 제가 선배죠?','모모가 시계를 보여 주며 내게 꾸벅 인사를 받아 냈다.'],['아까 안 무서운 척하느라 고생했어요.','모모의 웃음이 잠깐 멈췄다. “다들 제가 신난 줄 알더라고요.”','어제 그 말 고마웠어. 나 오늘도 살짝 무서워. 같이 들어갈래?','모모가 가게 앞에서 내 소매를 살짝 잡고 숨을 골랐다.']],
'정직원이 된 모모와 달리 나는 주말에만 가끔 일을 돕는다. 오늘은 처음으로 손님이 되어 문을 열었다.','그때 열두 명보다 지금 너 한 명이 더 떨려. 좋아하는 사람한테 처음으로 고백하는 거라.'],
rui:['대학 도서관의 옆자리','책 한 권, 마감 두 시간 전','대학 중앙도서관 · 자료실',
['교양 과제 마감 두 시간 전. 건축 사진집의 마지막 한 권을 동시에 잡았다.','…몇 쪽 필요하세요?','전부요. 혹시 그쪽도 같은 수업이에요?','네. 맨 뒷자리요. 매번 창문 열어 주시는 분 맞죠?','내가 놀라자 그가 안경을 올렸다. 귀 끝이 붉어졌다.','책 같이 보실래요? 제가 쓴 메모는 신경 쓰지 마세요. …아, 42쪽은 잠깐만요.'],
[['42쪽은 허락받고 볼게요.','루이가 쪽지 하나를 빼내 접었다. 그 위에 내 이름이 얼핏 보였다.','42쪽, 이제 봐도 돼요. 제가 일하는 책방에 같은 책이 있어요.','42쪽에 쪽지가 있었다. 「수업 끝나고 차 한 잔 하실래요?」'],['전 창문 여는 사람, 그쪽은 닫는 사람?','“맞아요. 추워서요.” 작은 웃음소리에 사서가 우리를 쳐다봤다.','오늘 책방 창문은 반만 열어 놨어요. 타협안이에요.','반쯤 열린 창문 옆에 의자 두 개가 놓여 있었다.'],['저 사실 과제보다 그 메모가 더 궁금해요.','그가 종이를 뒤집어 내 쪽에 밀었다. 「이름 물어보기」 옆에 체크 표시가 생겼다.','목록에 하나 더 적었어요. 책방에 초대하기. 체크해도 될까요?','루이의 수첩에 「책방에 초대하기」가 반듯하게 지워져 있었다.']],
'과제는 무사히 제출했다. 루이가 주말마다 일한다던 골목 책방에 들어서자, 그가 나를 알아보고 손을 들었다.','그때 메모에 쓰고도 못 했던 말이 있어. 다음 학기에 같은 수업이 없어도, 나랑 계속 만나 줄래?'],
sion:['게임 쇼케이스의 길드원','점검 중에 접속한 사람','별의 항구 · 쇼케이스',
['3년 동안 목소리로만 알던 길드원 ‘노을’과 처음 만나는 날. 업데이트 영상이 멎자 전광판 속 붉은 머리 사진사가 나를 똑바로 봤다.','왼쪽으로 두 걸음. 거기 서 있으면 나랑 부딪혀!','…노을?','플래시가 터졌다. 조금 전까지 화면 안에 있던 남자가 내 발밑에 떨어진 카메라를 주워 들었다. 뺨의 별 세 개가 아직 빛나고 있었다.','내가 밤마다 같이 낚시한 사람이 게임 속에 살고 있었다고?','너희는 거길 게임이라고 불러? 난 거기서 태어났어. 근데 너… 목소리랑 똑같이 웃네.'],
[['우리만 아는 첫 파티 암호 말해 봐.','“힐 없어요. 물약 드세요.” 그 시절 내 말투까지 똑같았다.','힐러님, 현실에선 길을 잃어도 지도에 네 위치가 안 떠. 옥상으로 와 줄래?','시온이 종이 지도에 내가 선 자리를 별로 표시했다.'],['잠깐, 네가 내 전설 장비 들고 나왔어?','“그거 아직도 찾아?” 카메라 줄에 내가 잃어버린 별 모양 귀걸이가 달려 있었다.','장비 돌려줄게. 근데 이거 빼면 다시 저쪽으로 갈까 봐… 같이 있어 줄래?','그가 내 손바닥에 귀걸이를 내려놓았다. 아무 일도 일어나지 않자 둘 다 웃었다.'],['일단 손 줘. 또 사라질까 봐.','그의 손은 놀랍도록 차가웠다. “네 쪽은 이렇게 따뜻하구나.”','어제 손 놓고 나서도 계속 따뜻했어. 오늘 너희 세계 노을 같이 볼래?','시온이 이번엔 먼저 손을 내밀었다. 손바닥이 따뜻했다.']],
'행사장 출입증은 빛을 잃었다. 시온의 카메라에는 이 동네 옥상에서 찍은 적 없는 두 개의 달이 떠 있었다.','내가 살던 하늘로 돌아가는 길을 찾았어. 그래도 오늘은 여기 남을래. 네가 어떤 내일을 찍을지 같이 보고 싶어.'],
doha:['엄마 친구 아들','반찬통을 돌려주러 온 날','우리 집 앞 · 일요일 저녁',
['엄마한테 문자가 왔다. 「선영 이모 아들 기억나지? 반찬통 좀 받아 줘.」 초인종이 울렸다.','…오랜만.','도하? 나보다 머리 하나 작던 걔?','그건 초등학교 때고. 이거 받아. 밑에 건 네 거.','어릴 때 내가 당근을 골라낼 때마다 말없이 자기 접시를 내밀던 애였다. 아래 칸에는 당근 없는 잡채가 들었다.','엄마는 다 섞었어. 내가 골랐어. …아직도 싫어하지?'],
[['요즘은 먹어. 그래도 이게 더 맛있겠다.','“그래? 다음엔 반만 뺄게.” 도하가 휴대폰 메모장을 열었다.','당근 반. 적어 뒀어. 다른 건 뭐가 바뀌었어?','도하의 메모장에는 내 이름 아래 달랑 ‘당근 반’만 적혀 있었다.'],['이 정도면 우리 엄마가 널 입양하겠는데?','“그건 곤란해.” 대답이 너무 빨랐다. “남매는 좀.”','어머니가 아들 삼고 싶대. 일단 거절했어.','도하가 우리 엄마가 보낸 아들 하트 이모티콘을 심각하게 보여 줬다.'],['빈 통은 내가 갖다 줄게. 너 언제 쉬어?','“일요일.” 문이 닫히려는데 그가 덧붙였다. “평일도 여섯 시면 끝나.”','오늘 여섯 시. 통은 두고 와도 돼.','도하의 자전거 바구니는 비어 있었다. 내가 걸어오자 그가 자전거에서 내렸다.']],
'엄마들끼리 약속을 잡아 주던 시절은 지났다. 이번엔 내가 직접 도하의 퇴근길로 나왔다.','엄마한테 네 소식 묻는 거 이제 그만하려고. 앞으로는 내가 직접 들을래. 매일.'],
eden:['친구의 친구 · 번호를 물은 밤','신청곡보다 어려운 한마디','친구 생일 모임 · 골목 와인바',
['친구 지수가 와인바 사장이라며 차이든을 소개했다. “얘 원래 다정하니까 혼자 착각하지 말고.”','지수야, 잠깐만. 나 아직 아무것도 안 했는데?','그렇게 모두한테 다정하세요?','아뇨. 보통은 신청곡을 손목에 적진 않아요.','그가 소매를 걷었다. 파란 볼펜으로 내 신청곡이 적혀 있었다. 다들 떠나자 능숙하던 말투가 딱 한 박자 늦어졌다.','혹시… 번호 물어봐도 돼요? 아, 이거 제 폰 아니네. 계산기를 왜 들고 나왔지.'],
[['계산기 줘 봐요. 제가 눌러 드릴게요.','앞자리 0이 사라졌다. 이든이 결국 자기 폰을 가져오며 귀까지 빨개졌다.','어제 계산기 사건은 영업 비밀로 부탁해요. 사례는 생일 케이크 한 조각 어때요?','이든은 계산기를 서랍 깊숙이 넣고 자물쇠를 채우는 시늉을 했다.'],['그쪽 번호부터 주세요. 제가 연락할게요.','그는 냅킨에 번호를 적었다. 마지막 숫자가 두 번 덧써져 있었다. 집에 와서 내가 먼저 인사를 보냈다.','연락 기다리면서 내 번호로 전화까지 해 봤어요. 잘 적었나 싶어서 ㅋㅋ','그의 폰에 저장된 내 이름은 ‘먼저 연락해 준 사람’이었다.'],['원래 다정하다면서요. 나한테만 다른 건요?','“지금 손 떨리는 거요.” 잔 속 얼음이 달그락거렸다. 나는 내 번호를 불러 줬다.','오늘은 안 떨 거라 큰소리쳤는데 벌써 물 한 잔 엎었어요. 생일에 와 줄래요?','나를 본 이든이 물잔부터 탁자 한가운데로 밀어 놓았다.']],
'이번엔 이든의 생일이었다. 초대장은 단체방이 생기기 한 시간 전에 나한테 먼저 왔다.','처음부터 너한테만 달랐어. 그날 계산기 들고 나간 얘기, 이제 우리 둘이 오래오래 놀리면서 살자.'],
haejun:['고등학교 영화부 짝꿍','졸업작의 사라진 마지막 컷','수요극장 · 동문 상영회',
['고등학교 때 나는 영화부 감독, 윤해준은 촬영 담당이었다. 졸업작 마지막 컷을 날려 먹었다며 내게 일주일 내내 딸기우유를 사 주던 녀석.','감독님. 아직도 뒤에서 세 번째 줄이네?','윤해준? 너 여기서 일해?','응. 영사기사 됐어. 이젠 안 날려 먹으려고.','스크린에 옛 동아리방이 떴다. 교복 입은 내가 책상에 엎드려 잠들어 있었다. 처음 보는 장면이었다.','…사실 파일 안 날렸어. 마지막에 내 목소리가 들어가서 못 보여 줬어. 소리 켜도 돼?'],
[['응. 이번엔 끝까지 틀어 줘.','스피커에서 앳된 목소리가 흘렀다. “야, 나 졸업하면 쟤한테 말할 거다.” 그 뒤로 7초가 비었다.','감독님, 어제 그 7초는 진짜 장비 탓임. 남은 대사는 내가 직접 해도 됨?','해준이 초시계를 켰다. 7초가 지나도록 아무 말도 못 하더니 다시 처음부터 눌렀다.'],['딸기우유부터 내놔. 7년 치 이자까지.','해준은 기다렸다는 듯 좌석 밑에서 딸기우유 두 개를 꺼냈다. 하나엔 내 옛 별명이 적혀 있었다.','이자 계산해 보니 매주 수요일 만나야 완납 가능. 채권자님 일정 어때요?','좌석 아래 딸기우유가 하나 더 있었다. 빨대 포장지에 ‘상환 1회차’라고 적혀 있었다.'],['둘이 있을 때만 듣고 싶어.','해준이 영사실 불을 두 번 깜빡였다. 영화부 때 쓰던 ‘끝나고 남아’ 신호였다.','어제 신호 기억한 사람 너밖에 없더라. 수요일에 우리 둘만 상영할까?','빈 상영관에 불이 두 번 깜빡였다. 그때처럼 내 옆자리에 해준이 털썩 앉았다.']],
'그날 이후로 몇 번의 수요일을 극장에서 보냈다. 이번엔 해준이 영화부 시절 신호에 새 뜻을 붙였다.','졸업작에서 지웠던 말, 이제 녹음해도 돼. 나 그때부터 널 좋아했어. 컷은 네가 해 줘.']
};
const known=id=>!!(chapter(id)||state.partner===id||town().ex.includes(id));
function faceTile(id,animal=false){
 const index=ids.indexOf(id),cols=animal?3:2,rows=animal?2:3,mood=animal?pixelMood(id):0;
 return '<span role="img" aria-label="'+nm(id)+(animal?[' 기본',' 손 인사',' 수줍음',' 하트'][mood]:' 초상')+'" class="'+(animal?'animalTile mood'+mood:'faceTile')+'" style="background-position:'+100*(index%cols)/(cols-1)+'% '+100*Math.floor(index/cols)/(rows-1)+'%"></span>'
}
const prePortrait=portrait;
portrait=function(c,size){return ids.includes(c.id)?'<div class="avatar">'+faceTile(c.id,true)+'</div>':prePortrait(c,size)};
function originArt(id){
 const i=ids.indexOf(id);
 return '<div class="originArt" style="background-position:'+(i%2)*100+'% '+Math.floor(i/2)*50+'%">'+faceTile(id)+'</div>'
}
function memoryOf(id){
 const p=past[id],idx=state.choices[id]?.[0]??0;
 ask(p[1],p[3].join('\n\n')+'\n\n'+p[4][idx][0]+'\n'+p[4][idx][1],[['노트로 돌아가기',()=>{}]]);
 dlg.querySelector('p').style.whiteSpace='pre-line';dlg.querySelector('p').insertAdjacentHTML('beforebegin',originArt(id))
}
const preRelations=renderRelations;
renderRelations=function(){
 preRelations();
 document.querySelectorAll('.relation').forEach((el,i)=>{
 const id=ids[i];if(!id||!known(id))return;
 const b=document.createElement('button');b.className='btn';b.textContent='첫 장면 다시 보기';b.onclick=()=>memoryOf(id);el.lastElementChild.append(b);
 })
};
const loreBefore=storyAt;
storyAt=function(id,n){
 const p=past[id];
 if(n===0)return STORIES[id][0];
 const d=loreBefore(id,n),chosen=state.choices[id]?.[0]??0;
 if(n===1){
 if(id==='eden'||id==='haejun')d.lines=d.lines.filter(row=>!row[1].includes('그날의 대답이 아직'));
 if(id==='haejun')d.lines.shift();
 d.lines.unshift(['나레이션',p[5]],['나레이션',p[4][chosen][3]]);
 }
 if(id==='sion'){
 const turns={2:'셔터가 열리자 사진 속 두 번째 달에 금이 갔다. “저게 다 깨지면 문이 닫혀. 그 전에 집으로 가는 길을 찍어야 돼.”',3:'사진 뒤의 ‘우리 집’은 게임에서 매일 낚시하던 별의 항구였다. 내가 접속을 끊은 밤에도 저곳에선 시간이 흘렀다.',4:'빈칸에 카메라를 대자 낚싯대 두 개가 보였다. “네가 접속 안 한 83일 동안 매일 네 자리를 비워 뒀어.”',6:'카메라를 내 쪽으로 돌린 순간 뷰파인더에 항구가 열렸다. 길을 여는 조건은 달이 아니라, 두 세계의 사람이 같은 사진에 찍히는 것이었다.',7:'현상한 사진을 둘로 나눠 가졌다. 이제 시온은 사진을 들고 두 세계를 오갈 수 있다. “처음으로 로그아웃 인사를 할 수 있겠네.”'};
 if(turns[n])d.lines.push(['나레이션',turns[n]])
 }
 if(n===3&&id==='momo')d.lines.unshift(['나','사장님이 떠난 뒤 가게를 이어받은 모모는 그날처럼 유난히 환하게 웃었다. 나는 그 웃음이 무슨 뜻인지 안다.']);
 if(n===2&&id==='doha')d.lines.unshift(['도하','엄마가 너한테 대신 전해 준다고 했는데, 이번엔 직접 줄 거야.']);
 if(n===2&&id==='rui')d.lines.unshift(['루이','수업은 오늘 종강이잖아. 우리도 여기서 끝나는 건 싫어서.']);
 return d;
};
for(const id of ids){
 const c=cast(id),p=past[id];
 c.tag=p[0];c.quote='“'+p[3][1]+'”';
 STORIES[id][0]={title:p[1],place:p[2],decoration:'✦',lines:p[3].map((x,i)=>[i%2?c.name:i===2?'나':'나레이션',x]),choices:p[4].map(([a,b],i)=>[a,i===1?1:2,b,i===1?1:2])};
}
const beforeIntro=scenePicture;
scenePicture=function(c,line){
 if(scene.type==='event'&&chapter(c.id)===(result?1:0))return originArt(c.id);
 return beforeIntro(c,line)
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
 sion:['이세계 전입 신고는 길드장이 해 줘야 돼?','주소는 네 파티 맨 앞자리로 부탁해.'],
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

const recollections={
momo:['열세 번째 주문','느린 커피',
['첫 출근 날의 주문표가 계산대 밑에 붙어 있었다. 단체 손님은 열두 명이었는데 주문은 열세 잔이었다.','마지막 잔은 누가 마셨는지 기억나?','네가 너무 많이 만들었다면서 나한테 줬잖아.','사실 그거 내 첫 시급으로 산 거야. 네가 손 떨면서 배고프다고 혼잣말했거든.','영수증 뒷면에는 「오늘까지만 하고 그만두기」라는 글씨가 두 줄로 지워져 있었다.','전 가게에서 컵을 깨고 잘렸어. 그날도 도망치려고 했는데 네가 내일 보자고 하니까… 처음으로 내일이 좀 궁금해졌어.'],
[['오늘은 내가 열세 번째 잔 살게.','모모는 내 카드를 받고 한참 웃었다. “그럼 오늘도 내일 보자고 해 줘.”','네가 사 준 잔 영수증도 붙였어. 두 장이니까 이제 좀 짝이 맞는다.'],['내 앞에서는 안 웃어도 돼.','웃음이 가신 자리에 작게 안도의 한숨이 남았다. “그럼 딱 오 분만 기대 있을게.”','오늘은 웃을 힘이 없더라. 그래서 네가 제일 먼저 생각났어.']]],
rui:['여백의 두 사람','대학 도서관',
['도서관에서 폐기할 책을 나눠 주는 날, 루이가 낡은 사진집 한 권을 건넸다. 42쪽에 내 필체가 있었다.','「여기 계단에 하루만 앉아 있고 싶다. 아무도 날 찾지 않았으면.」 이거 네가 쓴 거지?','그 밑에 누가 답을 썼었어. 「한 칸 아래 앉아도 돼요?」 …설마?','응. 그 학기에 학교를 그만둘 생각이었어. 답이 달렸을까 봐 매일 저 책을 보러 왔고.','다음 장을 넘기자 그때는 없던 사진이 한 장 떨어졌다. 같은 계단, 나란히 놓인 가방 두 개.','그날 도서관에서 네 이름을 물어본 건 필체를 알아봐서였어. 마지막 답장을 아직 못 했거든.'],
[['한 칸 말고 바로 옆에 앉을래?','루이가 의자를 내 쪽으로 끌었다. “이 답장을 받는 데 두 학기 걸렸네.”','오늘도 네 옆자리 비워 놨어. 이번에는 책에 안 쓰고 직접 말할게.'],['이번엔 내가 네 고민 들어 줄게.','루이가 처음으로 수첩을 덮고 말을 골랐다. “조금 길어도 괜찮아?”','어제 내 얘기 끝까지 들어 줘서 고마워. 오늘은 네 페이지야.']]],
sion:['접속 기록이 없는 밤','두 개의 달이 뜬 옥상',
['시온이 카메라를 건넸다. 화면에 뜬 건 사진 대신 내 계정의 마지막 접속 기록이었다.','그날 네가 튜토리얼 끝나고 구해 준 길 잃은 사진사 기억해?','그 애는 다들 건너뛰는 안내 캐릭터잖아. 보상도 없고.','넌 퀘스트가 끝났는데도 나한테 돌아왔어. 혼자 두면 또 길 잃을 것 같다고.','낡은 사진 한 장. 내가 처음 접속했던 날, 내 캐릭터의 등 뒤에 뺨에 별이 세 개 박힌 아이가 웃고 있었다.','그 애가 나야. 내게 주어진 마지막 대사는 ‘안녕히 가세요’였어. ‘내일 또 봐’는 내가 처음으로 직접 만든 말이었고.'],
[['그럼 다음 대사도 네가 골라 줘.','시온이 숨을 들이켰다. “오늘은 내가 너를 집에 데려다주고 싶어.”','오늘은 퀘스트 없어. 그래도 내가 먼저 너한테 올 거야.'],['그날 나도 길을 잃어서 돌아간 건데.','“뭐야. 우리 둘 다 구조 기다렸어?” 시온이 눈물이 날 때까지 웃었다.','길 잃은 사람 둘 모집 완료. 오늘 목적지도 비워 뒀어.']]],
doha:['보내지 못한 전학 인사','우체국 뒤편',
['도하가 작은 봉투를 내밀었다. 받는 사람 칸에 삐뚤빼뚤한 내 옛 별명이 적혀 있었다.','우리 이사 가던 날. 네가 안 나왔다고 생각했어.','나 그날 놀이터에서 저녁까지 기다렸는데?','난 뒷문에서. 네가 늘 거기로 오니까.','봉투 속에는 똑같은 버스표가 두 장 있었다. 뒷장에는 어린 내가 쓴 「다음엔 내가 너희 집에 갈게」가 남아 있었다.','엄마한테 네 주소 안 물어봤어. 네가 오기 싫어서 안 온 줄 알았어. …반찬통 갖다 달란 것도 사실 내가 먼저 부탁했어.'],
[['그날 못 탄 버스, 오늘 탈까?','도하가 지갑에서 교통카드를 꺼냈다. “두 명이요. 이 말 해 보고 싶었어.”','정류장 앞이야. 이번엔 같은 쪽에서 기다릴게.'],['다음부터는 그냥 보고 싶다고 해.','“보고 싶었어.” 내가 멈춰 서자 도하도 멈췄다. “다음까지 못 기다리겠어서.”','보고 싶어. …연습 아니야.']]],
eden:['계산기 속 전화번호','영업이 끝난 와인바',
['계산기 뒷면에 파란 테이프가 붙어 있었다. 「공연 취소. 환불 완료」. 이든은 그걸 내 손에서 가져가려다 관뒀다.','네가 신청한 노래, 원래 버전이랑 끝부분이 다르지 않았어?','마지막에 기타만 남는 거? 그쪽이 더 좋았어.','그거 내가 친 거야. 무대에서 손이 떨려서 첫 공연 날 한 곡도 못 끝냈어. 그날 환불한 돈을 저걸로 계산했고.','휴대폰 속 오래된 공연 포스터. 이든은 사진 맨 뒤에 기타를 든 채 서 있었다.','네가 내 편곡을 흥얼거리는 걸 듣고 번호를 묻고 싶었어. 긴장하면 저걸 쥐는 버릇이 아직도 남았나 봐.'],
[['오늘 관객 한 명인데, 한 소절만 들려줄래?','첫 음이 두 번 끊겼다. 나는 박자를 짚었다. 세 번째에 그가 내 박자 위로 멜로디를 얹었다.','오늘은 마지막 마디까지 쳤어. 박자 잡아 줄 사람 한 명 또 구하는 중 ㅋㅋ'],['오늘은 기타 두고 나랑 노래나 틀자.','이든이 플레이리스트를 내게 넘겼다. “오늘 나 잘 보이려고 애 안 써도 되냐?”','너랑 있으면 가끔 신청곡도 까먹어. 가게 문 닫고 그냥 앉아 있을래?']]],
haejun:['필름 끝의 일곱 초','수요극장 영사실',
['해준이 고등학교 영화부 졸업작의 음성 파일 두 개를 열었다. 하나는 카메라, 다른 하나는 내가 차고 있던 핀 마이크였다.','내가 졸업하면 고백하겠다고 떠든 다음에, 왜 7초가 비었는지 알아?','장비가 고장 났다며.','카메라는 진짜로 꺼졌어. 근데 어제 네 마이크에서 이걸 찾았어.','지직거리는 소리 뒤로 열아홉의 내 목소리가 들렸다. “윤해준 진짜 느리다. 나도 졸업까지 기다려야 되잖아.”','감독님. 나 그때 혼자 짝사랑한 줄 알고 7년을 장르 잘못 잡고 살았어.'],
[['그럼 지금부터 로맨스로 다시 찍자.','“첫 장면은?” 내가 그의 손을 잡았다. 해준이 한참 뒤에야 말했다. “아, 녹화 안 눌렀다.”','어제 첫 장면 재촬영 필요함. 손잡는 부분만 한 열 번.'],['그때의 나랑 지금의 나는 다르잖아.','해준이 재생을 멈췄다. “맞아. 그래서 지금의 너한테 다시 물어보려고.”','추억 얘기 말고 오늘 좋아하는 거 알려 줘. 거기서부터 다시 찍게.']]]
};
function pixelMood(id){
 const p=person(id);
 if(!known(id)||p.hurt>=2||p.envy>=2||town().ex.includes(id))return 0;
 if(state.partner===id)return 3;
 if(!paired(id)&&!state.partner&&affection(id)>=5&&p.spark>=2)return 2;
 return affection(id)>=1||p.care>0||p.spark>0?1:0;
}
function canRecall(id){return chapter(id)>=3||state.partner===id}
function flashback(id){
 if(!canRecall(id))return;
 const [title,place,script,paths]=recollections[id],old=person(id).revealed;
 const lines=script.map((s,i)=>[i%2?nm(id):i===2?'나':'나레이션',s]);
 if(old!=null)lines.push(['나',paths[old][0]],['나레이션',paths[old][1]]);
 scene={id,type:'past',data:{title,place,lines,choices:old!=null?[['인연 노트로 돌아가기']]:paths.map(x=>[x[0]])}};
 step=0;result=null;renderScene()
}
const usualChoice=chooseAnswer;
chooseAnswer=function(i){
 if(scene?.type!=='past')return usualChoice(i);
 if(result||step<scene.data.lines.length||!scene.data.choices[i])return;
 const id=scene.id,p=person(id);
 if(p.revealed!=null){result=null;showPage('relations');return}
 const [title,,,paths]=recollections[id];
 p.revealed=i;p.echo=true;p.care++;p.hurt=Math.max(0,p.hurt-1);
 logDay(id,title,paths[i][1]);save();
 result={score:0,text:paths[i][1]};renderScene();
};
const beforePastPicture=scenePicture;
scenePicture=function(c,line){return scene.type==='past'?originArt(c.id):beforePastPicture(c,line)};
const originalChatHome=townHome;
townHome=function(box){
 originalChatHome(box);
 document.querySelectorAll('.lineup .npc').forEach(el=>{
 const id=el.dataset.who;if(!canRecall(id)||person(id).revealed!=null)return;
 const b=document.createElement('button');b.className='memoryPin';b.textContent='✦ 비밀';b.ariaLabel=nm(id)+'의 숨은 이야기 열기';b.onclick=()=>flashback(id);el.querySelector('.portrait-box').append(b)
 });
};
const beforePastNotes=renderRelations;
renderRelations=function(){
 beforePastNotes();
 document.querySelectorAll('.relation').forEach((el,i)=>{
 const id=ids[i];if(!id)return;
 const b=document.createElement('button');b.className='btn';b.disabled=!canRecall(id);
 b.textContent=b.disabled?'세 번째 만남 후 공개':(person(id).revealed!=null?'다시 보기 · ':'✦ ')+recollections[id][0];
 b.onclick=()=>flashback(id);el.lastElementChild.append(b)
 })
};
dateStyle.textContent+=`
.memoryPin{position:absolute;bottom:5px;right:5px;border-radius:14px;padding:6px 10px;color:white;background:#593951;font-weight:800;font-size:12px;z-index:4;box-shadow:0 2px 6px #2a142929}
.memoryPin:hover{background:#873564}
.animalTile.mood1{background-image:url(./assets/town/hello.webp)}
.animalTile.mood2{background-image:url(./assets/town/shy.webp)}
.animalTile.mood3{background-image:url(./assets/town/heart.webp)}
@media(prefers-reduced-motion:no-preference){
.lineup .animalTile{transform-origin:50% 90%}
.lineup .mood1{animation:greetPet 1s ease-out 1}
.lineup .mood2{animation:shyPet 4.8s ease-in-out infinite}
.lineup .mood3{animation:lovePet 3.2s ease-in-out infinite}
.lineup .npc:hover .animalTile{animation:greetPet .7s ease-out 1}
@keyframes greetPet{0%,100%{transform:none}25%{transform:translateY(-3%) rotate(-4deg)}60%{transform:rotate(3deg)}}
@keyframes shyPet{0%,65%,100%{transform:none}75%,90%{transform:rotate(-3deg)}82%{transform:rotate(2deg)}}
@keyframes lovePet{0%,60%,77%,95%,100%{transform:none}69%,86%{transform:translateY(-3%)}}
}
`;

render();
