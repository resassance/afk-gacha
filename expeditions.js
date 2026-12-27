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
    ['guard','frost','#75d2ff',['Печать льда','Ice Seal'],['Снижение урона','Damage reduction'],3],
    ['ash','flame','#ff817b',['Пепел феникса','Phoenix Ash'],['Крит. урон','Crit damage'],15],
    ['sun','star','#ffe3a4',['Солнце пустыни','Desert Sun'],['Урон по слабости','Weakness damage'],12]
];
const bonusFrom = id => {
    const data = player.atlas;
    return data?.equipped.includes(id) ? data.levels[id] * treasures.find(t=>t[0]===id)[5] / 100 : 0;
};
const trainingBonus = kind => 1 + (player.atlas?.[kind] || 0) * .04;
const trainingCost = level => Math.round(250 + 70*level + 8*level**2 + .2*level**3);
const tuneCost = level => Math.round(500*level**2*(1+(level-1)/6));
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
    atlas().chronicle ??= {chapter:0,counts:{},last:{}};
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
        if(level>=10 || a.dust<level*3 || !spendGold(tuneCost(level)))return;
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
    recordDay('delveDays');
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
        recordDay('trialDays');
        reward.dust+=level*5;
        reward.tokens=level;
        guild().marks+=level;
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
            recordDay('raidDays');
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
        const marks=r.level%5===0?15:5;
        addDust(dust);
        guild().marks+=marks;
        const comet=r.level%3===0;
        if(comet)sky().comets++;
        r.rewards.push({dust,tokens:marks,comet});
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
        if(outcome!=='lost')playEffect('reward');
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
    showChronicle=tab==='quests' && chronicleReady();
    storyPreview=null;
    if(currentHall!=='expeditions')openHall('expeditions');
    byId('hall-content').scrollTop=0;
    drawAtlas();
    turnPage(byId('expeditions'));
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
const crystal = n => '<span class="shard">'+icon('gem')+' '+n+'</span>';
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
    const info=challenge?say('За 22 секунды снимите обе печати и победите босса. Храм — два блока мощных ударов. Гробница — один блок и умение. За победу ещё 5 осколков и 1 жетон за каждую единицу глубины.','Break two seals and defeat the boss in 22 seconds. Temple — parry two heavy hits. Tomb — one parry and one spell. Earn 5 extra shards and 1 token per depth.'):
        say('Щит стоит 30 энергии и снижает урон двух ударов на 90%. Нажмите перед мощным ударом.','Guard costs 30 energy and reduces two hits by 90%. Time it before a heavy strike.');
    return '<div class="batch">'+say('Данжи','Dungeons')+controls+hard+'</div><div class="map-note">'+info+'</div><div class="atlas-grid">'+places.map(mapCard).join('')+'</div>';
}

const artifactEffects={
    blade:['Усиливает обычные удары и умения всего отряда.','Boosts the party’s regular hits and skills.'],
    heart:['Увеличивает запас HP отряда. Доля оставшегося здоровья сохраняется.','Raises party HP. Your current health percentage stays the same.'],
    gem:['Усиливает только умение капитана.','Boosts only the captain’s skill.'],
    spark:['Повышает базовый шанс крита обычной атаки. В Затишье криты отключены.','Raises the chance of a critical basic hit. Silence disables crits.'],
    mark:['Усиливает удары и умения в боях с боссами.','Boosts attacks and skills against bosses.'],
    guard:['Снижает урон каждого удара, даже без щита.','Reduces damage from every hit, even without Guard.'],
    ash:['Увеличивает множитель крита обычной атаки. Сочетается с Глазом бури.','Raises the critical hit multiplier. Pairs well with Storm Eye.'],
    sun:['Усиливает весь отряд, если стихия капитана совпадает со слабостью врага.','Boosts the party when the captain matches the enemy’s weakness.']
};

function findArtifact(depth){
    selectedDepth.tomb=Math.min(depth,atlas().depth.tomb);
    showAtlas('hub');
    document.querySelector('.mapcard .scene.tomb')?.scrollIntoView({block:'center'});
}

function treasurePage(){
    const a=atlas();
    const training=['strength','endurance'].map((kind,i)=>{
        const cost=trainingCost(a[kind]);
        const label=i?say('Здоровье','Health'):say('Атака','Attack');
        return `<article class="training"><i>${icon(i?'heart':'power')}</i>
            <b>${label}<small>+${4*a[kind]}% → +${4*(a[kind]+1)}%</small></b>
            ${button(coinPrice(cost),"train('"+kind+"')",player.gold<cost,'go')}</article>`;
    }).join('');
    const equipped=[0,1].map(i=>{
        const id=a.equipped[i], slot=treasures.findIndex(t=>t[0]===id);
        if(slot<0)return '<div class="socket empty">'+icon('gem')+say('Свободно','Empty slot')+'</div>';
        const [,,color,title,stat,value]=treasures[slot];
        return `<button class="socket" style="--tint:${color}" onclick="tune('${id}',true)" aria-label="${say('Снять','Remove')} · ${tr(title)}">
            ${artifactIcon(slot)}<span>${tr(title)}<small>${tr(stat)} +${a.levels[id]*value}%</small></span>${icon('close')}</button>`;
    }).join('');
    const items=treasures.map(([id,symbol,color,title,stat,value],i)=>{
        const level=a.levels[id]||0, on=a.equipped.includes(id), depth=1+Math.floor(i/2);
        const next=level>0 && level<10;
        const gold=tuneCost(level), dust=3*level;
        const stats=id==='spark'?[say('Шанс крита','Crit chance'),12]:
            id==='ash'?[say('Урон крита','Critical hit'),175]:
            id==='sun'?[say('Бонус по слабости','Weakness bonus'),30]:[tr(stat),0];
        const bonus=n=>stats[1]+n*value+'%';
        const effect=level?bonus(level)+(next?' → '+bonus(level+1):''):bonus(1);
        const unlocked=a.depth.tomb>=depth;
        const source=say('Гробница · глубина ','Tomb · depth ')+depth;
        let action;
        if(!level){
            action=button(icon(unlocked?'map':'lock')+source+' ›','findArtifact('+depth+')',!!activeRun());
        }else{
            action=button(on?say('Снять','Remove'):say('Надеть','Equip'),"tune('"+id+"',true)",false,on?'selected':'');
            if(next)action+=button(word('improve')+' '+coinPrice(gold)+crystal(dust),"tune('"+id+"',false)",player.gold<gold||a.dust<dust,'go');
        }
        return `<article class="treasure ${on?'worn':''}" style="--tint:${color}">
            <div><i>${artifactIcon(i)}</i><span><b>${tr(title)}</b>
            <small>${on?say('Надет','Equipped'):level?say('В запасе','Stored'):say('Не найден','Undiscovered')}${level?' · '+level+'/10':''}</small></span></div>
            <strong>${icon(symbol)} ${stats[0]} ${effect}</strong>
            <p>${tr(artifactEffects[id])}</p><div class="steps">${action}</div>
        </article>`;
    }).join('');
    return `<section class="vault">
        <h3>${say('Артефакты отряда','Party artifacts')} · ${a.equipped.length}/2</h3>
        <div class="sockets">${equipped}</div>
        <small>${say('Бонус дают только надетые предметы. Нажмите на предмет в ячейке, чтобы снять его бесплатно.','Only equipped artifacts grant bonuses. Tap a filled slot to remove its artifact for free.')}</small>
        </section>
        <h3>${word('training')}</h3>
        <div class="atlas-grid">${training}</div>
        <small class="training-hint">${say('Каждая тренировка навсегда прибавляет 4% всему отряду.','Each training session permanently adds 4% to the whole party.')}</small>
        <h3>${say('Коллекция','Collection')} · ${Object.keys(a.levels).length}/${treasures.length}</h3>
        <div class="atlas-grid vault-grid">${items}</div>`;
}

function resultPage(){
    const r=lastResult;
    const loot=r.rewards.map(reward=>{
        const treasure=treasures.find(t=>t[0]===reward.artifact);
        let prize=crystal(reward.dust);
        if(treasure)prize+=artifactIcon(treasures.indexOf(treasure))+'<b style="color:'+treasure[2]+'">'+tr(treasure[3])+'</b>';
        if(reward.gear)prize+='<img src="assets/gears/'+reward.gear.id+'.png" alt="">'+localizedName(reward.gear)+' +'+reward.gear.bonus.toFixed(2)+' '+getGearLabel(reward.gear.type);
        if(reward.salvaged)prize+=say('Склад полон · разобрано','Full storage · salvaged');
        if(reward.comet)prize+=comets(1);
        if(reward.tokens)prize+=tokens(reward.tokens);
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
    const ready={quests:chronicleReady() || questStatus().ready || atlas().daily.tasks.some(dailyReady) || dailyBonus(atlas().daily),medals:awards.some(awardReady)};
    byId('hall-icon').innerHTML=icon(({quests:'chest',medals:'crown',treasures:'gem'})[pageKey]||'map');
    byId('hall-name').textContent=word(pageKey==='result'?'expeditions':pageKey);
    byId('expeditions').innerHTML='<div class="atlas-nav">'+tabs.map(tab=>button(word(tab)+(ready[tab]?'<sup>●</sup>':''),"showAtlas('"+tab+"')",false,pageKey===tab?'selected':'')).join('')+'</div>'+
        '<div class="purse">'+coinPrice(player.gold)+crystal(atlas().dust)+tokens(guild().marks)+'</div>'+
        ({hub:mapPage,treasures:treasurePage,quests:journalPage,medals:medalsPage,result:resultPage})[pageKey]();
}
