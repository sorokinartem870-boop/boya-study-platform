import React, { useMemo, useState, useRef, useEffect } from 'react';
import { BookOpen, Trophy, Headphones, Mic, Search, Languages, RotateCcw, Play, Square, Award, Flame, Star } from 'lucide-react';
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
 <div className="stats-grid"><div className="stat-card"><BookOpen/><b>{completed.length}/{lessons.length}</b><span>уроков завершено</span></div><div className="stat-card"><Languages/><b>{allWords(lessons).length}</b><span>слов в курсе</span></div><div className="stat-card"><Star/><b>{favorites.length}</b><span>в избранном</span></div><div className="stat-card"><Flame/><b>{streak}</b><span>дней подряд по отметкам</span></div></div>
 <section className="studysection"><h2><Trophy/> Достижения</h2><div className="achievement-grid">{achievements.map(([name,ok,desc])=><div className={'achievement '+(ok?'earned':'')} key={name}><Award/><b>{name}</b><small>{ok?'Получено':desc}</small></div>)}</div></section>
 <section className="studysection"><h2>Следующий шаг</h2><p>{reviewCards.length?'Сегодня доступно карточек для повторения: '+reviewCards.length+'.':'Повторение карточек обновится по расписанию.'}</p><div className="actions"><button className="btn dark" onClick={()=>onGo('review')}>Повторять слова</button><button className="btn pale" onClick={()=>onGo('exam')}>Проверить знания</button></div></section>
 <p className="smallnote">Серия занятий считается по датам завершения уроков, сохранённым в аккаунте. Она не учитывает занятия, которые не были отмечены как завершённые.</p></Panel>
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
function Listening({lessons,speak}){
 const pool=useMemo(()=>lessons.flatMap(l=>l.dialogue.map((line,i)=>({cn:line.text,ru:l.translations[i],lesson:l.n}))),[lessons]);const [index,setIndex]=useState(0),[choice,setChoice]=useState(-1),[checked,setChecked]=useState(false);const item=pool[index%pool.length];
 const options=useMemo(()=>[item.ru,...pool.filter(x=>x.ru!==item.ru).slice((index*3)%Math.max(1,pool.length-3),(index*3)%Math.max(1,pool.length-3)+3).map(x=>x.ru)].sort((a,b)=>a.localeCompare(b,'ru')),[index,item,pool]);const correct=options.indexOf(item.ru);
 const next=()=>{setIndex(x=>(x+1)%pool.length);setChoice(-1);setChecked(false)};
 return <Panel eyebrow="ПОНИМАНИЕ НА СЛУХ" title={<>Тренируй <em>аудирование.</em></>}>
 <section className="studysection"><p>Сначала прослушай реплику, не читая китайский текст. Затем выбери перевод.</p><div className="listen-card"><Headphones/><span>Реплика из урока {item.lesson}</span><button className="btn dark" onClick={()=>speak(item.cn)}><Play/> Прослушать</button></div><div className="quizoptions">{options.map((o,i)=><button key={i} className={choice===i?'chosen':''} onClick={()=>{setChoice(i);setChecked(false)}}>{String.fromCharCode(65+i)}. {o}</button>)}</div><div className="actions"><button className="btn pale" disabled={choice<0} onClick={()=>setChecked(true)}>Проверить перевод</button><button className="btn dark" onClick={next}>Следующая реплика</button></div>{checked&&<p className={choice===correct?'quizgood':'quizbad'}>{choice===correct?'Правильно!':'Пока неверно.'} Китайский текст: {item.cn}</p>}</section></Panel>
}
function Speaking({speak}){
 const [recording,setRecording]=useState(false),[url,setUrl]=useState(''),[error,setError]=useState('');const recorder=useRef(null),chunks=useRef([]);
 const start=async()=>{setError('');try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(stream);recorder.current=mr;chunks.current=[];mr.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};mr.onstop=()=>{const blob=new Blob(chunks.current,{type:mr.mimeType||'audio/webm'});setUrl(URL.createObjectURL(blob));stream.getTracks().forEach(t=>t.stop())};mr.start();setRecording(true)}catch(e){setError('Не удалось получить доступ к микрофону. Проверь разрешение браузера и подключение HTTPS.')}};
 const stop=()=>{recorder.current?.stop();setRecording(false)};
 return <Panel eyebrow="ПРАКТИКА РЕЧИ" title={<>Повторяй и <em>записывай себя.</em></>}>
 <section className="studysection"><p>Прослушай образец, произнеси фразу вслух и запиши свою попытку. Затем сравни записи самостоятельно.</p><div className="listen-card"><div><b>你好，很高兴认识你。</b><small>Nǐ hǎo, hěn gāoxìng rènshi nǐ.</small><span>Привет, очень приятно познакомиться.</span></div><button className="btn dark" onClick={()=>speak('你好，很高兴认识你。')}><Play/> Образец</button></div><div className="record-controls">{!recording?<button className="btn dark" onClick={start}><Mic/> Записать произношение</button>:<button className="btn pale" onClick={stop}><Square/> Остановить запись</button>}{url&&<audio controls src={url}/>}</div>{error&&<p className="quizbad">{error}</p>}<p className="smallnote">Запись остаётся в памяти текущей вкладки и не отправляется на сервер. Автоматическая оценка тонов пока не выполняется: для неё нужен отдельный акустический анализ.</p></section></Panel>
}
function Dictionary({lessons,speak,favorites}){
 const [query,setQuery]=useState(''),[onlyFav,setOnlyFav]=useState(false);const list=useMemo(()=>allWords(lessons).filter(w=>(!onlyFav||favorites.includes(w.id))&&(!query||[w.hanzi,w.pinyin,w.meaning].some(x=>x.toLowerCase().includes(query.toLowerCase())))),[lessons,query,onlyFav,favorites]);
 return <Panel eyebrow="ПОИСК ПО КУРСУ" title={<>Словарь <em>китайского.</em></>}>
 <div className="dictionary-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Иероглиф, пиньинь или перевод…"/></div><label className="check"><input type="checkbox" checked={onlyFav} onChange={e=>setOnlyFav(e.target.checked)}/> Только избранные</label><p className="smallnote">Найдено: {list.length} слов</p><div className="dictionary-list">{list.slice(0,120).map(w=><div className="dictionary-row" key={w.id}><div><b>{w.hanzi}</b><span>{w.pinyin||pinyin(w.hanzi,{toneType:'symbol'})}</span></div><p>{w.meaning}</p><small>Урок {w.lesson}</small><button aria-label="Озвучить" onClick={()=>speak(w.hanzi)}><Play/></button></div>)}</div></Panel>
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
function Situations({speak}){
 const [active,setActive]=useState(0);const [showPy,setShowPy]=useState(true);
 return <Panel eyebrow="КИТАЙСКИЙ В РЕАЛЬНОЙ ЖИЗНИ" title={<>Разговорные <em>ситуации.</em></>}>
 <div className="scenario-tabs">{scenarios.map((s,i)=><button className={active===i?'active':''} key={s.name} onClick={()=>setActive(i)}>{s.name}</button>)}</div>
 <section className="studysection"><h2>{scenarios[active].name}</h2><p>Полезные фразы для короткого диалога. Слушай каждую реплику и повторяй вслух.</p>{scenarios[active].lines.map(([cn,py,ru],i)=><div className="scenario-line" key={cn}><div><b>{cn}</b>{showPy&&<span>{py}</span>}<small>{ru}</small></div><button className="btn pale" onClick={()=>speak(cn)}><Play/> Слушать</button></div>)}<label className="check"><input type="checkbox" checked={showPy} onChange={e=>setShowPy(e.target.checked)}/> Показывать пиньинь</label></section>
 </Panel>
}

export function ExtraPage({page,lessons,completed,favorites,reviewCards,completionDates,speak,onGo}){
 if(page==='dashboard')return <Dashboard lessons={lessons} completed={completed} favorites={favorites} reviewCards={reviewCards} completionDates={completionDates} onGo={onGo}/>;
 if(page==='exam')return <Exam lessons={lessons}/>;
 if(page==='builder')return <Builder/>;
 if(page==='listening')return <Listening lessons={lessons} speak={speak}/>;
 if(page==='speaking')return <Speaking speak={speak}/>;
 if(page==='dictionary')return <Dictionary lessons={lessons} speak={speak} favorites={favorites}/>;
 if(page==='radicals')return <Radicals/>;
 if(page==='situations')return <Situations speak={speak}/>;
 return null;
}
