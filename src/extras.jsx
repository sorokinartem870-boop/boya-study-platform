import React, { useMemo, useState, useRef, useEffect } from 'react';
import { supabase } from './supabase';
import { ArrowRight, BookOpen, Trophy, Headphones, Mic, Pause, Search, Languages, RotateCcw, Play, Square, Award, Flame, Star, Bot, Send, Sparkles } from 'lucide-react';
import { pinyin } from 'pinyin-pro';
const allWords = lessons => lessons.flatMap(l=>l.vocabulary.map((w,i)=>({...w,id:l.id+'-'+i,lesson:l.n})));
const phrases=[
{cn:'我喜欢学习汉语。',py:'Wǒ xǐhuan xuéxí Hànyǔ.',ru:'Мне нравится изучать китайский.',tokens:['我','喜欢','学习','汉语。']},
{cn:'你今天有时间吗？',py:'Nǐ jīntiān yǒu shíjiān ma?',ru:'У тебя сегодня есть время?',tokens:['你','今天','有','时间','吗？']},
{cn:'我想去图书馆。',py:'Wǒ xiǎng qù túshūguǎn.',ru:'Я хочу пойти в библиотеку.',tokens:['我','想','去','图书馆。']},
{cn:'我们明天一起去学校。',py:'Wǒmen míngtiān yìqǐ qù xuéxiào.',ru:'Завтра мы вместе пойдём в школу.',tokens:['我们','明天','一起','去','学校。']},
{cn:'他已经买好票了。',py:'Tā yǐjīng mǎi hǎo piào le.',ru:'Он уже купил билеты.',tokens:['他','已经','买好','票','了。']}
];
const keys=[['人','человек','Люди и действия','2'],['口','рот','Речь, рот и звуки','3'],['女','женщина','Слова о людях и семье','3'],['子','ребёнок','Семья и части слов','3'],['心','сердце','Чувства и мысли','4'],['手','рука','Действия руками','4'],['日','солнце, день','Время и свет','4'],['月','луна, месяц','Время и тело','4'],['水','вода','Жидкости и движение воды','4'],['木','дерево','Растения и предметы из дерева','4'],['言','речь','Язык и общение','7'],['辶','движение','Движение и путь','3']];
function Panel({eyebrow,title,children}){return <main className="wrap content extra-page"><div className="eyebrow">{eyebrow}</div><h1 className="pagetitle">{title}</h1>{children}</main>}
function Dashboard({lessons,completed,favorites,reviewCards,completionDates,onGo}){
 const dates=[...new Set(completionDates.map(x=>new Date(x).toISOString().slice(0,10)))].sort().reverse();let streak=0;let cursor=new Date();cursor.setHours(0,0,0,0);
 if(dates[0]!==cursor.toISOString().slice(0,10))cursor.setDate(cursor.getDate()-1);
 while(dates.includes(cursor.toISOString().slice(0,10))){streak++;cursor.setDate(cursor.getDate()-1);}
 const achievements=[['Первый шаг',completed.length>=1,'Заверши первый урок'],['Пять уроков',completed.length>=5,'Заверши 5 уроков'],['Половина курса',completed.length>=15,'Заверши 15 уроков'],['Весь курс',completed.length>=30,'Заверши 30 уроков'],['Коллекционер',favorites.length>=10,'Добавь 10 слов в избранное']];
 return <Panel eyebrow="ЛИЧНЫЙ КАБИНЕТ" title={<>Твой прогресс <em>в китайском.</em></>}>
 <section className="studysection dashboard-course-cta"><h2><BookOpen/> Программа курса</h2><p>Все 30 параграфов собраны в одном месте.</p><div className="actions"><button className="btn dark" onClick={()=>onGo('lessons')}>Открыть все 30 параграфов <ArrowRight/></button></div></section>
 <div className="stats-grid"><div className="stat-card"><BookOpen/><b>{completed.length}/{lessons.length}</b><span>уроков завершено</span></div><div className="stat-card"><Languages/><b>{allWords(lessons).length}</b><span>слов в курсе</span></div><div className="stat-card"><Star/><b>{favorites.length}</b><span>в избранном</span></div><div className="stat-card"><Flame/><b>{streak}</b><span>дней подряд по отметкам</span></div></div>
 <section className="studysection"><h2><BookOpen/> Учебные материалы</h2><p className="dashboard-materials-intro">Все разделы курса собраны здесь — можно сразу открыть нужный материал.</p><div className="dashboard-materials">
 <button className="dashboard-material" onClick={()=>onGo('lessons')}><BookOpen/><b>Все уроки</b><small>{lessons.length} уроков · диалоги, слова и грамматика</small></button>
 <button className="dashboard-material" onClick={()=>onGo('cards')}><Languages/><b>Карточки слов</b><small>{allWords(lessons).length} карточек для изучения</small></button>
 <button className="dashboard-material tutor-material" onClick={()=>onGo('tutor')}><Bot/><b>ИИ-репетитор китайского</b><small>Задавай вопросы, разбирай грамматику и практикуй диалоги · 20 сообщений в день</small></button>
 <button className="dashboard-material" onClick={()=>onGo('dictionary')}><Search/><b>Словарь</b><small>Поиск слов и переводов</small></button>
 <button className="dashboard-material" onClick={()=>onGo('listening')}><Headphones/><b>Аудирование</b><small>Практика понимания на слух</small></button>
 <button className="dashboard-material" onClick={()=>onGo('speaking')}><Mic/><b>Произношение</b><small>Тренировка звуков и тонов</small></button>
 <button className="dashboard-material" onClick={()=>onGo('builder')}><Languages/><b>Конструктор фраз</b><small>Собирай предложения</small></button>
 <button className="dashboard-material" onClick={()=>onGo('situations')}><Star/><b>Ситуации</b><small>Китайский в повседневных диалогах</small></button>
 <button className="dashboard-material" onClick={()=>onGo('radicals')}><BookOpen/><b>Ключи иероглифов</b><small>Основные компоненты знаков</small></button>
 </div></section>
 <section className="studysection"><h2><Trophy/> Достижения</h2><div className="achievement-grid">{achievements.map(([name,ok,desc])=><div className={'achievement '+(ok?'earned':'')} key={name}><Award/><b>{name}</b><small>{ok?'Получено':desc}</small></div>)}</div></section>
 <section className="studysection"><h2>Следующий шаг</h2><p>{reviewCards.length?'Сегодня доступно карточек для повторения: '+reviewCards.length+'.':'Повторение карточек обновится по расписанию.'}</p><div className="actions"><button className="btn dark" onClick={()=>onGo('review')}>Повторять слова</button><button className="btn pale" onClick={()=>onGo('exam')}>Проверить знания</button></div></section>
 <p className="smallnote">Серия занятий считается по датам завершения уроков, сохранённым в аккаунте. Она не учитывает занятия, которые не были отмечены как завершённые.</p>
</Panel>
}
function Exam({lessons}){
 const [index,setIndex]=useState(0),[answers,setAnswers]=useState({}),[finished,setFinished]=useState(false),[timeLeft,setTimeLeft]=useState(15*60);const lesson=lessons[index];
 useEffect(()=>{if(finished)return;if(timeLeft<=0){setFinished(true);return;}const timer=setTimeout(()=>setTimeLeft(t=>t-1),1000);return()=>clearTimeout(timer)},[timeLeft,finished]);const score=lessons.reduce((n,l,i)=>n+(answers[i]===l.answer?1:0),0);
 const reset=()=>{setIndex(0);setAnswers({});setTimeLeft(15*60);setFinished(false)};
 return <Panel eyebrow="КОНТРОЛЬ ЗНАНИЙ · 30 ВОПРОСОВ" title={<>Большой <em>экзамен.</em></>}>
 {!finished?<><div className="exam-progress"><span>Вопрос {index+1} из {lessons.length}</span><b>Время: {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</b><div className="bar"><span style={{width:((index+1)/lessons.length*100)+'%'}}/></div></div><section className="studysection quizsection"><small className="tag">УРОК {lesson.n} · {lesson.title}</small><h2>{lesson.question}</h2><div className="quizoptions">{lesson.options.map((o,i)=><button key={i} className={answers[index]===i?'chosen':''} onClick={()=>setAnswers(a=>({...a,[index]:i}))}>{String.fromCharCode(65+i)}. {o}</button>)}</div><div className="actions"><button className="btn pale" disabled={index===0} onClick={()=>setIndex(x=>x-1)}>Назад</button><button className="btn dark" disabled={answers[index]===undefined} onClick={()=>index===lessons.length-1?setFinished(true):setIndex(x=>x+1)}>{index===lessons.length-1?'Завершить экзамен':'Следующий вопрос'}</button></div></section></>:<section className="studysection exam-result"><Trophy/><h2>Результат: {score} из {lessons.length}</h2><p>{Math.round(score/lessons.length*100)}% правильных ответов. {score>=24?'Отличное знание материала!':score>=15?'Хорошая основа. Повтори вопросы с ошибками.':'Повтори уроки и попробуй снова.'}</p><div className="mistake-review">{lessons.map((l,i)=>answers[i]!==l.answer&&<div key={l.id}><b>Урок {l.n}: {l.question}</b><span>Правильный ответ: {l.options[l.answer]}</span><small>{l.grammar}</small></div>)}</div><button className="btn dark" onClick={reset}><RotateCcw/> Пройти ещё раз</button></section>}</Panel>
}
function Builder(){
 const [index,setIndex]=useState(0),[chosen,setChosen]=useState([]),[checked,setChecked]=useState(false);const phrase=phrases[index];
 const shuffled=useMemo(()=>phrase.tokens.map((x,i)=>({x,i})).sort((a,b)=>((a.i*7+index*3)%11)-((b.i*7+index*3)%11)),[index]);
 const valid=chosen.join('')===phrase.tokens.join('');
 const next=()=>{setIndex(x=>(x+1)%phrases.length);setChosen([]);setChecked(false)};
 return <Panel eyebrow="ПОРЯДОК СЛОВ" title={<>Собери <em>предложение.</em></>}>
 <section className="studysection"><p>Нажимай на слова в правильном порядке, чтобы составить китайскую фразу. Затем проверь перевод.</p><div className="sentence-target">{chosen.map((w,i)=><button key={i} onClick={()=>{setChosen(a=>a.filter((_,j)=>j!==i));setChecked(false)}}>{w}</button>)}{!chosen.length&&<span>Выбери слова ниже</span>}</div><div className="word-tiles">{shuffled.map(t=><button key={t.i} disabled={chosen.filter(x=>x===t.x).length>=phrase.tokens.filter(x=>x===t.x).length} onClick={()=>{setChosen(a=>[...a,t.x]);setChecked(false)}}>{t.x}</button>)}</div><div className="actions"><button className="btn pale" onClick={()=>{setChosen([]);setChecked(false)}}>Очистить</button><button className="btn dark" disabled={chosen.length!==phrase.tokens.length} onClick={()=>setChecked(true)}>Проверить</button></div>{checked&&<div className={valid?'quizgood':'quizbad'}>{valid?'Верно!':'Порядок пока неверный.'}<p>{phrase.py}<br/>{phrase.ru}</p></div>}<button className="linkbtn" onClick={next}>Следующая фраза →</button></section></Panel>
}
function Listening({lessons,speak,activeSpeech}){
 const pool=useMemo(()=>lessons.flatMap(l=>l.dialogue.map((line,i)=>({cn:line.text,ru:l.translations[i],lesson:l.n}))),[lessons]);const [index,setIndex]=useState(0),[choice,setChoice]=useState(-1),[checked,setChecked]=useState(false);const item=pool[index%pool.length];
 const options=useMemo(()=>[item.ru,...pool.filter(x=>x.ru!==item.ru).slice((index*3)%Math.max(1,pool.length-3),(index*3)%Math.max(1,pool.length-3)+3).map(x=>x.ru)].sort((a,b)=>a.localeCompare(b,'ru')),[index,item,pool]);const correct=options.indexOf(item.ru);
 const next=()=>{setIndex(x=>(x+1)%pool.length);setChoice(-1);setChecked(false)};
 return <Panel eyebrow="ПОНИМАНИЕ НА СЛУХ" title={<>Тренируй <em>аудирование.</em></>}>
 <section className="studysection"><p>Сначала прослушай реплику, не читая китайский текст. Затем выбери перевод.</p><div className="listen-card"><Headphones/><span>Реплика из урока {item.lesson}</span><button className="btn dark" onClick={()=>speak(item.cn)}>{activeSpeech===item.cn?<Pause/>:<Play/>} {activeSpeech===item.cn?'Пауза':'Прослушать'}</button></div><div className="quizoptions">{options.map((o,i)=><button key={i} className={choice===i?'chosen':''} onClick={()=>{setChoice(i);setChecked(false)}}>{String.fromCharCode(65+i)}. {o}</button>)}</div><div className="actions"><button className="btn pale" disabled={choice<0} onClick={()=>setChecked(true)}>Проверить перевод</button><button className="btn dark" onClick={next}>Следующая реплика</button></div>{checked&&<p className={choice===correct?'quizgood':'quizbad'}>{choice===correct?'Правильно!':'Пока неверно.'} Китайский текст: {item.cn}</p>}</section></Panel>
}
const tonePractice=[
 {char:'妈',py:'mā',tone:1,number:'1',name:'Первый — ровный',hint:'Держи голос ровно и достаточно высоко.'},
 {char:'高',py:'gāo',tone:1,number:'1',name:'Первый — ровный',hint:'Не опускай и не поднимай голос в середине слога.'},
 {char:'天',py:'tiān',tone:1,number:'1',name:'Первый — ровный',hint:'Протяни слог на одной высоте.'},
 {char:'书',py:'shū',tone:1,number:'1',name:'Первый — ровный',hint:'Сохраняй ровное звучание.'},
 {char:'他',py:'tā',tone:1,number:'1',name:'Первый — ровный',hint:'Голос остаётся на одной высоте.'},
 {char:'猫',py:'māo',tone:1,number:'1',name:'Первый — ровный',hint:'Не делай заметного подъёма или падения.'},
 {char:'来',py:'lái',tone:2,number:'2',name:'Второй — восходящий',hint:'Начни на средней высоте и плавно подними голос.'},
 {char:'人',py:'rén',tone:2,number:'2',name:'Второй — восходящий',hint:'Подними голос к концу слога.'},
 {char:'学',py:'xué',tone:2,number:'2',name:'Второй — восходящий',hint:'Сделай отчётливое движение вверх.'},
 {char:'明',py:'míng',tone:2,number:'2',name:'Второй — восходящий',hint:'Начни не слишком высоко и закончи выше.'},
 {char:'国',py:'guó',tone:2,number:'2',name:'Второй — восходящий',hint:'Плавно подними высоту голоса.'},
 {char:'茶',py:'chá',tone:2,number:'2',name:'Второй — восходящий',hint:'Слушай, как голос поднимается к концу.'},
 {char:'你',py:'nǐ',tone:3,number:'3',name:'Третий — низкий',hint:'Опусти голос в низкую часть; в отдельном слоге возможен подъём в конце.'},
 {char:'好',py:'hǎo',tone:3,number:'3',name:'Третий — низкий',hint:'Начни с низкого звучания и мягко подними в конце.'},
 {char:'我',py:'wǒ',tone:3,number:'3',name:'Третий — низкий',hint:'Не делай тон слишком резким: главное — низкая часть.'},
 {char:'很',py:'hěn',tone:3,number:'3',name:'Третий — низкий',hint:'Сохрани низкую часть тона.'},
 {char:'水',py:'shuǐ',tone:3,number:'3',name:'Третий — низкий',hint:'Голос сначала опускается, затем может немного подняться.'},
 {char:'买',py:'mǎi',tone:3,number:'3',name:'Третий — низкий',hint:'Не торопись; дай тону прозвучать низко.'},
 {char:'是',py:'shì',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Начни выше и быстро опусти голос.'},
 {char:'去',py:'qù',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Сделай короткое и уверенное падение.'},
 {char:'看',py:'kàn',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Голос резко движется сверху вниз.'},
 {char:'大',py:'dà',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Начни высоко и закончи заметно ниже.'},
 {char:'谢',py:'xiè',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Не растягивай слог; сохрани ясное падение.'},
 {char:'不',py:'bù',tone:4,number:'4',name:'Четвёртый — падающий',hint:'Произнеси кратко с падением высоты.'}
];
function pitchAt(data,sampleRate){
 let mean=0;for(let i=0;i<data.length;i++)mean+=data[i];mean/=data.length;
 const minLag=Math.floor(sampleRate/420),maxLag=Math.min(Math.floor(sampleRate/75),data.length-2);
 let bestLag=-1,best=-1;
 for(let lag=minLag;lag<=maxLag;lag++){
  let corr=0,a=0,b=0;
  for(let i=0;i<data.length-lag;i++){const x=data[i]-mean,y=data[i+lag]-mean;corr+=x*y;a+=x*x;b+=y*y;}
  const score=corr/Math.sqrt((a*b)||1);
  if(score>best){best=score;bestLag=lag;}
 }
 if(best<0.58||bestLag<1)return null;
 return sampleRate/bestLag;
}
function median(values){const a=[...values].sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:0}
function scoreTone(frames,tone){
 const voiced=frames.filter(x=>x!==null&&Number.isFinite(x));
 if(voiced.length<7)return {score:null,label:'Недостаточно данных',detail:'Попробуй говорить чуть дольше в тихом месте.'};
 const thirds=[0,1,2].map(k=>median(voiced.slice(Math.floor(k*voiced.length/3),Math.floor((k+1)*voiced.length/3))));
 const semis=(a,b)=>12*Math.log2(Math.max(1,b)/Math.max(1,a));
 const rise=semis(thirds[0],thirds[2]),middle=semis(thirds[0],thirds[1]);
 let score=50,detail='',label='';
 if(tone===1){const spread=Math.max(...thirds)-Math.min(...thirds);score=Math.max(0,100-spread*5);label=spread<2.5?'Ровный тон получается':'Голос заметно менял высоту';detail='Для первого тона старайся удерживать примерно одну высоту.';}
 else if(tone===2){score=Math.max(0,Math.min(100,50+rise*12));label=rise>3?'Подъём хорошо слышен':rise>0?'Есть подъём':'Подъём пока не выражен';detail='Во втором тоне высота голоса должна заметно расти.';}
 else if(tone===4){score=Math.max(0,Math.min(100,50-rise*12));label=rise< -3?'Падение хорошо слышно':rise<0?'Есть падение':'Падение пока не выражено';detail='В четвёртом тоне голос быстро опускается.';}
 else if(tone===3){const dip=middle< -1.2&&rise>0.5;const low=median(thirds)<median([Math.max(...thirds),Math.max(...thirds),Math.max(...thirds)])*0.99;score=Math.max(0,Math.min(100,45+(dip?35:0)+(low?15:0)+(rise>1?5:0)));label=dip?'Слышен низкий изгиб':low?'Голос держится в нижней части':'Низкая часть тона пока недостаточно заметна';detail='Третий тон часто звучит как низкий тон; в изолированном слоге возможен подъём в конце.';}
 else {score=voiced.length>=10?75:55;label='Слог распознан по голосовой активности';detail='Нейтральный тон короткий и без сильного ударения. Автоматическая оценка здесь особенно приблизительна.';}
 return {score:Math.round(score),label,detail,contour:thirds.map(x=>Math.round(x))};
}
function Speaking({speak,activeSpeech}){
 const [selected,setSelected]=useState(0),[recording,setRecording]=useState(false),[url,setUrl]=useState(''),[error,setError]=useState(''),[result,setResult]=useState(null),[elapsed,setElapsed]=useState(0);
 const recorder=useRef(null),chunks=useRef([]),audioCtx=useRef(null),raf=useRef(0),frames=useRef([]),started=useRef(0),streamRef=useRef(null),analyserRef=useRef(null);
 const target=tonePractice[selected];
 const stopTracks=()=>{streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=null;if(audioCtx.current){audioCtx.current.close().catch(()=>{});audioCtx.current=null;}cancelAnimationFrame(raf.current);};
 const capture=()=>{
  const analyser=analyserRef.current;if(!analyser)return;
  const buffer=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(buffer);
  frames.current.push({t:performance.now()-started.current,p:pitchAt(buffer,audioCtx.current.sampleRate)});
  raf.current=requestAnimationFrame(capture);
 };
 const start=async()=>{
  setError('');setResult(null);setUrl('');
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder||!window.AudioContext){setError('Этот браузер не поддерживает запись или анализ звука. Попробуй актуальный Chrome, Edge или Safari.');return;}
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   streamRef.current=stream;const ctx=new AudioContext();audioCtx.current=ctx;await ctx.resume();
   const source=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=0;source.connect(analyser);analyserRef.current=analyser;
   const mr=new MediaRecorder(stream);recorder.current=mr;chunks.current=[];frames.current=[];started.current=performance.now();
   mr.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};
   mr.onstop=()=>{const blob=new Blob(chunks.current,{type:mr.mimeType||'audio/webm'});setUrl(URL.createObjectURL(blob));const usable=frames.current.filter(f=>f.t>150).map(f=>f.p);setResult(scoreTone(usable,target.tone));setElapsed(Math.round((performance.now()-started.current)/100)/10);stopTracks();};
   mr.start();setRecording(true);raf.current=requestAnimationFrame(capture);
  }catch(e){stopTracks();setError('Не удалось включить микрофон. Проверь разрешение браузера и подключение HTTPS.');}
 };
 const stop=()=>{if(recorder.current?.state==='recording'){recorder.current.stop();setRecording(false);}};
 useEffect(()=>()=>{if(recorder.current?.state==='recording')recorder.current.stop();stopTracks()},[]);useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 const score=result?.score;
 return <Panel eyebrow="ПРАКТИКА РЕЧИ · АНАЛИЗ ТОНА" title={<>Проверь своё <em>произношение.</em></>}>
 <section className="studysection">
  <p>Здесь 24 иероглифа для тренировки четырёх основных тонов. Выбери любой, послушай медленный образец и повтори его отдельно. Тренажёр измерит движение высоты голоса прямо в браузере.</p>
  <div className="tone-picker">{tonePractice.map((t,i)=><button key={i} className={selected===i?'active':''} onClick={()=>{if(recording)return;setSelected(i);setResult(null);setUrl('')}}><b>{t.char}</b><span>{t.py}</span></button>)}</div>
  <div className="tone-target"><div className="tone-char">{target.char}</div><div><b>{target.py}</b><span>{target.name}</span><small>{target.hint}</small></div><button className="btn pale" onClick={()=>speak(target.char,0.52)}>{activeSpeech===target.char?<Pause/>:<Play/>} {activeSpeech===target.char?'Пауза':'Медленный образец'}</button></div>
  <div className="tone-actions">{!recording?<button className="btn dark" onClick={start}><Mic/> {result?'Записать ещё раз':'Начать запись'}</button>:<button className="btn pale" onClick={stop}><Square/> Завершить и оценить</button>}</div>
  {error&&<p className="quizbad">{error}</p>}
  {result&&<div className="tone-result"><div className="tone-score"><b>{score===null?'—':score}</b><span>{score===null?'': '/ 100'}</span></div><div><b>{result.label}</b><p>{result.detail}</p>{result.contour&&<small>Средняя высота в начале / середине / конце: {result.contour.join(' · ')} Гц</small>}</div></div>}
  {url&&<div className="record-controls"><span>Твоя запись · {elapsed} с</span><audio controls src={url}/></div>}
  <p className="smallnote">Анализ выполняется на устройстве: звук не отправляется на сайт. Оценка — ориентир по контуру высоты голоса, а не распознавание речи; шум, музыка, эхо и микрофон могут влиять на результат. Для нейтрального тона оценка особенно условна.</p>
 </section></Panel>
}

function Dictionary({lessons,speak,favorites,activeSpeech}){
 const [query,setQuery]=useState(''),[onlyFav,setOnlyFav]=useState(false);const list=useMemo(()=>allWords(lessons).filter(w=>(!onlyFav||favorites.includes(w.id))&&(!query||[w.hanzi,w.pinyin,w.meaning].some(x=>x.toLowerCase().includes(query.toLowerCase())))),[lessons,query,onlyFav,favorites]);
 return <Panel eyebrow="ПОИСК ПО КУРСУ" title={<>Словарь <em>китайского.</em></>}>
 <div className="dictionary-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Иероглиф, пиньинь или перевод…"/></div><label className="check"><input type="checkbox" checked={onlyFav} onChange={e=>setOnlyFav(e.target.checked)}/> Только избранные</label><p className="smallnote">Найдено: {list.length} слов</p><div className="dictionary-list">{list.slice(0,120).map(w=><div className="dictionary-row" key={w.id}><div><b>{w.hanzi}</b><span>{w.pinyin||pinyin(w.hanzi,{toneType:'symbol'})}</span></div><p>{w.meaning}</p><small>Урок {w.lesson}</small><button aria-label={activeSpeech===w.hanzi?'Пауза':'Озвучить'} onClick={()=>speak(w.hanzi)}>{activeSpeech===w.hanzi?<Pause/>:<Play/>}</button></div>)}</div></Panel>
}
function Radicals(){
 const [query,setQuery]=useState('');const found=keys.filter(k=>k.join(' ').toLowerCase().includes(query.toLowerCase()));
 return <Panel eyebrow="СТРОЕНИЕ ИЕРОГЛИФОВ" title={<>Ключи и <em>компоненты.</em></>}>
 <p className="intro">Ключи помогают замечать смысловые группы и запоминать строение иероглифов. Это подсказки, а не универсальное правило значения.</p><div className="dictionary-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти ключ или значение…"/></div><div className="radical-grid">{found.map(([char,meaning,group,strokes])=><div className="radical-card" key={char}><b>{char}</b><strong>{meaning}</strong><span>{group}</span><small>Обычно {strokes} черты</small></div>)}</div><p className="smallnote">Список содержит распространённые ключи для начального уровня; количество черт может зависеть от формы компонента в конкретном иероглифе.</p></Panel>
}

const scenarios=[
 {name:'Знакомство',lines:[['你好！','Nǐ hǎo!','Привет!'],['我叫安娜。','Wǒ jiào Ānnà.','Меня зовут Анна.'],['很高兴认识你。','Hěn gāoxìng rènshi nǐ.','Очень приятно познакомиться.']]},
 {name:'В кафе',lines:[['你想喝什么？','Nǐ xiǎng hē shénme?','Что ты хочешь выпить?'],['请给我一杯茶。','Qǐng gěi wǒ yì bēi chá.','Чашку чая, пожалуйста.'],['多少钱？','Duōshao qián?','Сколько стоит?']]},
 {name:'В магазине',lines:[['这个多少钱？','Zhège duōshao qián?','Сколько это стоит?'],['我想买这个。','Wǒ xiǎng mǎi zhège.','Я хочу купить это.'],['可以便宜一点儿吗？','Kěyǐ piányi yìdiǎnr ma?','Можно немного дешевле?']]},
 {name:'Как пройти',lines:[['请问，图书馆在哪儿？','Qǐngwèn, túshūguǎn zài nǎr?','Скажите, где библиотека?'],['一直走，然后向右拐。','Yìzhí zǒu, ránhòu xiàng yòu guǎi.','Идите прямо, затем поверните направо.'],['谢谢你！','Xièxie nǐ!','Спасибо!']]},
 {name:'В университете',lines:[['你学什么？','Nǐ xué shénme?','Что ты изучаешь?'],['我学习汉语。','Wǒ xuéxí Hànyǔ.','Я изучаю китайский.'],['你每天学习多长时间？','Nǐ měitiān xuéxí duō cháng shíjiān?','Как долго ты занимаешься каждый день?']]}
];
function Situations({speak,activeSpeech}){
 const [active,setActive]=useState(0);const [showPy,setShowPy]=useState(true);
 return <Panel eyebrow="КИТАЙСКИЙ В РЕАЛЬНОЙ ЖИЗНИ" title={<>Разговорные <em>ситуации.</em></>}>
 <div className="scenario-tabs">{scenarios.map((s,i)=><button className={active===i?'active':''} key={s.name} onClick={()=>setActive(i)}>{s.name}</button>)}</div>
 <section className="studysection"><h2>{scenarios[active].name}</h2><p>Полезные фразы для короткого диалога. Слушай каждую реплику и повторяй вслух.</p>{scenarios[active].lines.map(([cn,py,ru],i)=><div className="scenario-line" key={cn}><div><b>{cn}</b>{showPy&&<span>{py}</span>}<small>{ru}</small></div><button className="btn pale" onClick={()=>speak(cn)}>{activeSpeech===cn?<Pause/>:<Play/>} {activeSpeech===cn?'Пауза':'Слушать'}</button></div>)}<label className="check"><input type="checkbox" checked={showPy} onChange={e=>setShowPy(e.target.checked)}/> Показывать пиньинь</label></section>
 </Panel>
}


function HelpPage(){
 const categories=['Все вопросы','Начало работы','Уроки и практика','Аккаунт и прогресс'];
 const [category,setCategory]=useState('Все вопросы');
 const questions=[
  {category:'Начало работы',q:'Что такое Boya Study?',a:'Это учебная платформа для самостоятельного изучения китайского языка: уроки, карточки, словарь, аудирование и упражнения.'},
  {category:'Начало работы',q:'С чего лучше начать?',a:'Начни с первого урока. В нём есть диалог, пиньинь, перевод, новые слова и задания для самопроверки.'},
  {category:'Начало работы',q:'Нужно ли платить за занятия?',a:'Основные учебные разделы платформы доступны бесплатно. Для регистрации не требуется указывать платёжные данные.'},
  {category:'Уроки и практика',q:'Как устроены уроки?',a:'В каждом уроке есть диалог, произношение, перевод, словарь и объяснения. После изучения можно выполнить вопросы для самопроверки.'},
  {category:'Уроки и практика',q:'Как работают карточки?',a:'Сначала попробуй вспомнить значение иероглифа, затем нажми на карточку, чтобы увидеть перевод и пример.'},
  {category:'Уроки и практика',q:'Как слушать китайские слова?',a:'Нажми на значок динамика рядом со словом или фразой. Озвучивание создаётся голосом, доступным в браузере или устройстве.'},
  {category:'Уроки и практика',q:'Что такое интервальное повторение?',a:'Это раздел, который помогает возвращаться к словам через промежутки времени. Оцени, насколько легко вспомнил перевод, и система назначит следующее повторение.'},
  {category:'Уроки и практика',q:'Экзамен — это официальный HSK?',a:'Нет. Это тренировочный тест по материалам платформы, а не официальный экзамен HSK и не сертификат.'},
  {category:'Аккаунт и прогресс',q:'Зачем создавать аккаунт?',a:'Аккаунт нужен, чтобы сохранять завершённые уроки, избранные слова и расписание повторений.'},
  {category:'Аккаунт и прогресс',q:'Сохраняется ли мой прогресс?',a:'Да. После входа прогресс и избранные слова сохраняются в аккаунте и доступны при следующем посещении.'},
  {category:'Аккаунт и прогресс',q:'Что делать, если не получается войти?',a:'Проверь, что логин введён без лишних пробелов, а пароль — правильно. Если пароль забыт, самостоятельное восстановление пока не настроено: обратись к владельцу платформы.'},
  {category:'Аккаунт и прогресс',q:'Почему раздел просит войти?',a:'Некоторые разделы доступны только после входа, чтобы платформа могла сохранять твои результаты и прогресс.'}
 ];
 const visible=category==='Все вопросы'?questions:questions.filter(item=>item.category===category);
 return <Panel eyebrow="ЦЕНТР ПОМОЩИ" title={<>Частые <em>вопросы.</em></>}>
  <p className="intro">Здесь собраны ответы о занятиях, карточках и личном кабинете.</p>
  <div className="faq-categories">{categories.map(item=><button key={item} className={category===item?'active':''} onClick={()=>setCategory(item)}>{item}</button>)}</div>
  <div className="faq-list">{visible.map((item,i)=><details className="faq-item" key={item.q} open={i===0&&category==='Все вопросы'}><summary>{item.q}<span>+</span></summary><p>{item.a}</p></details>)}</div>
  <div className="faq-bottom"><b>Не нашёл ответ?</b><p>Можно вернуться к урокам или открыть нужный раздел через меню сайта.</p><button className="btn dark" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>Наверх ↑</button></div>
 </Panel>;
}


function ChineseTutor(){
 const [messages,setMessages]=useState([]);
 const [input,setInput]=useState('');
 const [level,setLevel]=useState('Начальный (HSK 1–2)');
 const [style,setStyle]=useState('Смешанный: китайский + русский');
 const [remaining,setRemaining]=useState(20);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const endRef=useRef(null);
 useEffect(()=>{let active=true;(async()=>{const {data,error}=await supabase.functions.invoke('chinese-tutor',{body:{action:'status'}});if(!active)return;if(error)setError('Не удалось загрузить дневной лимит. '+error.message);else if(typeof data?.remainingToday==='number')setRemaining(data.remainingToday);})();return()=>{active=false}},[]);
 useEffect(()=>{endRef.current?.scrollIntoView({behavior:'smooth',block:'end'})},[messages,busy]);
 const send=async e=>{
  e?.preventDefault();
  const content=input.trim();
  if(!content||busy||remaining<=0)return;
  setError('');
  const next=[...messages,{role:'user',content}].slice(-8);
  setMessages(prev=>[...prev,{role:'user',content}]);
  setInput('');
  setBusy(true);
  try{
   const {data,error:invokeError}=await supabase.functions.invoke('chinese-tutor',{body:{messages:next,level,style}});
   if(invokeError)throw new Error(data?.error||invokeError.message||'Не удалось связаться с репетитором.');
   if(data?.error)throw new Error(data.error);
   if(typeof data?.remainingToday==='number')setRemaining(data.remainingToday);
   if(data?.reply)setMessages(prev=>[...prev,{role:'assistant',content:data.reply}]);
   else throw new Error('Репетитор не вернул ответ. Попробуй ещё раз.');
  }catch(err){
   setError(err.message||'Произошла ошибка. Попробуй позже.');
   setMessages(prev=>prev.filter((m,i)=>!(i===prev.length-1&&m.role==='user'&&m.content===content)));
   setInput(content);
   try{const {data}=await supabase.functions.invoke('chinese-tutor',{body:{action:'status'}});if(typeof data?.remainingToday==='number')setRemaining(data.remainingToday)}catch{}
  }finally{setBusy(false)}
 };
 const newChat=()=>{setMessages([]);setError('');};
 return <Panel eyebrow="BOYA STUDY · AI TUTOR" title={<>Твой ИИ-репетитор <em>китайского.</em></>}>
  <section className="tutor-shell">
   <div className="tutor-topline"><div className="tutor-avatar"><Bot/></div><div><b>Репетитор Boya</b><small>Помогает только с изучением китайского языка</small></div><span className="tutor-limit">{remaining} / 20 сегодня</span></div>
   <div className="tutor-settings">
    <label>Твой уровень<select value={level} onChange={e=>setLevel(e.target.value)} disabled={busy}><option>Начальный (HSK 1–2)</option><option>Средний (HSK 3–4)</option><option>Продвинутый (HSK 5–6)</option></select></label>
    <label>Формат объяснений<select value={style} onChange={e=>setStyle(e.target.value)} disabled={busy}><option>Смешанный: китайский + русский</option><option>В основном на русском</option><option>Больше практики на китайском</option></select></label>
   </div>
   <div className="tutor-chat" aria-live="polite">
    {messages.length===0&&<div className="tutor-welcome"><Sparkles/><b>你好！Давай изучать китайский.</b><p>Можешь попросить объяснить грамматику, проверить предложение, разобрать иероглиф или потренировать диалог.</p><div className="tutor-suggestions"><button onClick={()=>setInput('Объясни разницу между 是 и 有')}>是 и 有</button><button onClick={()=>setInput('Помоги потренировать тоны')}>Тоны</button><button onClick={()=>setInput('Проверь моё предложение: 我喜欢学习中文。')}>Проверить фразу</button></div></div>}
    {messages.map((m,i)=><div className={'tutor-message '+(m.role==='user'?'from-user':'from-ai')} key={i}><span>{m.role==='user'?'Ты':'Репетитор'}</span><p>{m.content}</p></div>)}
    {busy&&<div className="tutor-message from-ai"><span>Репетитор</span><p className="tutor-thinking">Подбираю объяснение…</p></div>}
    <div ref={endRef}/>
   </div>
   {error&&<p className="tutor-error" role="alert">{error}</p>}
   <form className="tutor-compose" onSubmit={send}><textarea value={input} onChange={e=>setInput(e.target.value)} placeholder={remaining>0?'Напиши вопрос о китайском языке…':'Дневной лимит исчерпан'} maxLength={1000} rows={2} disabled={busy||remaining<=0}/><button className="btn dark" disabled={busy||!input.trim()||remaining<=0} aria-label="Отправить сообщение">{busy?'…':<Send size={17}/>}</button></form>
   <div className="tutor-footer"><span>Каждому аккаунту доступно до 20 сообщений в день.</span><button className="linkbtn" onClick={newChat} disabled={busy}>Новый диалог ↻</button></div>
  </section>
  <button className="linkbtn tutor-back" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>↑ Наверх</button>
 </Panel>;
}

export function ExtraPage({page,lessons,completed,favorites,reviewCards,completionDates,speak,activeSpeech,onGo,user}){
 if(page==='help')return <HelpPage/>;
 if(page==='tutor')return <ChineseTutor/>;
 if(page==='dashboard')return <Dashboard lessons={lessons} completed={completed} favorites={favorites} reviewCards={reviewCards} completionDates={completionDates} onGo={onGo}/>;
 if(page==='exam')return <Exam lessons={lessons}/>;
 if(page==='builder')return <Builder/>;
 if(page==='listening')return <Listening lessons={lessons} speak={speak} activeSpeech={activeSpeech}/>;
 if(page==='speaking')return <Speaking speak={speak} activeSpeech={activeSpeech}/>;
 if(page==='dictionary')return <Dictionary lessons={lessons} speak={speak} favorites={favorites} activeSpeech={activeSpeech}/>;
 if(page==='radicals')return <Radicals/>;
 if(page==='situations')return <Situations speak={speak} activeSpeech={activeSpeech}/>;
 return null;
}
