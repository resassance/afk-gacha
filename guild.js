Object.assign(words,{
    guild:['Гильдия','Guild'], rank:['Ранг','Rank'],
    tokenName:['Жетоны','Tokens'], cometName:['Кометы','Comets'], buildings:['Постройки','Buildings'],
    ledger:['Ресурсы','Resources'], milestones:['Путь гильдии','Guild path'],
});
const tokenWeights={common:1,rare:3,epic:8,legendary:20};
const guildStages=[4,15,30,60,100,160,230];
const guildGoals=[['bosses',1],['won',1],['towerWins',3],['parries',5],['trialsWon',1],['towerWins',15],['trialsWon',5]];
const guildNames=[
    ['Лагерь','Camp'],['Застава','Outpost'],['Форт','Fort'],['Крепость','Keep'],
    ['Бастион','Bastion'],['Цитадель','Citadel'],['Столица','Capital'],['Звёздный двор','Star Court']
];
const constructionGold=[750,2400,6500,16000,38000,85000,175000];
const constructionDust=[2,5,10,18,32,54,80];
const guild = () => player.guild;
const recordStage = () => player.journey?.best??Math.max(0,player.battleStage-1);
const guildRank = () => guildStages.filter(stage=>recordStage()>=stage).length;
const offlineSeconds = () => 7200+1800*Math.min(7,Math.max(0,guild().caravan));
const offlinePercent = 25;
const caravanLimit = () => 600+300*guildRank();

function caravanIncome(seconds){
    const rate=Math.min(calculateTotalGoldIncome(false)*offlinePercent/100,caravanLimit()/3600);
    const elapsed=Math.min(offlineSeconds(),seconds);
    const boosted=Math.min(elapsed,Math.max(0,player.goldBoostSec));
    return {elapsed,earned:rate*(elapsed+boosted),rate};
}
const tokens = n => '<span class="guild-token">'+icon('token')+' '+n.toLocaleString(currentLang)+'</span>';
const comets = n => '<span class="guild-comet">'+icon('comet')+' '+n+'</span>';
const guildShops=[
    ['caravan',['Караван','Caravan'],['Время сбора монет офлайн','Offline income limit'],n=>formatTime(7200+1800*n)],
    ['workshop',['Мастерская','Workshop'],['Мин. качество новых реликвий','Min. quality of new relics'],n=>n*10+'%'],
    ['infirmary',['Лазарет','Infirmary'],['Лечение за победу в кампании','Heal after a campaign win'],n=>n+'% HP']
];
let guildTab='buildings';
let craftFocus='';

function initGuild(){
    if(!player.guild){
        const balance=Object.entries(tokenWeights).reduce((sum,[key,weight])=>sum+weight*Math.max(0,Math.floor(player.tokens?.[key]||0)),0);
        player.guild={marks:balance,caravan:0,workshop:0,infirmary:0,claimed:0};
    }
    delete player.tokens;
}

function passiveIncome(base){
    if(base<=1)return base;
    const limit=.9+.32*guildRank();
    return 1+limit*(base-1)/(base-1+limit);
}

function guildReady(index){
    const goal=guildGoals[index];
    return !!goal && guild().claimed===index && guildRank()>index && tally(goal[0])>=goal[1];
}

function guildHud(){
    const ready=guildReady(guild().claimed);
    byId('guild-open').classList.toggle('available',ready);
    byId('guild-open').title=word('guild')+' · '+word('rank')+' '+guildRank();
    byId('guild-open').setAttribute('aria-label',byId('guild-open').title);
    byId('guild-label').textContent=word('guild');
    if(['heroes','forge'].includes(currentHall))byId('guild-purse').innerHTML=coinPrice(player.gold)+tokens(guild().marks)+crystal(atlas().dust);
}

function openGuild(tab){
    guildTab=tab || (guildReady(guild().claimed)?'milestones':'buildings');
    openHall('guild');
}

function refreshGuild(){
    updateUI();
    drawGuild();
    saveGame();
    playEffect('chime',.32);
}

function buildGuild(id){
    const g=guild(), level=g[id];
    if(!guildShops.some(s=>s[0]===id)||level>=guildRank()||atlas().dust<constructionDust[level])return;
    if(!spendGold(constructionGold[level]))return;
    atlas().dust-=constructionDust[level];
    g[id]++;
    atlas().upgrades++;
    refreshGuild();
    document.querySelector('.guild-card.'+id)?.classList.add('built');
}

function guildPrizes(index){
    return [
        ['gold',[1500,3000,6000,12000,22000,38000,65000][index],coinPrice],
        ['marks',[15,25,40,60,90,120,180][index],tokens],
        ['comets',[1,1,2,2,3,4,6][index],comets]
    ];
}

function takeChest(index,choice){
    if(!guildReady(index))return;
    const prize=guildPrizes(index).find(([id])=>id===choice);
    if(!prize)return;
    if(choice==='gold')player.gold+=prize[1];
    if(choice==='marks')guild().marks+=prize[1];
    if(choice==='comets')sky().comets+=prize[1];
    guild().claimed++;
    refreshGuild();
    const label={gold:say('Монеты','Coins'),marks:word('tokenName'),comets:word('cometName')}[choice];
    showToast(word('rank')+' '+(index+1)+' · '+label+' +'+prize[1]);
}

function tradeComet(){
    if(sky().comets<1)return;
    sky().comets--;
    guild().marks+=15;
    refreshGuild();
}

function guildBuildings(){
    return '<div class="guild-cards">'+guildShops.map(([id,title,desc,value],slot)=>{
        const level=guild()[id], cost=constructionGold[level], dust=constructionDust[level];
        const locked=level>=guildRank(), max=level===guildStages.length;
        const control=max?'<b>MAX</b>':locked?button(word('stage')+' '+guildStages[level]+' ›',"closeHall();byId('arena-container').scrollIntoView({block:'center'})"):
            button(coinPrice(cost)+crystal(dust),"buildGuild('"+id+"')",player.gold<cost||atlas().dust<dust,'go');
        return `<article class="guild-card ${id}"><game-sprite data-kind="buildings" data-slot="${slot}"></game-sprite><h4>${tr(title)} · ${level}/7</h4>
            <small>${tr(desc)}</small><strong>${value(level)}${max?'':' → '+value(level+1)}</strong>${control}</article>`;
    }).join('')+'</div><p>'+say('Каждый ранг открывает новый уровень всех трёх построек. Улучшения действуют постоянно.','Each rank unlocks one new level for all three buildings. Upgrades are permanent.')+'</p>';
}

function guildPath(){
    const idx=guild().claimed;
    const header=say('Ранг растёт за прохождение кампании. Выполните вторую цель, чтобы выбрать одну награду за каждый ранг.','Clear campaign stages to rank up. Complete the extra goal to choose one reward per rank.');
    return '<p>'+header+'</p>'+guildGoals.map(([key,n],i)=>{
        const done=i<idx, stage=guildStages[i], available=guildReady(i);
        const state=done?'✓':available?word('claim'):i>idx?'':button(word('go'),"visitGoal('"+(recordStage()<stage?'stages':key)+"')");
        return `<article class="guild-step ${i===idx?'next':''}">
            <div><b>${i+1} · ${tr(guildNames[i+1])}</b><small>${word('stage')} ${Math.min(stage,recordStage())}/${stage} · ${goalTitle(key)} ${Math.min(tally(key),n)}/${n}</small></div>
            <strong>${state}</strong>
            ${i===idx?'<div class="steps">'+guildPrizes(i).map(([id,amount,fmt])=>button(fmt(amount),"takeChest("+i+",'"+id+"')",!available,'go')).join('')+'</div>':''}
        </article>`;
    }).join('');
}

function guildResources(){
    const rows=[
        [coinPrice(player.gold),say('Монеты','Coins'),say('Победы и резерв. Золотые реликвии в боевом отряде дают ещё 2% за ранг и за каждый уровень закалки.','Wins and reserves. Gold relics in the active party add 2% per tier and temper level.'),word('training'),"showAtlas('treasures')"],
        [crystal(atlas().dust),word('dust'),say('Данжи, рейды и продажа реликвий. Нужны для рун, построек и артефактов.','Dungeons, raids and relic sales. Used for runes, buildings and artifacts.'),word('armory'),"openHall('armory')"],
        [tokens(guild().marks),word('tokenName'),say('Башня, испытания, достижения и лишние копии. Платите за ковку или усиление героинь.','Tower, trials, achievements and surplus copies. Spend on forging or hero copies.'),word('forge'),"openHall('forge')"],
        [comets(sky().comets),word('cometName'),say('Каждые 10 призывов, каждый третий этаж Башни и три задания дня. Обмен на фрагменты 3★ и 4★.','Every 10 summons, every third tower floor and a full set of daily goals. Trade for 3★ and 4★ fragments.'),word('pieces'),"openWishes('pieces')"]
    ];
    const {elapsed,earned,rate}=caravanIncome(offlineSeconds());
    return `<div class="guild-rate"><b>${say('Караван','Caravan')} · ${coinPrice(rate*3600)}${say('/ч','/h')}</b>
        <span>${say('За ','In ')}${formatTime(elapsed)} · ${coinPrice(earned)}</span>
        <small>${say(`Офлайн — ${offlinePercent}% дохода, до ${caravanLimit()} монет в час. Ускорение удваивает сбор, пока действует.`,`Offline income is ${offlinePercent}%, up to ${caravanLimit()} coins per hour. Boost doubles the rate while active.`)}</small></div>
        ${rows.map(([amount,label,desc,action,link])=>`<article class="guild-step"><div><b>${label} · ${amount}</b><small>${desc}</small></div>${button(action+' ›',link)}</article>`).join('')}
        <div class="steps exchange">${button(comets(1)+' → '+tokens(15),'tradeComet()',!sky().comets)}${button(word('stats'),"openHall('stats')")}</div>`;
}

function drawGuild(){
    const rank=guildRank(), next=guildStages[rank], best=recordStage();
    const tabs=['buildings','milestones','ledger'].map(tab=>button(word(tab)+(tab==='milestones'&&guildReady(guild().claimed)?' ●':''),"openGuild('"+tab+"')",false,tab===guildTab?'selected':'')).join('');
    byId('guild').innerHTML=`<section class="guild-city">
        <div><small>${word('rank')} ${rank} / 7</small><h3>${tr(guildNames[rank])}</h3>
            <b>${word('stage')} ${best}${next?' / '+next:' · MAX'}</b>${progressBar(best,next||best)}</div></section>
        <div class="guild-balance">${coinPrice(player.gold)}${crystal(atlas().dust)}${tokens(guild().marks)}${comets(sky().comets)}</div>
        <div class="steps guild-tabs">${tabs}</div>${({buildings:guildBuildings,milestones:guildPath,ledger:guildResources})[guildTab]()}`;
}

const recipes={
    common:[10,100,0],rare:[30,350,1],epic:[80,1500,2],legendary:[100,5000,3],mythic:[400,30000,5]
};

function copyPrice(hero){
    return [0,50,100,250,600,1500][hero.stars]*hero.count;
}

function copyButton(hero){
    const cost=CHAR_TOKEN_COST[hero.stars], price=copyPrice(hero);
    return button(say('Копия','Copy')+' · '+tokens(cost)+coinPrice(price),"buyCharacterCopy('"+hero.id+"')",guild().marks<cost||player.gold<price,'copy-order');
}

function quoteForge(tier){
    const [marks,base,rank]=recipes[tier];
    const gold=craftFocus?base*1.5:base;
    const free=getMaxGearLimit()-getGearCountByRarity(tier);
    const count=guildRank()<rank?0:Math.max(0,Math.min(10,free,Math.floor(guild().marks/marks),Math.floor(player.gold/gold)));
    return {marks,gold,rank,count};
}

function renderRecipes(){
    const controls=['','atk','hp','gold'].map(k=>button(k?getGearLabel(k):say('Любой','Any'),"craftFocus='"+k+"';renderRecipes()",false,craftFocus===k?'selected':'')).join('');
    const rows=dropRanks.map(tier=>{
        const {marks,gold,rank,count}=quoteForge(tier);
        const image=GEAR_POOLS[tier].find(g=>g.type===(craftFocus||'atk'));
        const action=guildRank()<rank?button(word('stage')+' '+guildStages[rank-1]+' ›',"openGuild('milestones')"):
            button('×1',"rollGear('"+tier+"','one')",!count,'go')+
            (count>1?button('×'+count,"rollGear('"+tier+"','max')"):'');
        return `<div class="recipe" style="--tint:${rarityColors[tier]}">${relicImage(image)}
            <div><b>${tierLabel(tier)} · ${getGearCountByRarity(tier)}/${getMaxGearLimit()}</b>
            <small>${tokens(marks)} ${coinPrice(gold)}</small></div>${action}</div>`;
    }).join('');
    byId('craft-orders').innerHTML=`<div class="steps">${controls}</div>
        <p>${say('Цена за предмет. Выбор характеристики стоит на 50% больше монет.','Prices per item. Choosing a stat costs 50% more coins.')}</p>${rows}`;
}

function rollGear(tier,mode){
    if(!Object.hasOwn(recipes,tier))return;
    const {gold,marks,count}=quoteForge(tier);
    const n=mode==='max'?count:1;
    if(!count||!spendGold(gold*n))return;
    guild().marks-=marks*n;
    const items=Array.from({length:n},()=>generateRandomGear(tier,craftFocus));
    player.gearInventory.push(...items);
    atlas().forgeCount+=n;
    byId('modal-title').textContent=t('forge_result_title',{n});
    showGachaModal(items,'gear');
    renderInventory();
    updateUI();
    saveGame();
}

function victoryBonus(inventory=player.gearInventory){
    const party=combatParty();
    let percent=0;
    for(const hero of party){
        if(hero.passive==='gold_fever')percent+=10;
        if(hero.passive==='imperial_tax')percent+=25;
        const item=inventory.find(g=>g.equippedTo===hero.id);
        if(item?.type==='gold')percent+=2*(RARITY_RANK[item.rarity]+(item.level||0));
    }
    return percent;
}

function campaignGold(){
    const first=currentEnemy.firstClear||0;
    return first+Math.floor((currentEnemy.reward-first)*(100+victoryBonus())/100);
}
