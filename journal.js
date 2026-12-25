const story = [
    ['pulls',1,200], ['kills',3,300], ['skills',1,200], ['equip',1,300], ['bosses',1,500], ['pulls',10,500], ['stages',10,1000],
    ['won',1,400], ['found',1,450], ['upgrades',2,550], ['towerWins',1,600], ['raids',1,800],
    ['won',5,900], ['found',3,950], ['towerWins',5,1000], ['shards',30,1200], ['forgeCount',1,1500],
    ['upgrades',10,1800], ['bosses',20,2000], ['days',6,2200], ['towerWins',15,2500], ['found',8,3500],['parries',5,3750],['trialsWon',2,5000]
];
const contracts=[['kills',15],['skills',5],['won',3],['bosses',4],['pulls',15],['raids',1]];
const dailyPool=[['kills',10],['pulls',5],['skills',3],['won',2],['raids',1],['bosses',2]];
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
    ['spent','coin',['Покровитель гильдии','Guild patron'],[500,5000,50000,500000,5000000]]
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
    return player.journey[key]??a[key]??0;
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
        player.tokens.legendary+=3;
        addDust(10);
    }else if(i<3 && dailyReady(d.tasks[i])){
        d.tasks[i].claimed=true;
        atlas().days++;
        addDust(3);
        player.gold+=200;
    }else return;
    refreshAtlas(true);
}
function awardReady([key,,,goals]){
    return tally(key)>=goals[atlas().medals[key]||0];
}
function claimAward(i){
    const award=awards[i];
    if(!awardReady(award))return;
    const [key,,title]=award;
    const rank=(atlas().medals[key]||0)+1;
    atlas().medals[key]=rank;
    addDust(rank*3);
    player.tokens.legendary+=rank;
    showToast(tr(title)+' · '+rank+' ★','#ffd681');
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
    if(key==='days')return byId('hall-content').scrollTo({top:byId('hall-content').scrollHeight,behavior:'smooth'});
    closeHall();
    if(key==='equip')openHall('heroes');
    else if(key==='forgeCount')openHall('armory');
    else if(key==='pulls')goSummon();
    else byId('arena-container').scrollIntoView({block:'nearest'});
}
function taskRow(key,value,target,loot,action,done=false){
    const finished=value>=target;
    const control=done?'✓':!finished && action.endsWith(',3)')?icon('gift'):finished?button(word('claim'),action,false,'go'):button(word('go'),"visitGoal('"+key+"')");
    return `<article class="task ${done?'done':''}">
        <div><b>${goalTitle(key)}</b> · ${Math.min(value,target)}/${target}
        ${progressBar(value,target)}<small>${loot}</small></div>${control}</article>`;
}
function journalPage(){
    const n=player.journey.completed;
    const q=questStatus();
    const chapter=chapters[Number(n>=7)+Number(n>=12)+Number(n>=17)];
    const heading=n>=story.length?say('Контракты гильдии','Guild contracts'):tr(chapter)+' · '+(n+1)+'/'+story.length;
    const episodes=[
        ['rose','vale','Роза собирает отряд у стен Лунной долины. Впереди первая засада.','Rose rallies her party in Moonlit Vale. An ambush lies ahead.'],
        ['lily','cavern','Лили нашла в пещерах карту. Две дороги ведут к сокровищам.','Lily found a map in the caverns. Two paths lead to treasure.'],
        ['aria','shrine','Ария слышит рёв дракона за храмом. Пора усилить отряд.','Aria hears a dragon beyond the shrine. Time to strengthen the party.'],
        ['freya','wish','Фрейя бросает вам вызов. Разбейте печати хранителей.','Freya challenges you to break the guardians’ seals.']
    ];
    const [hero,scene,ru,en]=episodes[chapters.indexOf(chapter)];
    const intro='<div class="episode" style="background-image:linear-gradient(90deg,#12102cec,#16133283),url(assets/world/'+scene+'.webp)"><img src="assets/characters/'+hero+'.png" alt=""><div><h3>'+heading+'</h3><small>'+ (n>=story.length?say('Гильдия выдаёт новый контракт за каждый выполненный.','The guild offers a new contract for each one completed.'):say(ru,en))+'</small></div></div>';
    const d=atlas().daily;
    return intro+taskRow(q.key,q.progress,q.target,coinPrice(q.reward)+(n>=7?crystal(2):''),'claimStory()')+
        '<h3>'+say('Сегодня · до полуночи','Today · until midnight')+'</h3>'+
        d.tasks.map((t,i)=>taskRow(t.key,tally(t.key)-t.start,t.target,coinPrice(200)+crystal(3),'claimTask('+d.day+','+i+')',t.claimed)).join('')+
        taskRow('days',d.tasks.filter(t=>t.claimed).length,3,'🟡 ×3 '+crystal(10)+' ✦ '+word('comet'),'claimTask('+d.day+',3)',d.bonus);
}
function medalsPage(){
    const earned=Object.values(atlas().medals).reduce((a,b)=>a+b,0);
    return '<h3>'+word('medals')+' · '+earned+' / '+awards.length*5+'</h3><div class="atlas-grid">'+awards.map(([key,symbol,title,goals],i)=>{
        const rank=atlas().medals[key]||0;
        const value=tally(key);
        const target=goals[Math.min(4,rank)];
        const ready=value>=target;
        return `<article class="medal ${ready?'lit':''}"><div><i>${icon(symbol)}</i><span><b>${tr(title)}</b><small>${'★'.repeat(rank)+'☆'.repeat(5-rank)}</small></span></div>
            ${goalTitle(key)} · ${compact(Math.min(value,target))}/${compact(target)}
            ${progressBar(value,target)}
            ${rank===5?'✓':button((ready?word('claim')+' · ':'')+'🟡 ×'+(rank+1)+' '+crystal((rank+1)*3),'claimAward('+i+')',!ready,ready?'go':'')}</article>`;
    }).join('')+'</div>';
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
    byId('journeys-btn').classList.toggle('daily-ready',q.ready||d.tasks.some(dailyReady)||dailyBonus(d)||awards.some(awardReady));
    expeditionHud();
}
