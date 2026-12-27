let storageAvailable = true;
const gameStorage = {
    getItem(key) {
        try { return localStorage.getItem(key); }
        catch { storageAvailable = false; return null; }
    },
    setItem(key, data) {
        try { localStorage.setItem(key, data); return true; }
        catch { storageAvailable = false; return false; }
    },
    removeItem(key) {
        try { localStorage.removeItem(key); }
        catch { storageAvailable = false; }
    }
};

const arenaHost = document.documentElement.dataset.arenaHost;
const SAVE_KEY = 'waifu_idle_save_v2' + (arenaHost ? '_test_' + arenaHost : '');
const BACKUP_KEY = SAVE_KEY + '_backup';
let lastLocalSave = null;
let recoveredProgress = false;
let freshStart = false;

const SAVE_VERSION = 3;
let unsupportedSave = false;
let profile = null;

function captureProgress() {
    if (activeRun()) activeRun().enemy = {...currentEnemy};
    player.encounter = campState.isActive || activeRun() ? null : {
        stage: player.battleStage, hp: currentEnemy.hp, turn: currentEnemy.turn, freeze: currentEnemy.freeze, guard: currentEnemy.guard, guardCD: currentEnemy.guardCD
    };
    player.pendingDrop = pendingDroppedGear;
    player.savedCampState = campState.isActive ? { timeLeft: campState.timeLeft, hasDroppedGear: campState.hasDroppedGear } : null;
    player.lastActiveAt = Date.now();
}

function decodeProgress(data) {
    try {
        const save = JSON.parse(data);
        if (!save || typeof save !== 'object' || Array.isArray(save)) return null;
        if (save.saveVersion > SAVE_VERSION) {
            unsupportedSave = true;
            return null;
        }
        if (![undefined, 2, SAVE_VERSION].includes(save.saveVersion)) return null;
        if (!('battleStage' in save || 'ownedCharacters' in save || 'gold' in save)) return null;
        for (const key of ['ownedCharacters', 'gearInventory']) {
            if (save[key] != null && (!Array.isArray(save[key]) ||
                save[key].some(item => typeof item?.id !== 'string'))) return null;
        }
        for (const key of ['settings','guild','journey','atlas','wishes','dailyReward','mythicCooldowns']) {
            if (save[key] != null && (typeof save[key] !== 'object' || Array.isArray(save[key]))) return null;
        }
        if (save.lineup && !Array.isArray(save.lineup)) return null;
        if (save.expedition && (!save.expedition.enemy || !save.expedition.campaign || !Array.isArray(save.expedition.rewards))) return null;
        delete save.__proto__;
        return save;
    } catch {
        return null;
    }
}

function migrateProgress(save) {
    const player = {...save, saveVersion:SAVE_VERSION};
    delete player._profile;
    delete player.purchases;
    delete player.entitlements;
    delete player.receipts;
    if (!player.gearInventory) player.gearInventory = [];
    if (!player.ownedCharacters) player.ownedCharacters = [];
    if (!player.mythicCooldowns) player.mythicCooldowns = { mythic_oneclick: 0, mythic_loot: 0, mythic_autoheal: 0 };
    player.gold = Number.isFinite(Number(player.gold)) ? Math.max(0, Number(player.gold)) : 1000;
    player.battleStage = Number.isSafeInteger(Number(player.battleStage)) ? Math.max(1, Number(player.battleStage)) : 1;
    if (player.bossWinStreak === undefined) player.bossWinStreak = 0;
    if (player.maxBossWinStreak === undefined) player.maxBossWinStreak = player.bossWinStreak;
    if (player.timeAlive === undefined) player.timeAlive = 0;
    if (player.totalTimeAlive === undefined) player.totalTimeAlive = 0;
    if (player.mythicTimer === undefined) player.mythicTimer = 0;
    if (player.goldBoostSec === undefined || isNaN(player.goldBoostSec)) player.goldBoostSec = 0;
    if (!player.settings) player.settings = { autoMythicAbilities: false };
    if (player.settings.autoMythicAbilities === undefined) player.settings.autoMythicAbilities = false;
    player.dailyReward = Object.assign({ lastClaimDay: '', streakDay: 0, powerDoubles: 0, timedExcludedHeroIds: [], featuredHeroId: '', featuredCycleKey: '' }, player.dailyReward || {});
    if (!Array.isArray(player.dailyReward.timedExcludedHeroIds)) player.dailyReward.timedExcludedHeroIds = [];
    if (!Number.isFinite(player.dailyReward.powerDoubles) || player.dailyReward.powerDoubles < 0) player.dailyReward.powerDoubles = 0;
    if (!Number.isFinite(player.lastActiveAt)) player.lastActiveAt = 0;

    return player;
}

async function readProgress() {
    const saved = gameStorage.getItem(SAVE_KEY);
    const primary = decodeProgress(saved);
    const backup = primary ? null : gameStorage.getItem(BACKUP_KEY);
    const local = primary || decodeProgress(backup);
    const remote = Bridge.hasCloudSave() ? decodeProgress(JSON.stringify(await Bridge.loadCloudData())) : null;
    if (unsupportedSave || (!remote && !local && (saved !== null || backup !== null))) return false;
    let selected = !remote || (local?.lastActiveAt || 0) > (remote.lastActiveAt || 0) ? local : remote;
    freshStart = !selected && storageAvailable;
    lastLocalSave = local && (primary ? saved : backup);
    recoveredProgress = !primary && !!local && selected === local;
    if (local && local.saveVersion !== SAVE_VERSION && !gameStorage.getItem(SAVE_KEY + '_legacy'))
        gameStorage.setItem(SAVE_KEY + '_legacy', lastLocalSave);
    profile = local?._profile || null;
    if (profile?.vk && selected === local && profilesEnabled) {
        try {
            const current = await newerProfile(selected);
            if (current) {
                const next = restoredSave(current,profile);
                const data = JSON.stringify(next);
                storeRestoredSave(data,lastLocalSave);
                lastLocalSave = data;
                selected = next;
                profile = next._profile;
            }
        } catch (error) {
            profileStatus = error.message || 'failed';
        }
        if (profile.dirty === false) syncedProgress = progressContent(selected);
    }
    player = migrateProgress({...player,...selected});
    return true;
}

function writeProgress() {
    const data = JSON.stringify(profile ? {...player,_profile:profile} : player);
    if (!gameStorage.setItem(SAVE_KEY, data)) return false;
    gameStorage.setItem(BACKUP_KEY, lastLocalSave || data);
    lastLocalSave = data;
    return true;
}

async function eraseProgress() {
    if (resettingProgress) return;
    resettingProgress = true;
    clearTimeout(cloudSaveTimer);
    if (profile && !await resetProfile()) {
        resettingProgress = false;
        showToast(say('Сброс не выполнен. Проверьте облачный профиль.', 'Reset failed. Check your cloud profile.'));
        return;
    }
    gameStorage.removeItem(SAVE_KEY);
    gameStorage.removeItem(BACKUP_KEY);
    gameStorage.removeItem(SAVE_KEY + '_legacy');
    gameStorage.removeItem(SAVE_KEY + '_before_restore');
    gameStorage.removeItem('waifu_idle_onboarding_seen');
    if (Bridge.hasCloudSave()) {
        await Promise.race([Bridge.clearCloudProgress().catch(console.warn), new Promise(resolve => setTimeout(resolve,5000))]);
    }
    location.reload();
}
