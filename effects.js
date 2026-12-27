const visuals = [];
let effectClock=0;
let lastFrame=0;
let lastPaint=0;
let canvasVisible=true;

function startEffects(){
    const observer=new IntersectionObserver(entries=>canvasVisible=entries[0].isIntersecting);
    observer.observe(byId('particles'));
    const resize=new ResizeObserver(entries=>{
        for(const entry of entries){
            if(!entry.contentRect.width)continue;
            const scale=Math.min(1,480/entry.contentRect.width);
            entry.target.width=Math.round(entry.contentRect.width*scale);
            entry.target.height=Math.round(entry.contentRect.height*scale);
        }
    });
    resize.observe(byId('particles'));
    resize.observe(byId('summon-fx'));
    requestAnimationFrame(paintEffects);
}

function enqueue(duration,draw,delay=0,summon=false){
    visuals.push({start:effectClock+delay,duration,draw,summon});
}

function paintEffects(time){
    requestAnimationFrame(paintEffects);
    if(document.hidden || isAdFreeze || isSdkPaused){
        lastFrame=time;
        return;
    }
    effectClock+=lastFrame ? time-lastFrame : 0;
    lastFrame=time;
    if(time-lastPaint<(visuals.length?15:33)) return;
    lastPaint=time;
    const summon=byId('gacha-modal').style.display==='flex';
    const particleCanvas=byId('particles');
    const main=particleCanvas.getContext('2d');
    const active=canvasVisible&&!summon&&!paused&&!currentHall;
    if(active){
        main.clearRect(0,0,particleCanvas.width,particleCanvas.height);
        if(!player.settings.low) drawDust(main,effectClock);
    }
    const portal=byId('summon-fx').getContext('2d');
    if(summon){
        portal.clearRect(0,0,portal.canvas.width,portal.canvas.height);
        if(!byId('spotlight').hidden && !player.settings.low)drawConstellation(portal,effectClock);
    }
    for(let i=visuals.length-1;i>=0;i--){
        const v=visuals[i];
        const t=(effectClock-v.start)/v.duration;
        if(t>=1||v.summon&&!summon){visuals.splice(i,1);continue}
        if(t<0 || !(v.summon?summon:active))continue;
        const c=v.summon?portal:main;
        const w=c.canvas.width,h=c.canvas.height;
        c.save();
        c.scale(w/900,w/900);
        v.draw(c,t,900*h/w);
        c.restore();
    }
}

function drawDust(c,time){
    const {width:w,height:h}=c.canvas;
    const zone=realm(), amount=player.settings.density/100;
    const fall=zone==='shrine'||zone==='tower';
    const colors={shrine:'#ffb9dd',cavern:'#9dfaff',reef:'#89efff',raid:'#ff8042',tower:'#dec5ff',tomb:'#bcffbd'};
    c.save();
    for(let i=0;i<48*amount;i++){
        const p=(time/(6200+i%5*1800)+i*.617)%1;
        const x=Math.round(w*((i*.384+p*.13)%1)+Math.sin(i+time/1250)*12);
        const y=Math.round(h*(fall?p:1-p));
        const pulse=Math.sin(i+time/360);
        const r=1+(i%4===0);
        c.fillStyle=colors[zone]||'#ffeb90';
        c.globalAlpha=Math.sin(p*Math.PI)*(.69+.29*pulse);
        if(zone==='shrine'){
            c.fillRect(x,y,r*2,r);
            c.fillRect(x+Math.round(pulse*r),y+r,r,r);
        }else if(zone==='reef'){
            c.fillRect(x-r,y,r,2*r);
            c.fillRect(x,y-r,2*r,r);
            c.globalAlpha*=.4;
            c.fillRect(x+2*r,y,r,r*2);
            c.fillRect(x,y+2*r,2*r,r);
        }else{
            c.fillRect(x,y,r,r);
            if(pulse>.6 && i%3===0){
                c.fillRect(x-r,y,3*r,r);
                c.fillRect(x,y-r*2,r,r*5);
                c.fillStyle='#fff';
                c.fillRect(x,y,r,r);
            }
        }
    }
    const star=time%8700/950;
    if(amount && star<1 && (zone==='vale'||zone==='tower')){
        for(let i=0;i<35;i++){
            c.globalAlpha=Math.sin(Math.PI*star)*(1-i/35)*amount;
            c.fillStyle=i?'#c4b5ff':'white';
            c.fillRect(Math.round(w*(.68-star*.36)+i*2),Math.round(h*(.04+star*.23)-i),2,i?1:3);
        }
    }
    c.restore();
}

function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fff');
    g.addColorStop(.18,color);
    g.addColorStop(1,color+'00');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,2*r,2*r);
}

function diamond(c,x,y,size,color){
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(x,y-size);
    c.lineTo(x+size*.21,y-size*.22);
    c.lineTo(x+size*.76,y);
    c.lineTo(x+size*.21,y+size*.22);
    c.lineTo(x,y+size);
    c.lineTo(x-size*.21,y+size*.22);
    c.lineTo(x-size*.76,y);
    c.lineTo(x-size*.21,y-size*.22);
    c.fill();
}

function explosion(x,y,color,delay=0,power=1,summon=false){
    if(player.settings.low)return;
    const sparks=Array.from({length:Math.round(17*power*player.settings.density/100)},()=>[Math.random()*Math.PI*2,40+Math.random()*110,2+Math.random()*6]);
    enqueue(660,(c,t,h)=>{
        c.translate(x,h*y);
        c.globalAlpha=1-t;
        c.globalCompositeOperation='lighter';
        const travel=1-(1-t)**3;
        if(t<.5){
            glow(c,0,0,(1-2*t)*86*power,color);
            c.strokeStyle=color;
            c.lineWidth=4*(1-2*t);
            c.beginPath();
            c.arc(0,0,travel*80*power,0,Math.PI*2);
            c.stroke();
        }
        for(const [angle,r,size] of sparks){
            const d=travel*r*power;
            const dx=Math.cos(angle)*d,dy=Math.sin(angle)*d+65*t*t;
            if(size>5)diamond(c,dx,dy,size*(1-t)*1.8,color);
            else{
                c.strokeStyle=color;
                c.lineWidth=size*.7;
                c.beginPath();
                c.moveTo(dx,dy);
                c.lineTo(dx-Math.cos(angle)*24*(1-t),dy-Math.sin(angle)*24*(1-t));
                c.stroke();
            }
        }
    },delay,summon);
}

function floatText(label,x,y,color,delay,big=false){
    enqueue(820,(c,t,h)=>{
        c.translate(x,y*h-Math.sin(t*Math.PI*.5)*60);
        const scale=1+Math.sin(Math.min(t*4,1)*Math.PI)*.25;
        c.scale(scale,scale);
        c.globalAlpha=Math.min(1,4*(1-t));
        c.font='700 '+(big?46:35)+'px ArenaPixel, monospace';
        c.textAlign='center';
        c.lineWidth=6;
        c.strokeStyle='#16112f';
        c.lineJoin='round';
        c.strokeText(label,0,0);
        c.fillStyle=color;
        c.fillText(label,0,0);
    },delay);
}

function bolt(c,x,y,tx,ty,color,t){
    c.beginPath();
    c.moveTo(x,y);
    for(let i=1;i<15;i++){
        const sway=18*Math.sin(i*23+Math.floor(t*8)*7);
        c.lineTo(x+(tx-x)*i/15+sway,y+(ty-y)*i/15+sway);
    }
    c.lineTo(tx,ty);
    c.lineJoin='round';
    c.strokeStyle=color;
    c.shadowBlur=18;
    c.shadowColor=color;
    c.lineWidth=9;
    c.stroke();
    c.strokeStyle='white';
    c.lineWidth=3;
    c.stroke();
}

function missile(s,x,y,delay,power){
    enqueue(340,(c,t,h)=>{
        const tx=693,ty=h*.63;
        if(s.id==='storm'){
            c.globalAlpha=Math.sin(Math.PI*t);
            bolt(c,x,y*h,tx,ty,s.color,t);
            return;
        }
        c.globalCompositeOperation='lighter';
        const arc=s.id==='leaf'?110:s.id==='moon'?65:24;
        const px=u=>x+(tx-x)*u;
        const py=u=>(y*h+(ty-y*h)*u)-Math.sin(Math.PI*u)*arc;
        for(let i=0;i<13;i++){
            const u=Math.max(0,t-i*.018);
            c.globalAlpha=(1-i/13)*.7;
            const size=power*(15-i*.85);
            const v=py(u)+Math.sin(i*4+t*10)*i*.8;
            if(s.id==='leaf')diamond(c,px(u),v,size,s.color);
            else glow(c,px(u),v,size,s.color);
        }
        c.globalAlpha=1;
        c.translate(px(t),py(t));
        c.rotate(Math.atan2(py(t+.01)-py(t),px(t+.01)-px(t)));
        c.scale(power,power);
        c.shadowColor=s.color;
        c.shadowBlur=16;
        c.fillStyle=s.color;
        c.beginPath();
        if(s.id==='moon'){
            c.moveTo(-20,-49);
            c.quadraticCurveTo(50,0,-20,49);
            c.quadraticCurveTo(15,0,-20,-49);
        }else if(s.id==='frost'){
            c.moveTo(-32,-11);
            c.lineTo(28,0);
            c.lineTo(-32,11);
            c.lineTo(-45,0);
        }else if(s.id==='leaf'){
            c.ellipse(0,0,25,8,-.25,0,Math.PI*2);
        }else{
            c.arc(0,0,17,-1.43,1.43);
            c.lineTo(-48,0);
        }
        c.fill();
        if(s.id!=='moon')glow(c,0,0,14,'#fff4ca');
    },delay);
}

function fireSpell(s,damage,special,index=0,critical=false){
    if(!currentHall && byId('gacha-modal').style.display!=='flex' && canvasVisible){
        if(special)playEffect('spell-'+(s.hero || s.id),.34);
        else if(critical)playEffect('critical',.17,1.04);
        else playEffect('strike',.18,.96+index*.035);
    }
    const slot=byId('arena-squad-side').children[index];
    const x=(slot.offsetLeft+slot.offsetWidth/2)/Math.max(1,slot.parentNode.offsetWidth)*900;
    const y=(slot.offsetTop+slot.offsetHeight/2)/Math.max(1,slot.parentNode.offsetHeight);
    const target=byId('arena-enemy-side');
    const delay=player.settings.low?0:special?480:310;
    replayArenaAnimation(slot.firstElementChild,'attacking');
    if(!player.settings.low){
        if(special){
            captainEffect(s);
            if(s.hero?.startsWith('mythic_'))divineImpact(s);
            else if(s.hero)signatureImpact(s);
            floatText(tr(s.skill),440,.46,s.color,0,true);
        }
        for(let i=0;i<(special?3:1);i++){
            const fromSky=special && ['flame','storm','frost'].includes(s.id);
            missile(s,fromSky?430+i*150:x,fromSky?-.05:y+i*.05,special?130+i*65:0,special?1.65:1);
        }
        explosion(693,.63,s.color,delay,special?1.95:critical?1.4:1);
        if(critical||special)elementImpact(s,delay,special);
        if(special||critical){
            byId('arena-enemy-side').animate([{translate:'0'},{translate:'-4px 3px'},{translate:'5px -2px'},{translate:'-2px 1px'},{translate:'0'}],{duration:230,delay,id:'arena-motion'});
        }
        if(special && s.id==='leaf'){
            explosion(220,.66,s.color,60,1.2);
            floatText('+ HP',210,.48,s.color,90,true);
        }
    }
    const victim=target.firstElementChild;
    setTimeout(()=>replayArenaAnimation(victim,'hit'),delay);
    floatText((critical?'✦ ':'')+points(damage),690,.48,critical?'#ffe080':'#ffffff',delay,special||critical);
}

function counterEffect(amount,heavy,index,blocked){
    const victim=byId('arena-squad-side').children[index];
    const x=(victim.offsetLeft+victim.offsetWidth/2)/Math.max(1,victim.parentNode.offsetWidth)*900;
    const end=blocked?491:x;
    if(!player.settings.low){
        const mob=byId('arena-enemy-side').firstElementChild;
        setTimeout(()=>replayArenaAnimation(mob,'attacking'),335);
        enqueue(195,(c,t,h)=>{
            c.globalCompositeOperation='lighter';
            for(let i=0;i<6;i++){
                const u=Math.max(0,t-i*.055);
                const px=690+(end-690)*u,py=h*.62-30*Math.sin(u*Math.PI);
                c.globalAlpha=1-i/6;
                glow(c,px,py,heavy?33:15,heavy?'#ff513a':'#fe5198');
                if(!i)diamond(c,px,py,heavy?23:10,'#fff7bd');
            }
        },335);
        if(blocked)shieldImpact(heavy);
        else{
            if(heavy)explosion(x,.65,'#ff476b',530,1.5);
            setTimeout(()=>replayArenaAnimation(victim.firstElementChild,'hit'),530);
        }
    }
    floatText('−'+points(amount),x,.54,blocked?'#b3faff':'#ff98a5',player.settings.low?0:530,heavy&&!blocked);
}

function shieldImpact(heavy){
    const shield=document.querySelector('.aegis');
    shield.classList.add('blocking');
    clearTimeout(shield.release);
    shield.release=setTimeout(()=>shield.classList.remove('blocking'),880);
    shield.animate([
        {translate:'0 0',filter:'brightness(1)'},
        {translate:'-9% 0',filter:'brightness(2.8)',offset:.22},
        {translate:'4% 0',filter:'brightness(1.3)',offset:.55},
        {translate:'0 0',filter:'brightness(1)'}
    ],{duration:320,delay:530,id:'arena-motion'});
    const color=heavy?'#ffdb76':'#70faff';
    explosion(495,.62,color,530,heavy?1.2:.65);
    enqueue(440,(c,t,h)=>{
        c.translate(493,h*.62);
        c.globalCompositeOperation='lighter';
        c.globalAlpha=1-t*t;
        c.strokeStyle=color;
        c.lineWidth=(heavy?12:7)*(1-t);
        c.beginPath();
        c.arc(-65+t*42,0,86+45*t,-1.15,1.15);
        c.stroke();
        for(const sign of [-1,1]){
            const x=140*t,y=sign*130*t;
            glow(c,x,y,(1-t)*28,color);
            diamond(c,x,y,(1-t)*17,'#fff');
        }
    },530);
}

function captainEffect(s){
    if(player.settings.low)return;
    enqueue(720,(c,t,h)=>{
        c.translate(350,.72*h);
        c.scale(1,.37);
        c.rotate(t*2);
        c.globalAlpha=Math.sin(Math.PI*t);
        c.lineWidth=4;
        c.strokeStyle=s.color;
        c.shadowBlur=10;
        c.shadowColor=s.color;
        for(const r of [88,100]){
            c.beginPath();
            c.arc(0,0,r,0,Math.PI*2);
            c.stroke();
        }
        for(let i=0;i<8;i++){
            c.rotate(Math.PI/4);
            diamond(c,94,0,18,s.color);
        }
    });
}

let spoilsTimer;
function showSpoils(gear,reward){
    const el=byId('spoils');
    el.innerHTML=icon('coin')+' +'+compact(reward);
    if(gear){
        const img=new Image();
        img.src='assets/gears/'+gear.id+'.png';
        img.alt=localizedName(gear);
        img.style.borderColor=rarityColors[gear.rarity];
        el.append(img);
    }
    el.hidden=false;
    clearTimeout(spoilsTimer);
    spoilsTimer=setTimeout(()=>el.hidden=true,1600);
}

function winEffect(){
    explosion(690,.65,'#ffba45',385,1.15);
}

function celebrate(color){
    explosion(440,.58,color,0,1.7);
}

const sounds = Object.fromEntries(['tap','strike','critical','chime','reward','summon']
    .map(name=>[name,new Audio('assets/world/'+name+'.wav')]));
const musicTracks = new Map();
let currentMusic, musicFade;

function canPlayAudio(){
    return gameBooted && navigator.userActivation?.hasBeenActive && !gameSuspended &&
        !document.hidden && !paused && !isAdFreeze && !isSdkPaused;
}

function musicTheme(){
    const mode=activeRun()?.mode;
    if(places.includes(mode))return mode==='reef'?'dungeon':mode;
    return ['guild','heroes','goddess','armory','forge','odds'].includes(currentHall)?'guild':'campaign';
}

function stopMusic(){
    cancelAnimationFrame(musicFade);
    for(const track of musicTracks.values()){
        track.pause();
        track.volume=0;
    }
}

function syncMusic(){
    if(!gameBooted)return;
    const {music,musicVolume}=player.settings;
    if(!music || !musicVolume || !canPlayAudio())return stopMusic();
    const name=musicTheme();
    if(!musicTracks.has(name)){
        const track=new Audio('assets/world/'+name+'.mp3');
        track.loop=true;
        track.volume=0;
        musicTracks.set(name,track);
    }
    const next=musicTracks.get(name);
    const target=musicVolume/100;
    if(next===currentMusic && !next.paused && next.volume===target)return;
    currentMusic=next;
    if(next.paused)next.play().catch(()=>{});
    cancelAnimationFrame(musicFade);
    const fading=[...musicTracks.values()].filter(track=>track!==next && !track.paused);
    const initial=next.volume;
    const previous=fading.map(track=>track.volume);
    const start=performance.now();
    const duration=fading.length || !initial ? 900 : 100;
    function fade(now){
        const progress=Math.min(1,Math.max(0,(now-start)/duration));
        next.volume=initial*(1-progress)+target*progress;
        fading.forEach((track,i)=>{
            track.volume=previous[i]*(1-progress);
            if(progress===1)track.pause();
        });
        if(progress<1)musicFade=requestAnimationFrame(fade);
    }
    musicFade=requestAnimationFrame(fade);
}

function startMusic(){
    if(!currentMusic || currentMusic.paused)syncMusic();
}

function stopEffects(){
    Object.values(sounds).forEach(sound=>sound.pause());
}

function stopSounds(){
    stopEffects();
    stopMusic();
}

function playEffect(name,volume=.38,rate=1){
    if(!player.settings.sound || !player.settings.volume || !canPlayAudio())return;
    const sound=sounds[name] ??= new Audio('assets/world/'+name+'.wav');
    if(!sound.paused && sound.currentTime<(name==='tap'?.06:.22))return;
    sound.preservesPitch=false;
    sound.volume=volume*player.settings.volume/100;
    sound.playbackRate=rate;
    sound.currentTime=0;
    sound.play().catch(()=>{});
}

let revealTimer;
function endReveal(){
    clearTimeout(revealTimer);
    byId('spotlight').hidden=true;
    for(let i=visuals.length-1;i>=0;i--) if(visuals[i].summon) visuals.splice(i,1);
}

function revealSummons(items){
    endReveal();
    const featured=items[0];
    const rank=featured.stars||RARITY_RANK[featured.rarity]+1;
    const color=rarityColors[featured.stars||featured.rarity]||'#80caff';
    byId('gacha-modal').style.setProperty('--shine',color);
    playEffect('summon',.41,rank>=4?.96:1.12);
    if(player.settings.low)return;
    if(rank>=4 || items.length===1){
        byId('hero-face').innerHTML=featured.stars===5?face(featured):'';
        byId('summon-image').hidden=featured.stars===5;
        byId('summon-image').src='assets/'+(featured.stars?'characters/':'gears/')+featured.id+'.png';
        byId('summon-name').textContent=localizedName(featured);
        const badge=byId('summon-rank');
        badge.replaceChildren();
        if(featured.stars){
            for(let i=0;i<featured.stars;i++){
                const star=document.createElement('span');
                star.textContent='★';
                star.style.animationDelay=(180+i*90)+'ms';
                badge.append(star);
            }
        }else badge.textContent=tierLabel(featured.rarity);
        byId('summon-status').textContent=featured.stars?resultLabel(featured):'';
        const school=spellOf(featured);
        byId('summon-detail').textContent=featured.stars
            ? featured.result==='fragment'?'':tr(school.skill)+' · '+tr(school.note)
            : '+'+featured.bonus.toFixed(2)+' '+getGearLabel(featured.type);
        byId('spotlight').hidden=false;
        revealTimer=setTimeout(endReveal,rank>=5?3700:rank>=4?2450:1350);
        explosion(450,.45,color,140,1.6,true);
    }else{
        explosion(450,.44,color,0,.85,true);
    }
    enqueue(980,(c,t,h)=>{
        c.translate(450,h*.44);
        c.rotate(t*.5);
        c.globalAlpha=Math.sin(Math.PI*t)*.78;
        c.globalCompositeOperation='lighter';
        const stars=Math.round(28*player.settings.density/100);
        for(let i=0;i<stars;i++){
            c.rotate(Math.PI*2/stars);
            diamond(c,0,100+190*t,7+(i%3)*8,color);
        }
    },0,true);
}

function divineImpact(s){
    enqueue(930,(c,t,h)=>{
        c.translate(690,h*.62);
        const bloom=1-(1-t)**4;
        c.globalAlpha=Math.min(1,t*9)*(1-t**3);
        c.shadowColor=s.color;
        c.shadowBlur=9;
        if(s.id==='flame'){
            for(const side of [-1,1]){
                for(let i=0;i<8;i++){
                    c.save();
                    c.scale(side,1);
                    c.translate(12+i*16*bloom,-(i*i*1.55)*bloom+25);
                    c.rotate(.54+i*.07);
                    diamond(c,0,0,(56-i*2)*bloom,i%2?s.color:'#ffe491');
                    c.restore();
                }
            }
        }else if(s.id==='moon'){
            c.rotate(.76);
            c.fillStyle='#220d45';
            c.fillRect(-14*(1-t),-h*bloom,28*(1-t),h*2*bloom);
            for(let i=-5;i<=5;i++)diamond(c,0,i*28*bloom,22*(1-t),i%2?s.color:'#fff');
        }else{
            const n=s.id==='leaf'?5:12;
            c.rotate(s.id==='frost'?-t*1.6:t);
            c.strokeStyle=s.color;
            c.lineWidth=3;
            c.beginPath();
            c.arc(0,0,108*bloom,0,Math.PI*2);
            c.stroke();
            for(let i=0;i<n;i++){
                c.rotate(Math.PI*2/n);
                diamond(c,0,110*bloom,(n===5?34:i%3?10:20)*bloom,n===5?schools[i].color:s.color);
                if(s.id==='storm')diamond(c,0,160*bloom,12,'#fff4be');
                if(s.id==='frost' && i===0)c.fillRect(-3,-85*bloom,6,85*bloom);
            }
        }
        diamond(c,0,0,58*Math.sin(t*Math.PI),'#fff');
    },340);
}

function signatureImpact(s){
    enqueue(760,(c,t,h)=>{
        c.translate(690,h*.63);
        c.shadowColor=s.color;
        c.shadowBlur=13;
        c.globalAlpha=Math.min(1,t*7)*(1-t*t);
        const spread=1-(1-t)**4;
        if(s.hero==='esdeath'){
            c.rotate(t*.7);
            for(let i=0;i<6;i++){
                c.rotate(Math.PI/3);
                diamond(c,0,-75*spread,50*spread,'#abf5ff');
                c.strokeStyle='#fff';
                c.lineWidth=3;
                c.beginPath();
                c.moveTo(-21,-87*spread);
                c.lineTo(0,-55*spread);
                c.lineTo(21,-87*spread);
                c.stroke();
            }
        }else if(s.hero==='freya'){
            for(const side of [-1,1]){
                c.save();
                c.scale(side,1);
                for(let i=0;i<6;i++){
                    c.fillStyle=i%2?'#fff6c4':s.color;
                    c.beginPath();
                    c.moveTo(0,16);
                    c.quadraticCurveTo(60,8,(155-i*18)*spread,(-114+i*28)*spread);
                    c.quadraticCurveTo(65,52,0,16);
                    c.fill();
                }
                c.restore();
            }
            glow(c,0,0,74*spread,s.color);
        }else{
            const claws=s.hero==='tiamat';
            for(let i=-1;i<=1;i++){
                c.save();
                c.rotate(claws?.58:i*.88);
                if(claws)c.translate(i*43,0);
                c.scale(1,spread);
                c.fillStyle=s.color;
                c.beginPath();
                c.moveTo(-24,-148);
                c.quadraticCurveTo(32,-25,0,140);
                c.quadraticCurveTo(1,-24,-24,-148);
                c.fill();
                c.scale(.06,1);
                diamond(c,45,0,100,'#fff1ce');
                c.restore();
            }
        }
    },335);
}

function drawConstellation(c,time){
    const w=c.canvas.width,h=c.canvas.height;
    c.save();
    c.fillStyle=byId('gacha-modal').style.getPropertyValue('--shine');
    for(let i=0;i<56*player.settings.density/100;i++){
        const t=(time/(1800+200*(i%9))+i*.417)%1;
        const x=Math.round(w*(i%2?.83:.16)+Math.sin(i*12+t*3)*w*.124);
        const y=Math.round(h*(1-t));
        const r=i%5===0?3:1;
        c.globalAlpha=Math.sin(t*Math.PI)*(.65+.35*Math.sin(t*16));
        c.fillRect(x-r,y,2*r+1,1);
        c.fillRect(x,y-r*2,1,4*r+1);
    }
    c.restore();
}

function elementImpact(s,delay,special){
    const n=s.id==='moon'?3:s.id==='frost'?6:8;
    enqueue(470,(c,t,h)=>{
        c.translate(693,h*.63);
        const size=(special?1:.65)*(1-(1-t)**4);
        c.scale(size,size);
        c.globalCompositeOperation='lighter';
        c.globalAlpha=1-t*t;
        c.lineWidth=5*(1-t);
        c.strokeStyle=s.color;
        c.rotate(s.id==='leaf'?t:-.4);
        for(let i=0;i<n;i++){
            c.rotate(2*Math.PI/n);
            c.beginPath();
            if(s.id==='frost'){
                c.moveTo(0,5);c.lineTo(0,115);
                for(const sign of [-1,1]){c.moveTo(0,54);c.lineTo(sign*22,78)}
            }else if(s.id==='moon'){
                c.arc(0,0,90+i*12,t*2,2+t*2);
            }else if(s.id==='storm'){
                c.moveTo(0,20);c.lineTo(-20,62);c.lineTo(4,60);c.lineTo(-12,122);
            }else if(s.id==='leaf'){
                c.ellipse(0,65,17,51,.4,0,Math.PI*2);
            }else{
                c.moveTo(0,45);c.lineTo(-14,90);c.lineTo(0,129);c.lineTo(14,90);c.closePath();
            }
            c.stroke();
        }
    },delay);
}

function buttonEffect(event){
    const button=event.target.closest('button:enabled');
    if(!button || button.id==='spotlight')return;
    playEffect('tap',.27);
    if(player.settings.low)return;
    const reward=button.matches('.quest.ready,.daily-claimable,.medal .go,.tree-root .go,.task .go,.guild-step.next button,.guild-card button,.temper button');
    const count=Math.round((reward?14:5)*player.settings.density/100);
    if(!count)return;
    const prizes=reward?button.querySelectorAll('pixel-icon'):[];
    const box=button.getBoundingClientRect();
    const burst=document.createElement('div');
    burst.className='button-sparks';
    burst.setAttribute('aria-hidden','true');
    burst.style.left=(event.detail?event.clientX:box.left+box.width/2)+'px';
    burst.style.top=(event.detail?event.clientY:box.top+box.height/2)+'px';
    for(let i=0;i<count;i++){
        const fleck=document.createElement('i');
        const angle=Math.PI*(i+.5)/count;
        const reach=(reward?50:18)*(1+Math.random());
        if(prizes.length&&i%3===0)fleck.append(prizes[(i/3)%prizes.length].cloneNode());
        fleck.style.setProperty('--dx',Math.round(Math.cos(angle)*reach)+'px');
        fleck.style.setProperty('--dy',Math.round(-Math.sin(angle)*reach)+'px');
        burst.append(fleck);
    }
    document.body.append(burst);
    setTimeout(()=>burst.remove(),690);
}
