(()=>{
const order=['momo','rui','sion','doha','eden','haejun'];
function panel(id,n=0,cls=''){
 const i=order.indexOf(id);
 return '<span role="img" aria-label="'+(id==='rui'&&n===2?'루엔':nm(id))+'" class="ink '+cls+'" style="--sheet:url(./assets/ink'+n+'.webp);--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*100+'%"></span>'
}
const style=document.createElement('style');
style.textContent=`
.ink{display:block;width:100%;aspect-ratio:1;background:var(--sheet) var(--x) var(--y)/300% 200% no-repeat;flex:none;overflow:hidden}
#app .portrait-box>.ink,#app .pickFace>.ink{position:absolute;inset:0;margin:auto;width:100%;height:auto;min-width:100%;max-width:none}
#app .portrait-box,#app .pickFace{position:relative;overflow:hidden;container-type:size}
#app .portrait-box>.ink,#app .pickFace>.ink{width:max(100cqw,100cqh);height:max(100cqw,100cqh);top:50%;left:50%;transform:translate(-50%,-50%);margin:0}
.relation>.ink{width:72px;border-radius:14px}.talkFace>.ink{border-radius:50%}
#app .story-app{max-width:620px;margin:auto}
#app .story-scene{display:block;width:min(100%,52svh);margin:auto;min-height:0;height:auto;aspect-ratio:1;border:2px solid #302431;border-radius:5px}
#app .story-scene:after{display:none}
#app .story-box{position:relative;margin:0 auto;padding:18px;border-radius:20px;background:white;border:2px solid #302431;max-width:520px;box-shadow:3px 4px #302431}
#app .story-box .line{min-height:0;margin:8px 0 12px;font-size:17px;line-height:1.6;word-break:keep-all}
#app .story-box .choice{padding:11px 14px}
#app .story-scene .detail{transform:scale(1.27);transform-origin:50% 38%}
.inkTag{position:absolute;top:0;left:0;background:#292332;color:white;font-weight:700;padding:6px 12px;font-size:12px}
#resident-form{max-width:580px;margin:5vh auto}
.inkCover{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;overflow:hidden;border-radius:15px;margin-bottom:20px}
.townDialog .ink,.cg-preview .ink{max-width:460px;margin:10px auto;border-radius:15px}
@media(prefers-reduced-motion:no-preference){.story-box .line{animation:inkIn .23s ease-out}@keyframes inkIn{from{opacity:0;transform:translateY(6px)}}}
`;
document.head.append(style);
faceTile=id=>panel(id);
const basePortrait=portrait;portrait=(c,size)=>order.includes(c.id)?panel(c.id):basePortrait(c,size);
originArt=id=>panel(id);
cgArtwork=info=>panel(info.who,info.dateIndex!=null?1:info.who==='rui'?0:info.secret||info.moment?2:0);
recollections.rui=['반납 기한은 자정까지','중앙도서관 · 폐관 후',
['11시 59분. 루이가 내 학생증으로 빌린 책을 반납기에 밀어 넣었다. 화면에 뜬 글자는 딱 네 글자. 「왕자 반납」.',
'잠깐. 너 혹시 연장 버튼 눌렀어?',
'응. 네가 더 있고 싶다며. …근데 왜 네 머리도 연장돼?',
'내 이름은 루엔. 이 책이 있던 나라의 왕자야. 원래는 오늘 돌아가야 했어.',
'은발이 책상 아래로 흘러내렸다. 안경을 벗은 그가 여전히 내 쪽으로 의자를 한 칸 당겨 앉았다.',
'왕궁에선 다들 내가 언제 돌아오냐고만 물어. 더 있고 싶냐고 물어본 건 네가 처음이야.'],
[['난 루이가 좋은데.','“……그것도 난데.” 왕자가 제 안경을 도로 썼다. “이러면 좀 나아?”','오늘은 안경 쓰고 갈게. 네가 좋아하는 쪽으로.'],['연체료는 왕실에서 내 주지?','“왕실 카드가 여기선 안 돼.” 그가 지갑을 열었다. 내 사진 옆에 도서관 복사 카드 한 장이 전부였다.','복사 카드에 800원 남았어. 우리 사진 네 장 뽑을 수 있어.']]];
const prevFlash=flashback;
flashback=function(id){prevFlash(id);if(id==='rui'&&scene?.type==='past'){scene.data.lines[2][0]='나';scene.data.lines[3][0]=scene.data.lines[5][0]='루엔';renderScene()}};
scenePicture=function(c,line){
 const pastScene=scene.type==='past', reveal=pastScene&&step>=2;
 const n=pastScene?(reveal?2:0):(scene.type==='date'||scene.type==='short')?1:scene.type==='confession'||result?.ending?(c.id==='rui'&&person(c.id).revealed==null?1:2):0;
 return panel(c.id,n,step%2&&!result?'detail':'')+'<span class="inkTag">'+esc(n===2&&c.id==='rui'?'루엔':c.name)+'　/　'+(result?'답장':line?String(step+1).padStart(2,'0'):'선택')+'</span>'
};
const beats=[
 ['딸기 하나의 행방','분명 케이크 위에 딸기가 두 개였다. 모모가 빈 포크를 등 뒤로 숨겼다.','한 개는… 당도 검사였어.','검사관님, 입가에 증거가요.','모모가 반대쪽 볼을 닦았다. 세 번째에도 틀렸다. “네가 닦아 주면 되는데.”','다음엔 반씩 먹자.','“다음?” 모모가 달력부터 꺼냈다. “나 월요일 쉬어!”'],
 ['우산의 정원','루이의 오른쪽 어깨만 비에 젖었다.','이 우산, 원래 이쪽이 좀 새.','선배, 그럼 우산을 돌려 봐요.','루이가 손잡이를 한 바퀴 돌렸다. 여전히 내 쪽으로 기울어 있다.','내가 한 발 붙으면 되잖아.','“……응.” 빗소리가 커졌다. 루이는 다섯 걸음쯤 지나서야 “고마워”라고 했다.'],
 ['방송 사고','시온이 인형 뽑기에 열두 번째 동전을 넣었다.','채팅창 조용. 이건 각 나왔어.','지금 방송 꺼져 있는데?','“알아. 너 혼자 보는 게 더 떨려서 그래.” 집게가 허공을 움켜쥐었다.','인형 말고 네가 올래?','시온이 동전을 환불했다. “저 배송비 있는데요. 손 잡아 주셔야 돼요.”'],
 ['한강에서 길을 잃는 법','같은 편의점을 세 번째 지났다. 도하는 이 동네에서 20년을 살았다.','저기서 한 번만 더 꺾으면 돼.','우리 집이 혹시 부산으로 이사 갔어?','도하가 걸음을 멈췄다. “티 났냐. …좀 더 걷고 싶어서.”','다음 바퀴엔 손잡자.','도하는 바로 손을 내밀었다. “여기부터 다음 바퀴야.”'],
 ['오늘만 휴업','이든이 옥상에 의자 두 개를 나란히 놓았다.','오늘은 예약이 꽉 차서요.','손님이 저밖에 없는데요?','“한 분이면 꽉 차요.” 대답은 매끄러웠는데 접이식 의자가 그대로 접혔다.','그럼 내일도 예약할게요.','이든이 휴대폰에 일정을 적었다. 제목은 영업 두 글자를 지운 뒤 쓴 ‘두 번째 데이트’.'],
 ['이 영화의 장르','아무도 없는 상영관에서 해준이 팝콘 통을 건넸다.','우리 동아리 때 찍은 영화야. 편집은 어젯밤에 다시 했어.','내 발연기 삭제했지?','“응. 근데 널 보는 내 표정이 더 심하더라.” 화면 속 해준은 카메라가 도는 줄도 모르고 웃고 있었다.','넌 왜 맨날 내 옆자리야?','“오늘은 네가 먼저 앉았잖아.” 팔걸이 밑에 고등학교 때 둘이 새긴 이니셜이 남아 있었다.']
];
const home=townHome;
townHome=function(box){
 home(box);
 document.querySelectorAll('.lineup .npc').forEach(card=>{
 const id=card.dataset.who;
 if(!order.includes(id)||!known(id))return;
 const b=document.createElement('button');b.className='btn ghost';b.textContent=person(id).short!=null?'외전 다시 보기':'외전 · '+beats[order.indexOf(id)][0];
 b.onclick=()=>{
 const [title,a,h,x,y,z,w]=beats[order.indexOf(id)];
 scene={id,type:'short',data:{title,lines:[['나레이션',a],[nm(id),h]],choices:[[x,0,y],[z,0,w]]}};
 step=0;result=null;renderScene()
 };card.append(b)
 })
};
const answer=chooseAnswer;
chooseAnswer=function(i){
 if(scene?.type!=='short')return answer(i);
 if(result||step<2||!scene.data.choices[i])return;
 const id=scene.id,choice=scene.data.choices[i];
 person(id).short=i;person(id).shortAt=chapter(id);result={text:choice[2]};save();renderScene()
};
const regular=townScene;
townScene=function(id,type,data){
 const d=regular(id,type,data),choice=person(id).short;
 if(type==='event'&&choice!=null&&person(id).shortAt===chapter(id)){
 const b=beats[order.indexOf(id)];
 return {...d,lines:[['나레이션','“'+b[3+choice*2]+'” 그날 내가 한 말이 떠올랐다.'],['나레이션',b[4+choice*2]],...d.lines]}
 }
 return d
};

const prevRender=render;
render=function(){prevRender();const f=document.querySelector('#resident-form');if(f&&!f.querySelector('.inkCover'))f.insertAdjacentHTML('afterbegin','<div class="inkCover">'+order.map(id=>panel(id)).join('')+'</div>')};
render()
})();

;(()=>{
const people=['momo','rui','sion','doha','eden','haejun'];
const captions=[
 ['밀가루 지문|반죽을 하다 말고 모모가 내 볼을 가리켰다.|여기 묻었어. 아, 잠깐. 내 손으로 닦으면 더 큰일 나겠다.',
 '대출 불가|책상에 엎드린 루이의 책에서 쪽지가 삐져나왔다. 「오면 깨워 줘.」|…언제 왔어? 깨워 달랬지, 자는 얼굴 외우랬어?',
 '방송 종료 3초 후|방송 내내 인형 같은 건 관심 없다던 시온이었다.|얘 이름? …네가 지어 준 거잖아. 어떻게 까먹냐.',
 '작전 시간|동점에 12초 남았다. 도하가 코트 밖의 나를 찾았다.|한 번만 더 해 줘. 아까 내 이름 불러 준 거.',
 '소매 두 번|이든이 셔츠 소매를 걷었다. 싱크대엔 컵이 딱 하나 있었다.|설거지 핑계라도 대야 네가 주방까지 따라오지.',
 '한 소절만|동아리 때 해준이 끝내 들려주지 않던 자작곡. 첫 소절부터 내 이름이 나왔다.|왜 축제에서 못 불렀는지 이제 알겠지?'],
 ['첫 입의 규칙|모모가 딸기가 올라간 케이크 한 입을 내밀었다.|첫 입 먹을 때 네 눈이 커지거든. 나 그거 보는 맛에 일해.',
 '매듭 하나|루이가 목도리 양 끝을 맞추고도 한참 손을 떼지 않았다.|방금 묶는 법을 까먹었어. …그렇게 가까이서 보고 있으니까.',
 '왼쪽 채널|한쪽을 건네받자 음악 대신 시온의 목소리가 들렸다.|아, 이거 고백 연습한 건데. 잠깐만. 야, 다음 파일이 좀 더 잘했어!',
 '여분이라는 말|내가 예쁘다고 했던 색의 헬멧이다. 도하는 우연이라고 했다.|…그래. 세 군데 돌았다. 이제 좀 써 봐.',
 '꽃말은 비밀|이든이 꽃말을 맞혀 보라더니 휴대폰 검색창을 슬쩍 들여다봤다.|나도 몰라. 네가 꽃 받을 때 무슨 표정 짓는지 궁금해서 샀어.',
 '한 사람 몫|버스 두 대가 지나갔다. 해준은 내 쪽으로만 재킷을 기울였다.|네가 기다리는 거 302번 맞지? …알아. 방금 두 번 다 봤어.'],
 ['불꽃이 꺼지기 전에|소원을 빌라더니 모모는 눈도 감지 않고 나만 보고 있었다.|내 건 벌써 됐어. 너랑 여기 오는 거.',
 '첫 춤 예약자|왕자가 안경을 쓰고 나타나자 무도회장이 술렁였다.|저 끝에서도 널 알아보려면 필요하거든. …한 곡 출래?',
 '수상 소감 정정|객석에서 내 응원 문구를 읽은 시온이 준비한 소감을 통째로 잊었다.|잠시만요. 저기 제일 뿌듯하게 웃는 사람이요. 제가 오늘 제일 고마운 사람입니다.',
 '다음 순서|친구 결혼식이 끝났다. 도하는 단체 사진에서 내 옆에 서려고 세 번이나 자리를 바꿨다.|다음엔 그냥 둘이 찍자. …일단 사진 얘기야.',
 '신청곡의 주인|내가 흥얼거린 엉터리 멜로디가 피아노에서 근사한 곡이 됐다.|한 음 틀린 것도 그대로 쳤어. 거기가 제일 너 같아서.',
 '필름 한 장|해준이 남은 한 장을 아끼던 카메라를 내 쪽으로 돌렸다.|지금 네가 나 보는 얼굴. 나중에 내가 좀 못난 날 꺼내 보려고.']
];
const rules=['첫 만남 완료','외전 선택 완료','비밀 이야기 완료'];
function collect(){
 const book=gallery.snapshots??={};let fresh=[];
 people.forEach((id,i)=>[known(id),person(id).short!=null,person(id).revealed!=null].forEach((ok,j)=>{
 const k=j*6+i;if(ok&&!book[k]){book[k]=true;fresh.push(k)}
 }));
 if(fresh.length)saveGallery();
 return fresh
}
function picture(k){
 if(k>=18)return panelForAlbum(k);
 const j=Math.floor(k/6),i=k%6;
 return '<span class="snapPic" role="img" aria-label="'+captions[j][i].split('|')[0]+'" style="background-image:url(./assets/snap'+j+'.webp);background-position:'+i%3*50+'% '+Math.floor(i/3)*100+'%"></span>'
}
const css=document.createElement('style');
css.textContent=`
.snapPic{display:block;width:100%;aspect-ratio:1;background-size:300% 200%;border-radius:12px}
.snapGrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.snapGrid button{border:0;background:#fff6f3;color:#503446;font:inherit;font-size:13px;border-radius:12px;padding:6px;cursor:pointer;word-break:keep-all}
.snapGrid button:disabled{cursor:default;color:#786972}
.snapGrid button:enabled:hover{outline:2px solid #cf7697}
.snapGrid b{display:block;margin:7px 0}
.snapView{width:min(94vw,490px);padding:14px;border:none;border-radius:20px;color:#382936;background:#fffaf6;max-height:92dvh;box-sizing:border-box;word-break:keep-all}
.snapView::backdrop{background:#201625bd}
.snapView p{line-height:1.6;margin:10px 4px}
.snapView strong{display:block;background:white;padding:14px;border-radius:15px;line-height:1.6}
.snapNav{display:flex;align-items:center;justify-content:space-between;margin:8px 0;gap:6px}
.snapLink{display:block;margin:8px auto;background:#583950;color:white;border:0;border-radius:14px;padding:11px 16px;font:inherit;font-weight:700;cursor:pointer}
@media(max-width:720px){.snapGrid{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}}
`;
document.head.append(css);
function panelForAlbum(k){return '<span class="snapPic" role="img" aria-label="'+title(k)+'" style="background-image:url(./assets/ink'+(Math.floor(k/6)-3)+'.webp);background-position:'+k%3*50+'% '+Math.floor(k%6/3)*100+'%"></span>'}
function open(k,keys=owned()){
 const d=document.createElement('dialog');d.className='snapView';
 function paint(){
 const [heading,desc,line]=k<18?captions[Math.floor(k/6)][k%6].split('|'):[title(k)];
 d.innerHTML='<div class="snapNav"><b>'+label(k)+' · '+heading+'</b><button class="btn ghost">닫기</button></div>'+picture(k)+(line?'<p>'+desc+'</p><strong>“'+line+'”</strong>':'')+'<div class="snapNav"><button class="btn ghost">← 이전</button>'+(keys.indexOf(k)+1)+' / '+keys.length+'<button class="btn ghost">다음 →</button></div>';
 const [close,prev,next]=d.querySelectorAll('button');close.onclick=()=>d.close();
 for(const [b,n] of [[prev,-1],[next,1]]){b.disabled=keys.length<2;b.onclick=()=>{k=keys[(keys.indexOf(k)+n+keys.length)%keys.length];paint()}}
 d.scrollTop=0
 }
 d.onclose=()=>d.remove();document.body.append(d);paint();d.showModal()
}
function link(root,text,action){
 const b=document.createElement('button');b.className='snapLink';b.textContent=text;b.onclick=action;root.prepend(b)
}
const before=chooseAnswer;
chooseAnswer=function(i){
 before(i);if(!result)return;
 for(const k of collect())link(document.querySelector('.story-box'),'새 일러스트 · '+captions[Math.floor(k/6)][k%6].split('|')[0]+'  ↗',()=>open(k))
};
css.textContent+=`body{background:#f7f8fa;color:#222731;font-family:Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;--muted:#677080;--purple:#657282;--shadow:none;--line:#e4e7ed;letter-spacing:-.025em}
#app .wrap{max-width:1200px;padding:22px 24px 50px}
#app .top{margin-bottom:16px;align-items:center}
#app .brand{font-size:22px;letter-spacing:-1px;color:#20232d}
#app .brand small,#app .top .stat:nth-child(2),#app .wrap:has(.townBox)>.section-header,#app .day-strip-status>span:first-child{display:none}
#app .top .stat,#app .top .link{border:none;background:transparent;color:#626a78;font-size:13px;min-height:36px;padding:4px}
#app .top .stat:first-child{color:#414ac0;letter-spacing:.04em}
#app .btn,.snapView .btn{border-radius:11px;background:white;color:#303544;box-shadow:none;border:1px solid #dfe3ea;min-height:42px;font-weight:650;transition:background .15s;transform:none}
#app .btn.primary,#app .lineup .npc .btn:not(.ghost,.secret-button),#app .btn.primary:hover,.snapLink{background:#414ac0;color:white;border-color:transparent;box-shadow:none}
#app button:disabled{opacity:.58}
#app .menu{position:sticky;top:0;z-index:12;display:flex;background:#f7f8fa;gap:26px;border-bottom:1px solid #dde1ea;margin:0 0 22px;padding:0}
#app .menu .btn{flex:none;border:none;border-radius:0;background:transparent;color:#69707e;padding:12px 5px;min-height:46px;font-size:15px;border-bottom:3px solid transparent}
#app .menu .active{color:#30389d;border-color:#414ac0}
#app .day-strip{padding:0 0 15px;margin:0;background:none;box-shadow:none;border:0;gap:10px;flex-wrap:nowrap}
#app .day-strip-status strong{font-size:18px;letter-spacing:-.6px}
#app .day-strip button{flex:none;padding:8px 14px;font-size:14px}
#app .panel,#app .townPlan,#app .talkPreview,#app .lineup .npc,.squares button,.endings,#app .story-box{background:white;border:1px solid #e4e7ed;border-radius:16px;box-shadow:0 3px 10px #26355004}
#app .lineup .npc{padding:9px}
#app .lineup .npc .portrait-box{border-radius:11px}
#app .lineup .npc .name{font-size:18px;margin:5px 0;color:#212635}
#app .lineup .npc .quote,#app .lineup .npc .pill{display:none}
#app .lineup .npc .job{color:#666e7d;font-size:13px;min-height:24px;margin:0}
#app .lineup .npc .btn{font-size:14px;min-height:42px;padding:8px 3px;margin-top:6px}
#app .lineup .npc .btn.ghost{background:#f0f2ff;color:#43489a;border:0;font-size:12px}
#app .lineup .npc .btn:disabled{background:#edf0f4;color:#646c7b;opacity:1}
#app .lineup .npc .sub{font-size:12px}
#app .townBox{margin:20px 0 0;padding:0;gap:16px}
#app .townPlan,#app .talkPreview{max-height:none;overflow:visible;padding:18px}
#app .talkHead,#app .townBar{font-size:17px;color:#242935}
#app .townBtns .btn{font-size:14px;padding:9px 13px}
#app .foot{color:#717787;font-size:12px;margin:24px 0}
.settings{margin-top:24px;color:#69707e;font-size:13px}
summary{cursor:pointer;padding:10px 0}
#app h1{font-size:25px;letter-spacing:-1px}
#app .relation{grid-template-columns:86px 1fr;gap:15px}
#app .relation>.ink{width:100%}
#app .relation .btn{margin:6px 5px 0 0;font-size:13px;padding:8px}
#app .story-scene{border:none;border-radius:16px}
#app .story-box{margin-top:12px}
#app .story-box .speaker,#app .inkTag{color:#3d45ad}
#app .inkTag{background:white;border-radius:9px;left:12px;top:12px}
#app .story-choices .choice{background:white;color:#262c38;border:1px solid #dfe2ec;border-radius:12px;font-size:15px;line-height:1.55}
.shelfTitle,.sorts{display:flex;align-items:center;justify-content:space-between;gap:8px}
.shelfTitle b{font-size:15px;color:#414ac0}
.shelf progress{display:block;width:100%;height:6px;margin:14px 0 18px;accent-color:#414ac0}
.sorts{justify-content:start}
.sorts button{color:#555d6c;background:#e9ecf2;border-radius:24px;min-height:40px;padding:0 18px;font-size:14px;white-space:nowrap}
.sorts button[aria-pressed=true]{background:#252b3c;color:white}
.collected{display:flex;gap:6px;align-items:center;cursor:pointer;min-height:52px;font-size:14px}
.collected input{accent-color:#414ac0;width:17px;height:17px}
.squares{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}
.squares button{text-align:left;overflow:hidden;padding:0 0 14px;align-self:stretch;display:flex;flex-direction:column;word-break:keep-all;color:#252c3a}
.squares small,.squares b{padding:0 11px}
.squares small{margin:10px 0 3px;color:#636d7f;font-size:12px}
.squares b{font-size:14px}
.squares .snapPic,.missing{border-radius:0;aspect-ratio:1;width:100%}
.missing{display:grid;place-items:center;background:#eef0f5;font-size:13px;color:#727988}
#app .squares button:disabled{opacity:1;background:transparent;color:#69707c}
.endings{padding:14px 20px;margin:20px 0}
.endings p{margin:10px 0;font-size:14px}
.snapView{background:white;color:#242935}
.snapView strong{background:#f0f2ff}
@media(hover:hover){#app .btn:enabled:hover,#app .story-choices .choice:hover,#app .squares button:enabled:hover{background:#e6eaff;color:#283392;border-color:#8792e9}}
@media(max-width:900px){.squares{grid-template-columns:repeat(4,minmax(0,1fr))}#app .lineup .npc .portrait-box{grid-row:1/6;height:auto;align-self:stretch;min-height:145px}#app .roster button[aria-pressed=true] .pickFace{outline:3px solid #535cc7;outline-offset:1px}#app .roster{gap:8px;margin:0 2px 14px}#app .lineup .npc .btn.ghost{grid-column:1/-1}}
@media(max-width:650px){
#app .wrap{padding:12px 14px 32px}
#app .top{margin:0 0 3px;gap:4px}
#app .brand{font-size:19px}
#app .top .link,#app .top .stat{font-size:11px;padding:3px}
#app .menu{gap:0;margin-bottom:15px}
#app .menu .btn{flex:1;min-height:45px;font-size:14px;padding:8px 1px}
#app .day-strip-status strong{font-size:16px}
#app .townBox{gap:10px;margin-top:12px}
#app .talkPreview,#app .townPlan,#app .panel{padding:14px}
#app .relation{grid-template-columns:64px minmax(0,1fr);align-items:start;gap:10px}
#app .relation p{font-size:13px}
.squares{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sorts{gap:4px}
.sorts button{font-size:13px;padding:0;flex:1}
#app .story-app{padding:12px}
}
`;
const shell=mainShell;
const regularNames=[
 ['빵집의 아침','자료실의 옆자리','쇼케이스','자전거 가게','창가의 커피','상영관'],
 ['벚꽃 피크닉','한 우산 아래','오락실','강변 산책','옥상 테이블','둘만의 영화'],
 ['꽃다발','반납 기한은 자정까지','불꽃놀이','운동장','바닷가','벚꽃길']
];
const hints=[...rules,'첫 만남 완료','외전 또는 데이트 완료','비밀 이야기 또는 고백'];
function owned(){
 collect();
 const old=gallery.cgs||{},book=gallery.frames??={};
 let changed=false;
 const allow=k=>{if(!book[k]){book[k]=true;changed=true}};
 people.forEach((id,i)=>{
  if(gallery.snapshots[i]||gallery[id])allow(18+i);
  if(gallery.snapshots[i+6]||gallery[id]||state.coupleEpisodeCount?.[id])allow(24+i);
  if(gallery.snapshots[i+12]||(id!=='rui'&&gallery[id]))allow(30+i)
 });
 for(const cg of CGS){
  const i=people.indexOf(cg.who);
  if(i<0||!old[cg.id])continue;
  allow(i+(cg.dateIndex!=null?24:cg.who!=='rui'&&(cg.secret||cg.moment)?30:18))
 }
 if(changed)saveGallery();
 return Array.from({length:36},(_,i)=>i).filter(i=>i<18?gallery.snapshots[i]:book[i])
}
const label=k=>k===13||k===31?'루엔':nm(people[k%6]);
const title=k=>k<18?captions[Math.floor(k/6)][k%6].split('|')[0]:regularNames[Math.floor(k/6)-3][k%6];
let filter=-1,only=false;
function album(){
 initSpecial();
 const keys=owned(),list=Array.from({length:36},(_,i)=>i).filter(k=>(filter<0||k%6===filter)&&(!only||keys.includes(k)));
 list.sort((a,b)=>Number(keys.includes(b))-Number(keys.includes(a))||a%6-b%6||a-b);
 const unlocked=list.filter(k=>keys.includes(k));
 shellBeforeTown('<section class="shelf"><div class="shelfTitle"><h1>추억 앨범</h1><b>'+keys.length+' / 36</b></div>'+
 '<progress aria-label="일러스트 수집" max="36" value="'+keys.length+'"></progress><div class="sorts">'+['전체',...people.map(nm)].map((name,i)=>'<button aria-pressed="'+(filter===i-1)+'">'+name+'</button>').join('')+'</div>'+
 '<label class="collected"><input type="checkbox" '+(only?'checked':'')+'> 수집한 컷만 보기</label>'+
 '<div class="squares">'+list.map(k=>'<button data-frame="'+k+'" '+(keys.includes(k)?'':'disabled')+'>'+(keys.includes(k)?picture(k):'<span class="missing">미공개</span>')+'<small>'+ (keys.includes(k)?label(k):nm(people[k%6]))+'</small><b>'+(keys.includes(k)?title(k):k===31?'비밀 이야기 완료':hints[Math.floor(k/6)])+'</b></button>').join('')+'</div>'+
 (!list.length?'<p>아직 수집한 컷이 없어요. 첫 만남을 마치면 열려요.</p>':'')+
 '<details class="endings"><summary>엔딩 기록　'+CAST.filter(c=>gallery[c.id]).length+' / 6</summary>'+CAST.map(c=>'<p><b>'+c.name+'</b>　'+(gallery[c.id]?esc(c.ending)+' · '+esc(c.endingText):'미공개')+'</p>').join('')+Object.entries(gallery.finals||{}).map(([k,v])=>'<p>'+esc(k)+' · '+esc(v)+'</p>').join('')+'</details></section>');
 document.querySelectorAll('.sorts button').forEach((b,i)=>b.onclick=()=>{filter=i-1;album()});
 document.querySelector('.collected input').onchange=e=>{only=e.target.checked;album()};
 document.querySelectorAll('[data-frame]:enabled').forEach(b=>b.onclick=()=>open(+b.dataset.frame,unlocked));
 decorate()
}
renderAlbum=album;
function decorate(){
 const menu=document.querySelector('.menu');if(!menu)return;
 const chat=document.createElement('button');chat.className='btn';chat.textContent='채팅';chat.onclick=openInbox;
 if(menu.children[0])menu.children[0].textContent='만남';
 menu.insertBefore(chat,menu.children[1]||null);
 if(page!=='home')return;
 const box=document.querySelector('.townBox'),cards=document.querySelector('.lineup');
 if(!box||!cards)return;
 cards.after(box);
 const head=box.querySelector('.talkHead b');if(head)chat.textContent+=' '+head.textContent;
 const bar=document.querySelector('.day-strip button');if(bar)bar.textContent='다음 날 →';
 const reset=document.querySelector('.lineup + .townBox + .actions');
 if(reset){const settings=document.createElement('details');settings.className='settings';settings.innerHTML='<summary>게임 설정</summary>';reset.before(settings);settings.append(reset)}
}
mainShell=function(html){shell(html);owned();decorate()};
render()
})();
