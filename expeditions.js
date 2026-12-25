const say = (ru, en) => currentLang === 'en' ? en : ru;
const activeRun = () => player.expedition;
const atlas = () => player.atlas;
const places = ['reef', 'tomb', 'tower', 'raid'];
const dungeons = ['reef', 'tomb'];
const depthStages = [1, 12, 45, 120, 230];
const dropRanks = ['common','rare','epic','legendary','mythic'];
const bosses = {
    reef: ['Коралловый царь', 'Coral King'],
    tomb: ['Страж солнца', 'Sun Warden'],
    tower: ['Звездочёт', 'Stargazer'],
    raid: ['Скарн Багряный', 'Scarlet Skarn']
};
const trials = [
    ['Натиск · атака врага +40%', 'Onslaught · enemy ATK +40%'],
    ['Доспехи · здоровье врага +50%', 'Armor · enemy HP +50%'],
    ['Истощение · заряд вдвое медленнее', 'Exhaustion · half energy gain'],
    ['Затишье · без критических ударов', 'Silence · no critical hits'],
    ['Зеркало · чужая стихия −40% урона', 'Mirror · off-element damage −40%']
];
Object.assign(words,{
    expeditions:['Походы','Adventures'], reef:['Затонувший храм','Sunken Temple'],
    tomb:['Гробница солнца','Solar Tomb'], tower:['Башня затмения','Eclipse Tower'],
    raid:['Багровый рейд','Crimson Raid'], treasures:['Артефакты','Artifacts'],
    medals:['Достижения','Achievements'], dispatch:['В бой','Enter'],
    dust:['Осколки','Shards'], floor:['Этаж','Floor'], depth:['Глубина','Depth'],
    again:['Повторить','Retry'], next:['Дальше','Next'], hub:['Карта','Map'],
    leave:['В кампанию','Campaign'], complete:['Победа','Victory'], lost:['Поражение','Defeat'],
    raidEnd:['Рейд завершён','Raid complete'], forgeCount:['Ковка реликвий','Relics forged'],
    won:['Пройдено данжей','Dungeons cleared'], upgrades:['Улучшений','Upgrades'],
    raids:['Рейдов завершено','Raids completed'], shards:['Собрано осколков','Shards collected'],
    found:['Найдено артефактов','Artifacts discovered'], towerWins:['Этажей башни','Tower floors'],
    trialsWon:['Испытаний пройдено','Trials won'], parries:['Отражено мощных ударов','Heavy strikes blocked'], spent:['Потрачено монет','Coins spent'], stars5:['Героинь 5★ из призыва','5★ summons'],
    collected:['Героинь в отряде','Heroes collected'], days:['Ежедневных целей','Daily goals'],
    victory:['Побед','Victories'], improve:['Улучшить','Upgrade'], training:['Тренировка','Training']
});
const treasures = [
    ['blade','power','#ff9568',['Клинок прилива','Tideblade'],['Атака','ATK'],6],
    ['heart','leaf','#64efb1',['Сердце рощи','Groveheart'],['Здоровье','HP'],8],
    ['gem','star','#db92ff',['Слеза кометы','Comet Tear'],['Урон умений','Spell power'],10],
    ['spark','storm','#ffd37d',['Глаз бури','Storm Eye'],['Шанс крита','Crit chance'],2],
    ['mark','moon','#bb97ff',['Знак охоты','Hunter Sigil'],['Урон боссам','Boss damage'],9],
    ['guard','frost','#75d2ff',['Печать льда','Ice Seal'],['Защита','Block'],3],
    ['ash','flame','#ff817b',['Пепел феникса','Phoenix Ash'],['Крит. урон','Crit damage'],15],
    ['sun','star','#ffe3a4',['Солнце пустыни','Desert Sun'],['Урон по слабости','Weakness damage'],12]
];
const bonusFrom = id => {
    const data = player.atlas;
    return data?.equipped.includes(id) ? data.levels[id] * treasures.find(t=>t[0]===id)[5] / 100 : 0;
};
const trainingBonus = kind => 1 + (player.atlas?.[kind] || 0) * .04;
const trainingCost = level => Math.round(250 * Math.pow(1.24,level));
const runTrial = () => activeRun()?.mode==='tower' ? (activeRun().level-1)%trials.length : -1;
const runBoss = () => activeRun().wave === 3;
const runDuration = 30;
let pageKey='hub';
let lastResult=null;
let selectedDepth={reef:1,tomb:1};
let lootFocus='atk';
let batch=1;
let challenge=false;

function initAtlas(){
    player.atlas={
        reef:0,tomb:0,tower:0,raids:0,record:0,depth:{reef:1,tomb:1},
        dust:0,shards:0,levels:{},equipped:[],strength:0,endurance:0,
        trialsWon:0,parries:0,spent:0,upgrades:0,forgeCount:0,stars5:0,days:0,medals:{},
        ...player.atlas
    };
    selectedDepth={...atlas().depth};
    newDay();
}

function addDust(n){
    atlas().dust+=n;
    atlas().shards+=n;
}

function spendGold(n){
    if(!Number.isFinite(n) || n<=0 || player.gold<n) return false;
    player.gold-=n;
    atlas().spent+=n;
    return true;
}

function train(kind){
    if(!['strength','endurance'].includes(kind))return;
    const a=atlas();
    if(!spendGold(trainingCost(a[kind])))return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    a[kind]++;
    a.upgrades++;
    player.squadCurrentHp=ratio*calculateTotalHp();
    refreshAtlas(true);
}

function tune(id,equip){
    const a=atlas(), level=a.levels[id];
    if(!level)return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    if(equip){
        if(a.equipped.includes(id))a.equipped=a.equipped.filter(k=>k!==id);
        else if(a.equipped.length<2)a.equipped.push(id);
        else return showToast(say('Снимите один из двух артефактов','Unequip one of your two artifacts'));
    }else{
        if(level>=10 || a.dust<level*3 || !spendGold(500*level**3))return;
        a.dust-=level*3;
        a.levels[id]++;
        a.upgrades++;
    }
    player.squadCurrentHp=ratio*calculateTotalHp();
    refreshAtlas(true);
}

function expeditionAttack(){
    const element=matches()?1.30+bonusFrom('sun'):runTrial()===4?.6:1;
    return element*(shellUp()?.45:1)*(isBossStage()?1+bonusFrom('mark'):1);
}

function startRun(mode,level=1,count=1){
    if(!places.includes(mode)||activeRun()||pendingDroppedGear||isAdFreeze||isSdkPaused)return;
    if(dungeons.includes(mode) && (!Number.isInteger(level)||level<1||level>atlas().depth[mode]))return;
    if(mode==='tower')level=atlas().tower+1;
    const campaign={
        enemy:{...currentEnemy},camp:{...campState},hp:player.squadCurrentHp/calculateTotalHp(),
        energy:player.energy,blessing:player.blessing
    };
    player.expedition={
        mode,level,trial:challenge && dungeons.includes(mode),focus:lootFocus,wave:dungeons.includes(mode)?1:3,
        seconds:runDuration,baseHp:Math.max(.2,calculateTotalAtk()*2.6),score:0,phases:0,completed:0,
        count:!challenge&&dungeons.includes(mode)&&count===5?5:1,
        rewards:[],campaign
    };
    player.blessing=null;
    campState.isActive=false;
    byId('battle-zone-container').classList.remove('camp-mode');
    setArenaResting(false);
    closeHall();
    if(paused)pauseBattle();
    beginWave();
    updateUI();
    saveGame();
    byId('arena-container').scrollIntoView({block:'nearest'});
}

function runEnemyName(){
    const {mode,wave}=activeRun();
    if(runBoss())return tr(bosses[mode]);
    const type=(mode==='reef'?[0,4]:[3,5])[wave-1];
    return (currentLang==='ru'?MONSTER_TYPES:MONSTER_TYPES_EN)[type];
}

function beginWave(){
    const run=activeRun();
    const {mode,wave,level}=run;
    const depth=mode==='tower'?Math.round(1.8*level**1.34):depthStages[level-1];
    const boss=runBoss();
    if(wave===1||mode==='tower'||mode==='raid'&&!run.phases){
        player.squadCurrentHp=calculateTotalHp();
        player.energy=50;
    }
    const stats=getEnemyStats(depth,boss);
    const previous=run.phases && mode==='raid'?currentEnemy:null;
    const raid=mode==='raid';
    let hp=raid?run.baseHp*(1+run.phases*.24):stats.hp*(boss?1:.75)*(runTrial()===1?1.5:1);
    const atk=raid?calculateTotalHp()*(.012+.004*run.phases):stats.atk*(runTrial()===0?1.4:1)*(level===1 && dungeons.includes(mode)?.62:1);
    if(run.trial && boss){
        run.timeLeft=22;
        run.blocks=0;
        run.spell=false;
        hp=Math.max(hp,calculateTotalAtk()*4.5);
    }
    const sprite=boss?'guardian-'+mode:(mode==='reef'?['slime','harpy']:['skeleton_warrior','stone_golem'])[wave-1];
    currentEnemy={name:runEnemyName(),spriteId:sprite,hp,maxHp:hp,atk,turn:previous?.turn||0,guard:previous?.guard||0,guardCD:previous?.guardCD||0,freeze:0,reward:0};
    renderArenaEnemySide();
    if(boss)explosion(690,.63,mode==='raid'?'#ff4f59':'#ecc0ff',375,1.5);
}

function resolveDungeon(run){
    const a=atlas(), {mode,level}=run;
    const reward={dust:level};
    a[mode]++;
    a.depth[mode]=Math.min(5,Math.max(a.depth[mode],level+1));
    if(mode==='reef'){
        const rank=dropRanks[level-1];
        const gear=generateRandomGear(rank,run.focus);
        if(getGearCountByRarity(rank)<getMaxGearLimit()){
            player.gearInventory.push(gear);
            reward.gear=gear;
        }else{
            reward.salvaged=true;
            reward.dust+=level*3;
        }
    }else{
        const pool=treasures.slice(0,Math.min(8,level*2));
        const fresh=pool.filter(t=>!a.levels[t[0]]);
        if(fresh.length){
            reward.artifact=fresh[Math.floor(Math.random()*fresh.length)][0];
            a.levels[reward.artifact]=1;
        }else reward.dust+=3*level;
    }
    if(run.trial){
        a.trialsWon++;
        reward.dust+=level*5;
        reward.tokens=1;
        player.tokens.legendary++;
    }
    addDust(reward.dust);
    run.rewards.push(reward);
    run.completed++;
    if(run.completed<run.count){
        run.wave=1;
        beginWave();
        return;
    }
    finishRun('complete');
}

function resolveRunTurn(){
    const r=activeRun();
    if(currentEnemy.hp<=0){
        player.journey.kills++;
        if(runBoss())player.journey.bosses++;
    }
    if(r.mode==='raid'){
        r.seconds--;
        if(currentEnemy.hp<=0)r.phases++;
        if(r.seconds<=0 || player.squadCurrentHp<=0){
            const a=atlas();
            a.record=Math.max(a.record,r.score);
            a.raids++;
            const dust=Math.min(20,r.phases*2);
            addDust(dust);
            r.rewards.push({dust});
            finishRun('raidEnd');
        }else if(currentEnemy.hp<=0)beginWave();
        return;
    }
    if(player.squadCurrentHp<=0)return finishRun('lost');
    if(r.trial && runBoss() && --r.timeLeft<=0 && currentEnemy.hp>0)return finishRun('lost');
    if(currentEnemy.hp>0)return;
    if(!runBoss()){
        r.wave++;
        beginWave();
    }else if(r.mode==='tower'){
        atlas().tower++;
        const dust=2+Math.floor(r.level/5);
        const tokens=r.level%5===0?3:1;
        addDust(dust);
        player.tokens.legendary+=tokens;
        const comet=r.level%3===0;
        if(comet)sky().comets++;
        r.rewards.push({dust,tokens,comet});
        finishRun('complete');
    }else resolveDungeon(r);
}

function finishRun(outcome){
    const r=activeRun();
    if(!r)return;
    const back=r.campaign;
    player.expedition=null;
    campState=back.camp;
    currentEnemy=back.enemy;
    player.squadCurrentHp=calculateTotalHp()*back.hp;
    player.energy=back.energy;
    player.blessing=back.blessing;
    refreshEnemyNameLocalization();
    byId('battle-zone-container').classList.toggle('camp-mode',campState.isActive);
    setArenaResting(campState.isActive);
    renderArenaEnemySide();
    renderInventory();
    updateUI();
    saveGame();
    if(outcome){
        lastResult={...r,outcome};
        if(outcome!=='lost')playEffect('chime');
        if(currentHall)closeHall();

        showAtlas('result');
    }else closeHall();
}

function expeditionHud(){
    const r=activeRun();
    byId('run-info').hidden=!r;
    if(!r)return;
    const raid=r.mode==='raid';
    if(r.trial && runBoss()){
        byId('stage-display').textContent=say('Испытание · ','Trial · ')+r.timeLeft+say(' с',' s');
        byId('route').innerHTML=icon('shield')+' '+(2-seals())+'/2';
        byId('run-label').textContent=seals()===0?say('Печати сняты · добейте босса','Seals broken · finish the boss'):
            r.mode==='reef'?say('Отразите мощные удары ','Parry heavy attacks ')+r.blocks+'/2':
            say('Блок ','Parry ')+(r.blocks?'✓':'—')+say(' · Умение ',' · Spell ')+(r.spell?'✓':'—');
        return;
    }
    byId('stage-display').textContent=raid?say('Фаза ','Phase ')+(r.phases+1):
        r.mode==='tower'?word('floor')+' '+r.level:word('depth')+' '+r.level+' · '+r.wave+'/3';
    byId('route').innerHTML=raid?r.seconds+' '+say('сек','sec'):r.mode==='tower'?icon('moon'):icon('chest')+' '+(r.completed+1)+'/'+r.count;
    byId('run-label').textContent=raid?say('Урон ','Damage ')+points(r.score):
        r.mode==='tower'?tr(trials[runTrial()]):r.mode==='reef'?tierLabel(dropRanks[r.level-1])+' · '+getGearLabel(r.focus):say('Артефакт или осколки','Artifact or shards');
}

function showAtlas(tab='hub'){
    pageKey=tab;
    if(currentHall!=='expeditions')openHall('expeditions');
    byId('hall-content').scrollTop=0;
    drawAtlas();
}

function refreshAtlas(sound=false){
    if(sound)playEffect('chime');
    updateUI();
    saveGame();
    drawAtlas();
}

function button(text,action,disabled=false,style=''){
    return '<button class="atlas-btn '+style+'" '+(disabled?'disabled':'')+' onclick="'+action+'">'+text+'</button>';
}
const coinPrice = n => icon('coin')+' '+Math.floor(n).toLocaleString(currentLang);
const crystal = n => '<span class="shard">♦ '+n+'</span>';
const guardian = mode => '<game-sprite class="guardian '+mode+'" data-kind="guardians" data-slot="'+places.indexOf(mode)+'"></game-sprite>';
const artifactIcon = index => '<game-sprite class="artifact" data-kind="artifacts" data-slot="'+index+'"></game-sprite>';
function mapCard(mode){
    const a=atlas();
    const level=selectedDepth[mode];
    const description={
        reef:say('Три волны. Выберите тип реликвии. При полном складе добыча превращается в осколки.','Three waves. Choose your relic type. Full storage converts drops to shards.'),
        tomb:say('Три волны. В конце — новый артефакт из доступных. Когда все собраны, получите больше осколков.','Three waves. Find a new artifact from the available pool. Earn extra shards once all are found.'),
        tower:say('Один бой на этаж. Условия меняются. Каждые пять этажей — тройная награда жетонами.','One fight per floor. Rules change. Every fifth floor grants triple tokens.'),
        raid:say('30 секунд. С каждой фазой дракон сильнее. За фазу — 2 осколка, до 20 за рейд.','30 seconds. The dragon gains power with each phase. Earn 2 shards per phase, up to 20.')
    };
    let controls='',hint='';
    if(dungeons.includes(mode)){
        controls='<div class="steps">'+depthStages.map((_,i)=>button(i+1,"selectDepth('"+mode+"',"+(i+1)+")",i>=a.depth[mode],i+1===level?'selected':'')).join('')+'</div>';
        if(mode==='reef'){
            controls+='<div class="steps">'+['atk','hp','gold'].map(k=>button(getGearLabel(k),"lootFocus='"+k+"';drawAtlas()",false,lootFocus===k?'selected':'')).join('')+'</div>';
            hint=tierLabel(dropRanks[level-1])+' · '+getGearLabel(lootFocus)+' + '+crystal(level);
        }else{
            const pool=treasures.slice(0,level*2);
            const left=pool.filter(t=>!a.levels[t[0]]).length;
            hint=say('Осталось ','Remaining ')+left+'/'+pool.length+' · '+crystal(left?level:4*level);
        }
    }else if(mode==='tower')hint=word('floor')+' '+(a.tower+1)+' · '+tr(trials[a.tower%5])+((a.tower+1)%3===0?' · ✦ '+word('comet'):'');
    else hint=say('Рекорд урона ','Best damage ')+points(a.record);
    return `<article class="mapcard">
        <div class="scene ${mode}">${guardian(mode)}<h3>${word(mode)}</h3></div>
        <section><p>${description[mode]}</p><small>${bossRule(mode)}</small>${controls}<strong>${hint}</strong>
        ${button(word('dispatch')+(level&&batch>1?' ×5':''),"startRun('"+mode+"',"+(level||1)+",batch)",false,'go')}</section></article>`;
}

function selectDepth(mode,level){
    if(level<=atlas().depth[mode])selectedDepth[mode]=level;
    drawAtlas();
}

function mapPage(){
    if(activeRun())return '<h3>'+word(activeRun().mode)+'</h3><p>'+say('При выходе вы сохраните добычу завершённых заходов.','Leaving keeps rewards from completed runs.')+'</p>'+button(word('resume'),'closeHall()',false,'go')+button(word('leave'),'finishRun()');
    const controls=[1,5].map(n=>button('×'+n,'batch='+n+';challenge=false;drawAtlas()',false,!challenge&&batch===n?'selected':'')).join('');
    const hard=button(say('Испытание','Trial'),'challenge=true;batch=1;drawAtlas()',false,challenge?'selected':'');
    const info=challenge?say('За 22 секунды снимите обе печати и победите босса. Храм — два блока мощных ударов. Гробница — один блок и умение. За победу ещё 5 осколков за глубину и легендарный жетон.','Break two seals and defeat the boss in 22 seconds. Temple — parry two heavy hits. Tomb — one parry and one spell. Earn 5 extra shards per depth plus one legendary token.'):
        say('Щит стоит 30 энергии и снижает урон двух ударов на 90%. Нажмите перед мощным ударом.','Guard costs 30 energy and reduces two hits by 90%. Time it before a heavy strike.');
    return '<div class="batch">'+say('Данжи','Dungeons')+controls+hard+'</div><div class="map-note">'+info+'</div><div class="atlas-grid">'+places.map(mapCard).join('')+'</div>';
}

function treasurePage(){
    const a=atlas();
    const training=['strength','endurance'].map((kind,i)=>`<div class="training"><b>${i?'HP':getGearLabel('atk')} +${4*a[kind]}%</b>
        ${button('+4% · '+coinPrice(trainingCost(a[kind])),"train('"+kind+"')",player.gold<trainingCost(a[kind]))}</div>`).join('');
    const items=treasures.map(([id,symbol,color,title,stat,value],i)=>{
        const level=a.levels[id];
        const on=a.equipped.includes(id);
        return `<article class="treasure ${on?'worn':''}" style="--tint:${color}">
            <div><i>${artifactIcon(i)}</i><span><b>${tr(title)}</b><small>${tr(stat)} +${value*(level||1)}%</small></span></div>
            ${!level?'<small>'+word('tomb')+' · '+word('depth')+' '+(1+Math.floor(i/2))+'</small>':
            button((on?say('Снять','Remove'):say('Надеть','Equip'))+' · '+level+'/10',"tune('"+id+"',true)",false,on?'selected':'')+
            (level<10?button('↑ '+crystal(level*3)+' '+coinPrice(500*level**3),"tune('"+id+"',false)",player.gold<500*level**3||a.dust<3*level):'')}
        </article>`;
    }).join('');
    return '<h3>'+word('training')+'</h3><div class="atlas-grid">'+training+'</div><h3>'+word('treasures')+' · '+a.equipped.length+'/2</h3><div class="atlas-grid">'+items+'</div>';
}

function resultPage(){
    const r=lastResult;
    const loot=r.rewards.map(reward=>{
        const treasure=treasures.find(t=>t[0]===reward.artifact);
        let prize=crystal(reward.dust);
        if(treasure)prize+=artifactIcon(treasures.indexOf(treasure))+'<b style="color:'+treasure[2]+'">'+tr(treasure[3])+'</b>';
        if(reward.gear)prize+='<img src="assets/gears/'+reward.gear.id+'.png" alt="">'+localizedName(reward.gear)+' +'+reward.gear.bonus.toFixed(2)+' '+getGearLabel(reward.gear.type);
        if(reward.salvaged)prize+=say('Склад полон · разобрано','Full storage · salvaged');
        if(reward.comet)prize+='✦ '+word('comet');
        if(reward.tokens)prize+='🟡 ×'+reward.tokens;
        return '<div class="prize">'+prize+'</div>';
    }).join('');
    const score=r.mode==='raid'?'<p>'+say('Урон ','Damage ')+points(r.score)+' · '+say('Фаз пройдено ','Phases cleared ')+r.phases+'</p>':'';
    const next=r.outcome==='complete' && (r.mode==='tower'||r.level<5);
    return `<div class="result scene ${r.mode}">${guardian(r.mode)}<h3>${word(r.outcome)}</h3></div>${score}${loot}
        <div class="steps">${button(word('leave'),'closeHall()')}${button(word(next?'next':'again'),"startRun('"+r.mode+"',"+(r.level+(next?1:0))+",1)",false,'go')}</div>`;
}

function drawAtlas(){
    if(currentHall!=='expeditions')return;
    const tabs=['hub','treasures','quests','medals'];
    const ready={quests:questStatus().ready || atlas().daily.tasks.some(dailyReady) || dailyBonus(atlas().daily),medals:awards.some(awardReady)};
    byId('hall-name').textContent=word(pageKey==='result'?'expeditions':pageKey);
    byId('expeditions').innerHTML='<div class="atlas-nav">'+tabs.map(tab=>button(word(tab)+(ready[tab]?'<sup>●</sup>':''),"showAtlas('"+tab+"')",false,pageKey===tab?'selected':'')).join('')+'</div>'+
        '<div class="purse">'+coinPrice(player.gold)+crystal(atlas().dust)+'</div>'+
        ({hub:mapPage,treasures:treasurePage,quests:journalPage,medals:medalsPage,result:resultPage})[pageKey]();
}
