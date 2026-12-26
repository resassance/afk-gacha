let pickedSlot=0;
function combatParty(){
    const heroes=player.ownedCharacters;
    if(!player.lineup)return heroes.slice(0,5);
    return player.lineup.map(id=>heroes.find(h=>h.id===id)).filter(Boolean);
}

function fillParty(){
    const ids=[...new Set(combatParty().map(h=>h.id))];
    if(!ids.includes(player.captain) && player.ownedCharacters.some(h=>h.id===player.captain)){
        ids.unshift(player.captain);
    }
    for(const h of player.ownedCharacters){
        if(ids.length>=5)break;
        if(!ids.includes(h.id))ids.push(h.id);
    }
    player.lineup=ids.slice(0,5);
    if(!player.lineup.includes(player.captain))player.captain=ids[0];
}

function formationBuff(heroes){
    const types=heroes.map(h=>schoolOf(h).id);
    return {
        assault:types.some(t=>types.filter(x=>x===t).length>=3),
        unity:new Set(types).size>=4
    };
}

function assignSlot(id){
    const ids=player.lineup;
    if(!player.ownedCharacters.some(h=>h.id===id) || pickedSlot>=ids.length || ids[pickedSlot]===id)return;
    const index=ids.indexOf(id);
    const hp=player.squadCurrentHp/calculateTotalHp();
    if(index>=0)ids[index]=ids[pickedSlot];
    ids[pickedSlot]=id;
    if(!ids.includes(player.captain))player.captain=id;
    player.squadCurrentHp=hp*calculateTotalHp();
    renderInventory();
    updateUI();
    saveGame();
    playEffect('chime',.16);
}

function rosterAction(id){
    if(player.lineup.includes(id))chooseCaptain(id);
    else assignSlot(id);
}
function rosterLabel(id){
    if(!player.lineup.includes(id))return say('В слот ','To slot ')+(pickedSlot+1);
    return leader().id===id?word('captain'):word('choose');
}
function pickSlot(i){
    if(!player.lineup[i])return;
    pickedSlot=i;
    renderInventory();
}

function squadEditor(){
    const party=combatParty(), buffs=formationBuff(party);
    if(!party[pickedSlot])pickedSlot=0;
    const selected=party[pickedSlot], school=schoolOf(selected), spell=spellOf(selected);
    const slot=pickedSlot+1;
    const rank=pickedSlot<2?say('Авангард · +45% HP','Front · +45% HP'):say('Тыл · +30% атаки','Rear · +30% ATK');
    const slots=Array.from({length:5},(_,i)=>{
        const h=party[i];
        if(!h)return `<button class="vacancy" onclick="closeHall();goSummon()" aria-label="${word('wish')}">+</button>`;
        const s=schoolOf(h);
        return `<button onclick="pickSlot(${i})" class="${i===pickedSlot?'picked':''}" aria-pressed="${i===pickedSlot}"
            style="--school:${s.color}" title="${localizedName(h)} · ${tr(s.name)}">
            ${miniHero(h)}<span>${i+1}</span>${icon(s.id)}${h.id===player.captain?'<i>'+icon('crown')+'</i>':''}</button>`;
    }).join('');
    const reserve=player.ownedCharacters.filter(h=>!player.lineup.includes(h.id));
    const choices=reserve.map(h=>{
        const s=schoolOf(h);
        return `<button style="--school:${s.color}" onclick="assignSlot('${h.id}')">${miniHero(h)}
            <span>${localizedName(h)}<small>${icon(s.id)} ${tr(s.name)}</small></span>${icon('play')}</button>`;
    }).join('');
    const swaps=party.map((h,i)=>i===pickedSlot?'':`<button onclick="assignSlot('${h.id}')" aria-label="${say('Поменять с','Swap with')} ${localizedName(h)}">${i+1}${miniHero(h)}</button>`).join('');
    const current=player.captain===selected.id;
    const target=weakness();
    return `<div class="roster-power">${icon('power')}${points(calculateTotalAtk())} ${icon('heart')}${points(calculateTotalHp())}
        ${campState.isActive?'':'<b style="color:'+target.color+'">'+say('Слабость','Weakness')+' '+icon(target.id)+' '+tr(target.name)+'</b>'}</div>
        <div class="slot-title">${say('Выберите место в отряде','Choose a party slot')}</div>
        <div class="slot-groups"><span>${say('1–2 · Защита','1–2 · Front')}</span><span>${say('3–5 · Атака','3–5 · Rear')}</span></div>
        <div class="positions">${slots}</div>
        <section class="slot-detail" style="--school:${school.color}">
            <div><strong>${slot} · ${localizedName(selected)}</strong><b>${icon(school.id)} ${tr(school.name)}</b></div>
            <span>${rank}</span>
            <div class="captain-info"><b>${tr(spell.skill)}</b> · ${tr(spell.note)}</div>
            <div class="slot-actions">
                ${button(icon('crown')+word(current?'captain':'choose'),"chooseCaptain('"+selected.id+"')",current,current?'selected':'go')}
                ${button(icon('shield')+say('Реликвия','Relic'),"openSlotGear('"+selected.id+"')")}
            </div>
        </section>
        <div class="swap">${say('Поменять с','Swap with')}${swaps}</div>
        <div class="slot-title">${say('Замена на место ','Replace slot ')}${slot} · ${say('резерв','reserves')} ${reserve.length}</div>
        ${reserve.length?`<div class="bench">${choices}</div>`:`<div class="bench-empty">${say('Все героини в бою. Новые заполнят свободные места, затем попадут в резерв.','All heroes are in battle. New heroes fill open slots before joining the reserves.')}</div>`}
        <div class="synergies"><span class="${buffs.assault?'lit':''}">${say('3 одной стихии · +25% атаки','3 of one element · +25% ATK')}</span>
        <span class="${buffs.unity?'lit':''}">${say('4 разные стихии · +30% HP','4 different elements · +30% HP')}</span></div>
        ${runeSummary(player.gearInventory)}`;
}

function openSlotGear(id){
    expandedCharIds.add(id);
    renderInventory();
    byId('inventory-grid').querySelector('[data-char-id="'+id+'"]')?.scrollIntoView({block:'start',behavior:player.settings.low?'instant':'smooth'});
}

function bossRule(mode){
    return {
        reef:say('Панцирь гасит 55% урона. Бейте по слабости или разбейте его щитом.','Shell blocks 55%. Match the weakness or break it by guarding.'),
        tomb:say('Проклятие сжигает 40 энергии. Щит отразит его.','Curse burns 40 energy. Guard to reflect it.'),
        tower:say('Каждый пятый удар наносит тройной урон.','Every fifth strike deals triple damage.'),
        raid:say('Пламя отнимает ещё 22% HP. Щит спасёт от ожога.','Flame burns an extra 22% HP. Guard prevents the burn.')
    }[mode];
}

function seals(){
    const r=activeRun();
    if(!r?.trial || !runBoss())return 0;
    if(r.mode==='reef')return Math.max(0,2-r.blocks);
    return Number(!r.blocks)+Number(!r.spell);
}

function shellUp(){
    return activeRun()?.mode==='reef' && runBoss() && !currentEnemy.broken && !matches();
}

function defend(){
    if(paused || isSdkPaused || isAdFreeze || !isBossStage() || player.energy<30 || currentEnemy.guardCD || currentEnemy.hp<=0)return;
    player.energy-=30;
    currentEnemy.guard=2;
    currentEnemy.guardCD=4;
    playEffect('strike',.2,.8);
    explosion(476,.62,'#83fcff',55,.85);
    updateUI();
    saveGame();
}

function retaliate(heavy,index){
    const mob=currentEnemy;
    const blocked=mob.guard>0;
    const mode=activeRun()?.mode;
    if(mob.guard)mob.guard--;
    if(mob.guardCD)mob.guardCD--;
    let hurt=mob.atk*(heavy?3:1);
    if(heavy && blocked){
        mob.broken=true;
        if(activeRun()?.trial)activeRun().blocks++;
        atlas().parries++;
        if(leader().id==='freya'){
            player.energy=Math.min(100,player.energy+35);
            floatText('+35',185,.54,'#ffe6a2',200,true);
        }
        const heal=runeEffect('frost')*calculateTotalHp();
        if(heal){
            player.squadCurrentHp=Math.min(calculateTotalHp(),player.squadCurrentHp+heal);
            floatText('+'+points(heal),305,.57,'#62ffbd',250,true);
        }
        floatText(say('Блок!','Parry!'),435,.42,'#73f5ff',player.settings.low?0:530,true);
        if(mode==='tomb')dealDamage(getCombatSquadAtk()*2);
    }
    if(heavy && !blocked){
        if(mode==='tomb')player.energy=Math.max(0,player.energy-40);
        if(mode==='raid')hurt+=calculateTotalHp()*.22;
    }
    hurt*=(blocked?.1:1)*(1-bonusFrom('guard'))*(player.blessing==='ward'?.75:1);
    player.squadCurrentHp-=hurt;
    counterEffect(hurt,heavy,index,blocked);
}

function tacticalHud(){
    const mob=currentEnemy;
    const button=byId('guard');
    const danger=5-mob.turn%5<=2 && !mob.freeze;
    const boss=isBossStage();
    button.hidden=!boss;
    button.disabled=paused||!!mob.guardCD||player.energy<30;
    button.classList.toggle('protected',!!mob.guard);
    button.classList.toggle('urgent',danger&&!button.disabled);
    byId('guard-label').textContent=mob.guard?say('Блок ','Block ')+mob.guard:mob.guardCD?say('Ждать ','Wait ')+mob.guardCD:say('Щит −30','Guard −30');
    button.title=say('−90% урона на два удара. Перезарядка — 4 удара.','−90% damage for two incoming hits. Recharges in four hits.');
    byId('arena-container').classList.toggle('guarding',!!mob.guard);
    byId('arena-container').classList.toggle('shell',shellUp());
    if(!boss)return;
    if(mob.guard){
        byId('warning').hidden=false;
        byId('warning').classList.add('ice');
        byId('warning').textContent=say('Под щитом','Guarded')+' · '+mob.guard;
    }else if(shellUp() && !danger && !mob.freeze){
        byId('warning').hidden=false;
        byId('warning').textContent=say('Панцирь −55%','Shell −55%');
    }
}

class GameSprite extends HTMLElement{
    connectedCallback(){
        const type=this.dataset.kind;
        const [width,cols]={guardians:[48,2],artifacts:[32,4],buildings:[48,3]}[type];
        const index=Number(this.dataset.slot);
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=width;
        this.replaceChildren(canvas);
        const image=assetCache.get('world/'+type+'.webp');
        const paint=()=>{
            if(!canvas.isConnected || !image.naturalWidth)return;
            const source=image.naturalWidth/cols;
            const ctx=canvas.getContext('2d');
            ctx.imageSmoothingQuality='high';
            ctx.drawImage(image,index%cols*source,Math.floor(index/cols)*source,source,source,0,0,width,width);
        };
        if(image.complete)paint();
        else image.addEventListener('load',paint,{once:true});
    }
}
customElements.define('game-sprite',GameSprite);
