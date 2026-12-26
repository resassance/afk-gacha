const byId = id => document.getElementById(id);
const words = {
    lessons:['Обучение','How to play'], help:['Как это работает','How this works'],
    volume: ['Громкость','Volume'], particles: ['Частицы','Particles'], days: ['Дни наград','Reward days'],
    sellExtra: ['Продавать новые трофеи с монстров при полном складе','Sell new monster drops when storage is full'],
    blessing: ['Выберите дар до следующего привала','Choose a boon until the next camp'],
    might: ['Урон +20%','Damage +20%'], ward: ['Защита 25%','Block 25%'], wealth: ['Награда ×2','Loot gold ×2'],
    sound: ['Звуки','Sound effects'], continue: ['Нажмите, чтобы продолжить','Tap to continue'],
    cavern: ['Кристальные пещеры','Crystal Caverns'], frozen: ['Заморозка','Frozen'],
    full: ['Полный экран','Full screen'], settings: ['Настройки','Settings'], pause: ['Пауза','Pause'],
    team: ['Мой отряд','My party'], resume: ['Продолжить','Resume'], close: ['Закрыть','Close'],
    captain: ['Капитан','Captain'], odds: ['Шансы призыва','Summon rates'], wish: ['Звёздный призыв','Stellar Summon'],
    guarantee: ['Гарант 5 ★','Guaranteed 5 ★'], pull1: ['Призыв ×1','Summon ×1'], pull10: ['Призыв ×10','Summon ×10'],
    armory: ['Снаряжение','Equipment'], heroes: ['Героини','Heroes'], forge: ['Кузня','Forge'], goddess: ['Богини','Goddesses'], book: ['Справочник','Codex'], shortBook: ['Книга','Codex'],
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
const iconNames='coin power shield map heroes forge star book gift chest flame frost leaf moon storm skull guild token gem comet gear pause play info full close crown heart lock check camp crest'.split(' ');
const icons=Object.fromEntries(iconNames.map((key,n)=>[key,
    '<pixel-icon aria-hidden="true" style="background-position:'+((n%8)*100/7)+'% '+(Math.floor(n/8)*100/3)+'%"></pixel-icon>'
]));
function icon(name){
    if(name==='shield')return '<pixel-icon class="buckler" aria-hidden="true"></pixel-icon>';
    return icons[name]||'';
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
    setupControls();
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
    if(currentHall==='guild')drawGuild();
}

function setOption(box) {
    player.settings[box.id]=box.checked;
    syncDials();
    if(box.id==='low' && box.checked){
        document.getAnimations().forEach(animation=>{
            if(animation.id==='arena-motion')animation.cancel();
        });
        endReveal();
        visuals.length=0;
    }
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
    byId('hall-icon').innerHTML=icon(({odds:'star',stats:'power',quests:'chest',goddess:'crown',expeditions:'map',armory:'shield'})[name]||name);
    byId('hall-name').textContent=word(name);
    for(const el of byId('hall-content').children) {
        el.hidden=el.classList.contains('tokens-display') ? !['heroes','forge'].includes(name) : el.id!==name;
    }
    byId('hall').style.display='flex';
    byId('hall-content').scrollTop=0;
    renderInventory();
    if(name==='guild')drawGuild();
    updateUI();
    turnPage(byId(name));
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
    if(burst.dataset.school!==s.id){
        burst.dataset.school=s.id;
        byId('spell-icon').innerHTML=icon(s.id);
    }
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
const healthPoints = value => points(value).replace(/\s/g,'');
function showHealth(id,hp,max){
    const label=byId(id);
    if(!label.firstElementChild)label.innerHTML='<b></b> / <b></b>';
    label.firstElementChild.textContent=healthPoints(hp);
    label.lastElementChild.textContent=healthPoints(max);
}
function renderAdventure() {
    const stage=player.battleStage;
    byId('realm').textContent=word(realm());
    byId('arena-container').dataset.realm=realm();
    byId('arena-container').classList.toggle('boss',isBossStage());
    byId('stage-display').textContent=word('stage')+' '+stage;
    const progress=(stage-1)%5;
    const route=byId('route');
    const routeKey=stage+'-'+currentLang;
    if(activeRun())delete route.dataset.stage;
    else if(route.dataset.stage!==routeKey){
        route.dataset.stage=routeKey;
        turnPage(document.querySelector('.location>div:first-child'));
        route.innerHTML=['','','','skull','star'].map((mark,i)=>'<i class="'+(i===progress?'active':i<progress?'done':'')+'">'+(mark?icon(mark):'')+'</i>').join('');
    }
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
    showHealth('squad-hp-text',player.squadCurrentHp,calculateTotalHp());
    if(campState.isActive)byId('hp-text').textContent=formatTime(campState.timeLeft);
    else showHealth('hp-text',currentEnemy.hp,currentEnemy.maxHp);
    byId('hp-bar').style.width=Math.max(0,currentEnemy.hp/currentEnemy.maxHp*100)+'%';
    byId('pity').textContent=player.pity+' / '+PITY_LIMIT;
    byId('pity-bar').style.width=player.pity/PITY_LIMIT*100+'%';
    wishHud();
    const money=byId('gold-display');
    if(Math.abs(money.balance-player.gold)>=10 && !player.settings.low){
        money.animate([{color:'#fff9cb',textShadow:'0 0 8px #ffbe45'},{color:'var(--gold)',textShadow:'none'}],{duration:310,id:'arena-motion'});
    }
    money.balance=player.gold;
    money.textContent=player.gold>=100000?compact(player.gold):Math.floor(player.gold).toLocaleString(currentLang);
    byId('income-display').textContent=points(calculateTotalBM());
    if (currentHall==='stats') {
        byId('stats-summary').innerHTML=[['power',points(calculateTotalBM())],['damage',points(getCombatSquadAtk())],['opponent',points(currentEnemy.atk)],['gains',activeRun()?0:campaignGold()],['income',calculateTotalGoldIncome().toFixed(2)]].map(([k,v],i)=>'<div class="pair">'+icon(['power','flame','skull','coin','guild'][i])+'<span>'+word(k)+'</span><b>'+v+'</b></div>').join('');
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
    if(e.key!=='Escape'||document.querySelector('.confirm-reset[open]'))return;
    if(byId('onboarding-modal').style.display==='flex')return skipOnboarding();
    if(byId('overflow-modal').style.display==='flex')return;
    if(!byId('spotlight').hidden)endReveal();
    else if(byId('gacha-modal').style.display==='flex')closeModal();
    else if(byId('daily-modal').style.display==='flex')closeDailyRewards();
    else if(byId('settings-modal').style.display==='flex')toggleSettings();
    else if(byId('wiki-drawer').classList.contains('open'))toggleWiki();
    else if(currentHall)closeHall();
    else pauseBattle();
});
byId('hall').addEventListener('click',e=>{if(e.target===byId('hall')) closeHall()});

function paintDial(input){
    input.style.setProperty('--fill',input.value+'%');
}

function syncDials(){
    byId('volume').disabled=!player.settings.sound;
    byId('density').disabled=player.settings.low;
    for(const dial of document.querySelectorAll('.dial input')){
        dial.value=player.settings[dial.id];
        dial.previousElementSibling.value=dial.value+'%';
        paintDial(dial);
    }
}

function syncDailyScroll(){
    const grid=byId('daily-rewards-grid'), dial=byId('daily-scroll');
    const max=grid.scrollWidth-grid.clientWidth;
    dial.hidden=max<=1;
    dial.value=max>0?100*grid.scrollLeft/max:0;
    paintDial(dial);
}

function setupControls(){
    for(const dial of document.querySelectorAll('.dial input')){
        const saved=player.settings[dial.id];
        player.settings[dial.id]=Number.isFinite(saved)?Math.max(0,Math.min(100,saved)):100;
        dial.addEventListener('input',()=>{
            player.settings[dial.id]=dial.valueAsNumber;
            syncDials();
        });
        dial.addEventListener('change',()=>{
            if(dial.id==='volume')playEffect('chime');
            saveGame();
        });
    }
    syncDials();
    document.addEventListener('click',buttonEffect,true);
    const grid=byId('daily-rewards-grid');
    grid.addEventListener('scroll',syncDailyScroll);
    new ResizeObserver(syncDailyScroll).observe(grid);
    byId('daily-scroll').addEventListener('input',e=>{
        cancelDailySweep();
        grid.scrollLeft=(grid.scrollWidth-grid.clientWidth)*e.target.valueAsNumber/100;
        paintDial(e.target);
    });
}

function turnPage(element){
    if(!element || player.settings.low)return;
    element.pageTurn?.cancel();
    element.pageTurn=element.animate([{opacity:.35,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'ease-out',id:'arena-motion'});
}
