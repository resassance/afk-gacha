let pickedSlot=0;
function combatParty(){
    const heroes=player.ownedCharacters;
    if(!player.lineup)return heroes.slice(0,5);
    return player.lineup.map(id=>heroes.find(h=>h.id===id)).filter(Boolean);
}

function fillParty(){
    const ids=combatParty().map(h=>h.id);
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
    if(!player.ownedCharacters.some(h=>h.id===id) || pickedSlot>=ids.length)return;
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
    pickedSlot=i;
    renderInventory();
}

function squadEditor(){
    const party=combatParty();
    const buffs=formationBuff(party);
    const btns=party.map((h,i)=>`<button onclick="pickSlot(${i})" class="${i===pickedSlot?'picked':''}" style="--school:${schoolOf(h).color}">
        <span>${i+1}</span><img src="assets/characters/${h.id}.png" alt="${localizedName(h)}">${icon(schoolOf(h).id)}</button>`).join('');
    const line=party.map(h=>`<button onclick="assignSlot('${h.id}')" title="${localizedName(h)}"><img src="assets/characters/${h.id}.png" alt="${localizedName(h)}"></button>`).join('');
    const selected=party[pickedSlot];
    const row=pickedSlot<2?say('Авангард · +45% HP','Front · +45% HP'):say('Тыл · +30% атаки','Rear · +30% ATK');
    return `<div class="roster-power">${icon('power')} ${points(calculateTotalAtk())} · HP ${points(calculateTotalHp())}</div>
        <div class="positions">${btns}</div>
        <strong>${localizedName(selected)} · ${row}</strong>
        <div class="synergies"><span class="${buffs.assault?'lit':''}">${say('3 одной стихии · +25% атаки','3 of one element · +25% ATK')}</span>
        <span class="${buffs.unity?'lit':''}">${say('4 разные стихии · +30% HP','4 different elements · +30% HP')}</span></div>
        <p>${say('Слоты 1–2 усиливают здоровье, 3–5 — атаку. Выберите слот, затем замену из резерва или напарницу для обмена местами. В резерве героини добывают золото.','Slots 1–2 boost HP, 3–5 boost attack. Select a slot and a reserve hero, or swap positions below. Reserves earn gold.')}</p>
        ${runeSummary(player.gearInventory)}<div class="swap">${say('Обмен с','Swap with')}${line}</div>`;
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
    shieldEffect();
    updateUI();
    saveGame();
}

function shieldEffect(){
    if(player.settings.low)return;
    enqueue(680,(c,t,h)=>{
        c.globalAlpha=1-t*t;
        c.translate(443,h*.62);
        c.lineWidth=5;
        c.shadowBlur=12;
        c.shadowColor='#74ddff';
        c.strokeStyle='#bafaff';
        c.fillStyle='#5bd8ff45';
        for(let i=-1;i<=1;i++){
            c.beginPath();
            for(let n=0;n<6;n++){
                c.lineTo(28*Math.cos(Math.PI*n/3),i*49+28*Math.sin(Math.PI*n/3));
            }
            c.closePath();
            c.fill();
            c.stroke();
        }
    });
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
            floatText('+35 ⚡',185,.54,'#ffe6a2',200,true);
        }
        const heal=runeEffect('frost')*calculateTotalHp();
        if(heal){
            player.squadCurrentHp=Math.min(calculateTotalHp(),player.squadCurrentHp+heal);
            floatText('+'+points(heal),305,.57,'#62ffbd',250,true);
        }
        shieldEffect();
        floatText(say('Блок!','Parry!'),310,.42,'#73f5ff',200,true);
        if(mode==='tomb')dealDamage(getCombatSquadAtk()*2);
    }
    if(heavy && !blocked){
        if(mode==='tomb')player.energy=Math.max(0,player.energy-40);
        if(mode==='raid')hurt+=calculateTotalHp()*.22;
    }
    hurt*=(blocked?.1:1)*(1-bonusFrom('guard'))*(player.blessing==='ward'?.75:1);
    player.squadCurrentHp-=hurt;
    counterEffect(hurt,heavy,index);
}

function tacticalHud(){
    const mob=currentEnemy;
    const button=byId('guard');
    const danger=5-mob.turn%5<=2 && !mob.freeze;
    const boss=isBossStage();
    button.hidden=!boss;
    button.disabled=paused||!!mob.guardCD||player.energy<30;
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

const pixelSheets={};
function pixelSheet(name){
    if(!pixelSheets[name]){
        const img=new Image();
        img.src='assets/world/'+name+'.webp';
        pixelSheets[name]=img;
    }
    return pixelSheets[name];
}

class GameSprite extends HTMLElement{
    connectedCallback(){
        const type=this.dataset.kind;
        const width=type==='guardians'?48:32;
        const cols=type==='guardians'?2:4;
        const index=Number(this.dataset.slot);
        const canvas=document.createElement('canvas');
        canvas.width=canvas.height=width;
        this.replaceChildren(canvas);
        const image=pixelSheet(type);
        const paint=()=>{
            if(!canvas.isConnected)return;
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
