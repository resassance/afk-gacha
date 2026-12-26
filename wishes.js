const WISH_PRICES = [2000,3000,5000];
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
    tickets:['Билеты','Tickets'], focus:['Путь звезды','Star path'], pieces:['Фрагменты','Fragments'], history:['История','History'],
    fragment:['Фрагмент','Fragment'], fused:['Собрана','Assembled'], comet:['Комета','Comet'],
    focused:['Цель призыва','Summon target'], secured:['Следующая 5★ — цель','Next 5★ on target'],
    chooseStar:['Выбрать цель','Select target']
});

function initWishes(){
    player.wishes={
        target:'freya', secured:false, rare:0, pieces:{}, log:[], comets:0, tickets:0,
        priceDay:dayOrdinal(localDayKey()), todayPaid:0,
        starter:player.journey.pulls>=10, paid:player.journey.pulls,
        ...player.wishes
    };
    if(featuredHero()?.stars!==5)sky().target='freya';
}

function wishPrices(){
    const state=sky(), today=dayOrdinal(localDayKey());
    if(state.priceDay<today){
        state.priceDay=today;
        state.todayPaid=0;
    }
    return [
        [Math.max(0,10-state.paid),100],
        [Math.max(0,10-state.todayPaid),WISH_PRICES[0]],
        [Math.max(0,20-Math.max(10,state.todayPaid)),WISH_PRICES[1]],
        [Infinity,WISH_PRICES[2]]
    ];
}
function wishCost(n,prices=wishPrices()){
    let total=0;
    for(const [left,price] of prices){
        const count=Math.min(left,n);
        total+=price*count;
        n-=count;
        if(!n)break;
    }
    return total;
}

function maxWishes(prices=wishPrices()){
    let budget=player.gold, quantity=0;
    for(const [left,price] of prices){
        const n=Math.min(left,Math.floor(budget/price));
        quantity+=n;
        budget-=price*n;
        if(n<left || quantity>=MAX_PULLS_PER_ACTION)break;
    }
    return Math.min(MAX_PULLS_PER_ACTION,quantity);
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
    sky().todayPaid+=Math.max(0,n-Math.max(0,10-sky().paid));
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
    byId('wish-recap').innerHTML=`<div class="recap-line">
        ${gained?comets('+'+gained):''}<span>${icon('star')} ${word('guarantee')} · ${player.pity}/${PITY_LIMIT}</span>
        ${sky().secured?'<b>'+word('secured')+'</b>':''}</div>${progressBar(player.pity,PITY_LIMIT)}`;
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
    const prices=wishPrices();
    for(const [key,n] of [['ten',10],['single',1]]){
        const cost=wishCost(n,prices);
        byId(key).disabled=player.gold<cost;
        byId(key+'-cost').textContent=cost.toLocaleString(currentLang);
    }
    const [left,cost]=prices.find(([n])=>n>0);
    byId('price-tip').textContent=Number.isFinite(left)
        ? say('По ','At ')+cost.toLocaleString(currentLang)+say(' монет осталось ',' coins · remaining ')+left
        : say('Завтра снова по 2 000','Back to 2,000 tomorrow');
    const max=maxWishes(prices);
    byId('btn-summon-max').disabled=!max;
    byId('btn-summon-max').textContent=max
        ? say('МАКС ×','MAX ×')+max+' · '+wishCost(max,prices).toLocaleString(currentLang)
        : say('До призыва ещё ','Next summon in ')+Math.ceil(wishCost(1,prices)-player.gold).toLocaleString(currentLang)+say(' монет',' coins');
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
    const tabs=['focus','pieces','odds','history','tickets'];
    byId('hall-name').textContent=word('wish');
    byId('odds').innerHTML='<div class="steps wish-nav">'+tabs.map(k=>button(word(k)+(k==='tickets'?' · '+sky().tickets:''),"openWishes('"+k+"')",false,k===wishTab?'selected':'')).join('')+'</div>'+
        ({focus:targetView,pieces:fragmentView,odds:rateView,history:historyView,tickets:ticketView})[wishTab]();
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
        <p>${say('Первые 10 призывов за монеты за всю игру стоят по 100. После них каждый день первые 10 — по 2 000, ещё 10 — по 3 000, остальные — по 5 000. Цена обновляется в полночь. Гарант сохраняется.','Your first 10 coin summons ever cost 100 each. After that, each day the first 10 cost 2,000 each, the next 10 cost 3,000, then 5,000 each. Prices reset at midnight. Guarantees carry over.')}</p>`;
}

function useTicket(id){
    const hero=CHARACTER_BY_ID[id];
    if(!sky().tickets || hero?.stars!==4 || ownedHero(id)?.count>=10)return;
    const ratio=player.squadCurrentHp/calculateTotalHp();
    sky().tickets--;
    const item=recruit(hero);
    drawWishes();
    finishRecruit([item],ratio,true,word('ticket'));
}

function ticketView(){
    const cards=CHARACTER_DATABASE[4].map(h=>{
        const s=spellOf(h), copies=ownedHero(h.id)?.count||0;
        return `<article class="ticket-card" style="--school:${s.color}">
            ${miniHero(h)}<div><strong>${localizedName(h)}</strong><b>${icon(s.id)} ${tr(s.name)} · ${copies}/10</b></div>
            <small>${tr(s.skill)} · ${tr(s.note)}</small>
            ${button(copies>=10?'MAX':say('Выбрать за 1 билет','Choose for 1 ticket'),"useTicket('"+h.id+"')",!sky().tickets||copies>=10,'go')}
        </article>`;
    }).join('');
    return `<div class="path-title"><b>${word('ticket')}</b><strong>×${sky().tickets}</strong></div>
        <p>${say('За главу Летописи вы получаете билеты на целую героиню 4★ или её копию. Выбор не тратит фрагменты и не меняет счётчики призыва.','Earn tickets in the Chronicle. Choose a full 4★ hero or a copy without spending fragments or changing summon counters.')}</p>
        ${button(icon('book')+word('chronicle')+' ›',"showAtlas('quests');switchJournal(true)")}
        <div class="ticket-list">${cards}</div>`;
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
