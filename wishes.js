const WISH_PRICE = 2000;
const MAX_PULLS_PER_ACTION = 30;
const fragmentGoals = {3:3, 4:5};
const sky = () => player.wishes;
const featuredHero = () => CHARACTER_BY_ID[sky().target];
const ownedHero = id => player.ownedCharacters.find(h=>h.id===id);
const pickHero = pool => pool[Math.floor(Math.random()*pool.length)];
const face = hero => '<span class="star-face face-'+hero.id+'"></span>';
const miniHero = hero => '<img class="tiny-hero" src="assets/characters/'+hero.id+'.png" alt="">';
let wishTab='focus';

Object.assign(words,{
    focus:['Путь звезды','Star path'], pieces:['Фрагменты','Fragments'], history:['История','History'],
    fragment:['Фрагмент','Fragment'], fused:['Собрана','Assembled'], comet:['Комета','Comet'],
    focused:['Цель призыва','Summon target'], secured:['Следующая 5★ — цель','Next 5★ on target'],
    chooseStar:['Выбрать цель','Select target']
});

function initWishes(){
    player.wishes={
        target:'freya', secured:false, rare:0, pieces:{}, log:[], comets:0,
        starter:player.journey.pulls>=10, paid:player.journey.pulls,
        ...player.wishes
    };
    if(featuredHero()?.stars!==5)sky().target='freya';
}

function wishCost(n){
    const cheap=Math.min(n,Math.max(0,10-sky().paid));
    return cheap*100+(n-cheap)*WISH_PRICE;
}

function maxWishes(){
    const cheap=Math.min(Math.floor(player.gold/100),Math.max(0,10-sky().paid));
    return Math.min(MAX_PULLS_PER_ACTION,cheap+Math.floor((player.gold-cheap*100)/WISH_PRICE));
}

function nextRates(){
    if(player.pity>=PITY_LIMIT-1)return {5:100};
    const five=DROP_RATES[5]+Math.max(0,player.pity-44)*2;
    if(sky().rare>=11)return {5:five,4:100-five};
    const rates={...DROP_RATES,5:five,1:DROP_RATES[1]-(five-DROP_RATES[5])};
    if(player.journey.pulls===9 && !sky().starter)return {5:five,4:rates[4],3:100-five-rates[4]};
    return rates;
}

function pullCharacter(){
    const state=sky();
    let roll=Math.random()*100, rank=1;
    for(const [n,rate] of Object.entries(nextRates()).reverse()){
        roll-=rate;
        if(roll<0){rank=Number(n);break}
    }
    player.journey.pulls++;
    if(player.journey.pulls%10===0)state.comets++;
    player.pity=rank===5?0:player.pity+1;
    state.rare=rank>=4?0:state.rare+1;
    if(rank===5){
        atlas().stars5++;
        const hit=state.secured||Math.random()<.5;
        state.secured=!hit;
        return hit?featuredHero():pickHero(CHARACTER_DATABASE[5].filter(h=>h.id!==state.target));
    }
    return pickHero(CHARACTER_DATABASE[rank]);
}

function recruit(hero){
    const existing=ownedHero(hero.id);
    if(!existing){
        player.ownedCharacters.push({...hero,count:1});
        return {...hero,result:'new'};
    }
    if(existing.count<10){
        existing.count++;
        return {...hero,result:'copy',count:existing.count};
    }
    guild().marks+=hero.stars===2?2:tokenWeights[TOKEN_MAP[hero.stars]];
    return {...hero,result:'token'};
}

function addFragment(hero){
    const pieces=sky().pieces;
    const n=(pieces[hero.id]||0)+1;
    if(n<fragmentGoals[hero.stars]){
        pieces[hero.id]=n;
        return {...hero,result:'fragment',n};
    }
    delete pieces[hero.id];
    return {...recruit(hero),fused:true};
}

function rollWish(){
    const hero=pullCharacter();
    const force=player.journey.pulls===10 && !sky().starter;
    const piece=fragmentGoals[hero.stars] && !force && Math.random()<.8;
    const item=piece?addFragment(hero):recruit(hero);
    if(hero.stars>=3 && item.result!=='fragment')sky().starter=true;
    if(hero.stars===5)item.hit=!sky().secured;
    sky().log.unshift({id:hero.id,result:item.result,n:item.n,fused:item.fused,hit:item.hit,count:item.count});
    if(sky().log.length>50)sky().log.pop();
    return item;
}

function handlePulls(amount){
    const n=amount==='max'?maxWishes():amount;
    if(!Number.isInteger(n)||n<1||n>MAX_PULLS_PER_ACTION||!spendGold(wishCost(n))){
        showToast(t('toast_not_enough_gold'),'#ff858b');
        return;
    }
    sky().paid+=n;
    grantPulls(n,false);
}

function grantPulls(n,rewarded){
    clearSummonHighlight();
    const ratio=player.squadCurrentHp/calculateTotalHp();
    const before=sky().comets;
    const results=Array.from({length:n},rollWish);
    finishRecruit(results,ratio,rewarded,t('gacha_result_title',{n}),sky().comets-before);
}

function finishRecruit(items,ratio,rewarded,title,gained=0){
    player.ownedCharacters.sort((a,b)=>b.stars-a.stars);
    fillParty();
    player.squadCurrentHp=Math.min(1,ratio)*calculateTotalHp();
    byId('modal-title').textContent=title;
    lastGachaWasRewarded=rewarded;
    showGachaModal(items,'char');
    byId('wish-recap').textContent=[
        gained?'✦ +'+gained+' · '+word('comet'):'',
        word('guarantee')+'  '+player.pity+'/'+PITY_LIMIT,
        sky().secured?word('secured'):''
    ].filter(Boolean).join('   ·   ');
    const fresh=items.find(h=>h.result==='new');
    if(fresh){
        const link=document.createElement('button');
        link.textContent=word('team')+' ›';
        link.onclick=()=>{
            closeModal();
            openHall('heroes');
            const card=byId('inventory-grid').querySelector('[data-char-id="'+fresh.id+'"]');
            card?.scrollIntoView({block:'center'});
            card?.classList.add('discovered');
        };
        byId('wish-recap').append(link);
    }
    renderInventory();
    updateUI();
    saveGame();
}

function resultLabel(item){
    if(item.result==='fragment')return word('fragment')+' '+item.n+'/'+fragmentGoals[item.stars];
    const status=item.result==='copy'?word('copy')+' '+item.count+'/10':word(item.result);
    return [item.fused?word('fused'):'',item.hit?word('focused'):'',status].filter(Boolean).join(' · ');
}

function makeFragment(id){
    const hero=CHARACTER_BY_ID[id];
    if(!fragmentGoals[hero?.stars] || ownedHero(id)?.count>=10)return;
    const cost=hero.stars-2;
    if(sky().comets<cost)return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    sky().comets-=cost;
    const item=addFragment(hero);
    drawWishes();
    finishRecruit([item],ratio,true,word('pieces'));
}

function changeTarget(id){
    if(CHARACTER_BY_ID[id]?.stars!==5)return;
    sky().target=id;
    playEffect('chime',.24);
    drawWishes();
    updateUI();
    saveGame();
}

function wishHud(){
    for(const [key,n] of [['ten',10],['single',1]]){
        const cost=wishCost(n);
        byId(key).disabled=player.gold<cost;
        byId(key+'-cost').textContent=cost.toLocaleString(currentLang);
    }
    byId('price-tip').textContent=sky().paid<10
        ? say('По 100 монет осталось ','100 coins each · remaining ')+(10-sky().paid)+say(' · затем 2 000',' · then 2,000')
        : '';
    const max=maxWishes();
    byId('btn-summon-max').disabled=!max;
    byId('btn-summon-max').textContent=max
        ? say('МАКС ×','MAX ×')+max+' · '+wishCost(max).toLocaleString(currentLang)
        : say('До призыва ещё ','Next summon in ')+Math.ceil(wishCost(1)-player.gold).toLocaleString(currentLang)+say(' монет',' coins');
    const target=featuredHero(), chip=byId('star-path');
    const key=[currentLang,target.id,sky().secured,sky().comets].join();
    if(chip.dataset.key!==key){
        chip.dataset.key=key;
        chip.innerHTML=face(target)+'<span>'+word(sky().secured?'secured':'focused')+'<b>'+say('Выбрать','Select')+' ›</b></span>'+
            (sky().comets?'<em>'+comets(sky().comets)+'</em>':'');
    }
}

function openWishes(tab='focus'){
    wishTab=tab;
    openHall('odds');
    drawWishes();
}

function drawWishes(){
    const tabs=['focus','pieces','odds','history'];
    byId('hall-name').textContent=word('wish');
    byId('odds').innerHTML='<div class="steps wish-nav">'+tabs.map(k=>button(word(k),"openWishes('"+k+"')",false,k===wishTab?'selected':'')).join('')+'</div>'+
        ({focus:targetView,pieces:fragmentView,odds:rateView,history:historyView})[wishTab]();
}

function targetView(){
    const hero=featuredHero(), s=spellOf(hero);
    const targets=CHARACTER_DATABASE[5].map(h=>`<button class="target ${hero===h?'picked':''}" aria-pressed="${hero===h}" onclick="changeTarget('${h.id}')">
        ${face(h)}<span>${localizedName(h)}</span>${ownedHero(h.id)?'<small>×'+ownedHero(h.id).count+'</small>':''}</button>`).join('');
    return `<div class="path-title"><b>${word('chooseStar')} · 5★</b><strong>${sky().secured?100:50}%</strong></div>
        <div class="star-list">${targets}</div>
        <div class="star-info" style="--tint:${s.color}">${miniHero(hero)}<div><b>${icon(s.id)} ${tr(s.skill)} · ${tr(s.note)}</b><span>${localizedPassiveDesc(hero)}</span></div></div>
        <div class="path-title"><b>${word(sky().secured?'secured':'guarantee')}</b><strong>${player.pity} / ${PITY_LIMIT}</strong></div>
        ${progressBar(player.pity,PITY_LIMIT)}
        <p>${say('У каждой 5★ шанс стать выбранной героиней — 50%. Если выпала другая, следующая 5★ точно будет целью. Менять цель можно без потери гаранта.','Each 5★ has a 50% chance to be your target. If you miss, the next 5★ is your target. Switching keeps both guarantees.')}</p>
        ${button(comets(sky().comets)+' · '+word('pieces')+' ›',"openWishes('pieces')",false,'go')}`;
}

function fragmentView(){
    const rows=[...CHARACTER_DATABASE[4],...CHARACTER_DATABASE[3]].map(h=>{
        const count=ownedHero(h.id)?.count||0, cost=h.stars-2, have=sky().pieces[h.id]||0, goal=fragmentGoals[h.stars];
        return `<div class="fragment-line" style="--tint:${rarityColors[h.stars]}">${miniHero(h)}
            <div><b>${localizedName(h)}</b><span>${'★'.repeat(h.stars)} · ${have}/${goal} ${count?'· ×'+count:''}</span>${progressBar(have,goal)}</div>
            ${button(count===10?'MAX':'+1 · '+comets(cost),"makeFragment('"+h.id+"')",count===10||sky().comets<cost,'go')}</div>`;
    }).join('');
    return `<div class="path-title"><b>${say('Обмен комет на фрагменты','Comet exchange')}</b><strong>${comets(sky().comets)}</strong></div>
        <p>${say('Кометы дают за каждые 10 призывов, каждый третий этаж Башни и все три задания дня. Полный набор сразу открывает героиню или даёт копию.','Earn a comet every 10 summons, every third tower floor and for completing all three daily goals. A complete set grants a hero or a copy instantly.')}</p>
        <div class="fragment-grid">${rows}</div>`;
}

function rateView(){
    const rates=nextRates();
    return `<div class="path-title"><b>${say('Следующий призыв','Next summon')}</b><strong>4★+ · ${sky().rare}/12</strong></div>
        ${Object.keys(DROP_RATES).reverse().map(n=>'<div class="pair"><b style="color:'+rarityColors[n]+'">'+'★'.repeat(n)+'</b><strong>'+(rates[n]||0).toLocaleString(currentLang)+'%</strong></div>').join('')}
        <p>${word('oddsNote')}</p>
        <p>${say('Базовый шанс 5★ — 0,6%. С 46-й попытки он растёт на 2 процентных пункта за призыв. Раз в 12 попыток гарантирована награда 4★ или выше.','Base 5★ chance is 0.6%. Starting at pull 46 it increases by 2 percentage points per pull. A 4★ or higher reward is guaranteed within 12 pulls.')}</p>
        <p>${say('Награды 3★ и 4★ дают фрагмент в 80% случаев и целую героиню в 20%. В первой десятке гарантирована целая героиня 3★ или выше. Героини 1★, 2★ и 5★ всегда выпадают целиком.','3★ and 4★ rewards are 80% fragment, 20% full hero. The first ten pulls include a full 3★ or better. 1★, 2★ and 5★ always come whole.')}</p>
        <p>${say('Первые 10 призывов за монеты стоят по 100 монет, затем по 2 000. Копии сверх десятой дают жетоны.','First 10 coin summons cost 100 each, then 2,000 each. Copies beyond ten give tokens.')}</p>`;
}

function historyView(){
    return sky().log.map((entry,i)=>{
        const h=CHARACTER_BY_ID[entry.id];
        return `<div class="fragment-line" style="--tint:${rarityColors[h.stars]}">${miniHero(h)}<div><b>${localizedName(h)}</b>
            <span>${'★'.repeat(h.stars)} · ${resultLabel({...h,...entry})}</span></div><small>№ ${player.journey.pulls-i}</small></div>`;
    }).join('')||'<p>'+say('Здесь появятся последние 50 призывов.','Your last 50 pulls will appear here.')+'</p>';
}

function mythicGate(){
    const count=player.ownedCharacters.filter(c=>c.stars===6).length;
    const gate=[['stages',15],['towerWins',5],['stages',60],['trialsWon',2],['towerWins',25]][count];
    if(!gate)return null;
    return {key:gate[0],goal:gate[1],value:tally(gate[0])};
}

function advanceMythic(seconds){
    player.mythicTimer=Math.min(1800,player.mythicTimer+seconds);
    if(player.mythicTimer<1800)return;
    const gate=mythicGate();
    if(gate && gate.value<gate.goal)return;
    player.mythicTimer=0;
    grantMythicHeroChance();
    saveGame();
}

function renderMythicGate(){
    const gate=mythicGate();
    byId('goddess-path').innerHTML=gate?`<b>${say('Условие встречи','Encounter goal')} · ${word(gate.key)} ${Math.min(gate.goal,gate.value)}/${gate.goal}</b>
        ${progressBar(gate.value,gate.goal)}
        <p>${say('Выполните цель и дождитесь конца отсчёта. Героиня третьего дня ждёт вас отдельно в дарах.','Meet the goal and finish the countdown. The day three hero is reserved for daily gifts.')}</p>`:say('Все богини в отряде · награда 3 000 монет','All goddesses collected · reward 3,000 coins');
    byId('goddess').querySelector('.btn-mythic-speedup-ad').disabled=player.mythicTimer>=1800;
}
