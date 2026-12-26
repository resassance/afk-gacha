const runes=[
    ['flame',['Пламя','Blaze'],['Урон умений','Skill damage'],['+30%','+70%'],'#ff9267'],
    ['frost',['Иней','Rime'],['Лечение при парировании','Heal on parry'],['+12%','+28%'],'#77eeff'],
    ['storm',['Искра','Spark'],['Энергия за атаку','Energy per hit'],['+3','+7'],'#ffda80']
];
const runePower={flame:[0,.3,.7],frost:[0,.12,.28],storm:[0,3,7]};
const relicImage=g=>'<img class="relic-img" src="assets/gears/'+g.id+'.png" alt="">';
const relicName=g=>localizedName(g)+(g.level?' +'+g.level:'');
const spare=g=>g.equippedTo===null && !g.locked;
const salvageYield=g=>RARITY_RANK[g.rarity];
const equippedBy=id=>player.gearInventory.find(g=>g.equippedTo===id);
const selectedGear=()=>player.gearInventory.find(g=>g.instanceId===bench.item);
const bench={hero:null,item:null,filter:'all'};
const upgradeCost=g=>150*RARITY_RANK[g.rarity]*((g.level||0)+1)**2;
const nextBonus=g=>Number(((g.baseBonus??g.bonus)*(1+.25*((g.level||0)+1))).toFixed(4));

function runeCounts(inventory=player.gearInventory){
    const total={flame:0,frost:0,storm:0};
    for(const item of inventory){
        if(item.rune && player.lineup.includes(item.equippedTo))total[item.rune]++;
    }
    return total;
}

function runeEffect(id){
    return runePower[id][Math.floor(runeCounts()[id]/2)];
}

function runeSummary(inventory){
    const counts=runeCounts(inventory);
    return '<div class="rune-summary">'+runes.map(([id,name,,values,color])=>{
        const count=counts[id], tier=Math.floor(count/2);
        return `<span style="--tint:${color}" class="${tier?'active':''}">${icon(id)} ${tr(name)} ${count}${tier?' · '+values[tier-1]:''}</span>`;
    }).join('')+'</div>';
}

function selectSmith(id){
    bench.hero=id;
    bench.filter='all';
    bench.item=equippedBy(id)?.instanceId || sortGearForPicker(player.gearInventory.filter(g=>!g.equippedTo))[0]?.instanceId;
    drawArmory();
}

function selectRelic(id){
    bench.item=id;
    drawArmory();
    if(matchMedia('(max-width:710px)').matches)byId('smith-detail').scrollIntoView({block:'nearest'});
}

function drawArmory(){
    if(currentHall!=='armory')return;
    if(!player.lineup.includes(bench.hero))return selectSmith(player.lineup[0]);
    const hero=ownedHero(bench.hero), item=selectedGear();
    const slots=combatParty().map(h=>{
        const gear=equippedBy(h.id);
        return `<button aria-label="${localizedName(h)}" aria-pressed="${hero===h}" onclick="selectSmith('${h.id}')">
            ${miniHero(h)}${gear?relicImage(gear):'<small>+</small>'}</button>`;
    }).join('');
    const y=byId('shelf')?.scrollTop||0;
    const filters=['all','atk','hp','gold'].map(k=>button(k==='all'?say('Все','All'):getGearLabel(k),"bench.filter='"+k+"';drawArmory()",false,bench.filter===k?'selected':'')).join('');
    const list=sortGearForPicker(player.gearInventory.filter(g=>bench.filter==='all'||g.type===bench.filter));
    const shelf=list.map(g=>{
        const owner=ownedHero(g.equippedTo);
        return `<button style="--tint:${rarityColors[g.rarity]}" title="${relicName(g)}" aria-pressed="${item===g}" onclick="selectRelic('${g.instanceId}')">
            ${relicImage(g)}${owner?miniHero(owner):''}${g.locked?'<small>◆</small>':''}
            <b>${g.level?'+'+g.level:''}${g.rune?icon(g.rune):''}</b>
            <span>${g.bonus.toFixed(2)} ${getGearLabel(g.type)}</span></button>`;
    }).join('');
    byId('armory').innerHTML=`<div class="anvil">
        <h3>${say('Рунная кузня','Rune forge')}</h3><div class="purse">${coinPrice(player.gold)} ${crystal(atlas().dust)}</div>
        ${button(say('Крафт и перековка','Craft & reforge')+' ›',"openHall('forge')")}</div>
        <div class="smith-slots">${slots}</div>
        <div class="smith-grid">
            <section id="smith-detail"><div class="smith-hero">${localizedName(hero)}</div>
                ${item?itemView(item,hero):'<p>'+say('Выберите реликвию. Трофеи можно добыть в кампании и в Затонувшем храме.','Pick a relic. Earn trophies in the campaign or the Sunken Temple.')+'</p>'}</section>
            <section><div class="steps">${filters}</div><div id="shelf">${shelf||'<p>'+say('Пока пусто','No items yet')+'</p>'}</div></section>
        </div>`;
    byId('shelf').scrollTop=y;
}

function previewGear(item,id){
    return player.gearInventory.map(g=>{
        if(g===item)return {...g,equippedTo:id};
        if(g.equippedTo===id)return {...g,equippedTo:item.equippedTo};
        return g;
    });
}

function projectedStats(inventory){
    const stats=bag=>[calculateTotalAtk(bag)*100,calculateTotalHp(bag)*100,calculateTotalGoldIncome(true,bag)];
    const old=stats(player.gearInventory), next=stats(inventory);
    return '<div class="projection">'+next.map((value,i)=>{
        const fmt=v=>i===2?+v.toFixed(2):Math.ceil(v);
        const diff=fmt(fmt(value)-fmt(old[i]));
        return `<span>${[getGearLabel('atk'),'HP',say('ЗОЛ/с','GOLD/s')][i]} ${fmt(value)}<b class="${diff<0?'less':''}">${diff?(diff>0?'+':'')+diff:'—'}</b></span>`;
    }).join('')+'</div>';
}

function itemView(g,hero){
    const level=g.level||0, cost=upgradeCost(g), owner=ownedHero(g.equippedTo);
    const current=owner===hero;
    const inventory=previewGear(g,hero.id);
    const name=current?say('Снять','Remove'):owner?say('Обменять','Swap'):say('Надеть','Equip');
    const runesUI=runes.map(([id,title,label,pair,color])=>`
        <button style="--tint:${color}" onclick="inscribe('${id}')" ${!level||g.rune===id||atlas().dust<2?'disabled':''} aria-pressed="${g.rune===id}">
            ${icon(id)}<b>${tr(title)}</b><span>${tr(label)}</span><strong>${pair.join(' / ')}</strong>
        </button>`).join('');
    const polish=polishOffer(g);
    const action=polish?button(say('Шлифовка','Polish')+' · '+coinPrice(polish.gold)+' '+crystal(polish.dust),'polishRelic()',polish.gold>player.gold||atlas().dust<polish.dust,'selected'):level===5?'<b>MAX +5</b>':button(say('Закалка','Temper')+' +'+(level+1)+' · '+coinPrice(cost)+(level?' '+crystal(level):''),'temperRelic()',cost>player.gold||atlas().dust<level,'selected');
    return `<div class="fragment-line smith-item" style="--tint:${rarityColors[g.rarity]}">${relicImage(g)}<div>
        <b>${relicName(g)}</b><span>+${g.bonus.toFixed(2)} ${getGearLabel(g.type)} ${g.pct?'(+'+g.pct+'%)':''}
        ${level<5?' → '+nextBonus(g).toFixed(2):polish?' → '+polish.bonus.toFixed(2):''}</span><small>${owner?localizedName(owner):tierLabel(g.rarity)}</small></div>
        ${button(name,'wearRelic()',false,current?'':'go')}</div>
        <small class="smith-hint">${current?say('Сейчас в бою','Current party'):say('После замены','After equipping')} · ${say('Монеты за бой','Victory gold')} +${victoryBonus(inventory)}%</small>
        ${projectedStats(inventory)}${runeSummary(inventory)}
        <div class="steps temper">${action}${button(g.locked?say('◆ Защищено','◆ Locked'):say('◇ Защитить','◇ Lock'),'lockRelic()')}</div>
        <div class="rune-options">${runesUI}</div>
        <p>${level?say('Выберите руну за 2 ♦. Новая заменит старую.','Choose a rune for 2 ♦. This replaces the old rune.'):say('Закалите реликвию до +1 для нанесения руны.','Temper to +1 to unlock a rune.')} ${say('Бонусы действуют при 2 и 4 одинаковых рунах в боевом отряде.','Bonuses activate at 2 and 4 matching runes in your party.')}</p>
        ${!owner?button(say('Продать','Sell')+' · '+coinPrice(GEAR_SELL_PRICES[g.rarity])+' + '+crystal(salvageYield(g)),'sellRelic()',!!g.locked):''}`;
}

function finishSmithAction(glow=false){
    updateUI();
    drawArmory();
    saveGame();
    if(glow){
        playEffect('chime',.35,1.08);
        byId('smith-detail').classList.add('tempered');
    }
}

function wearRelic(){
    const gear=selectedGear();
    if(!gear)return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    const previous=equippedBy(bench.hero);
    if(previous && previous!==gear)previous.equippedTo=gear.equippedTo;
    gear.equippedTo=previous===gear?null:bench.hero;
    player.squadCurrentHp=ratio*calculateTotalHp();
    finishSmithAction();
}

function lockRelic(){
    const gear=selectedGear();
    if(!gear)return;
    gear.locked=!gear.locked;
    finishSmithAction();
}

function sellRelic(){
    const gear=selectedGear();
    if(!gear||!spare(gear))return;
    bench.item=null;
    sellGear(gear.instanceId);
}

function temperRelic(){
    const g=selectedGear(), a=atlas();
    if(!g || g.level>=5 || a.dust<(g.level||0) || !spendGold(upgradeCost(g)))return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    a.dust-=g.level||0;
    g.baseBonus??=g.bonus;
    g.bonus=nextBonus(g);
    g.level=(g.level||0)+1;
    g.locked=true;
    a.upgrades++;
    a.forgeCount++;
    player.squadCurrentHp=ratio*calculateTotalHp();
    finishSmithAction(true);
}

function inscribe(id){
    const g=selectedGear();
    if(!g?.level || g.rune===id || !runes.some(r=>r[0]===id) || atlas().dust<2)return;
    atlas().dust-=2;
    g.rune=id;
    g.locked=true;
    finishSmithAction(true);
}

function polishOffer(gear){
    const template=GEAR_POOLS[gear.rarity].find(g=>g.id===gear.id);
    if(!template||gear.level!==5||!gear.baseBonus||gear.baseBonus>=template.maxBonus)return null;
    const step=(template.maxBonus-template.minBonus)*.1;
    const base=Math.min(template.maxBonus,Number((gear.baseBonus+step).toFixed(4)));
    const rank=RARITY_RANK[gear.rarity];
    return {base,bonus:Number((base*2.25).toFixed(4)),gold:600*rank**2,dust:rank*4};
}

function polishRelic(){
    const gear=selectedGear();
    if(!gear)return;
    const offer=polishOffer(gear);
    if(!offer||atlas().dust<offer.dust||!spendGold(offer.gold))return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    atlas().dust-=offer.dust;
    atlas().upgrades++;
    Object.assign(gear,{baseBonus:offer.base,bonus:offer.bonus,locked:true});
    player.squadCurrentHp=ratio*calculateTotalHp();
    finishSmithAction(true);
}
