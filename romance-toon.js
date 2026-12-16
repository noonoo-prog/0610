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
