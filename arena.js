const byId = id => document.getElementById(id);
const words = {
    sellExtra: ['Продавать новые трофеи с монстров при полном складе','Sell new monster drops when storage is full'],
    blessing: ['Выберите дар до следующего привала','Choose a boon until the next camp'],
    might: ['Урон +20%','Damage +20%'], ward: ['Защита 25%','Block 25%'], wealth: ['Награда ×2','Loot gold ×2'],
    sound: ['Звуки','Sound effects'], continue: ['Нажмите, чтобы продолжить','Tap to continue'],
    cavern: ['Кристальные пещеры','Crystal Caverns'], frozen: ['Заморозка','Frozen'],
    full: ['Полный экран','Full screen'], settings: ['Настройки','Settings'], pause: ['Пауза','Pause'],
    team: ['Мой отряд','My party'], resume: ['Продолжить','Resume'], close: ['Закрыть','Close'],
    captain: ['Капитан','Captain'], odds: ['Шансы призыва','Summon rates'], wish: ['Звёздный призыв','Stellar Summon'],
    guarantee: ['Гарант 5 ★','Guaranteed 5 ★'], pull1: ['Призыв ×1','Summon ×1'], pull10: ['Призыв ×10','Summon ×10'],
    armory: ['Снаряжение','Equipment'], heroes: ['Героини','Heroes'], forge: ['Кузня','Forge'], goddess: ['Богини','Goddesses'], book: ['Справочник','Codex'],
    daily: ['Дары дня','Daily gifts'], stats: ['Статистика','Statistics'], quests: ['Задания','Quests'],
    low: ['Упрощённые эффекты','Reduced effects'], auto: ['Автоумение капитана','Auto-cast captain skill'],
    vale: ['Лунная долина','Moonlit Vale'], shrine: ['Храм сакуры','Cherry Shrine'],
    stage: ['Этап','Stage'], camp: ['Привал','Camp'], boss: ['Босс','Boss'], cast: ['Применить','Cast'],
    danger: ['Мощный удар через','Heavy attack in'], claim: ['Забрать','Claim'], quest: ['Задание','Quest'],
    unlock: ['Дары откроются на этапе 4','Gifts unlock at stage 4'],
    equip: ['Надеть снаряжение','Equip an item'], pulls: ['Сделать призывы','Make summons'],
    stages: ['Пройти этап','Clear stage'], skills: ['Применить умение','Cast a skill'],
    kills: ['Победить врагов','Defeat enemies'], bosses: ['Победить боссов','Defeat bosses'],
    mark: ['Слабость','Weakness'], guide: ['Выберите капитана касанием портрета. Совпадение со слабостью врага усиливает весь отряд на 30%.','Tap a portrait to choose the captain. Match the enemy weakness for 30% more party damage.'],
    oddsNote: ['Каждый 60-й призыв без 5★ гарантирует героиню 5★. Счётчик обнуляется при выпадении 5★. Выберите цель на баннере. Первые 10 призывов за монеты стоят по 100, следующие — по 2 000.','A 5★ is guaranteed by pull 60. Getting a 5★ resets the counter. Select a banner target. Your first 10 coin summons cost 100 each, then 2,000 each.'],
    gains: ['Золото за победу','Victory gold'], choose: ['Назначить капитаном','Set as captain'],
    power: ['Сила отряда','Party power'], income: ['Золото в секунду','Gold per second'],
    damage: ['Урон отряда в секунду','Party damage per second'], opponent: ['Атака противника','Enemy attack'],
    questInfo: ['Заберите награду за задание, чтобы открыть следующее.','Claim your reward to unlock the next quest.'],
    go: ['К заданию','Go'], new: ['Новая','New'], copy: ['Копия','Copy'], token: ['Жетоны','Tokens']
};
const tr = pair => pair[currentLang === 'en' ? 1 : 0];
const word = key => tr(words[key]);
const icons = {
    shield:'<path d="M12 2 3 6v5q0 6 9 11 9-5 9-11V6zM12 5v13"/>',
    map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zm6-3v15m6-12v15"/>',
    power: '<path d="M3 2l5 2 13 16-2 2L4 7zM14 20l6-6M21 2l-5 2-4 5 3 3 5-5zM3 20l2 2 5-6-2-2zM4 14l6 6"/>',
    coin: '<circle cx="12" cy="12" r="10" fill="#e3962e" stroke="#ffdb68"/><circle cx="12" cy="12" r="7" fill="#ffc040" stroke="#b66b1e"/><path fill="#fff4a4" stroke="none" d="M12 5l2 5 4 2-4 2-2 5-2-5-4-2 4-2z"/>',
    sellExtra: ['Продавать новые трофеи с монстров при полном складе','Sell new monster drops when storage is full'],
    blessing: ['Выберите дар до следующего привала','Choose a boon until the next camp'],
    might: ['Урон +20%','Damage +20%'], ward: ['Защита 25%','Block 25%'], wealth: ['Награда ×2','Loot gold ×2'],
    sound: ['Звуки','Sound effects'], continue: ['Нажмите, чтобы продолжить','Tap to continue'],
    cavern: ['Кристальные пещеры','Crystal Caverns'], frozen: ['Заморозка','Frozen'],
    full: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
    gear: '<path d="m10 2-.6 2.3-2.6 1.5L4.5 5 2.4 9l1.9 1.7v2.7L2.4 15l2.1 4 2.3-.8 2.6 1.5L10 22h4l.6-2.3 2.6-1.5 2.3.8 2.1-4-1.9-1.6v-2.7L21.6 9l-2.1-4-2.3.8-2.6-1.5L14 2z"/><circle cx="12" cy="12" r="3.5"/>',
    pause: '<path stroke-width="4" d="M9 6v12m6-12v12"/>', play:'<path fill="currentColor" d="M7 4v16l12-8Z"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-4v.3"/>',
    chest:'<path fill="#ad5429" d="M2 11V8q0-4 4-4h12q4 0 4 4v3zm0 2h20v7H2z"/><path d="M6 5v14M18 5v14"/><path fill="#fff19d" d="M10 10h4v5h-4z"/>',
    heroes:'<path d="M3 21v-2a6 6 0 0 1 12 0v2m2-8q5 0 5 7M16 4a4 4 0 0 1 0 8"/><circle cx="9" cy="8" r="4"/>',
    forge:'<path d="m8 5 4-3 10 9-4 4zM12 9 2 19l3 3 10-10M3 4h3M5 2v4"/>',
    star:'<path d="M12 1l3 8 7 3-7 3-3 8-3-8-7-3 7-3zM3 3l2 2m14 14 2 2m-2-16 2-2M3 21l2-2"/>',
    book:'<path d="M12 6Q8 3 2 4v15q5-1 10 2 5-3 10-2V4q-6-1-10 2v15"/>',
    gift:'<path d="M2 8h20v5H2zM4 13v8h16v-8M12 8v13M12 8C2 8 4 0 8 3q3 1 4 5 1-4 4-5c4-3 6 5-4 5Z"/>',
    flame:'<path d="M12 22C4 22 1 13 9 6l1 5c3-2 3-6 2-10 12 10 10 21 0 21Z"/><path d="M12 22q-5-2 1-8 5 6-1 8Z"/>',
    frost:'<path d="M12 1v22M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l3-2-1-4m14 8-3 2 1 4M4 13l3 2-1 4M20 11l-3-2 1-4"/>',
    storm:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
    leaf:'<path d="M5 18Q-2 6 21 3q0 22-16 15Zm-2 3L15 9"/>',
    moon:'<path d="M12 2A10 10 0 1 0 22 14 9 9 0 0 1 12 2Z"/><path d="M18 3v6m-3-3h6"/>',
    skull:'<path d="M8 20v-3a8 8 0 1 1 8 0v3ZM8 11h1m6 0h1m-4 7v2"/>'
};
function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</svg>';
}

const schools = [
    {id:'flame', color:'#ff9154', heroes:'rose selina mia freya tiamat mythic_autoheal', name:['Огонь','Fire'], skill:['Метеор','Meteor'], note:['Урон ×5','5× damage']},
    {id:'frost', color:'#72dcff', heroes:'lily aquella rem esdeath mythic_cdr_buff', name:['Лёд','Ice'], skill:['Стужа','Blizzard'], note:['Урон ×3, заморозка на 3 хода','3× damage, freeze for 3 turns']},
    {id:'leaf', color:'#63f7bb', heroes:'aria nina kira elena mythic_shop_bag', name:['Природа','Nature'], skill:['Цветение','Bloom'], note:['Урон ×2, лечение 35%','2× damage, restore 35% HP']},
    {id:'storm', color:'#ffdf65', heroes:'asuna claudia noelle valkyrie yolanda mythic_loot', name:['Гром','Storm'], skill:['Гроза','Thunder'], note:['Урон ×4, возврат 25% энергии','4× damage, refund 25% energy']},
    {id:'moon', color:'#d89bff', heroes:'saya rin lucy morgana kaneka mythic_oneclick', name:['Тьма','Shadow'], skill:['Затмение','Eclipse'], note:['Урон ×3, по боссам ×7','3× damage, 7× against bosses']}
];
const affinity = Object.fromEntries(schools.flatMap(s=>s.heroes.split(' ').map(id=>[id,s])));
const schoolOf = hero => affinity[hero.id] || schools[0];
const signatureSpells = {
    freya:{skill:['Рассвет','Dawn'], note:['Урон ×5. Парирование даёт 35 энергии','5× damage. Parrying restores 35 energy'],color:'#ffc358'},
    kaneka:{skill:['Казнь','Reap'], note:['Урон ×3, по боссам ×7. Ещё +50% при HP врага ниже 40%','3× damage, 7× vs bosses. +50% below 40% enemy HP'],color:'#e49dff'},
    esdeath:{skill:['Буран','Whiteout'], note:['Урон ×3, заморозка на 4 хода','3× damage, freeze for 4 turns'],color:'#78edff'},
    tiamat:{skill:['Ярость','Wrath'], note:['Урон ×5. При HP выше 60% тратит 10% макс. HP для удара ×8','5× damage. Above 60% HP, spend 10% max HP to hit for 8×'],color:'#ff6247'}
};
function spellOf(hero){
    const signature=signatureSpells[hero.id];
    return signature?{...schoolOf(hero),...signature,hero:hero.id}:schoolOf(hero);
}
const isBossStage = () => activeRun() ? runBoss() : player.battleStage % 5 === 4;
const weakness = () => activeRun() ? schools[(activeRun().level+activeRun().wave+activeRun().phases+places.indexOf(activeRun().mode))%schools.length] : schools[(player.battleStage - 1 + Math.floor(player.battleStage / 5)) % schools.length];
const leader = () => player.ownedCharacters.find(h=>h.id===player.captain) || player.ownedCharacters[0];
const matches = () => !campState.isActive && schoolOf(leader()) === weakness();
const realm = () => activeRun()?.mode || ['vale','shrine','cavern'][Math.floor((player.battleStage-1)/10)%3];
const PITY_LIMIT = 60;
const CAMP_SECONDS = 8;
let paused = false;
let currentHall = '';
let attackIndex = 0;

function prepareAdventure() {
    if (!player.ownedCharacters.length) {
        player.ownedCharacters = ['rose','lily','aria'].map(id=>({...CHARACTER_BY_ID[id],count:1}));
        player.squadCurrentHp = calculateTotalHp();
    }
    player.captain = leader().id;
    player.journey = {kills:0, bosses:0, pulls:0, skills:0, completed:0, best:player.battleStage-1, ...player.journey};
    fillParty();
    initAtlas();
    initWishes();
    player.pity ??= 0;
    player.energy ??= 50;
    player.settings.sound ??= true;
    player.settings.low ??= matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
    document.body.classList.toggle('standalone', Bridge.getPlatform()==='none');
    document.body.classList.toggle('low',player.settings.low);
    document.querySelectorAll('.option input').forEach(el=>el.checked=!!player.settings[el.id]);
    localizeAdventure();
    if(!storageAvailable && !Bridge.hasCloudSave())showToast(tr(['Хранилище недоступно. Прогресс сохранится только до закрытия игры.','Storage unavailable. Progress lasts for this session only.']));
    startEffects();
}

function localizeAdventure() {
    document.querySelectorAll('[data-word]').forEach(el=>el.textContent=word(el.dataset.word));
    document.querySelectorAll('[data-label]').forEach(el=>{
        el.title=word(el.dataset.label);
        el.setAttribute('aria-label',el.title);
    });
    if(currentHall==='odds')drawWishes();
}

function setOption(box) {
    player.settings[box.id]=box.checked;
    if(box.id==='sound') box.checked ? playEffect('chime') : stopSounds();
    document.body.classList.toggle('low',player.settings.low);
    saveGame();
    updateUI();
}

function pauseBattle() {
    paused=!paused;
    byId('resume').hidden=!paused;
    byId('arena-container').classList.toggle('paused',paused);
    if (paused) {stopSounds(); saveGame()}
    renderLineup();
    tacticalHud();
}

function dailyAction() {
    if (player.battleStage<4) showToast(word('unlock'));
    else openDailyRewards();
}

function openHall(name) {
    currentHall=name;
    byId('hall-name').textContent=word(name);
    for(const el of byId('hall-content').children) {
        el.hidden=el.classList.contains('tokens-display') ? !['heroes','forge'].includes(name) : el.id!==name;
    }
    byId('hall').style.display='flex';
    byId('hall-content').scrollTop=0;
    renderInventory();
    updateUI();
}

function closeHall() {
    byId('hall').style.display='none';
    currentHall='';
}

function chooseCaptain(id) {
    player.captain=id;
    if (!player.lineup.includes(id)) player.captain=player.lineup[0];
    renderInventory();
    updateUI();
    saveGame();
    const s=spellOf(leader());
    playEffect('chime',.19);
    showToast(tr(s.skill)+' · '+tr(s.note),s.color);
    if (currentHall) closeHall();
    captainEffect(s);
}

function renderLineup() {
    const s=spellOf(leader());
    const lineup=byId('lineup');
    const group=pickArenaSquadSubset();
    const signature=currentLang+player.captain+group.map(h=>h.id+h.count).join()+weakness().id;
    if(lineup.dataset.key!==signature) {
        lineup.dataset.key=signature;
        lineup.innerHTML=Array.from({length:ARENA_MAX_SPRITES},(_,i)=>{
            const hero=group[i];
            if(!hero) return '<button class="empty" onclick="goSummon()" aria-label="'+word('wish')+'">+</button>';
            const school=spellOf(hero);
            const tip=localizedName(hero)+' · '+tr(school.name)+' · '+tr(school.note);
            return '<button title="'+tip+'" aria-label="'+tip+'" class="face '+(hero.id===player.captain?'captain':'')+'" style="--element:'+school.color+'" onclick="chooseCaptain(\''+hero.id+'\')"><img src="assets/characters/'+hero.id+'.png" alt=""><i>'+icon(school.id)+'</i></button>';
        }).join('');
    }
    const name=localizedName(leader()).split(' ').pop();
    byId('captain-name').textContent=(name.length<=9 ? name+' · ' : '')+tr(s.name);
    byId('captain-name').style.color=s.color;
    const burst=byId('burst');
    burst.style.setProperty('--element',s.color);
    burst.style.setProperty('--charge',player.energy+'%');
    burst.disabled=player.energy<100 || campState.isActive || paused;
    burst.title=tr(s.note);
    byId('spell-icon').innerHTML=icon(s.id);
    byId('spell-name').textContent=tr(s.skill);
    byId('charge').textContent=player.energy<100 ? player.energy+'%' : word('cast');
}

function goSummon(){
    document.querySelector('.banner-section').scrollIntoView({block:'center'});
    if(!player.settings.low) document.querySelector('.choices').animate([{filter:'brightness(1.6)'},{filter:'none'}],650);
}

const numberFormats = {};
function compact(value) {
    const format = numberFormats[currentLang] ??= new Intl.NumberFormat(currentLang,{notation:'compact',maximumFractionDigits:1});
    return value < 10000 ? String(Math.floor(value)) : format.format(value);
}
const points = number => compact(Math.ceil(Math.max(0,number)*100));
function renderAdventure() {
    const stage=player.battleStage;
    byId('realm').textContent=word(realm());
    byId('arena-container').dataset.realm=realm();
    byId('arena-container').classList.toggle('boss',isBossStage());
    byId('stage-display').textContent=word('stage')+' '+stage;
    const progress=(stage-1)%5;
    byId('route').innerHTML=['','','','skull','star'].map((mark,i)=>'<i class="'+(i===progress?'active':i<progress?'done':'')+'">'+(mark?icon(mark):'')+'</i>').join('');
    const warn=byId('warning');
    const turns=5-currentEnemy.turn%5;
    byId('bonus').hidden=!matches();
    warn.hidden=!currentEnemy.freeze && (!isBossStage()||turns>2);
    warn.classList.toggle('ice',!!currentEnemy.freeze);
    warn.textContent=currentEnemy.freeze ? word('frozen')+' · '+currentEnemy.freeze : word('danger')+' '+turns;
    byId('arena-enemy-side').classList.toggle('iced',!!currentEnemy.freeze);
    const weak=weakness();
    byId('enemy-name').innerHTML=campState.isActive ? word('camp') :
        '<i style="color:'+weak.color+'" title="'+word('mark')+' · '+tr(weak.name)+'">'+icon(weak.id)+'</i>'+currentEnemy.name;
    byId('squad-hp-text').textContent=points(player.squadCurrentHp)+' / '+points(calculateTotalHp());
    byId('hp-text').textContent=campState.isActive ? formatTime(campState.timeLeft) : points(currentEnemy.hp)+' / '+points(currentEnemy.maxHp);
    byId('hp-bar').style.width=Math.max(0,currentEnemy.hp/currentEnemy.maxHp*100)+'%';
    byId('pity').textContent=player.pity+' / '+PITY_LIMIT;
    byId('pity-bar').style.width=player.pity/PITY_LIMIT*100+'%';
    wishHud();
    byId('gold-display').textContent=player.gold>=100000?compact(player.gold):Math.floor(player.gold).toLocaleString(currentLang);
    byId('income-display').textContent=points(calculateTotalBM());
    if (currentHall==='stats') {
        byId('stats-summary').innerHTML=[['power',points(calculateTotalBM())],['damage',points(getCombatSquadAtk())],['opponent',points(currentEnemy.atk)],['gains',currentEnemy.reward],['income',calculateTotalGoldIncome().toFixed(2)]].map(([k,v])=>'<div class="pair">'+word(k)+'<b>'+v+'</b></div>').join('');
    }
    renderLineup();
    renderCamp();
    renderQuest();
    tacticalHud();
}

function castSpell() {
    if(paused || isAdFreeze || isSdkPaused || campState.isActive || player.energy<100 || currentEnemy.hp<=0 || pendingDroppedGear) return;
    const s=spellOf(leader());
    const mult={flame:5, frost:3, leaf:2, storm:4, moon:isBossStage()?7:3};
    let power=mult[s.id];
    if(s.hero==='kaneka' && currentEnemy.hp<currentEnemy.maxHp*.4)power*=1.5;
    if(s.hero==='tiamat' && player.squadCurrentHp>calculateTotalHp()*.6){
        const cost=calculateTotalHp()*.1;
        player.squadCurrentHp-=cost;
        floatText('−'+points(cost),230,.58,s.color,80,true);
        power=8;
    }
    const damage=getCombatSquadAtk()*power*(1+bonusFrom('gem')+runeEffect('flame'));
    player.energy=s.id==='storm'?25:0;
    if(s.id==='frost') currentEnemy.freeze=s.hero==='esdeath'?4:3;
    if(s.id==='leaf') player.squadCurrentHp=Math.min(calculateTotalHp(),player.squadCurrentHp+calculateTotalHp()*.35);
    player.journey.skills++;
    if(activeRun()?.trial && runBoss())activeRun().spell=true;
    dealDamage(damage);
    fireSpell(s,damage,true,Math.max(0,player.lineup.indexOf(player.captain)));
    updateUI();
    saveGame();
}

function bless(type) {
    if(!campState.isActive || paused || player.blessing) return;
    player.blessing=type;
    playEffect('chime');
    celebrate('#ffda96');
    showToast(word(type));
    renderCamp();
    saveGame();
}

function renderCamp(){
    byId('camp-choices').hidden=!campState.isActive || !!player.blessing;
    const marker=byId('blessing-icon');
    marker.hidden=!player.blessing;
    if(player.blessing) {
        marker.innerHTML=icon({might:'power',ward:'star',wealth:'coin'}[player.blessing]);
        marker.title=word(player.blessing);
    }
}

function dealDamage(damage){
    const r=activeRun();
    if(r?.mode==='raid')r.score+=Math.min(currentEnemy.hp,damage);
    currentEnemy.hp=Math.max(seals()?Math.min(0.01,currentEnemy.maxHp):0,currentEnemy.hp-damage);
}

function fightTurn() {
    if (currentEnemy.hp<=0) return;
    if (player.settings.auto && player.energy>=100 && !activeRun()?.trial) {
        castSpell();
        return;
    }
    const party=pickArenaSquadSubset();
    const index=attackIndex++%party.length;
    const s=schoolOf(party[index]);
    const critical=runTrial()!==3 && Math.random()<.12+bonusFrom('spark');
    const damage=getCombatSquadAtk()*(critical?1.75+bonusFrom('ash'):1);
    player.energy=Math.min(100,player.energy+(runTrial()===2?5:10)+runeEffect('storm'));
    dealDamage(damage);
    fireSpell(s,damage,false,index,critical);
    if(currentEnemy.hp<=0) return;
    if(currentEnemy.freeze>0){
        currentEnemy.freeze--;
        return;
    }
    currentEnemy.turn++;
    const heavy=isBossStage() && currentEnemy.turn%5===0;
    retaliate(heavy,index);
}

document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(byId('overflow-modal').style.display==='flex')return;
    if(!byId('spotlight').hidden)endReveal();
    else if(byId('gacha-modal').style.display==='flex')closeModal();
    else if(byId('daily-modal').style.display==='flex')closeDailyRewards();
    else if(byId('settings-modal').style.display==='flex')toggleSettings();
    else if(byId('onboarding-modal').style.display==='flex')skipOnboarding();
    else if(byId('wiki-drawer').classList.contains('open'))toggleWiki();
    else if(currentHall)closeHall();
    else pauseBattle();
});
byId('hall').addEventListener('click',e=>{if(e.target===byId('hall')) closeHall()});
