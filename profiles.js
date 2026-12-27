const androidProfiles = document.documentElement.dataset.profiles === 'android' && window.Capacitor?.getPlatform() === 'android';
const profilesEnabled = androidProfiles || document.documentElement.dataset.profiles === 'local';
const vkAvailable = !arenaHost && (androidProfiles || !!window.VKIDSDK);
let profileBusy = false;
let profileTimer;
let profileStatus = '';
let newerSave = false;
let syncedProgress;
let refreshingProfile = false;
let syncFinished;

function progressContent(save) {
    return JSON.stringify({...save,lastActiveAt:0,_profile:undefined});
}

function markProfileChanges() {
    if (profile?.vk && !profile.dirty && syncedProgress !== progressContent(player)) profile.dirty = true;
}

async function newerProfile(local=player) {
    if (!profilesEnabled || !profile?.vk || profile.resetId || newerSave || resettingProgress) return;
    const {session,revision} = profile;
    const current = await profileRequest('current',{session});
    if (profile.session !== session || current.revision <= revision || resettingProgress) return;
    const pending = profile.pending;
    if (pending && pending.session === session && pending.revision === revision &&
        current.lastRequest === pending.requestId && current.lastRevision === revision + 1) {
        syncedProgress = progressContent(pending.snapshot);
        profile.dirty = syncedProgress !== progressContent(local);
        profile.revision = current.lastRevision;
        delete profile.pending;
        if (gameBooted) persistProfile();
        if (current.revision === profile.revision) return;
    }
    if (gameBooted) markProfileChanges();
    if (!current.snapshot || profile.dirty !== false || profile.pending) {
        newerSave = true;
        profileStatus = 'conflict';
        return;
    }
    if (!decodeProgress(JSON.stringify(current.snapshot))) throw new Error('rejected');
    return {...current,session};
}

async function resumeProfile() {
    if (refreshingProfile || !profile?.vk || newerSave || resettingProgress) return;
    if (syncFinished) {
        refreshingProfile = true;
        await syncFinished;
        refreshingProfile = false;
    }
    if (profileBusy || newerSave || resettingProgress || document.hidden) return;
    clearTimeout(profileTimer);
    profileTimer = null;
    profileBusy = true;
    refreshingProfile = true;
    try {
        const current = await newerProfile();
        if (current) await installProfile(current,profile,true);
    } catch (error) {
        profileStatus = error.message || 'failed';
    } finally {
        refreshingProfile = false;
        profileBusy = false;
        renderProfile();
    }
}

function renderProfile() {
    if (!profilesEnabled) return;
    const panel = byId('profile-panel');
    panel.hidden = false;
    panel.querySelector('summary').textContent = arenaHost ? say('Тестовый профиль', 'Test profile') : say('Облачный профиль', 'Cloud profile');
    const messages = {
        verified: say('Вход подтверждён.', 'Sign-in verified.'),
        transferMissing: say('Проверьте код. Сначала войдите через VK ID и сохраните отряд на исходном устройстве.', 'Check the code. First sign in with VK ID and save your party on the original device.'),
        vkMissing: say('К этому VK ID ещё не привязан отряд.', 'No party linked to this VK ID yet.'),
        vkConflict: say('У отряда или VK ID уже есть другая привязка.', 'Party or VK ID already linked elsewhere.'),
        vkFailed: say('Вход через VK ID не завершён. Попробуйте снова.', 'VK ID sign-in incomplete. Try again.'),
        conflict: say('Сохранения различаются. Синхронизация приостановлена. Сравните отряды.', 'Saves differ. Cloud sync paused. Compare your parties.'),
        kept: say('Оставлен текущий отряд.', 'Current party kept.'),
        failed: androidProfiles ? say('Нет связи с сервером. Игра сохранена на устройстве.', 'Server unreachable. Saved on this device.') : say('Нет связи с сервером. Повторите позже.', 'Server unreachable. Retry later.'),
        invalid: say('Проверьте код восстановления.', 'Check your recovery code.'),
        storage: say('Недостаточно места для сохранения.', 'Storage unavailable.'),
        reset: say('Повторите сброс или загрузите профиль.', 'Retry reset or restore the profile.'),
        rejected: say('Сохранение не принято.', 'Save rejected.'),
        saved: say('Сохранено', 'Saved')
    };
    const account = profile?.vk ? say('Вы вошли через VK ID','Signed in with VK ID') :
        profile?.bound ? say('Вход по коду','Signed in by code') : say('Гость','Guest');
    const hint = arenaHost ? say('Отдельный тестовый отряд. Для переноса создайте резервный код.', 'Separate test party. Create a recovery code to transfer it.') : profile?.vk || profile?.bound ? say('Прогресс сохраняется автоматически.','Progress saves automatically.') :
        say('Войдите, чтобы сохранить отряд или продолжить игру с другого устройства.', 'Sign in to save your party or continue from another device.');
    panel.querySelector('p').textContent = profileBusy ? say('Подождите…','Please wait…') :
        account + ' · ' + (messages[profileStatus] || hint);
    byId('vk-actions').hidden = !vkAvailable || !!profile?.vk || newerSave;
    byId('vk-login').textContent = say('Войти через VK ID','Sign in with VK ID');
    byId('profile-tools').hidden = !profile && vkAvailable;
    byId('profile-sync').textContent = newerSave ? say('Сравнить сохранения','Compare saves') : say('Сохранить сейчас','Save now');
    const canReauth = vkAvailable && profile?.vk && !newerSave;
    byId('profile-recovery').querySelector('summary').textContent = canReauth ?
        say('Управление входом','Sign-in options') : say('Резервный код','Recovery code');
    byId('vk-reauth-row').hidden = !canReauth;
    byId('vk-reauth').textContent = say('Повторить вход через VK ID','Sign in again with VK ID');
    byId('profile-bind').textContent = say('Создать резервный код','Create recovery code');
    byId('profile-create-code').hidden = !!profile?.code || newerSave;
    byId('profile-secret').hidden = !profile?.code;
    byId('profile-secret').querySelector('span').textContent = say('Нажмите на код, чтобы скопировать. Храните его в тайне.','Tap to copy your sign-in code. Keep it private.');
    const secret = byId('profile-secret').querySelector('input');
    secret.value = profile?.code || '';
    secret.type = 'password';
    secret.autocomplete = 'off';
    secret.onclick = async () => {
        secret.select();
        try {
            await navigator.clipboard.writeText(secret.value);
            showToast(say('Код скопирован','Code copied'));
        } catch {
            secret.type = 'text';
            secret.select();
        }
    };
    secret.onblur = () => secret.type = 'password';
    const transfer = byId('web-transfer');
    transfer.hidden = !vkAvailable || newerSave;
    transfer.querySelector('p').textContent = androidProfiles ? say('Для переноса введите выше резервный код из браузера и подтвердите вход через VK ID.', 'To transfer your party, enter the browser recovery code above and confirm with VK ID.') :
        say('Введите выше резервный код из игры на Android и подтвердите вход через VK ID. Код нужен только при первой привязке.', 'Enter your Android recovery code above and confirm with VK ID. You only need the code once.');
    transfer.querySelector('button').textContent = androidProfiles ? say('Перенести из браузера', 'Transfer from browser') : say('Перенести с Android', 'Transfer from Android');
    byId('profile-key').placeholder = say('Код входа','Sign-in code');
    byId('profile-restore').textContent = say('Загрузить','Restore');
    panel.querySelectorAll('button').forEach(button => button.disabled = profileBusy);
}

function newSecret() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2,'0')).join('');
}

async function androidRequest(path, data) {
    const base = arenaHost ? 'https://' + arenaHost : 'http://127.0.0.1:3000';
    const headers = {'Content-Type':'application/json'};
    if (arenaHost) headers['X-Arena-Test'] = document.documentElement.dataset.testKey;
    const result = await window.Capacitor.nativePromise('CapacitorHttp','request',{
        method:'POST',url:base+'/api/'+path,data,
        headers,connectTimeout:4000,readTimeout:9000,disableRedirects:true
    }).catch(() => {throw new Error('failed');});
    return {ok:result.status===200,status:result.status,json:()=>result.data};
}

async function profileRequest(path, body) {
    const response = androidProfiles ? await androidRequest(path,body) : await fetch('/api/' + path, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(body), keepalive:path==='save' && document.hidden, signal:AbortSignal.timeout(path==='current'?3500:8000)
    }).catch(() => { throw new Error('failed'); });
    if (!response.ok && path.startsWith('vk/')) {
        throw new Error(({404:'vkMissing',409:'vkConflict'})[response.status] || 'vkFailed');
    }
    if (!response.ok) throw new Error(({409:'conflict',401:'invalid',400:'rejected'})[response.status] || 'failed');
    return response.json();
}

function persistProfile() {
    if (!writeProgress()) throw new Error('storage');
}

async function sendSnapshot(snapshot) {
    const {session, revision} = profile;
    profile.pending ??= {session, revision, requestId:newSecret(), snapshot};
    persistProfile();
    let result;
    try {
        result = await profileRequest('save', profile.pending);
    } catch (error) {
        if (error.message === 'rejected') {
            delete profile.pending;
            profile.dirty = true;
            if (revision > 0) newerSave = true;
            persistProfile();
        }
        throw error;
    }
    syncedProgress = progressContent(profile.pending.snapshot);
    profile.dirty = syncedProgress !== progressContent(player);
    profile.revision = result.revision;
    delete profile.pending;
    persistProfile();
}

async function authorizeVK(session, transferCode) {
    if (!vkAvailable) throw new Error('vkFailed');
    const {ticket, preview, ...options} = await profileRequest('vk/start', {session,transferCode,platform:androidProfiles?'android':'web'});
    if (transferCode) {
        if (!preview) throw new Error('transferMissing');
        const question = [
            say('На устройстве — этап ', 'On device — stage ') + player.battleStage + say(', героинь — ', ', heroes — ') + player.ownedCharacters.length,
            (androidProfiles ? say('Браузер — этап ', 'Browser — stage ') : say('Android — этап ', 'Android — stage ')) + preview.stage + say(', героинь — ', ', heroes — ') + preview.heroes,
            say('Привязать этот отряд к VK ID здесь и заменить им текущий? Дальше для входа хватит VK ID.', 'Link this party to VK ID here and replace the current party? Next time, just sign in with VK ID.')
        ].join('\n');
        if (!await customConfirm(question, say('Продолжить', 'Continue'))) throw new Error('kept');
    }
    if (androidProfiles) {
        const {state,code,device_id} = await window.Capacitor.nativePromise('ArenaAuth','login',options)
            .catch(()=>{throw new Error('vkFailed');});
        if (state !== options.state || !code || !device_id) throw new Error('vkFailed');
        return profileRequest('vk/finish',{ticket,state,code,device_id});
    }
    const sdk = window.VKIDSDK;
    sdk.Config.init({...options, mode:sdk.ConfigAuthMode.InNewWindow, responseMode:sdk.ConfigResponseMode.Callback});
    const response = await sdk.Auth.login().catch(() => { throw new Error('vkFailed'); });
    const {state,code,device_id} = response;
    if (state !== options.state || !code || !device_id) throw new Error('vkFailed');
    return profileRequest('vk/finish',{ticket,state,code,device_id});
}

async function restoreProfile() {
    const code = byId('profile-key').value.trim() || profile?.code;
    if (!/^[0-9a-f]{64}$/.test(code)) throw new Error('invalid');
    return installProfile(await profileRequest('restore',{code}),{bound:true,code});
}

function isStarterGuest() {
    return !profile?.vk && !profile?.bound && !profile?.code && !newerSave &&
        player.battleStage <= (freshStart ? 3 : 1) && player.journey.best <= (freshStart ? 2 : 0) &&
        !player.journey.pulls && !player.journey.skills && !player.journey.completed &&
        !player.dailyReward.lastClaimDay && !player.gearInventory.length && !player.pendingDrop &&
        !player.atlas.upgrades && !player.atlas.raids && !activeRun() &&
        player.ownedCharacters.length === 3 && player.ownedCharacters.every(hero =>
            ['rose','lily','aria'].includes(hero.id) && hero.count === 1);
}

async function installProfile({session,revision,snapshot,elapsed}, credentials, confirmed=false) {
    if (snapshot && !decodeProgress(JSON.stringify(snapshot))) throw new Error('rejected');
    const describe = save => save ? say('этап ','stage ') + save.battleStage + say(', героинь — ', ', heroes — ') + save.ownedCharacters.length : say('прогресс сброшен','progress reset');
    const question = [
        say('На устройстве — ', 'On device — ') + describe(player),
        say('В облаке — ', 'In cloud — ') + describe(snapshot),
        say('Заменить текущий отряд облачным сохранением?', 'Replace your current party with the cloud save?')
    ].join('\n');
    const autoRestore = credentials.vk && snapshot && isStarterGuest();
    if (!confirmed && !autoRestore && !await customConfirm(question, say('Загрузить','Restore'))) {
        profileStatus = newerSave ? 'conflict' : 'kept';
        return;
    }
    const next = restoredSave({session,revision,snapshot,elapsed},credentials);
    const data = JSON.stringify(next);
    captureProgress();
    storeRestoredSave(data,JSON.stringify({...player,_profile:profile}));
    resettingProgress = true;
    location.reload();
}

function restoredSave({session,revision,snapshot,elapsed}, credentials) {
    const next = snapshot || {gold:1000};
    next.lastActiveAt = snapshot ? Date.now() - Math.max(0,elapsed)*1000 : 0;
    next._profile = {...credentials,session,revision,dirty:false};
    return next;
}

function storeRestoredSave(data,previous) {
    if (!gameStorage.setItem(SAVE_KEY+'_before_restore',previous) ||
        !gameStorage.setItem(SAVE_KEY,data)) throw new Error('storage');
    gameStorage.setItem(BACKUP_KEY,data);
}

async function profileAction(action) {
    if (!profilesEnabled || profileBusy || resettingProgress) return;
    clearTimeout(profileTimer);
    profileTimer = null;
    profileBusy = true;
    let finishSync;
    if (action === 'sync') syncFinished = new Promise(resolve => {finishSync = resolve;});
    renderProfile();
    try {
        if (action === 'sync' && newerSave) {
            const {session,vk,bound,code} = profile;
            const current = await profileRequest('current',{session});
            return await installProfile({...current,session},{vk,bound,code});
        }
        if (action === 'web-transfer' && vkAvailable && !newerSave) {
            const code = byId('profile-key').value.trim();
            if (!/^[0-9a-f]{64}$/.test(code)) throw new Error('invalid');
            const result = await authorizeVK(undefined, code);
            if (!result.session || !result.snapshot) throw new Error('transferMissing');
            return await installProfile(result,{vk:true,bound:true,code},true);
        }
        if (action === 'vk-reauth' && vkAvailable && profile?.vk && !newerSave) {
            const result = await authorizeVK(profile.session);
            if (!result.linked) throw new Error('vkConflict');
            const current = await newerProfile();
            if (current) return await installProfile(current,profile,true);
            if (!newerSave) profileStatus = 'verified';
            return;
        }
        if (action === 'vk-login' && profile?.vk) return;
        if (action === 'restore') return await restoreProfile();
        profile ??= await profileRequest('guest',{});
        if (profile.resetId) throw new Error('reset');
        if (profile.pending) await sendSnapshot(profile.pending.snapshot);
        captureProgress();
        await sendSnapshot(structuredClone(player));
        if (gameSuspended && profile.dirty && profile.vk) {
            captureProgress();
            await sendSnapshot(structuredClone(player));
        }
        if (action === 'vk-login') {
            const result = await authorizeVK(profile.session);
            if (!result.linked) return await installProfile(result,{vk:true});
            profile.vk = true;
            markProfileChanges();
            persistProfile();
        }
        if (action === 'bind') {
            profile.code ??= newSecret();
            persistProfile();
            await profileRequest('bind',{session:profile.session,code:profile.code});
            profile.bound = true;
            persistProfile();
        }
        profileStatus = 'saved';
    } catch (error) {
        if (error.message === 'conflict') newerSave = true;
        profileStatus = action === 'web-transfer' && error.message === 'vkMissing' ? 'transferMissing' : error.message || 'failed';
    } finally {
        profileBusy = false;
        if (finishSync) {
            syncFinished = null;
            finishSync();
        }
        renderProfile();
    }
}

function scheduleProfileSync() {
    if (!profilesEnabled || !profile || profile.resetId || profileBusy || newerSave) return;
    if (profile.vk && profile.dirty === false && !profile.pending) return;
    if ((gameSuspended || document.hidden) && (androidProfiles || profile.vk)) {
        clearTimeout(profileTimer);
        profileTimer = null;
        return profileAction('sync');
    }
    if (profileTimer) return;
    profileTimer = setTimeout(() => profileAction('sync'), 5000);
}

async function resetProfile() {
    if (!profilesEnabled || profileBusy) return false;
    clearTimeout(profileTimer);
    profileTimer = null;
    try {
        if (profile.pending) await sendSnapshot(profile.pending.snapshot);
        profile.resetId ??= newSecret();
        persistProfile();
        await profileRequest('save', {
            session:profile.session, revision:profile.revision, requestId:profile.resetId, snapshot:null
        });
        return true;
    } catch (error) {
        if (error.message === 'conflict') newerSave = true;
        profileStatus = error.message || 'failed';
        renderProfile();
        return false;
    }
}
