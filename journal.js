const story = [
    ['pulls',1,200], ['kills',3,300], ['skills',1,200], ['equip',1,300], ['bosses',1,500], ['pulls',10,500], ['stages',10,1000],
    ['won',1,400], ['found',1,450], ['upgrades',2,550], ['towerWins',1,600], ['raids',1,800],
    ['won',5,900], ['found',3,950], ['towerWins',5,1000], ['shards',30,1200], ['forgeCount',1,1500],
    ['upgrades',10,1800], ['bosses',20,2000], ['days',6,2200], ['towerWins',15,2500], ['found',8,3500],['parries',5,3750],['trialsWon',2,5000]
];
const contracts=[['kills',15],['skills',5],['won',3],['bosses',4],['pulls',15],['raids',1]];
const dailyPool=[['kills',10],['pulls',5],['skills',3],['won',2],['raids',1],['bosses',2]];
Object.assign(words,{
    chronicle:['Летопись','Chronicle'],
    dutyDays:['Дней с наградой за ежедневное задание','Days claiming a daily quest'],
    delveDays:['Дней с победой в данже','Days clearing a dungeon'],
    raidDays:['Дней с завершённым рейдом','Days finishing a raid'],
    trialDays:['Дней с победой в испытании','Days winning a trial'],
    ticket:['Звёздный билет','Star ticket']
});
const chronicles=[
    [['Клятва у костра','Campfire oath'],{dutyDays:7,delveDays:3},1],
    [['Следопыты','Pathfinders'],{dutyDays:14,delveDays:7,raidDays:2},1],
    [['Драконья луна','Dragon moon'],{dutyDays:30,raidDays:8,delveDays:14},2],
    [['Печати глубин','Seals of the deep'],{dutyDays:60,delveDays:30,trialDays:5},2],
    [['Три луны','Three moons'],{dutyDays:90,raidDays:30,trialDays:12},3],
    [['Легенда арены','Arena legend'],{dutyDays:180,delveDays:100,raidDays:60,trialDays:30},4]
];
let showChronicle=false;
function recordDay(key){
    const log=atlas().chronicle;
    const today=dayOrdinal(localDayKey());
    if(log.last[key]>=today)return;
    log.counts[key]=(log.counts[key]||0)+1;
    log.last[key]=today;
}
function chronicleReady(){
    const chapter=chronicles[atlas().chronicle.chapter];
    return !!chapter && Object.entries(chapter[1]).every(([key,target])=>tally(key)>=target);
}
function claimChronicle(index){
    const log=atlas().chronicle;
    if(index!==log.chapter || !chronicleReady())return;
    const tickets=chronicles[index][2];
    sky().tickets+=tickets;
    guild().marks+=20*tickets;
    addDust(12*tickets);
    log.chapter++;
    refreshAtlas(true);
    showToast(word('ticket')+' ×'+tickets,'#ffda8c');
    celebrate('#ffce5a');
}
function switchJournal(chronicle){
    showChronicle=chronicle;
    drawAtlas();
    byId('hall-content').scrollTop=0;
    turnPage(byId('expeditions'));
}
function chroniclePage(){
    const log=atlas().chronicle;
    const items=chronicles.map(([title,goals,tickets],i)=>{
        const done=i<log.chapter, current=i===log.chapter;
        const rows=Object.entries(goals).map(([key,target])=>{
            const value=tally(key);
            const noted=log.last[key]===dayOrdinal(localDayKey());
            return `<div class="long-row"><span>${icon(value>=target?'check':goalIcons[key])} ${word(key)}${noted && current?' · '+say('сегодня ✓','today ✓'):''}</span>
                <b>${Math.min(value,target)} / ${target}</b>${progressBar(value,target)}</div>`;
        }).join('');
        return `<details class="long-quest ${current?'active':''}" ${current?'open':''}>
            <summary>${icon(done?'check':current?'star':'lock')} ${i+1} · ${tr(title)}<b>${goals.dutyDays} ${say('дн.','days')}</b></summary>
            ${rows}
            <div class="long-loot">${word('ticket')} ×${tickets} ${tokens(20*tickets)} ${crystal(12*tickets)}</div>
            ${current && chronicleReady()?button(word('claim'),'claimChronicle('+i+')',false,'go'):''}
        </details>`;
    });
    return `<section class="long-banner"><h3>${word('chronicle')} · ${log.chapter}/${chronicles.length}</h3>
        <p>${say('Заберите награду за любое ежедневное задание. Каждый вид цели засчитывается раз в день сразу для всех глав. Пропуски не сбрасывают прогресс.','Claim at least one daily quest reward. Wins and raids also count once per day toward all chapters. Skipping days keeps your progress.')}</p>
        ${button(word('ticket')+' ×'+sky().tickets+' · '+say('Выбрать 4★','Choose a 4★')+' ›',"openWishes('tickets')")}
        </section>${items.join('')}`;
}
const awards = [
    ['parries','shield',['Стальная стена','Iron wall'],[1,5,15,50,100]],
    ['trialsWon','frost',['Срыв печатей','Seal breaker'],[1,3,7,15,30]],
    ['stages','star',['За горизонт','Beyond the horizon'],[10,30,60,100,200]],
    ['bosses','power',['Гроза чудовищ','Monster hunter'],[1,10,50,100,500]],
    ['collected','heroes',['Союз сестёр','Sisterhood'],[5,12,18,23,28]],
    ['pulls','moon',['Звёздная пыль','Stardust'],[10,50,100,300,1000]],
    ['won','chest',['Искатель глубин','Depth seeker'],[1,5,15,40,100]],
    ['found','gift',['Хранитель сокровищ','Treasure keeper'],[1,2,4,6,8]],
    ['towerWins','storm',['Выше облаков','Above the clouds'],[1,5,15,30,60]],
    ['raids','flame',['Драконоборец','Dragon slayer'],[1,3,10,25,50]],
    ['upgrades','forge',['Оружейник','Weaponsmith'],[1,5,20,50,100]],
    ['days','leaf',['Добрая привычка','Good habits'],[3,9,21,42,90]],
    ['stars5','star',['Любимица судьбы','Chosen by fate'],[1,3,10,25,50]],
    ['spent','coin',['Покровитель гильдии','Guild patron'],[500,5000,50000,500000,5000000]],
    ['dutyDays','camp',['Хранитель огня','Keeper of the flame'],[7,21,45,90,180]],
    ['delveDays','map',['Путеводная нить','Guiding thread'],[7,14,30,60,120]],
    ['raidDays','moon',['Охота на Скарна','Hunting Skarn'],[5,14,28,56,90]],
    ['trialDays','frost',['Страж печатей','Warden of seals'],[3,7,14,30,60]]
];
const chapters=[['Первый отряд','First party'],['За гранью','Beyond the veil'],['Следы древних','Ancient traces'],['Наследие','Legacy']];
function tally(key){
    const a=atlas();
    if(key==='equip')return Number(player.gearInventory.some(g=>g.equippedTo));
    if(key==='stages')return player.journey.best;
    if(key==='collected')return player.ownedCharacters.length;
    if(key==='found')return Object.keys(a.levels).length;
    if(key==='won')return a.reef+a.tomb;
    if(key==='towerWins')return a.tower;
    return player.journey[key]??a[key]??a.chronicle.counts[key]??0;
}
function newDay(){
    const today=dayOrdinal(localDayKey());
    const a=atlas();
    if(a.daily?.day>=today)return;
    const tasks=[0,1,2].map(i=>{
        const [key,target]=dailyPool[2*i+((today>>i)&1)];
        return {key,target,start:tally(key),claimed:false};
    });
    a.daily={day:today,tasks,bonus:false};
}
function questStatus(){
    const j=player.journey;
    const n=j.completed;
    const [key,target,reward]=story[n]||contracts[(n-story.length)%contracts.length];
    const progress=Math.min(target,Math.max(0,tally(key)-(n<story.length?0:j.start||0)));
    return {key,target,progress,reward:reward||800,ready:progress>=target};
}
function claimStory(){
    const q=questStatus();
    if(!q.ready)return;
    const j=player.journey;
    player.gold+=q.reward;
    if(j.completed>=7)addDust(2);
    j.completed++;
    storyPreview=null;
    j.start=j.completed>=story.length?tally(questStatus().key):0;
    showToast('+'+q.reward+(j.completed>7?' · ♦ 2':''),'#ffd374');
    refreshAtlas(true);
    celebrate('#ffce5a');
}
function questAction(){
    if(questStatus().ready)claimStory();
    else showAtlas('quests');
}
function dailyReady(t){
    return !t.claimed && tally(t.key)-t.start>=t.target;
}
function dailyBonus(d){
    return !d.bonus && d.tasks.every(t=>t.claimed);
}
function claimTask(day,i){
    newDay();
    const d=atlas().daily;
    if(d.day!==day)return drawAtlas();
    if(i===3 && dailyBonus(d)){
        d.bonus=true;
        sky().comets++;
        guild().marks+=15;
        addDust(10);
    }else if(i<3 && dailyReady(d.tasks[i])){
        d.tasks[i].claimed=true;
        atlas().days++;
        recordDay('dutyDays');
        addDust(3);
        player.gold+=200;
    }else return;
    refreshAtlas(true);
}
function awardReady([key,,,goals]){
    const rank=atlas().medals[key]||0;
    return rank<goals.length && tally(key)>=goals[rank];
}
function earnRank(award){
    if(!awardReady(award))return 0;
    const key=award[0];
    const rank=(atlas().medals[key]||0)+1;
    atlas().medals[key]=rank;
    addDust(rank*3);
    guild().marks+=3*rank;
    return rank;
}
function claimAward(i){
    const award=awards[i];
    const rank=earnRank(award);
    if(!rank)return;
    showToast(tr(award[2])+' · '+rank+' ★','#ffd681');
    refreshAtlas(true);
}
function claimAllAwards(){
    let amount=0;
    for(const award of awards){
        while(awardReady(award))amount+=earnRank(award)*3;
    }
    if(!amount)return;
    showToast(say('Жетоны +','Marks +')+amount+say(' · Осколки +',' · Shards +')+amount,'#ffe08c');
    refreshAtlas(true);
}
function goalTitle(key){
    return key==='stages'?say('Этапов пройдено','Stages cleared'):word(key);
}
function progressBar(value,target){
    return '<div class="progress"><div style="width:'+Math.min(100,100*value/target)+'%"></div></div>';
}
function visitGoal(key){
    if(['won','found','towerWins','raids','shards','parries','trialsWon'].includes(key)){
        if(key==='trialsWon'){challenge=true;batch=1}
        return showAtlas('hub');
    }
    if(key==='upgrades')return showAtlas('treasures');
    if(key==='days')return byId('hall-content').scrollTo({top:byId('hall-content').scrollHeight,behavior:player.settings.low?'instant':'smooth'});
    closeHall();
    if(key==='equip')openHall('heroes');
    else if(key==='forgeCount')openHall('armory');
    else if(key==='pulls')goSummon();
    else byId('arena-container').scrollIntoView({block:'nearest'});
}
function taskRow(key,value,target,loot,action,done=false){
    const finished=value>=target;
    const control=done?icon('check'):!finished && action.endsWith(',3)')?icon('gift'):finished?button(word('claim'),action,false,'go'):button(word('go'),"visitGoal('"+key+"')");
    return `<article class="task ${done?'done':''}">
        <div><b>${goalTitle(key)}</b> · ${Math.min(value,target)}/${target}
        ${progressBar(value,target)}<small>${loot}</small></div>${control}</article>`;
}
const chapterStarts=[0,7,12,17];
const goalIcons={dutyDays:'camp',delveDays:'map',raidDays:'moon',trialDays:'frost',pulls:'star',kills:'power',skills:'flame',equip:'shield',bosses:'skull',stages:'map',won:'chest',found:'gift',upgrades:'forge',towerWins:'storm',raids:'moon',shards:'gem',forgeCount:'forge',days:'camp',parries:'shield',trialsWon:'frost'};
let storyPreview=null;

function previewQuest(index){
    storyPreview=index;
    drawAtlas();
    turnPage(document.querySelector('.quest-detail'));
}

function journalPage(){
    const d=atlas().daily;
    const ready=questStatus().ready || d.tasks.some(dailyReady) || dailyBonus(d);
    const switcher='<div class="steps journal-switch">'+
        button(say('Главы и день','Story and dailies')+(ready?' ●':''),'switchJournal(false)',false,showChronicle?'':'selected')+
        button(word('chronicle')+(chronicleReady()?' ●':''),'switchJournal(true)',false,showChronicle?'selected':'')+'</div>';
    return switcher+(showChronicle?chroniclePage():storyPage());
}

function storyPage(){
    const n=player.journey.completed;
    const preview=storyPreview??n;
    const chapter=chapterStarts.findLastIndex(start=>preview>=start);
    const start=chapterStarts[chapter], end=chapterStarts[chapter+1]??story.length;
    const q=questStatus();
    const current=preview===n;
    const [key,goal,reward]=story[preview]||[q.key,q.target,q.reward];
    const complete=preview<n;
    const contract=preview>=story.length;
    const heading=contract?say('Контракты гильдии','Guild contracts'):tr(chapters[chapter]);
    const episodes=[
        ['rose','vale','Роза собирает отряд у стен Лунной долины. Впереди первая засада.','Rose rallies her party in Moonlit Vale. An ambush lies ahead.'],
        ['lily','cavern','Лили нашла в пещерах карту. Две дороги ведут к сокровищам.','Lily found a map in the caverns. Two paths lead to treasure.'],
        ['aria','shrine','Ария слышит рёв дракона за храмом. Пора усилить отряд.','Aria hears a dragon beyond the shrine. Time to strengthen the party.'],
        ['freya','wish','Фрейя бросает вам вызов. Разбейте печати хранителей.','Freya challenges you to break the guardians’ seals.']
    ];
    const [hero,scene,ru,en]=episodes[chapter];
    const links=chapterStarts.map((pos,i)=>{
        const last=chapterStarts[i+1]??story.length;
        const state=!contract && i===chapter?'selected':'';
        const target=n>=pos && n<last?n:pos;
        const count=Math.max(0,Math.min(n,last)-pos);
        return button(['I','II','III','IV'][i]+' · '+count+'/'+(last-pos),'previewQuest('+target+')',false,state);
    }).join('');
    const path=story.slice(start,end).map(([id,target],i)=>{
        const index=start+i;
        const state=index<n?'taken':index===n?q.ready?'ready':'active':'';
        const name=(index+1)+' · '+goalTitle(id)+' · '+target;
        return `<button class="step-node ${state}" title="${name}" aria-label="${name}" aria-pressed="${preview===index}" onclick="previewQuest(${index})">
            ${icon(index<n?'check':goalIcons[id])}<small>${index+1}</small></button>`;
    }).join('');
    const loot=coinPrice(reward)+(preview>=7?crystal(2):'');
    const detail=current?taskRow(q.key,q.progress,q.target,loot,'claimStory()'):
        `<article class="task"><div><b>${goalTitle(key)} · ${goal}</b>
            <small>${icon(complete?'check':'lock')}${loot}</small></div>
            ${button(say('К цели','Current'),'previewQuest(null)')}</article>`;
    const d=atlas().daily;
    const daily=d.tasks.map((t,i)=>taskRow(t.key,tally(t.key)-t.start,t.target,coinPrice(200)+crystal(3),'claimTask('+d.day+','+i+')',t.claimed)).join('');
    const chest=taskRow('days',d.tasks.filter(t=>t.claimed).length,3,tokens(15)+' '+crystal(10)+comets(1),'claimTask('+d.day+',3)',d.bonus);
    return `<section class="story-map" style="--scene:url(assets/world/${scene}.webp)">
        <div class="steps chapters">${links}</div>
        <div class="episode"><img src="assets/characters/${hero}.png" alt=""><div><h3>${heading}</h3>
        <small>${contract?say('Выполняйте контракты, чтобы получать новые.','Finish a contract to unlock the next.') : say(ru,en)}</small></div></div>
        <div class="journey-path">${path}</div></section>
        <div class="quest-detail">${detail}</div>
        <h3 class="daily-heading">${icon('camp')} ${say('Сегодня · до полуночи','Today · until midnight')}</h3>
        <section class="daily-branches">${daily}${chest}</section>`;
}

function inspectAward(i,tier){
    const branch=byId('award-'+i);
    const section=branch.querySelector('.tier-detail');
    const index=branch.querySelectorAll('.step-node');
    const [key,,,goals]=awards[i];
    const rank=atlas().medals[key]||0;
    const selected=index[tier].getAttribute('aria-pressed')==='true'?Math.min(rank,goals.length-1):tier;
    index.forEach((node,k)=>node.setAttribute('aria-pressed',k===selected));
    section.innerHTML=tierDetail(i,selected);
    turnPage(section);
}

function tierDetail(i,tier){
    const [key,,,goals]=awards[i];
    const rank=atlas().medals[key]||0;
    const amount=(tier+1)*3;
    const goal=goals[tier], value=tally(key);
    const done=tier<rank, ready=tier===rank && awardReady(awards[i]);
    const loot=tokens(amount)+crystal(amount);
    const action=ready?button(word('claim')+' '+loot,'claimAward('+i+')',false,'go'):
        '<span>'+icon(done?'check':'lock')+loot+'</span>';
    return `<div><b>${goalTitle(key)}</b><span>${compact(done?goal:Math.min(value,goal))} / ${compact(goal)}</span></div>
        ${progressBar(done?goal:value,goal)}${action}`;
}

function medalsPage(){
    let earned=0, readyCount=0;
    const branches=awards.map(([key,symbol,title,goals],i)=>{
        const rank=atlas().medals[key]||0;
        const selected=Math.min(goals.length-1,rank);
        const value=tally(key);
        const available=goals.filter((goal,tier)=>tier>=rank && value>=goal).length;
        earned+=rank;
        readyCount+=available;
        const path=goals.map((goal,tier)=>{
            const name=tr(title)+' · '+goalTitle(key)+' · '+goal.toLocaleString(currentLang);
            const state=tier<rank?'taken':value>=goal?'ready':tier===rank?'active':'';
            return `<button class="step-node ${state}" title="${name}" aria-label="${name}" aria-pressed="${selected===tier}" onclick="inspectAward(${i},${tier})">
                ${tier<rank?icon('check'):value>=goal?icon('gift'):['I','II','III','IV','V'][tier]}</button>`;
        }).join('');
        const status=available?'lit':rank===goals.length?'complete':'';
        return {priority:available?0:rank===goals.length?2:1,html:`<article id="award-${i}" class="medal ${status}">
            <div><i>${icon(symbol)}</i><b>${tr(title)}</b><span>${rank} / ${goals.length}</span></div>
            <div class="tier-path">${path}</div>
            <div class="tier-detail">${tierDetail(i,selected)}</div></article>`};
    });
    branches.sort((a,b)=>a.priority-b.priority);
    const total=awards.reduce((sum,a)=>sum+a[3].length,0);
    return `<div class="tree-root">${icon('crown')}<b>${say('Ступени','Tiers')} · ${earned} / ${total}</b>
        ${readyCount?button(say('Забрать всё','Claim all')+' · '+readyCount,'claimAllAwards()',false,'go'):''}</div>
        <section class="award-tree">${branches.map(branch=>branch.html).join('')}</section>`;
}
function renderQuest(){
    newDay();
    const q=questStatus();
    const n=player.journey.completed;
    byId('quest-label').textContent=(q.ready?word('claim'):word('quest')+' '+(n+1))+' · '+q.progress+'/'+q.target;
    byId('quest-task').textContent=goalTitle(q.key);
    byId('quest-loot').innerHTML='+'+q.reward+icon('coin');
    document.querySelector('.quest').classList.toggle('ready',q.ready);
    const d=atlas().daily;
    byId('journeys-btn').classList.toggle('daily-ready',q.ready||chronicleReady()||d.tasks.some(dailyReady)||dailyBonus(d)||awards.some(awardReady));
    expeditionHud();
}
