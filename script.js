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

let currentLang = gameStorage.getItem('waifu_idle_lang') || 'ru';

const I18N = {
    ru: {
        wiki_title: "Справочник", wiki_tab_heroes: "Героини", wiki_tab_gear: "Снаряжение",
        stat_gold: "Монеты", stat_bm: "Общая БМ Отряда", stat_tokens: "Жетоны", stat_unique: "Собрано Тян",
        btn_wiki: "Справочник", btn_fullscreen: "Полный экран", btn_settings: "Настройки",
        squad_title: "Тактический статус отряда",
        lbl_win_streak: "Побед подряд:", lbl_max_streak: "Рекорд серии:",
        lbl_time_alive: "Живут без смертей:", lbl_total_time: "Общее время жизни:",
        mythic_title: "Обитель богинь", mythic_auto: "Автоприменение активных способностей",
        mythic_shop_title: "Лавка реликвий · максимальный бонус",
        mythic_buy_atk: "Меч Бездны (120 000 монет)", mythic_buy_hp: "Щит Этернала (120 000 монет)", mythic_buy_gold: "Рог Изобилия (120 000 монет)",
        mythic_squad: "Мифический отряд",
        banner_title: "Молитва Прекрасных Воительниц",
        banner_subtitle: "Выберите цель призыва. Соберите сильнейший отряд для покорения подземелий.",
        btn_summon_x1: "Призыв x1", btn_summon_x10: "Призыв x10",
        rarity_common: "Обычный", rarity_rare: "Редкий", rarity_epic: "Эпический", rarity_legendary: "Легендарный", rarity_mythic: "Мифический",
        daily_open: "Ежедневный бонус", daily_title: "Дары семи дней", daily_subtitle: "Возвращайтесь каждый день за новым даром", daily_subtitle_ready: "Нажмите на подсвеченную награду, чтобы забрать её", daily_day: "День {n}",
        daily_prev: "Предыдущие награды", daily_next: "Следующие награды", daily_scroll_hint: "Листайте, чтобы увидеть все семь наград",
        daily_reward_1: "1 000 монет", daily_reward_2: "Мифический артефакт", daily_reward_3: "Мифический герой", daily_reward_3_fallback: "25 000 монет", daily_reward_tokens: "15 жетонов гильдии", daily_reward_7: "2 кометы",
        daily_claim: "Забрать награду", daily_claimed: "Получено сегодня", daily_hint_ready: "Награда ждёт вас!", daily_hint_wait: "Следующая награда завтра", daily_locked: "Откроется после 3-го этапа",
        daily_toast_coins: "Ежедневный дар: +1 000 монет!", daily_toast_artifact: "Ежедневный дар: {name}!", daily_toast_hero: "Ежедневный дар: мифический герой {name}!", daily_toast_tokens: "Ежедневный дар: +15 жетонов гильдии!", daily_toast_power: "Получено 2 кометы!", daily_toast_duplicate: "Все мифические герои уже собраны: +25 000 монет!",
        offline_toast: "Караван за {time} принёс {coins} монет!", unique: "УНИКАЛЬНЫЙ", max_rank: "МАКС", btn_max: "МАКС",
        reforge_title: "Перековка реликвий",
        reforge_c: "3 обычные", reforge_r: "3 редкие", reforge_e: "3 эпические",
        reforge_ad_btn: "Бонусная перековка (реклама)",
        warehouse_free: "Свободные реликвии",
        inv_title: "Все героини", inv_subtitle: "Откройте карточку, чтобы выбрать реликвию.",
        btn_equip_all: "Экипировать весь отряд",
        btn_accept: "Принять",
        overflow_title: "Склад заполнен",
        overflow_subtitle: "Продайте или перекуйте свободные реликвии той же редкости. Надетые и защищённые предметы здесь скрыты.",
        overflow_sell: "Продать трофей", overflow_claim: "Забрать трофей",
        overflow_manage: "Как забрать трофей",
        settings_title: "Настройки", settings_lang_title: "Язык", settings_lang_desc: "Переключить язык интерфейса игры.",
        settings_reset_title: "Сброс прогресса",
        settings_reset_desc: "Полностью удаляет всех героинь, снаряжение, монеты и прогресс по этажам. Действие необратимо.",
        settings_reset_btn: "Полный сброс прогресса", btn_close: "Закрыть",
        settings_tutorial_title: "Обучение", settings_tutorial_desc: "Показать вступительное обучение ещё раз.",
        settings_tutorial_btn: "Показать обучение",
        ad_freeze_title: "Показ рекламы...", ad_freeze_sub: "Игра возобновится сразу после закрытия рекламного блока",
        ad_warning_title: "Реклама через: {n}",
        gold_per_sec: "сек", stage_word: "ЭТАП", rest_word: "ОТДЫХ",
        gacha_result_title: "Призыв · ×{n}", forge_result_title: "Кузня · ×{n}",
        no_gear_empty: "Пусто", none_gear_option: "Без реликвии",
        btn_ability_ready: "Использовать способность", btn_ability_cd: "Перезарядка: {n}с",
        btn_ability_ad_now: "Активировать сейчас (реклама)",
        btn_equip_rec: "Экипировать рекомендуемое",
        squad_count: "В строю: {n} тян", squad_bm: "Общая БМ: {n}",
        atk_per_sec: "АТК/с", enemy_bm: "БМ Врага: {n}",
        camp_status: "Время стоянки: {n} сек", camp_info: "Зона отдыха. Здоровье отряда зафиксировано на 100%. Идет поиск вещей...",
        battle_info: "Атака отряда: {atk} АТК/сек | Сила монстра: {matk} АТК/сек | +{gold} монеты/с",
        mythic_timer: "До встречи · {m} мин {s} сек",
        mythic_speedup_ad_btn: "Ускорить приход на 1 минуту (реклама)",
        gold_boost_ad_btn: "Золото/сек x2 за рекламу", gold_boost_active: "Золото/сек x2: {m} мин {s} сек",
        ad_summon_btn: "Призыв за рекламу ({n})",
        toast_not_enough_gold: "Недостаточно монет для призыва!",
        toast_gear_sold: "Реликвия продана за +{price} монет!",
        toast_gear_looted: "Выбит трофей: {name} (+{bonus} {label})!",
        toast_gear_added_inv: "Предмет добавлен в арсенал (+{bonus} {label})!",
        toast_gear_sold_immediate: "Новый трофей сразу продан за +{price} монет!",
        toast_old_gear_sold: "Старая реликвия продана за +{price} монет!",
        toast_reforge_evo: "Успешная эволюция! Получена редкость {tier}!",
        toast_reforge_done: "Перековка завершена. Получена редкость {tier}",
        toast_reforge_evo2: "Великолепный исход! Реликвия эволюционировала в {tier}!",
        toast_reforge_done2: "Перековка завершена. Получен предмет редкости {tier}",
        toast_reforge_bulk: "Массовая перековка {tier}: {n}x, эволюций в след. редкость: {evo}",
        toast_max_breakthrough: "Максимальный уровень прорыва!",
        toast_copy_bought: "Успешно куплена копия персонажа! Прогресс: x{n}",
        toast_no_gear_available: "Нет доступного снаряжения для экипировки",
        toast_equipped: "Экипировано: {name}",
        toast_equipped_all: "Рекомендованное снаряжение экипировано всему отряду!",
        toast_mythic_hero: "В отряд снизошла МИФИЧЕСКАЯ богиня: {name}!",
        toast_mythic_all_collected: "Все мифические богини собраны! Выдано утешение: +3,000 монет!",
        toast_mythic_reserved: "Герой третьего дня ждёт награды: +3 000 монет вместо выдачи по таймеру!",
        toast_mythic_artifact: "Абсолютный резонанс! Найден МИФИЧЕСКИЙ артефакт: {name}!",
        toast_no_camp_kill: "Нельзя истреблять костры!",
        toast_annihilate: "Пространство разорвано! Враг моментально аннигилирован!",
        toast_loot_luck: "Удача улыбнулась: выдан предмет {name}!",
        toast_not_enough_gold_shop: "Недостаточно монет! Лавка требует 120 000 монет.",
        toast_shop_bought: "Куплено из лавки Вельзевул: {name}!",
        toast_defeat: "Отряд повержен! Серия побед обнулена. Отступление на 1 этап назад.",
        toast_boss_win: "БОСС побежден! Серия побед подряд: {n}",
        toast_win: "Враг повержен! Серия побед подряд: {n}",
        toast_campfire_gear: "Костер согрел: найдена экипировка {name} (+{bonus} {label})!",
        toast_phoenix: "Феникс восстал из пепла! ХП отряда полностью восстановлено!",
        toast_ad_reward: "Реклама просмотрена! Начислен бонусный призыв: x{n}!",
        toast_ad_unavailable: "Реклама сейчас недоступна, попробуйте позже.",
        toast_ad_reforge: "Реклама просмотрена! Получена бонусная реликвия: {name}",
        toast_ad_gold_boost: "Реклама просмотрена! Золото/сек x2 на {m} мин!",
        toast_ad_mythic_speedup: "Реклама просмотрена! Приход мифической сущности ускорен на {m} мин!",
        toast_ad_mythic_cd_reset: "Реклама просмотрена! Способность снова готова к использованию!",
        confirm_reset1: "Вы уверены? Это НАВСЕГДА удалит весь прогресс: героинь, снаряжение, монеты, жетоны и этаж. Отменить будет нельзя.",
        confirm_reset2: "Точно-точно? Это последнее предупреждение - прогресс будет стёрт безвозвратно.",
        confirm_title: "Подтверждение", confirm_yes: "Сбросить", confirm_no: "Отмена",
        alert_warehouse_full_rarity: "Склад этой редкости всё ещё полон!",
        alert_forge_full: "Ваша оружейная для редкости {tier} забита! Максимум: {n} шт.",
        alert_need3_reforge: "Нужны 3 свободные реликвии без защиты · {tier}",
        alert_mythic_full: "Оружейная мификов переполнена!",
        wiki_rank: "Ранг", wiki_mythic_rank: "МИФИЧЕСКИЙ РАНГ",
        wiki_owned: "Копии {n}/10", wiki_owned_mythic: "Получена", wiki_locked: "Закрыта",
        wiki_base_stats: "Базовые (1 копия): АТК {atk} | ХП {hp} | ЗОЛ +{gold}/с",
        wiki_base_stats_m: "Базовые: АТК {atk} | ХП {hp} | ЗОЛ +{gold}/с",
        wiki_effect: "Эффект: {desc}",
        wiki_best_mythic: "Лучший мифик-артефакт: {name} ({label}, +{pct}% к итогу) — {reason}",
        wiki_copy_stats: "Статы по количеству копий", wiki_copies: "Копий",
        wiki_10th_copy_note: "на 10 копии срабатывает \"{desc}\"",
        wiki_rank_suffix: "Ранг", wiki_mythic_rank: "МИФИЧЕСКИЙ РАНГ",
        wiki_status_obtained: "Получена", wiki_status_unlocked: "Копии {n}/10", wiki_status_locked: "Закрыта",
        wiki_base_stats: "Базовые{copy}:", wiki_one_copy: " (1 копия)",
        wiki_effect_label: "Эффект:",
        wiki_best_mythic_gear: "Лучший мифик-артефакт:", wiki_to_total: "к итогу",
        wiki_reason_gold_synergy: "синергия с золотой пассивкой", wiki_reason_atk_synergy: "синергия с атакующей пассивкой", wiki_reason_strongest_side: "сильнейшая сторона героини",
        wiki_fixed_bonus: "плюс фикс. +{pct}% к итоговому стату персонажа",
        wiki_bonus_range: "Диапазон бонуса: от {min} до {max}",
        wiki_range: "Диапазон бонуса: от {min} до {max} {label}{pct}",
        reason_gold_synergy: "синергия с золотой пассивкой", reason_atk_synergy: "синергия с атакующей пассивкой", reason_best_stat: "сильнейшая сторона героини",
        mythic_active_annihilate: "Аннигиляция Врага", mythic_active_loot: "Призыв Сокровища",
        gear_picker_label: "Снаряжение", stage_prefix: "ЭТАП 1",
        health_point: "ХП",
        onboarding_skip: "Пропустить", onboarding_next: "Далее", onboarding_prev: "Назад", onboarding_start: "Начать игру!",
        onb_1_title: "Трать золото на призыв",
        onb_2_title: "Команда автоматически сражается с монстрами",
        onb_3_title: "Улучшайте команду",
        onb_3_b1: "Получайте снаряжение и экипируйте им персонажей",
        onb_3_b2: "Выбивайте дубли персонажей через призыв",
        onb_4_title: "Всё в игре имеет редкость",
        onb_4_b1: "Перековывайте снаряжение в более высокую редкость",
        onb_4_b2: "Более редкие персонажи сильнее",
        onb_5_title: "Разблокируй мифическую редкость",
        onb_5_b1: "Мифические богини имеют лучшие способности!",
        onb_5_b2: "Мифические артефакты усиливают в разы лучше!"
    },
    en: {
        wiki_title: "Codex", wiki_tab_heroes: "Heroines", wiki_tab_gear: "Gear",
        stat_gold: "Coins", stat_bm: "Total Squad CP", stat_tokens: "Tokens", stat_unique: "Heroines Collected",
        btn_wiki: "Codex", btn_fullscreen: "Fullscreen", btn_settings: "Settings",
        squad_title: "Squad Tactical Status",
        lbl_win_streak: "Wins in a row:", lbl_max_streak: "Best streak:",
        lbl_time_alive: "Alive without deaths:", lbl_total_time: "Total time alive:",
        mythic_title: "Hall of Mythic Goddesses", mythic_auto: "Auto-use active abilities",
        mythic_shop_title: "Relic shop · maximum bonus",
        mythic_buy_atk: "Blade of the Abyss (120,000 coins)", mythic_buy_hp: "Aegis of the Eternal (120,000 coins)", mythic_buy_gold: "Horn of Plenty (120,000 coins)",
        mythic_squad: "Mythic Squad",
        banner_title: "Prayer of the Beautiful Warriors",
        banner_subtitle: "Pick your summon target. Gather the strongest squad to conquer the dungeons.",
        btn_summon_x1: "Summon x1", btn_summon_x10: "Summon x10",
        rarity_common: "Common", rarity_rare: "Rare", rarity_epic: "Epic", rarity_legendary: "Legendary", rarity_mythic: "Mythic",
        daily_open: "Daily reward", daily_title: "Seven Days of Gifts", daily_subtitle: "Come back each day for a new gift", daily_subtitle_ready: "Tap the highlighted reward to claim it", daily_day: "Day {n}",
        daily_prev: "Previous rewards", daily_next: "Next rewards", daily_scroll_hint: "Scroll to see all seven rewards",
        daily_reward_1: "1,000 coins", daily_reward_2: "Mythic artifact", daily_reward_3: "Mythic hero", daily_reward_3_fallback: "25,000 coins", daily_reward_tokens: "15 guild tokens", daily_reward_7: "2 comets",
        daily_claim: "Claim reward", daily_claimed: "Claimed today", daily_hint_ready: "Your reward is ready!", daily_hint_wait: "Next reward tomorrow", daily_locked: "Unlocks after stage 3",
        daily_toast_coins: "Daily gift: +1,000 coins!", daily_toast_artifact: "Daily gift: {name}!", daily_toast_hero: "Daily gift: mythic hero {name}!", daily_toast_tokens: "Daily gift: +15 guild tokens!", daily_toast_power: "Received 2 comets!", daily_toast_duplicate: "All mythic heroes are already collected: +25,000 coins!",
        offline_toast: "Caravan haul ({time}) · {coins} coins!", unique: "UNIQUE", max_rank: "MAX", btn_max: "MAX",
        reforge_title: "Reforge relics",
        reforge_c: "Combine 3x Common", reforge_r: "Combine 3x Rare", reforge_e: "Combine 3x Epic",
        reforge_ad_btn: "Bonus reforge (ad)",
        warehouse_free: "Stored relics",
        inv_title: "All heroes", inv_subtitle: "Expand a card to equip a relic.",
        btn_equip_all: "Equip entire party",
        btn_accept: "Accept",
        overflow_title: "Armory is full!",
        overflow_subtitle: "Sell or combine spare relics of the same rarity. Equipped and locked items are hidden.",
        overflow_sell: "Sell this trophy", overflow_claim: "Claim trophy",
        overflow_manage: "How to keep your trophy",
        settings_title: "Settings", settings_lang_title: "Language", settings_lang_desc: "Switch the game's interface language.",
        settings_reset_title: "Reset Progress",
        settings_reset_desc: "Permanently deletes all heroines, gear, coins and floor progress. This cannot be undone.",
        settings_reset_btn: "Full progress reset", btn_close: "Close",
        settings_tutorial_title: "Tutorial", settings_tutorial_desc: "Show the intro tutorial again.",
        settings_tutorial_btn: "Show tutorial",
        ad_freeze_title: "Showing ad...", ad_freeze_sub: "The game will resume right after the ad closes",
        ad_warning_title: "Ad in: {n}",
        gold_per_sec: "sec", stage_word: "STAGE", rest_word: "REST",
        gacha_result_title: "Summons · ×{n}", forge_result_title: "Forge · ×{n}",
        no_gear_empty: "Empty", none_gear_option: "No relic",
        btn_ability_ready: "Use ability", btn_ability_cd: "Cooldown: {n}s",
        btn_ability_ad_now: "Activate now (ad)",
        btn_equip_rec: "Equip recommended",
        squad_count: "In formation: {n}", squad_bm: "Total power: {n}",
        atk_per_sec: "ATK/s", enemy_bm: "Enemy power: {n}",
        camp_status: "Camp time: {n} sec", camp_info: "Resting zone. Squad HP locked at 100%. Searching for loot...",
        battle_info: "Squad attack: {atk} ATK/sec | Monster power: {matk} ATK/sec | +{gold} coins/s",
        mythic_timer: "Next encounter · {m} min {s} sec",
        mythic_speedup_ad_btn: "Speed up by 1 minute (ad)",
        gold_boost_ad_btn: "Gold/sec x2 for ad", gold_boost_active: "Gold/sec x2: {m} min {s} sec",
        ad_summon_btn: "Ad summon ({n})",
        toast_not_enough_gold: "Not enough coins to summon!",
        toast_gear_sold: "Relic sold for +{price} coins!",
        toast_gear_looted: "Trophy dropped: {name} (+{bonus} {label})!",
        toast_gear_added_inv: "Item added to armory (+{bonus} {label})!",
        toast_gear_sold_immediate: "New trophy sold instantly for +{price} coins!",
        toast_old_gear_sold: "Old relic sold for +{price} coins!",
        toast_reforge_evo: "Successful evolution! Got tier {tier}!",
        toast_reforge_done: "Reforge complete. Got tier {tier}",
        toast_reforge_evo2: "Splendid outcome! Relic evolved into {tier}!",
        toast_reforge_done2: "Reforge complete. Got a {tier} item",
        toast_reforge_bulk: "Bulk reforge {tier}: {n}x, evolutions to next tier: {evo}",
        toast_max_breakthrough: "Maximum breakthrough level reached!",
        toast_copy_bought: "Copy purchased successfully! Progress: x{n}",
        toast_no_gear_available: "No available gear to equip",
        toast_equipped: "Equipped: {name}",
        toast_equipped_all: "Recommended gear equipped to the whole squad!",
        toast_mythic_hero: "A MYTHIC goddess has joined the squad: {name}!",
        toast_mythic_all_collected: "All mythic goddesses collected! Consolation reward: +3,000 coins!",
        toast_mythic_reserved: "The day 3 hero is reserved: +3,000 coins instead of a timed hero!",
        toast_mythic_artifact: "Absolute resonance! Found a MYTHIC artifact: {name}!",
        toast_no_camp_kill: "You can't destroy campfires!",
        toast_annihilate: "Space itself tears open! The enemy is instantly annihilated!",
        toast_loot_luck: "Luck smiled upon you: received {name}!",
        toast_not_enough_gold_shop: "Not enough credits! The shop requires 120,000 coins.",
        toast_shop_bought: "Bought from Beelzebub's shop: {name}!",
        toast_defeat: "Squad defeated! Win streak reset. Retreating 1 stage back.",
        toast_boss_win: "BOSS defeated! Win streak: {n}",
        toast_win: "Enemy defeated! Win streak: {n}",
        toast_campfire_gear: "The campfire warmed you: found gear {name} (+{bonus} {label})!",
        toast_phoenix: "The Phoenix rose from the ashes! Squad HP fully restored!",
        toast_ad_reward: "Ad watched! Bonus summon x{n} granted!",
        toast_ad_unavailable: "Ad is unavailable right now, please try again later.",
        toast_ad_reforge: "Ad watched! Bonus relic granted: {name}",
        toast_ad_gold_boost: "Ad watched! Gold/sec x2 for {m} min!",
        toast_ad_mythic_speedup: "Ad watched! Mythic arrival sped up by {m} min!",
        toast_ad_mythic_cd_reset: "Ad watched! Ability is ready to use again!",
        confirm_reset1: "Are you sure? This will PERMANENTLY delete all progress: heroines, gear, coins, tokens and floor. This cannot be undone.",
        confirm_reset2: "Absolutely sure? This is the final warning - progress will be erased permanently.",
        confirm_title: "Confirmation", confirm_yes: "Reset", confirm_no: "Cancel",
        alert_warehouse_full_rarity: "This rarity's storage is still full!",
        alert_forge_full: "Your armory for rarity {tier} is full! Maximum: {n} pcs.",
        alert_need3_reforge: "Reforging requires 3 spare, unlocked {tier} relics.",
        alert_mythic_full: "The mythic armory is full!",
        wiki_rank: "Rank", wiki_mythic_rank: "MYTHIC RANK",
        wiki_owned: "Copies {n}/10", wiki_owned_mythic: "Obtained", wiki_locked: "Locked",
        wiki_base_stats: "Base (1 copy): ATK {atk} | HP {hp} | COINS +{gold}/s",
        wiki_base_stats_m: "Base: ATK {atk} | HP {hp} | COINS +{gold}/s",
        wiki_effect: "Effect: {desc}",
        wiki_best_mythic: "Best mythic artifact: {name} ({label}, +{pct}% total) — {reason}",
        wiki_copy_stats: "Stats by copy count", wiki_copies: "Copies",
        wiki_10th_copy_note: "the 10th copy triggers \"{desc}\"",
        wiki_rank_suffix: "Rank", wiki_mythic_rank: "MYTHIC RANK",
        wiki_status_obtained: "Obtained", wiki_status_unlocked: "Copies {n}/10", wiki_status_locked: "Locked",
        wiki_base_stats: "Base{copy}:", wiki_one_copy: " (1 copy)",
        wiki_effect_label: "Effect:",
        wiki_best_mythic_gear: "Best mythic artifact:", wiki_to_total: "to total",
        wiki_reason_gold_synergy: "synergy with gold passive", wiki_reason_atk_synergy: "synergy with ATK passive", wiki_reason_strongest_side: "heroine's strongest stat",
        wiki_fixed_bonus: "plus a fixed +{pct}% to the character's final stat",
        wiki_bonus_range: "Bonus range: from {min} to {max}",
        wiki_range: "Bonus range: from {min} to {max} {label}{pct}",
        reason_gold_synergy: "synergy with gold passive", reason_atk_synergy: "synergy with attack passive", reason_best_stat: "heroine's strongest stat",
        mythic_active_annihilate: "Annihilate Enemy", mythic_active_loot: "Summon Treasure",
        gear_picker_label: "Gear", stage_prefix: "STAGE 1",
        health_point: "HP",
        onboarding_skip: "Skip", onboarding_next: "Next", onboarding_prev: "Back", onboarding_start: "Start playing!",
        onb_1_title: "Spend gold to summon",
        onb_2_title: "Your squad fights monsters automatically",
        onb_3_title: "Upgrade your squad",
        onb_3_b1: "Get gear and equip your heroines with it",
        onb_3_b2: "Pull duplicate heroines through summoning",
        onb_4_title: "Everything has a rarity tier",
        onb_4_b1: "Reforge gear into a higher rarity",
        onb_4_b2: "Rarer heroines are stronger",
        onb_5_title: "Unlock Mythic rarity",
        onb_5_b1: "Mythic goddesses have the best abilities!",
        onb_5_b2: "Mythic artifacts boost your stats far more!"
    }
};

function t(key, params) {
    let str = (I18N[currentLang] && I18N[currentLang][key]) || I18N.ru[key] || key;
    if (params) {
        Object.keys(params).forEach(p => { str = str.replace(`{${p}}`, params[p]); });
    }
    return str;
}

function applyStaticTranslations() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });
    const langBtn = document.getElementById('btn-lang-toggle');
    if (langBtn) langBtn.textContent = currentLang === 'ru' ? 'English' : 'Русский';
    document.documentElement.lang = currentLang;
}

function setLanguage(lang, opts) {
    opts = opts || {};
    currentLang = lang;
    gameStorage.setItem('waifu_idle_lang', lang);
    if (opts.manual) {
        gameStorage.setItem('waifu_idle_lang_manual', '1');
    }
    applyStaticTranslations();
    if (!gameBooted) return;
    refreshEnemyNameLocalization();
    renderInventory();
    updateUI();
    if (document.getElementById('wiki-drawer').classList.contains('open')) {
        switchWikiTab(currentWikiTab);
    }
    localizeAdventure();
    const onboardingModal = document.getElementById('onboarding-modal');
    if (onboardingModal && onboardingModal.style.display === 'flex') {
        renderOnboardingSlide();
    }
    if (document.getElementById('daily-modal').style.display === 'flex') renderDailyRewards();
}

function toggleLanguage() {
    setLanguage(currentLang === 'ru' ? 'en' : 'ru', { manual: true });
}

const NAME_EN = {
    lily: "Apprentice Mage Lily", aria: "Forest Archer Aria", mia: "Beastgirl Mia", nina: "Nun Nina", saya: "Ninja Saya",
    rose: "Swordswoman Rose", kira: "Pathfinder Kira", rem: "Maid Rem", rin: "Trickster Fox Rin", noelle: "Knight Noelle",
    claudia: "Paladin Claudia", elena: "Inquisitor Elena", lucy: "Necromancer Lucy", asuna: "Storm Swordswoman Asuna", morgana: "Shadow Witch Morgana",
    valkyrie: "Dragon Rider Valkyrie", selina: "Fire Archmage Selina", aquella: "Ocean Priestess Aquella", yolanda: "Iron Maiden Yolanda",
    freya: "Warrior Queen Freya", kaneka: "Shadow Blade Kaneka", esdeath: "Ice General Esdeath", tiamat: "Chaos Dragon Tiamat",
    mythic_oneclick: "Void Blade Shin", mythic_loot: "Goddess of Fortune Luxia", mythic_autoheal: "Immortal Phoenix Rias",
    mythic_shop_bag: "Spatial Beelzebub", mythic_cdr_buff: "Keeper of Time Chronos",
    gear_c1: "Novice's Steel Sword", gear_c2: "Trainee's Sturdy Shield", gear_c3: "Old Lucky Coin",
    gear_r1: "Runic Sword of Power", gear_r2: "Amulet of the Living Soul", gear_r3: "Merchant's Purse",
    gear_e1: "Bow of the Starfall Rift", gear_e2: "Titan's Dense Mantle", gear_e3: "Midas' Golden Crown",
    gear_l1: "Holy Excalibur", gear_l2: "Heart of the Progenitor", gear_l3: "Cup of Infinite Wealth",
    gear_m1: "Claymore of Primordial Chaos", gear_m2: "Aegis of Absolute Immortality", gear_m3: "Universal Horn of Plenty"
};

const PASSIVE_DESC_EN = {
    valkyrie: "×2 personal ATK", selina: "+10% to all gold in the world", aquella: "+15% to passive gold", yolanda: "+10% to squad ATK",
    freya: "+12% to squad ATK", kaneka: "+18% to squad ATK", esdeath: "+25% gold from all sources", tiamat: "+25% to squad ATK",
    mythic_oneclick: "Active: One-shot a monster (CD 5 min)", mythic_loot: "Active: Guaranteed 4★+ gear (CD 5 min)",
    mythic_autoheal: "Auto-heals squad to 100% at <10% HP (CD 10 min)", mythic_shop_bag: "Mythic artifact shop, x5 backpack",
    mythic_cdr_buff: "-10% mythic CD, +10% stats for other ranks"
};

const MAX_UPGRADE_PASSIVES_EN = {
    1: "Breakthrough I: +20% to stats", 2: "Breakthrough II: +30% to stats", 3: "Breakthrough III: +40% to stats",
    4: "Breakthrough IV: +50% to stats", 5: "Breakthrough V: +60% to stats"
};

function localizedName(obj) {
    if (!obj || !obj.id) return obj ? obj.name : '';
    const canonical = CHARACTER_BY_ID[obj.id];
    const name = canonical ? canonical.name : obj.name;
    if (currentLang === 'en' && NAME_EN[obj.id]) return NAME_EN[obj.id];
    return name;
}

function localizedPassiveDesc(char) {
    if (!char) return '';
    if (currentLang === 'en' && char.id && PASSIVE_DESC_EN[char.id]) return PASSIVE_DESC_EN[char.id];
    const canonical = char.id ? CHARACTER_BY_ID[char.id] : null;
    return canonical ? canonical.passiveDesc : char.passiveDesc;
}

function localizedBreakthroughDesc(stars) {
    if (currentLang === 'en') return MAX_UPGRADE_PASSIVES_EN[stars];
    return MAX_UPGRADE_PASSIVES[stars].desc;
}

const TIER_LABEL = {
    common: { ru: "ОБЫЧНЫЙ", en: "COMMON" },
    rare: { ru: "РЕДКИЙ", en: "RARE" },
    epic: { ru: "ЭПИЧЕСКИЙ", en: "EPIC" },
    legendary: { ru: "ЛЕГЕНДАРНЫЙ", en: "LEGENDARY" },
    mythic: { ru: "МИФИЧЕСКИЙ", en: "MYTHIC" }
};

function tierLabel(tier) {
    const key = (tier || '').toLowerCase();
    if (TIER_LABEL[key]) return TIER_LABEL[key][currentLang === 'en' ? 'en' : 'ru'];
    return (tier || '').toUpperCase();
}

const MONSTER_PREFIXES_EN = ["Wild", "Cursed", "Cave", "Bloodied", "Elite", "Infernal", "Ancient"];
const MONSTER_TYPES_EN = ["Slime", "Goblin", "Orc Raider", "Skeleton Warrior", "Harpy", "Stone Golem", "Chimera", "Abyss Dragon"];
const CHARACTER_DATABASE = {
    1: [
        { id: "lily", name: "Маг-Ученица Лили", stars: 1, baseAtk: 0.05, baseHp: 0.20, baseGold: 0.02 },
        { id: "aria", name: "Лучник Леса Ария", stars: 1, baseAtk: 0.06, baseHp: 0.16, baseGold: 0.02 },
        { id: "mia", name: "Зверодевочка Мия", stars: 1, baseAtk: 0.04, baseHp: 0.24, baseGold: 0.03 },
        { id: "nina", name: "Монахиня Нина", stars: 1, baseAtk: 0.02, baseHp: 0.30, baseGold: 0.04 },
        { id: "saya", name: "Ниндзя Сая", stars: 1, baseAtk: 0.08, baseHp: 0.12, baseGold: 0.01 }
    ],
    2: [
        { id: "rose", name: "Мечница Роза", stars: 2, baseAtk: 0.12, baseHp: 0.48, baseGold: 0.10 },
        { id: "kira", name: "Следопыт Кира", stars: 2, baseAtk: 0.15, baseHp: 0.40, baseGold: 0.08 },
        { id: "rem", name: "Горничная Рем", stars: 2, baseAtk: 0.16, baseHp: 0.36, baseGold: 0.05 },
        { id: "rin", name: "Лиса-Плутовка Рин", stars: 2, baseAtk: 0.10, baseHp: 0.55, baseGold: 0.15 },
        { id: "noelle", name: "Рыцарь Ноэль", stars: 2, baseAtk: 0.07, baseHp: 0.70, baseGold: 0.04 }
    ],
    3: [
        { id: "claudia", name: "Паладин Клодия", stars: 3, baseAtk: 0.45, baseHp: 1.55, baseGold: 0.40 },
        { id: "elena", name: "Инквизитор Елена", stars: 3, baseAtk: 0.55, baseHp: 1.25, baseGold: 0.30 },
        { id: "lucy", name: "Некромантка Люси", stars: 3, baseAtk: 0.35, baseHp: 1.75, baseGold: 0.55 },
        { id: "asuna", name: "Грозовая Мечница Асуна", stars: 3, baseAtk: 0.65, baseHp: 1.05, baseGold: 0.25 },
        { id: "morgana", name: "Ведьма Тени Моргана", stars: 3, baseAtk: 0.30, baseHp: 2.00, baseGold: 0.70 }
    ],
    4: [
        { id: "valkyrie", name: "Наездница Драконов", stars: 4, baseAtk: 1.40, baseHp: 6.10, baseGold: 2.0, passive: "double_bm", passiveDesc: "×2 личная АТК" },
        { id: "selina", name: "Архимаг Огня Селина", stars: 4, baseAtk: 2.10, baseHp: 4.40, baseGold: 1.5, passive: "gold_fever", passiveDesc: "+10% ко всему золоту мира" },
        { id: "aquella", name: "Жрица Океана Аквелла", stars: 4, baseAtk: 0.95, baseHp: 7.50, baseGold: 3.0, passive: "ocean_wealth", passiveDesc: "+15% к пассивному золоту" },
        { id: "yolanda", name: "Железная Дева Иоланда", stars: 4, baseAtk: 1.10, baseHp: 8.00, baseGold: 1.0, passive: "fortress", passiveDesc: "+10% к АТК всего отряда" }
    ],
    5: [
        { id: "freya", name: "Королева Воинов Фрейя", stars: 5, baseAtk: 3.80, baseHp: 22.00, baseGold: 10.0, passive: "god_blessing", passiveDesc: "+12% к АТК всего отряда" },
        { id: "kaneka", name: "Теневой Клинок Канека", stars: 5, baseAtk: 5.20, baseHp: 18.00, baseGold: 8.0, passive: "overdrive", passiveDesc: "+18% к АТК всего отряда" },
        { id: "esdeath", name: "Генерал Льда Эсдес", stars: 5, baseAtk: 4.10, baseHp: 26.00, baseGold: 15.0, passive: "imperial_tax", passiveDesc: "+25% к золоту из всех источников" },
        { id: "tiamat", name: "Дракон Хаоса Тиамат", stars: 5, baseAtk: 6.50, baseHp: 31.00, baseGold: 6.0, passive: "dragon_rage", passiveDesc: "+25% к АТК всего отряда" }
    ]
};

const MYTHIC_HEROES_POOL = [
    { id: "mythic_oneclick", name: "Пустотная Клинок Син", stars: 6, baseAtk: 15.0, baseHp: 80.0, baseGold: 50.0, passive: "m_active", passiveDesc: "Активка: Ваншот моба (КД 5 мин)" },
    { id: "mythic_loot", name: "Богиня Фортуны Люксия", stars: 6, baseAtk: 12.0, baseHp: 90.0, baseGold: 60.0, passive: "m_active", passiveDesc: "Активка: Гарантирован снаряжение 4★+ (КД 5 мин)" },
    { id: "mythic_autoheal", name: "Бессмертная Феникс Риас", stars: 6, baseAtk: 10.0, baseHp: 150.0, baseGold: 40.0, passive: "m_auto", passiveDesc: "Авто-хилл отряда на 100% при <10% ХП (КД 10 мин)" },
    { id: "mythic_shop_bag", name: "Пространственная Вельзевул", stars: 6, baseAtk: 14.0, baseHp: 70.0, baseGold: 100.0, passive: "m_shop", passiveDesc: "Лавка мификов артефактов, рюкзак х5" },
    { id: "mythic_cdr_buff", name: "Хранительница Времени Кронос", stars: 6, baseAtk: 18.0, baseHp: 100.0, baseGold: 50.0, passive: "m_buff", passiveDesc: "-10% КД мификов, +10% статы остальных рангов" }
];

// Live-data lookup by character id. Saved roster entries (player.ownedCharacters)
// store a SNAPSHOT of the character object taken at pull time (see pullCharacter /
// the mythic pity push). If we ever edit a character's name/description later
// (e.g. this emoji cleanup), old save data still carries the stale snapshot
// forever unless the player fully resets. localizedName()/localizedPassiveDesc()
// use this map to always resolve display text from the CURRENT database instead
// of trusting whatever was frozen into the save, so a stale save can never show
// an old removed emoji again.
const CHARACTER_BY_ID = {};
Object.keys(CHARACTER_DATABASE).forEach(rarity => {
    CHARACTER_DATABASE[rarity].forEach(c => { CHARACTER_BY_ID[c.id] = c; });
});
MYTHIC_HEROES_POOL.forEach(c => { CHARACTER_BY_ID[c.id] = c; });

const MAX_UPGRADE_PASSIVES = {
    1: { desc: "Прорыв I: +20% к статам", mult: 0.20 },
    2: { desc: "Прорыв II: +30% к статам", mult: 0.30 },
    3: { desc: "Прорыв III: +40% к статам", mult: 0.40 },
    4: { desc: "Прорыв IV: +50% к статам", mult: 0.50 },
    5: { desc: "Прорыв V: +60% к статам", mult: 0.60 }
};

const GEAR_POOLS = {
    common: [
        { id: "gear_c1", name: "Стальной Меч Новичка", type: "atk", minBonus: 0.02, maxBonus: 0.06 },
        { id: "gear_c2", name: "Крепкий Щит Стажёра", type: "hp", minBonus: 0.05, maxBonus: 0.15 },
        { id: "gear_c3", name: "Старая Монета Удачи", type: "gold", minBonus: 0.01, maxBonus: 0.03 }
    ],
    rare: [
        { id: "gear_r1", name: "Рунический Меч Власти", type: "atk", minBonus: 0.08, maxBonus: 0.20 },
        { id: "gear_r2", name: "Амулет Живой Души", type: "hp", minBonus: 0.20, maxBonus: 0.50 },
        { id: "gear_r3", name: "Кошель Торговца", type: "gold", minBonus: 0.04, maxBonus: 0.10 }
    ],
    epic: [
        { id: "gear_e1", name: "Лук Звездного Разлома", type: "atk", minBonus: 0.40, maxBonus: 1.10 },
        { id: "gear_e2", name: "Плотная Мантия Титана", type: "hp", minBonus: 1.00, maxBonus: 2.80 },
        { id: "gear_e3", name: "Золотая Корона Мидаса", type: "gold", minBonus: 0.20, maxBonus: 0.60 }
    ],
    legendary: [
        { id: "gear_l1", name: "Святой Экскалибур", type: "atk", minBonus: 2.20, maxBonus: 5.50 },
        { id: "gear_l2", name: "Сердце Прародителя", type: "hp", minBonus: 5.00, maxBonus: 14.00 },
        { id: "gear_l3", name: "Кубок Бесконечного Богатства", type: "gold", minBonus: 1.00, maxBonus: 3.00 }
    ],
    mythic: [
        { id: "gear_m1", name: "Клеймор Первородного Хаоса", type: "atk", minBonus: 12.0, maxBonus: 28.0, pct: 25 },
        { id: "gear_m2", name: "Эгида Абсолютного Бессмертия", type: "hp", minBonus: 30.0, maxBonus: 75.0, pct: 30 },
        { id: "gear_m3", name: "Рог Изобилия Вселенной", type: "gold", minBonus: 6.0, maxBonus: 15.0, pct: 20 }
    ]
};

const TOTAL_CHARACTERS_COUNT = Object.values(CHARACTER_DATABASE).flat().length + MYTHIC_HEROES_POOL.length;

const TOKEN_MAP = { 1: 'common', 2: 'common', 3: 'rare', 4: 'epic', 5: 'legendary' };
const CHAR_TOKEN_COST = { 1: 15, 2: 30, 3: 45, 4: 80, 5: 100 };

const DROP_RATES = { 5: 0.6, 4: 5.4, 3: 15, 2: 39, 1: 40 };
const GEAR_SELL_PRICES = { common: 100, rare: 180, epic: 320, legendary: 650, mythic: 2500 };

const rarityColors = { 
    1: '#99a3c6', 2: '#55d997', 3: '#58b3ff', 4: '#c379ff', 5: '#ffc058', 6: '#ff3366',
    'common': '#4caf50', 'rare': '#2196f3', 'epic': '#e040fb', 'legendary': '#ff8f00', 'mythic': '#ff3366'
};

function getGearLabel(type) {
    if (type === 'atk') return currentLang === 'en' ? 'ATK' : 'АТК';
    if (type === 'hp') return currentLang === 'en' ? 'HP' : 'ХП';
    if (type === 'gold') return currentLang === 'en' ? 'GOLD' : 'ЗОЛ';
    return '';
}

function getPortraitInitial(name) {
    if (!name) return '?';
    return name.trim().charAt(0).toUpperCase();
}

function buildCharPortraitHTML(char, sizeClass) {
    const initial = getPortraitInitial(localizedName(char));
    return `
        <div class="char-portrait ${sizeClass || ''}">
            <div class="portrait-fallback">${initial}</div>
            <img class="portrait-img" src="assets/characters/${char.id}.png" alt=""
                 onload="this.previousElementSibling.style.display='none';"
                 onerror="this.style.display='none';">
        </div>
    `;
}

function buildCharCardHTML(char, currentCharAtk, currentCharHp, currentCharGold, passiveHTML, isMax, countText) {
    const starsStr = char.stars === 6 ? icon("crown") : "★".repeat(char.stars);
    const portraitInitial = getPortraitInitial(localizedName(char));
    const currentlyEquipped = player.gearInventory.find(g => g.equippedTo === char.id);

    const buyBtnHTML = isMax || char.stars === 6 ? '' : copyButton(char);

    const candidates = expandedCharIds.has(char.id) ? player.gearInventory.filter(g => g.equippedTo === null || g.equippedTo === char.id) : [];
    const sortedGear = sortGearForPicker(candidates);
    let pickerHTML = `
        <div class="gear-picker-label">${t('gear_picker_label')}</div>
        <div class="gear-picker-list">
            <div class="gear-picker-item none-option ${!currentlyEquipped ? 'equipped' : ''}" onclick="changeEquipmentFromPicker('${char.id}','none')">${t('none_gear_option')}</div>
    `;
    sortedGear.forEach(gear => {
        const isEq = gear.equippedTo === char.id;
        const pctTag = gear.pct ? ` (+${gear.pct}%)` : '';
        pickerHTML += `
            <div class="gear-picker-item ${isEq ? 'equipped' : ''}" style="border-left-color:${rarityColors[gear.rarity]}" onclick="changeEquipmentFromPicker('${char.id}','${gear.instanceId}')">
                ${buildGearPortraitHTML(gear, 'gear-portrait-sm')}
                <span class="gpi-text">[${tierLabel(gear.rarity)}] ${relicName(gear)} (+${gear.bonus.toFixed(2)} ${getGearLabel(gear.type)}${pctTag})</span>
                ${isEq ? '<span class="gpi-check">✓</span>' : ''}
            </div>
        `;
    });
    pickerHTML += `</div>`;

    let mythicAbilityHTML = '';
    if (char.passive === 'm_active') {
        const cd = player.mythicCooldowns[char.id] || 0;
        mythicAbilityHTML = `
            <button class="btn-mythic-ability-card" data-hero-id="${char.id}" ${cd > 0 ? 'disabled' : ''} onclick="useMythicAbilityManual('${char.id}')">
                ${cd > 0 ? t('btn_ability_cd', { n: cd }) : t('btn_ability_ready')}
            </button>
            <button class="btn-mythic-ability-ad" data-hero-id-ad="${char.id}" style="display:${cd > 0 ? 'block' : 'none'}" onclick="watchAdToUseMythicAbilityNow('${char.id}')">${t('btn_ability_ad_now')}</button>
            <div class="mythic-ability-desc">${localizedPassiveDesc(char)}</div>
        `;
    }

    return `
        <div class="char-portrait-full">
            <div class="char-stars-badge" style="color:${rarityColors[char.stars]}">${starsStr}</div>
            <div class="char-count" ${isMax ? 'style="background:#ff8f00;"' : ''}>${countText}</div>
            ${char.stars===5 ? face(char) : ''}
            <div class="portrait-fallback">${portraitInitial}</div>
            <img class="portrait-img" src="assets/characters/${char.id}.png" alt=""
                 onload="this.previousElementSibling.style.display='none';"
                 onerror="this.style.display='none';">
            <div class="char-portrait-namebar">
                <div class="char-portrait-name"><span class="hero-element" style="color:${schoolOf(char).color}">${icon(schoolOf(char).id)} ${tr(schoolOf(char).name)}</span>${localizedName(char)}</div>
                <button class="char-expand-btn" onclick="toggleCharExpand('${char.id}')" title="${currentLang === 'en' ? 'Details' : 'Подробнее'}">▼</button>
            </div>
        </div>
        <button class="lead-btn" onclick="rosterAction('${char.id}')" style="color:${schoolOf(char).color}">${icon(schoolOf(char).id)} ${rosterLabel(char.id)}</button>
        <div class="char-card-details">
            <b>${tr(spellOf(char).skill)} · ${tr(spellOf(char).note)}</b>
            <div class="char-stat-row">
                <span class="char-income">${currentCharAtk.toFixed(2)} ${currentLang === 'en' ? 'ATK' : 'АТК'}</span>
                <span class="char-hp-stat">${currentCharHp.toFixed(2)} ${currentLang === 'en' ? 'HP' : 'ХП'}</span>
            </div>
            <div class="char-stat-row"><span class="char-gold-income">+${currentCharGold.toFixed(2)} ${currentLang === 'en' ? 'GOLD/s' : 'ЗОЛ/с'}</span></div>
            ${passiveHTML}
            ${mythicAbilityHTML}
            <button class="btn-equip-recommended" onclick="equipRecommendedGear('${char.id}')">${t('btn_equip_rec')}</button>
            ${pickerHTML}
            ${buyBtnHTML}
        </div>
    `;
}

function buildGearPortraitHTML(gearLike, sizeClass) {
    const initial = getPortraitInitial(localizedName(gearLike));
    return `
        <div class="gear-portrait ${sizeClass || ''}">
            <div class="portrait-fallback">${initial}</div>
            <img class="portrait-img" src="assets/gears/${gearLike.id}.png" alt=""
                 onload="this.previousElementSibling.style.display='none';"
                 onerror="this.style.display='none';">
        </div>
    `;
}

const ARENA_MAX_SPRITES = 5;
const ARENA_LEAVE_MS = 300;
const ARENA_WIPE_STAGGER_MS = 110;

function buildArenaSpriteHTML(entity, extraClass) {
    const fallbackGlyph = getPortraitInitial(entity.isCharacter ? localizedName(entity) : (entity.name || '?'));
    let imgSrc = null;
    if (entity.isCharacter && entity.id) imgSrc = `assets/characters/${entity.id}.png`;
    else if (entity.spriteId) imgSrc = `assets/mobs/${entity.spriteId}.png`;

    return `
        <div class="arena-sprite ${extraClass || ''}" data-entity-id="${entity.id || entity.spriteId || ''}">
            <div class="portrait-fallback">${icon(entity.isCharacter?'heroes':'skull') || fallbackGlyph}</div>
            ${imgSrc ? `<img class="portrait-img" src="${imgSrc}" alt=""
                 onload="this.previousElementSibling.style.display='none';"
                 onerror="this.style.display='none';">` : ''}
        </div>
    `;
}

function pickArenaSquadSubset() {
    return combatParty();
}

let arenaSlotState = [];

function ensureArenaSlots() {
    const side = document.getElementById('arena-squad-side');
    if (!side) return null;
    if (side.children.length !== ARENA_MAX_SPRITES) {
        side.innerHTML = '';
        arenaSlotState = [];
        for (let i = 0; i < ARENA_MAX_SPRITES; i++) {
            const slot = document.createElement('div');
            slot.className = 'arena-slot';
            side.appendChild(slot);
            arenaSlotState.push({ id: null, removeTimeout: null, addTimeout: null });
        }
    }
    return side;
}

function renderArenaSquadSide() {
    const side = ensureArenaSlots();
    if (!side) return;

    const subset = pickArenaSquadSubset();
    const slots = Array.from(side.children);

    slots.forEach((slot, i) => {
        const newChar = subset[i] || null;
        const newId = newChar ? newChar.id : null;
        const state = arenaSlotState[i];

        if (state.id === newId) return;

        if (state.removeTimeout) { clearTimeout(state.removeTimeout); state.removeTimeout = null; }
        if (state.addTimeout) { clearTimeout(state.addTimeout); state.addTimeout = null; }

        const existingSprite = slot.querySelector('.arena-sprite');
        if (existingSprite) {
            existingSprite.classList.remove('entering');
            existingSprite.classList.add('leaving');
            state.removeTimeout = setTimeout(() => {
                existingSprite.remove();
                state.removeTimeout = null;
            }, ARENA_LEAVE_MS);
        }

        state.id = newId;

        if (newChar) {
            const delay = existingSprite ? ARENA_LEAVE_MS : 0;
            state.addTimeout = setTimeout(() => {
                const wrapper = document.createElement('div');
                wrapper.innerHTML = buildArenaSpriteHTML({ ...newChar, isCharacter: true }, 'entering');
                const spriteEl = wrapper.firstElementChild;
                slot.appendChild(spriteEl);
                setTimeout(() => spriteEl.classList.remove('entering'), 550);
                state.addTimeout = null;
            }, delay);
        }
    });
}

function playArenaSquadWipe() {
    const side = ensureArenaSlots();
    if (!side) return;
    const slots = Array.from(side.children);

    slots.forEach((slot, i) => {
        const state = arenaSlotState[i];
        const sprite = slot.querySelector('.arena-sprite');
        if (!sprite) return;

        if (state.removeTimeout) { clearTimeout(state.removeTimeout); state.removeTimeout = null; }
        if (state.addTimeout) { clearTimeout(state.addTimeout); state.addTimeout = null; }
        state.id = null;

        const isTopRow = i < 3;
        setTimeout(() => {
            sprite.classList.add(isTopRow ? 'leaving-up' : 'leaving-down');
            setTimeout(() => sprite.remove(), ARENA_LEAVE_MS);
        }, i * ARENA_WIPE_STAGGER_MS);
    });

    setTimeout(() => {
        renderArenaSquadSide();
    }, slots.length * ARENA_WIPE_STAGGER_MS + ARENA_LEAVE_MS);
}

function renderArenaEnemySide() {
    const side = document.getElementById('arena-enemy-side');
    if (!side) return;

    const oldSprite = side.querySelector('.arena-sprite');
    clearTimeout(side.swap);
    const newHTML = activeRun() && runBoss()
        ? '<div class="arena-sprite arena-enemy-sprite entering">'+guardian(activeRun().mode)+'</div>'
        : buildArenaSpriteHTML({ name: currentEnemy.name, spriteId: currentEnemy.spriteId }, 'arena-enemy-sprite entering');

    const stripEntering = () => {
        const el = side.querySelector('.arena-sprite');
        if (el) setTimeout(() => el.classList.remove('entering'), 550);
    };

    if (oldSprite) {
        oldSprite.classList.add('leaving');
        side.swap = setTimeout(() => { side.innerHTML = newHTML; stripEntering(); }, ARENA_LEAVE_MS);
    } else {
        side.innerHTML = newHTML;
        stripEntering();
    }
}

function setArenaResting(isResting) {
    const arena = document.getElementById('arena-container');
    if (arena) arena.classList.toggle('resting', isResting);
}

function replayArenaAnimation(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    const duration = className === 'hit' ? 420 : 470;
    clearTimeout(el[`_${className}Timeout`]);
    el[`_${className}Timeout`] = setTimeout(() => {
        el.classList.remove(className);
    }, duration);
}

const MONSTER_PREFIXES = ["Дикий", "Проклятый", "Пещерный", "Кровавый", "Элитный", "Адский", "Древний"];
const MONSTER_TYPES = ["Слайм", "Гоблин", "Орк-Налётчик", "Скелет-Воин", "Гарпия", "Каменный Голем", "Химера", "Дракон Бездны"];
const MONSTER_TYPE_IDS = ["slime", "goblin", "orc_raider", "skeleton_warrior", "harpy", "stone_golem", "chimera", "abyss_dragon"];
const BOSS_SPRITE_SUFFIX = "_boss";

let player = {
    gold: 1000,
    ownedCharacters: [],
    gearInventory: [],
    battleStage: 1,
    squadCurrentHp: 0,
    bossWinStreak: 0,
    maxBossWinStreak: 0,
    timeAlive: 0,
    totalTimeAlive: 0,
    savedCampState: null,
    mythicTimer: 0,
    mythicCooldowns: { mythic_oneclick: 0, mythic_loot: 0, mythic_autoheal: 0 },
    goldBoostSec: 0,
    settings: { autoMythicAbilities: false },
    dailyReward: { lastClaimDay: '', streakDay: 0, powerDoubles: 0, timedExcludedHeroIds: [], featuredHeroId: '', featuredCycleKey: '' },
    lastActiveAt: 0
};

let currentEnemy = { name: "", spriteId: "", hp: 0, maxHp: 0, atk: 0, reward: 0 };
let gearCounter = 0;
let pendingDroppedGear = null;
let lastGachaModalType = null;
let lastGachaWasRewarded = false;
let saveTimerCounter = 0;
let offlineReport = null;

let gameBooted = false;
let dailySweepFrame = null;

let campState = {
    isActive: false,
    timeLeft: 0,
    hasDroppedGear: false
};

function getMaxGearLimit() {
    return player.ownedCharacters.some(c => c.id === "mythic_shop_bag") ? 250 : 50;
}

function formatTime(seconds) {
    const unitH = currentLang === 'en' ? 'h' : 'ч';
    const unitM = currentLang === 'en' ? 'min' : 'мин';
    const unitS = currentLang === 'en' ? 'sec' : 'сек';
    if (seconds <= 0) return `0 ${unitS}`;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    let result = "";
    if (h > 0) result += `${h} ${unitH} `;
    if (m > 0) result += `${m} ${unitM} `;
    if (s > 0 || result === "") result += `${s} ${unitS}`;
    return result.trim();
}

let resettingProgress = false;
const SAVE_KEY = 'waifu_idle_save_v2';
const BACKUP_KEY = SAVE_KEY + '_backup';
let lastLocalSave = null;
let recoveredProgress = false;

function saveGame() {
    if (resettingProgress || !player.journey) return;
    try {
        if (activeRun()) activeRun().enemy = {...currentEnemy};
        player.encounter = campState.isActive || activeRun() ? null : {
            stage: player.battleStage, hp: currentEnemy.hp, turn: currentEnemy.turn, freeze: currentEnemy.freeze, guard: currentEnemy.guard, guardCD: currentEnemy.guardCD
        };
        player.pendingDrop = pendingDroppedGear;
        player.savedCampState = campState.isActive ? { timeLeft: campState.timeLeft, hasDroppedGear: campState.hasDroppedGear } : null;
        player.lastActiveAt = Date.now();
        const data = JSON.stringify(player);
        if (gameStorage.setItem(SAVE_KEY, data)) {
            gameStorage.setItem(BACKUP_KEY, lastLocalSave || data);
            lastLocalSave = data;
        }
        scheduleCloudSave();
    } catch (e) {
        console.error(e);
    }
}

function readLocalSave(data) {
    try {
        const save = JSON.parse(data);
        if (!save || typeof save !== 'object' || Array.isArray(save)) return null;
        if (!('battleStage' in save || 'ownedCharacters' in save || 'gold' in save)) return null;
        if (save.ownedCharacters != null && !Array.isArray(save.ownedCharacters)) return null;
        if (save.gearInventory != null && !Array.isArray(save.gearInventory)) return null;
        return save;
    } catch {
        return null;
    }
}

async function loadGame() {
    const saved = gameStorage.getItem(SAVE_KEY);
    const primary = readLocalSave(saved);
    const backup = primary ? null : gameStorage.getItem(BACKUP_KEY);
    const localSave = primary || readLocalSave(backup);
    const cloudSave = Bridge.hasCloudSave() ? await Bridge.loadCloudData() : null;
    const localTime = Number(localSave && localSave.lastActiveAt) || 0;
    const cloudTime = Number(cloudSave && cloudSave.lastActiveAt) || 0;
    const parsed = localSave && (!cloudSave || localTime > cloudTime) ? localSave : cloudSave;
    if (!parsed && (saved !== null || backup !== null)) return false;
    lastLocalSave = localSave && (primary ? saved : backup);
    recoveredProgress = !primary && !!localSave && parsed === localSave;

    if (parsed) {
        player = Object.assign({}, player, parsed);
    }

    if (!player.gearInventory) player.gearInventory = [];
    if (!player.ownedCharacters) player.ownedCharacters = [];
    if (!player.mythicCooldowns) player.mythicCooldowns = { mythic_oneclick: 0, mythic_loot: 0, mythic_autoheal: 0 };
    if (player.gold === undefined || isNaN(player.gold)) player.gold = 1000;
    if (player.battleStage === undefined || isNaN(player.battleStage)) player.battleStage = 1;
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

    initGuild();
    collectOfflineIncome();

    gearCounter = player.gearInventory.length;

    const maxHp = calculateTotalHp();
    if (player.squadCurrentHp > maxHp) player.squadCurrentHp = maxHp;
    if (player.squadCurrentHp === undefined || player.squadCurrentHp <= 0 || isNaN(player.squadCurrentHp)) {
        player.squadCurrentHp = maxHp;
    }
    return true;
}

function collectOfflineIncome() {
    const now = Date.now();
    const realElapsed = player.lastActiveAt > 0 ? Math.max(0, Math.floor((now - player.lastActiveAt) / 1000)) : 0;
    const { elapsed, earned } = caravanIncome(realElapsed);
    if (elapsed > 0) {
        if (Number.isFinite(earned) && earned > 0) {
            player.gold += earned;
            if (earned >= 1) offlineReport = { elapsed, earned, capped: realElapsed > elapsed };
        }
        player.goldBoostSec = Math.max(0, (player.goldBoostSec || 0) - realElapsed);
    }
    player.lastActiveAt = now;
}

function showOfflineReport() {
    if (!offlineReport) return;
    const { elapsed, earned, capped } = offlineReport;
    offlineReport = null;
    showToast(t('offline_toast', {
        time: formatTime(elapsed) + (capped ? say(" · лимит", " · cap") : ""),
        coins: Math.floor(earned).toLocaleString(currentLang === 'en' ? 'en-US' : 'ru-RU')
    }), '#ffd54f');
}

function localDayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dayOrdinal(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key || '')) return 0;
    const [year, month, day] = key.split('-').map(Number);
    return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

function dailyRewardStatus() {
    const today = localDayKey();
    const last = player.dailyReward.lastClaimDay;
    const gap = last ? dayOrdinal(today) - dayOrdinal(last) : 0;
    const claimedToday = gap === 0 && last === today;
    const streak = Math.min(7, Math.max(0, Math.floor(player.dailyReward.streakDay) || 0));
    const day = claimedToday ? Math.max(1, streak) : (gap === 1 ? streak % 7 + 1 : 1);
    return { today, day, ready: player.battleStage >= 4 && (!last || gap > 0), claimedToday };
}

function dailyGearTier() {
    return dropRanks[Math.min(3, Math.max(1, guildRank() - 1))];
}

function dailyRewardLabel(day) {
    if (day === 2) return say('Реликвия','Relic') + ' · ' + '★'.repeat(RARITY_RANK[dailyGearTier()]);
    return t(day >= 4 && day <= 6 ? 'daily_reward_tokens' : `daily_reward_${day}`);
}

function ensureDailyHeroReservation(status = dailyRewardStatus()) {
    if (player.battleStage < 4) return null;
    const reward = player.dailyReward;
    const newCycle = status.day === 1 && !status.claimedToday && reward.featuredCycleKey !== status.today;
    const alreadyClaimedHero = !newCycle && reward.streakDay >= 3 && (status.claimedToday || status.day > 3);
    let changed = false;

    if (newCycle) {
        reward.featuredHeroId = '';
        reward.featuredCycleKey = status.today;
        changed = true;
    }

    let hero = MYTHIC_HEROES_POOL.find(candidate => candidate.id === reward.featuredHeroId) || null;
    if (alreadyClaimedHero && !hero) {
        const previousId = reward.timedExcludedHeroIds[reward.timedExcludedHeroIds.length - 1];
        hero = MYTHIC_HEROES_POOL.find(candidate => candidate.id === previousId) || null;
        if (hero) {
            reward.featuredHeroId = hero.id;
            changed = true;
        }
    }

    if (!alreadyClaimedHero && (!hero || player.ownedCharacters.some(owned => owned.id === hero.id))) {
        const available = MYTHIC_HEROES_POOL.filter(candidate =>
            !player.ownedCharacters.some(owned => owned.id === candidate.id) &&
            !reward.timedExcludedHeroIds.includes(candidate.id)
        );
        hero = available[Math.floor(Math.random() * available.length)] || null;
        const nextId = hero ? hero.id : '';
        if (reward.featuredHeroId !== nextId) {
            reward.featuredHeroId = nextId;
            changed = true;
        }
    }

    if (!reward.featuredCycleKey) {
        reward.featuredCycleKey = reward.lastClaimDay || status.today;
        changed = true;
    }
    if (changed) saveGame();
    return hero;
}

function renderDailyRewards() {
    const status = dailyRewardStatus();
    const featuredHero = ensureDailyHeroReservation(status);
    const grid = document.getElementById('daily-rewards-grid');
    const previousScroll = grid.scrollLeft;
    grid.innerHTML = '';
    for (let day = 1; day <= 7; day++) {
        const claimable = day === status.day && status.ready;
        const card = document.createElement(claimable ? 'button' : 'div');
        card.className = `daily-reward-card ${day === 2 || day === 3 ? 'daily-mythic-glow' : ''} ${day === 7 ? 'daily-rainbow-glow' : ''}`;
        if (claimable) {
            card.type = 'button';
            card.classList.add('daily-claimable');
            card.addEventListener('click', claimDailyReward);
        }
        if (day === status.day) card.classList.add('daily-current');
        if (status.claimedToday ? day <= status.day : day < status.day) card.classList.add('daily-collected');
        const title = document.createElement('strong');
        title.textContent = t('daily_day', { n: day });
        const sprite = document.createElement('div');
        sprite.className = 'daily-reward-icon';
        if (day === 3 && featuredHero) sprite.innerHTML = miniHero(featuredHero);
        else if (day === 2) sprite.innerHTML = icon('chest');
        else sprite.innerHTML = icon(day === 7 ? 'comet' : day >= 4 ? 'token' : 'coin');
        const label = document.createElement('span');
        label.className = 'daily-reward-label';
        label.textContent = day === 3 && !featuredHero ? t('daily_reward_3_fallback') : dailyRewardLabel(day);
        card.append(title, sprite, label);
        if (day === 3 && featuredHero) {
            const name = document.createElement('span');
            name.className = 'daily-reward-hero-name';
            name.textContent = localizedName(featuredHero);
            card.appendChild(name);
        }
        if (claimable) {
            const heroName = day === 3 && featuredHero ? `, ${localizedName(featuredHero)}` : '';
            card.setAttribute('aria-label', `${t('daily_claim')}: ${title.textContent}, ${label.textContent}${heroName}`);
        }
        grid.appendChild(card);
    }
    grid.scrollLeft = previousScroll;
    document.getElementById('daily-subtitle').textContent = t(status.ready ? 'daily_subtitle_ready' : 'daily_subtitle');
}

function openDailyRewards() {
    if (player.battleStage < 4) return;
    renderDailyRewards();
    document.getElementById('daily-modal').style.display = 'flex';
    requestAnimationFrame(() => {
        if (document.getElementById('daily-modal').style.display !== 'flex' || dailySweepFrame !== null) return;
        const grid = document.getElementById('daily-rewards-grid');
        const card = grid.children[dailyRewardStatus().day - 1];
        if (card) grid.scrollLeft = card.offsetLeft - (grid.clientWidth - card.offsetWidth) / 2;
        syncDailyScroll();
    });
}

function closeDailyRewards() {
    cancelDailySweep();
    document.getElementById('daily-modal').style.display = 'none';
}

function cancelDailySweep() {
    if (dailySweepFrame !== null) cancelAnimationFrame(dailySweepFrame);
    dailySweepFrame = null;
}

function scrollDailyRewards(direction) {
    cancelDailySweep();
    const grid = document.getElementById('daily-rewards-grid');
    const card = grid.firstElementChild;
    if (!card) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    grid.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: player.settings.low ? 'instant' : 'smooth' });
}

function sweepDailyRewards() {
    cancelDailySweep();
    const grid = document.getElementById('daily-rewards-grid');
    const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
    grid.scrollLeft = 0;
    if (maxScroll === 0) return;
    if (player.settings.low || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        grid.scrollLeft = maxScroll;
        return;
    }
    const duration = 3800;
    let startedAt = null;
    const step = time => {
        if (document.getElementById('daily-modal').style.display !== 'flex') {
            dailySweepFrame = null;
            return;
        }
        if (startedAt === null) startedAt = time;
        const progress = Math.min(1, (time - startedAt) / duration);
        const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        grid.scrollLeft = maxScroll * eased;
        dailySweepFrame = progress < 1 ? requestAnimationFrame(step) : null;
    };
    dailySweepFrame = requestAnimationFrame(step);
}

function maybeOpenDailyRewards() {
    const openButton = document.getElementById('daily-open-btn');
    if (player.battleStage < 4) { openButton.classList.remove('daily-ready'); return; }
    const status = dailyRewardStatus();
    ensureDailyHeroReservation(status);
    openButton.classList.toggle('daily-ready', status.ready);
}

function claimDailyReward() {
    const status = dailyRewardStatus();
    if (!status.ready) return;
    const oldMaxHp = calculateTotalHp();
    const hpRatio = oldMaxHp > 0 ? player.squadCurrentHp / oldMaxHp : 1;
    const day = status.day;
    if (day === 1) {
        player.gold += 1000;
        showToast(t('daily_toast_coins'), '#ffd54f');
    } else if (day === 2) {
        const item = generateRandomGear(dailyGearTier());
        if (getGearCountByRarity(item.rarity) >= getMaxGearLimit()) {
            showToast(t('alert_forge_full', { tier: tierLabel(item.rarity), n: getMaxGearLimit() }));
            return;
        }
        player.gearInventory.push(item);
        showToast(t('daily_toast_artifact', { name: localizedName(item) }), '#ff5e9b');
    } else if (day === 3) {
        const hero = ensureDailyHeroReservation(status);
        if (hero && !player.ownedCharacters.some(owned => owned.id === hero.id)) {
            player.ownedCharacters.push({ ...hero, count: 1 });
            if (!player.dailyReward.timedExcludedHeroIds.includes(hero.id)) player.dailyReward.timedExcludedHeroIds.push(hero.id);
            showToast(t('daily_toast_hero', { name: localizedName(hero) }), '#ff5e9b');
        } else {
            player.gold += 25000;
            showToast(t('daily_toast_duplicate'), '#ffd54f');
        }
    } else if (day <= 6) {
        guild().marks += 15;
        showToast(t('daily_toast_tokens'), '#ffd54f');
    } else {
        sky().comets += 2;
        showToast(t('daily_toast_power'), '#e040fb');
    }
    player.dailyReward.lastClaimDay = status.today;
    player.dailyReward.streakDay = day;
    const newMaxHp = calculateTotalHp();
    player.squadCurrentHp = Math.min(newMaxHp, hpRatio * newMaxHp);
    renderInventory();
    updateUI();
    renderDailyRewards();
    playEffect("chime");
    sweepDailyRewards();
    saveGame();
}

function showToast(message, color = '#ff8f00') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = color;
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3000);
}

function getGearCountByRarity(rarity) {
    return player.gearInventory.filter(g => g.rarity === rarity).length;
}

function heroStatMultiplier() {
    return Math.pow(2, player.dailyReward.powerDoubles);
}

function calculateTotalAtk(inventory=player.gearInventory) {
    let total = 0;
    const party = combatParty();
    let globalMultiplier = 1;
    const hasCdrChronos = party.some(c => c.id === "mythic_cdr_buff");

    party.forEach((char, slot) => {
        let charAtk = char.baseAtk * (1 + (char.count - 1) * 0.5);
        if (char.stars < 6 && hasCdrChronos) charAtk *= 1.10; 

        const equipped = inventory.find(g => g.equippedTo === char.id);
        if (equipped && equipped.type === "atk") {
            if (equipped.rarity === "mythic") {
                charAtk = (charAtk + equipped.bonus) * (1 + (equipped.pct || 0) / 100);
            } else {
                charAtk += equipped.bonus;
            }
        }
        if (char.count >= 10 && char.stars <= 5) charAtk *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
        
        if (char.passive === "double_bm") charAtk *= 2;
        if (char.passive === "god_blessing") globalMultiplier += 0.12;
        if (char.passive === "overdrive") globalMultiplier += 0.18;
        if (char.passive === "dragon_rage") globalMultiplier += 0.25;
        if (char.passive === "fortress") globalMultiplier += 0.10;

        total += charAtk * heroStatMultiplier() * (slot >= 2 ? 1.3 : 1);
    });

    return total * (formationBuff(party).assault ? 1.25 : 1) * globalMultiplier * trainingBonus('strength') * (1 + bonusFrom('blade'));
}

function calculateTotalHp(inventory=player.gearInventory) {
    let total = 0;
    const party = combatParty();
    const hasCdrChronos = party.some(c => c.id === "mythic_cdr_buff");

    party.forEach((char, slot) => {
        let charHp = char.baseHp * (1 + (char.count - 1) * 0.5);
        if (char.stars < 6 && hasCdrChronos) charHp *= 1.10;

        const equipped = inventory.find(g => g.equippedTo === char.id);
        if (equipped && equipped.type === "hp") {
            if (equipped.rarity === "mythic") {
                charHp = (charHp + equipped.bonus) * (1 + (equipped.pct || 0) / 100);
            } else {
                charHp += equipped.bonus; 
            }
        }
        if (char.count >= 10 && char.stars <= 5) charHp *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
        total += charHp * heroStatMultiplier() * (slot < 2 ? 1.45 : 1);
    });
    return total === 0 ? 0.4 : total * (formationBuff(party).unity ? 1.3 : 1) * trainingBonus('endurance') * (1 + bonusFrom('heart'));
}

function calculateTotalBM() {
    return calculateTotalAtk() + calculateTotalHp();
}

function calculateTotalGoldIncome(includeBoost = true, inventory=player.gearInventory) {
    let totalGold = 0;
    let globalGoldMultiplier = 1;
    const hasCdrChronos = player.ownedCharacters.some(c => c.id === "mythic_cdr_buff");

    player.ownedCharacters.forEach(char => {
        let charGold = char.baseGold * (1 + (char.count - 1) * 0.5);
        if (char.stars < 6 && hasCdrChronos) charGold *= 1.10;

        const equipped = inventory.find(g => g.equippedTo === char.id);
        if (equipped && equipped.type === "gold") {
            if (equipped.rarity === "mythic") {
                charGold = (charGold + equipped.bonus) * (1 + (equipped.pct || 0) / 100);
            } else {
                charGold += equipped.bonus;
            }
        }

        if (char.count >= 10 && char.stars <= 5) charGold *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
        
        if (char.passive === "gold_fever") globalGoldMultiplier += 0.10;
        if (char.passive === "ocean_wealth") globalGoldMultiplier += 0.15;
        if (char.passive === "imperial_tax") globalGoldMultiplier += 0.25;

        totalGold += charGold;
    });


    const adjusted = passiveIncome(totalGold) * globalGoldMultiplier;
    return adjusted * (includeBoost && player.goldBoostSec > 0 ? 2 : 1);
}

const COMBAT_SPEED_DIVISOR = 3;

function getCombatSquadAtk() {
    return calculateTotalAtk() * expeditionAttack() * (player.blessing === 'might' ? 1.2 : 1) / COMBAT_SPEED_DIVISOR;
}

function getEnemyStats(stage, boss) {
    const growth = 1 + (stage - 1) * 0.25 + Math.pow(stage / 9, 2.2);
    const hp = (0.64 * growth + calculateTotalAtk() * 0.95) * (boss ? 2.3 : 1);
    const atk = (0.009 * Math.sqrt(growth) + calculateTotalHp() * Math.min(.025, .006 + stage * .00015)) * (boss ? 1.65 : 1);
    return { hp, atk };
}

function getGoldReward(stage, hpMod) {
    return Math.floor((17 + 145 * Math.log1p((stage - 1) / 65)) * hpMod);
}

function buildEnemyName() {
    if (activeRun()) return runEnemyName();
    if (campState.isActive) {
        return currentLang === 'en' ? "Campfire Rest (Resting Zone)" : "Привал у костра (Зона отдыха)";
    }
    const pIndex = (player.battleStage - 1) % MONSTER_PREFIXES.length;
    const tIndex = (player.battleStage - 1) % MONSTER_TYPES.length;
    const isBoss = isBossStage();
    const prefixes = currentLang === 'en' ? MONSTER_PREFIXES_EN : MONSTER_PREFIXES;
    const types = currentLang === 'en' ? MONSTER_TYPES_EN : MONSTER_TYPES;
    if (isBoss) return word('boss') + ' · ' + types[tIndex];
    const prefix = currentLang === 'ru' && [4,6].includes(tIndex)
        ? ['Дикая','Проклятая','Пещерная','Кровавая','Элитная','Адская','Древняя'][pIndex] : prefixes[pIndex];
    return prefix + ' ' + types[tIndex];
}

function refreshEnemyNameLocalization() {
    currentEnemy.name = buildEnemyName();
    const nameEl = document.getElementById('enemy-name');
    if (nameEl) nameEl.innerText = currentEnemy.name;
}

function spawnEnemy() {
    currentEnemy.guard = currentEnemy.guardCD = 0;
    currentEnemy.turn = 0;
    currentEnemy.freeze = 0;
    const bZone = document.getElementById('battle-zone-container');
    
    if (player.battleStage % 5 === 0) {
        campState.isActive = true;
        player.blessing = null;
        campState.timeLeft = CAMP_SECONDS;
        campState.hasDroppedGear = false;
        
        bZone.classList.add('camp-mode');
        currentEnemy.name = buildEnemyName();
        currentEnemy.spriteId = "camp";
        currentEnemy.maxHp = CAMP_SECONDS;
        currentEnemy.hp = CAMP_SECONDS;
        currentEnemy.atk = 0;
        currentEnemy.firstClear = 0;
        currentEnemy.reward = 0;

        player.squadCurrentHp = calculateTotalHp();
        setArenaResting(true);
        renderArenaEnemySide();
        return;
    }

    campState.isActive = false;
    bZone.classList.remove('camp-mode');

    const tIndex = (player.battleStage - 1) % MONSTER_TYPES.length;
    const isBoss = isBossStage();

    currentEnemy.name = buildEnemyName();
    currentEnemy.spriteId = MONSTER_TYPE_IDS[tIndex] + (isBoss ? BOSS_SPRITE_SUFFIX : '');
    
    let hpMod = isBoss ? 2.5 : 1.0;

    const stats = getEnemyStats(player.battleStage, isBoss);
    currentEnemy.maxHp = stats.hp;
    currentEnemy.hp = stats.hp;
    currentEnemy.atk = stats.atk;

    currentEnemy.firstClear = isBoss && player.battleStage > player.journey.best ? 1000 : 0;
    currentEnemy.reward = getGoldReward(player.battleStage, hpMod) * (player.blessing === 'wealth' ? 2 : 1) + currentEnemy.firstClear;
    setArenaResting(false);
    renderArenaEnemySide();
}

function generateRandomGear(tier, focus) {
    const pool = focus ? GEAR_POOLS[tier].filter(item => item.type === focus) : GEAR_POOLS[tier];
    const template = pool[Math.floor(Math.random() * pool.length)];
    const floor = guild().workshop / 10;
    const roll = floor + Math.random() * (1 - floor);
    const randomBonus = roll * (template.maxBonus - template.minBonus) + template.minBonus;
    
    gearCounter++;
    return {
        instanceId: "gear_inst_" + gearCounter + "_" + Date.now(),
        id: template.id,
        name: template.name,
        bonus: parseFloat(randomBonus.toFixed(4)),
        rarity: tier,
        type: template.type, 
        equippedTo: null,
        pct: template.pct || 0
    };
}

function getDynamicDropTier(stage) {
    const wLegendary = Math.min(8, Math.max(0, stage - 29) * 0.06);
    const wEpic = Math.min(25, Math.max(0, stage - 9) * 0.25);
    const wRare = Math.min(45, 8 + stage * 0.45);
    const wCommon = Math.max(10, 100 - (wLegendary + wEpic + wRare));

    const totalWeight = wLegendary + wEpic + wRare + wCommon;
    const roll = Math.random() * totalWeight;

    if (roll < wLegendary) return 'legendary';
    if (roll < wLegendary + wEpic) return 'epic';
    if (roll < wLegendary + wEpic + wRare) return 'rare';
    return 'common';
}

function executeMonsterDrop(tier, reward) {
    const newGear = generateRandomGear(tier);
    
    if (getGearCountByRarity(tier) >= getMaxGearLimit()) {
        if (player.settings.sellExtra) {
            const price = GEAR_SELL_PRICES[tier];
            player.gold += price;
            showSpoils(null, reward + price);
            return;
        }
        pendingDroppedGear = newGear;
        openOverflowModal();
        return;
    }

    player.gearInventory.push(newGear);
    showSpoils(newGear, reward);
    renderInventory();
}

function openOverflowModal() {
    const modal = document.getElementById('overflow-modal');
    if (!modal) return;
    
    modal.style.display = 'flex';
    const infoDiv = document.getElementById('overflow-gear-info');
    const price = GEAR_SELL_PRICES[pendingDroppedGear.rarity] || 50;
    const gear = pendingDroppedGear;
    infoDiv.style.setProperty('--tint', rarityColors[gear.rarity]);
    infoDiv.innerHTML = `
        ${buildGearPortraitHTML(gear, 'gear-portrait-lg')}
        <div><strong>${relicName(gear)}</strong>
            <span>${tierLabel(gear.rarity)} · +${gear.bonus.toFixed(2)} ${getGearLabel(gear.type)}</span>
            <b>${say('Цена продажи', 'Sale price')} · ${coinPrice(price)}</b>
        </div>`;
    renderOverflowInventoryManager();
}

function closeOverflowModal() {
    const modal = document.getElementById('overflow-modal');
    if (modal) modal.style.display = 'none';
    pendingDroppedGear = null;
}

function sellPendingGearImmediate() {
    if (!pendingDroppedGear) return;
    const price = GEAR_SELL_PRICES[pendingDroppedGear.rarity] || 50;
    player.gold += price;
    showToast(t('toast_gear_sold_immediate', { price: price }), '#4caf50');
    closeOverflowModal();
    updateUI();
    saveGame();
}

function claimPendingGear() {
    if (!pendingDroppedGear) return;
    if (getGearCountByRarity(pendingDroppedGear.rarity) >= getMaxGearLimit()) {
        showToast(t('alert_warehouse_full_rarity'), '#ff5252');
        return;
    }
    player.gearInventory.push(pendingDroppedGear);
    showToast(t('toast_gear_added_inv', { bonus: pendingDroppedGear.bonus.toFixed(2), label: getGearLabel(pendingDroppedGear.type) }), rarityColors[pendingDroppedGear.rarity]);
    closeOverflowModal();
    renderInventory();
    updateUI();
    saveGame();
}

function sellOldGearFromOverflow(instanceId) {
    const itemIndex = player.gearInventory.findIndex(g => g.instanceId === instanceId && spare(g));
    if (itemIndex === -1) return;

    const item = player.gearInventory[itemIndex];
    const price = GEAR_SELL_PRICES[item.rarity] || 50;
    
    player.gold += price;
    addDust(salvageYield(item));
    player.gearInventory.splice(itemIndex, 1);
    
    showToast(t('toast_old_gear_sold', { price: price }), '#4caf50');
    renderOverflowInventoryManager();
    renderInventory();
    updateUI();
    saveGame();
}

function bulkReforgeFromOverflow(tier) {
    const unequipped = player.gearInventory.filter(g => g.rarity === tier && spare(g));
    if (unequipped.length < 3) {
        showToast(t('alert_need3_reforge', { tier: tierLabel(tier) }), '#ff5252');
        return;
    }

    let removedCount = 0;
    for (let i = player.gearInventory.length - 1; i >= 0; i--) {
        const g = player.gearInventory[i];
        if (g.rarity === tier && spare(g) && removedCount < 3) {
            player.gearInventory.splice(i, 1);
            removedCount++;
        }
    }

    let finalTier = tier;
    const tiersOrder = ['common', 'rare', 'epic', 'legendary'];
    const currentIndex = tiersOrder.indexOf(tier);
    
    if (currentIndex < tiersOrder.length - 1 && Math.random() <= 0.25) {
        finalTier = tiersOrder[currentIndex + 1];
        showToast(t('toast_reforge_evo', { tier: tierLabel(finalTier) }), '#ffd700');
    } else {
        showToast(t('toast_reforge_done', { tier: tierLabel(finalTier) }), '#ffffff');
    }

    const upgradeGear = generateRandomGear(finalTier);
    player.gearInventory.push(upgradeGear);

    renderOverflowInventoryManager();
    renderInventory();
    updateUI();
    saveGame();
}

function renderOverflowInventoryManager() {
    const listDiv = document.getElementById('overflow-inventory-list');
    if (!listDiv) return;
    listDiv.innerHTML = '';
    
    const tier = pendingDroppedGear.rarity;
    const unequippedItems = player.gearInventory.filter(g => g.rarity === tier && spare(g));
    byId('btn-overflow-claim').disabled = getGearCountByRarity(tier) >= getMaxGearLimit();

    if (unequippedItems.length === 0) {
        const emptyMsg = currentLang === 'en' ? 'No free gear available to sell or reforge' : 'Нет свободного снаряжения для продажи или перековки';
        listDiv.innerHTML = `<div style="color:var(--text-muted); padding:10px; text-align:center;">${emptyMsg}</div>`;
        return;
    }

    if (tier !== 'mythic' && unequippedItems.length >= 3) {
        const btn = document.createElement('button');
        btn.className = 'btn-reforge-quick';
        btn.innerHTML = icon('forge') + say('Перековать 3 в 1', 'Combine 3 into 1');
        btn.onclick = () => bulkReforgeFromOverflow(tier);
        listDiv.appendChild(btn);
    }

    unequippedItems.forEach(item => {
        const row = document.createElement('div');
        row.className = 'overflow-item';
        const price = GEAR_SELL_PRICES[item.rarity] || 50;
        row.innerHTML = `
            ${buildGearPortraitHTML(item, 'gear-portrait-sm')}
            <div>${relicName(item)}<span>+${item.bonus.toFixed(2)} ${getGearLabel(item.type)}</span></div>
            <button onclick="sellOldGearFromOverflow('${item.instanceId}')">
                ${say('Продать', 'Sell')}<span>${coinPrice(price)} ${crystal(salvageYield(item))}</span>
            </button>`;
        listDiv.appendChild(row);
    });
}

function buyCharacterCopy(charId) {
    const char = ownedHero(charId);
    if (!char || char.stars >= 6 || char.count >= 10) return;
    const cost = CHAR_TOKEN_COST[char.stars];
    if (guild().marks < cost || !spendGold(copyPrice(char))) return;
    const ratio = player.squadCurrentHp / calculateTotalHp();
    guild().marks -= cost;
    char.count++;
    player.squadCurrentHp = ratio * calculateTotalHp();
    showToast(t('toast_copy_bought', { n: char.count }), '#4caf50');
    updateUI();
    renderInventory();
    saveGame();
}

function sellGear(instanceId) {
    const itemIndex = player.gearInventory.findIndex(g => g.instanceId === instanceId && spare(g));
    if (itemIndex === -1) return;

    const item = player.gearInventory[itemIndex];
    const price = GEAR_SELL_PRICES[item.rarity] || 50;
    
    player.gold += price;
    addDust(salvageYield(item));
    player.gearInventory.splice(itemIndex, 1);
    
    showToast(t('toast_gear_sold', { price: price }), '#4caf50');
    updateUI();
    renderInventory();
    saveGame();
}

function bulkReforge(tier) {
    const unequipped = player.gearInventory.filter(g => g.rarity === tier && spare(g));
    if (unequipped.length < 3) {
        showToast(t('alert_need3_reforge', { tier: tierLabel(tier) }), '#ff5252');
        return;
    }

    let removedCount = 0;
    for (let i = player.gearInventory.length - 1; i >= 0; i--) {
        const g = player.gearInventory[i];
        if (g.rarity === tier && spare(g) && removedCount < 3) {
            player.gearInventory.splice(i, 1);
            removedCount++;
        }
    }

    let finalTier = tier;
    const tiersOrder = ['common', 'rare', 'epic', 'legendary'];
    const currentIndex = tiersOrder.indexOf(tier);
    
    if (currentIndex < tiersOrder.length - 1 && Math.random() <= 0.25) {
        finalTier = tiersOrder[currentIndex + 1];
        showToast(t('toast_reforge_evo2', { tier: tierLabel(finalTier) }), '#ffd700');
    } else {
        showToast(t('toast_reforge_done2', { tier: tierLabel(finalTier) }), '#ffffff');
    }

    const upgradeGear = generateRandomGear(finalTier);
    player.gearInventory.push(upgradeGear);

    renderInventory();
    updateUI();
    saveGame();
}

function bulkReforgeAll(tier) {
    const countFree = () => player.gearInventory.filter(g => g.rarity === tier && spare(g)).length;

    if (countFree() < 3) {
        showToast(t('alert_need3_reforge', { tier: tierLabel(tier) }), '#ff5252');
        return;
    }

    const tiersOrder = ['common', 'rare', 'epic', 'legendary'];
    const currentIndex = tiersOrder.indexOf(tier);

    let reforges = 0;
    let evolutions = 0;

    while (countFree() >= 3) {
        let removedCount = 0;
        for (let i = player.gearInventory.length - 1; i >= 0 && removedCount < 3; i--) {
            const g = player.gearInventory[i];
            if (g.rarity === tier && spare(g)) {
                player.gearInventory.splice(i, 1);
                removedCount++;
            }
        }

        let finalTier = tier;
        if (currentIndex < tiersOrder.length - 1 && Math.random() <= 0.25) {
            finalTier = tiersOrder[currentIndex + 1];
            evolutions++;
        }

        player.gearInventory.push(generateRandomGear(finalTier));
        reforges++;
    }

    showToast(t('toast_reforge_bulk', { tier: tierLabel(tier), n: reforges, evo: evolutions }), rarityColors[tier] || '#ffffff');

    renderInventory();
    updateUI();
    saveGame();
}

let currentWikiTab = 'heroes';

let expandedCharIds = new Set();

function toggleCharExpand(charId) {
    if (currentHall === 'heroes') byId('positions').innerHTML = squadEditor();
    const grid = document.getElementById('inventory-grid');
    const mythicGrid = document.getElementById('mythic-squad-grid');
    const allCardsBefore = [
        ...(grid ? Array.from(grid.children) : []),
        ...(mythicGrid ? Array.from(mythicGrid.children) : [])
    ];

    const firstRects = new Map();
    allCardsBefore.forEach(el => {
        if (el.dataset.charId) firstRects.set(el.dataset.charId, el.getBoundingClientRect());
    });

    if (expandedCharIds.has(charId)) {
        expandedCharIds.delete(charId);
    } else {
        expandedCharIds.add(charId);
    }
    renderInventory();

    const gridAfter = document.getElementById('inventory-grid');
    const mythicGridAfter = document.getElementById('mythic-squad-grid');
    const allCardsAfter = [
        ...(gridAfter ? Array.from(gridAfter.children) : []),
        ...(mythicGridAfter ? Array.from(mythicGridAfter.children) : [])
    ];

    allCardsAfter.forEach(el => {
        const id = el.dataset.charId;
        const first = firstRects.get(id);
        if (!first) return;
        const last = el.getBoundingClientRect();

        const dx = first.left - last.left;
        const dy = first.top - last.top;
        const sx = last.width ? first.width / last.width : 1;
        const sy = last.height ? first.height / last.height : 1;

        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;

        el.style.transformOrigin = 'top left';
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                el.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
                el.style.transform = '';
            });
        });
        el.addEventListener('transitionend', () => {
            el.style.transition = '';
            el.style.transformOrigin = '';
        }, { once: true });
    });
}

function toggleAutoMythic(checked) {
    player.settings.autoMythicAbilities = checked;
    saveGame();
}

function autoUseMythicAbilities() {
    if (!player.settings.autoMythicAbilities) return;
    ['mythic_oneclick', 'mythic_loot'].forEach(heroId => {
        if (pendingDroppedGear || !player.ownedCharacters.some(c => c.id === heroId)) return;
        if ((player.mythicCooldowns[heroId] || 0) > 0) return;
        if (heroId === 'mythic_oneclick' && campState.isActive) return;
        useMythicAbility(heroId);
    });
}

function toggleSettings() {
    const modal = document.getElementById('settings-modal');
    if (!modal) return;
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

async function resetProgress() {
    const firstConfirm = await customConfirm(t('confirm_reset1'));
    if (!firstConfirm) return;

    const secondConfirm = await customConfirm(t('confirm_reset2'));
    if (!secondConfirm) return;

    // From this exact moment nothing else may schedule or send a save.
    // Without this, the game's own "save on tab-hide/unload" safety net
    // (flushCloudSaveNow, wired to beforeunload) would fire on the very
    // reload() below and re-upload the still-in-memory OLD player object
    // with flush:true right after our empty write, silently undoing the
    // reset. Same risk from the periodic autosave in the game loop.
    resettingProgress = true;
    clearTimeout(cloudSaveTimer);

    gameStorage.removeItem(SAVE_KEY);
    gameStorage.removeItem(BACKUP_KEY);
    gameStorage.removeItem('waifu_idle_onboarding_seen');

    let reloaded = false;
    const doReload = () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
    };

    if (Bridge.hasCloudSave()) {
        // clearCloudProgress() clears via both setData and setStats (per the
        // SDK's own documented reset procedure) and verifies/retries against
        // a stale queued autosave landing late. Still guarded by a hard
        // timeout in case the SDK call hangs in some environment.
        setTimeout(doReload, 5000);
        try {
            await Bridge.clearCloudProgress();
        } catch (err) {
            console.warn('Bridge(yandex): reset cloud save failed:', err);
        }
        doReload();
    } else {
        doReload();
    }
}

function customConfirm(text) {
    return new Promise(resolve => {
        const dialog = document.createElement('dialog');
        dialog.className = 'modal-content confirm-reset';
        dialog.setAttribute('aria-labelledby', 'confirm-title');
        dialog.setAttribute('aria-describedby', 'confirm-text');
        dialog.innerHTML = `
            <div class="hall-top"><i>${icon('shield')}</i><h2 id="confirm-title">${t('confirm_title')}</h2></div>
            <p id="confirm-text"></p>
            <form method="dialog">
                <button id="confirm-btn-yes" value="yes">${t('confirm_yes')}</button>
                <button id="confirm-btn-no" value="no" autofocus>${t('confirm_no')}</button>
            </form>`;
        dialog.querySelector('p').textContent = text;
        dialog.onclose = () => {
            dialog.remove();
            resolve(dialog.returnValue === 'yes');
        };
        document.body.appendChild(dialog);
        dialog.showModal();
    });
}

function toggleWiki() {
    const drawer = document.getElementById('wiki-drawer');
    const overlay = document.getElementById('wiki-overlay');
    if (!drawer || !overlay) return;

    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
        drawer.classList.remove('open');
        overlay.classList.remove('open');
    } else {
        switchWikiTab(currentWikiTab);
        drawer.classList.add('open');
        overlay.classList.add('open');
        showInstantInterstitialAd();
    }
}

function switchWikiTab(tab) {
    currentWikiTab = tab;
    turnPage(byId('wiki-content-list'));
    for(const button of document.querySelectorAll('.wiki-tab-btn')){
        const selected=button.id==='wiki-tab-'+tab;
        button.classList.toggle('active',selected);
        button.setAttribute('aria-pressed',selected);
    }
    const list=byId('wiki-content-list');
    list.scrollTop=0;
    if(tab==='guide')list.innerHTML=lessonList();
    else if(tab==='heroes')renderWikiList();
    else renderWikiGearList();
}

function renderWikiList() {
    const listContainer = document.getElementById('wiki-content-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    Object.keys(CHARACTER_DATABASE).forEach(rarity => {
        renderWikiBlock(rarity, CHARACTER_DATABASE[rarity], "★".repeat(rarity) + " " + t('wiki_rank_suffix'), listContainer);
    });
    renderWikiBlock(6, MYTHIC_HEROES_POOL, icon('crown') + t('wiki_mythic_rank'), listContainer);
}

function buildCopyStatsTable(char, currentCount) {
    let rows = '';
    for (let n = 1; n <= 10; n++) {
        let mult = 1 + (n - 1) * 0.5;
        let atk = char.baseAtk * mult;
        let hp = char.baseHp * mult;
        let gold = char.baseGold * mult;

        if (n >= 10 && char.stars <= 5) {
            const breakMult = 1 + MAX_UPGRADE_PASSIVES[char.stars].mult;
            atk *= breakMult;
            hp *= breakMult;
            gold *= breakMult;
        }

        const isCurrent = n === currentCount;
        rows += `<tr class="${isCurrent ? 'current-copy-row' : ''}">
            <td>${n}${n === 10 ? ' ' : ''}</td>
            <td>${atk.toFixed(2)}</td>
            <td>${hp.toFixed(2)}</td>
            <td>${gold.toFixed(2)}</td>
        </tr>`;
    }
    return `
        <table class="wiki-copy-table">
            <thead><tr><th>${t('wiki_copies')}</th><th>${currentLang === 'en' ? 'ATK' : 'АТК'}</th><th>${currentLang === 'en' ? 'HP' : 'ХП'}</th><th>${currentLang === 'en' ? 'GOLD/s' : 'ЗОЛ/с'}</th></tr></thead>
            <tbody>${rows}</tbody>
        </table>
        ${char.stars <= 5 ? `<div class="wiki-breakthrough">${t('wiki_10th_copy_note', { desc: localizedBreakthroughDesc(char.stars) })}</div>` : ''}
    `;
}

function getRosterStatAverages() {
    const allChars = [...Object.values(CHARACTER_DATABASE).flat(), ...MYTHIC_HEROES_POOL];
    const sum = allChars.reduce((acc, c) => {
        acc.atk += c.baseAtk; acc.hp += c.baseHp; acc.gold += c.baseGold;
        return acc;
    }, { atk: 0, hp: 0, gold: 0 });
    const n = allChars.length;
    return { atk: sum.atk / n, hp: sum.hp / n, gold: sum.gold / n };
}
const ROSTER_STAT_AVG = getRosterStatAverages();

const GOLD_PASSIVES = ['gold_fever', 'ocean_wealth', 'imperial_tax'];
const ATK_PASSIVES = ['double_bm', 'god_blessing', 'overdrive', 'dragon_rage', 'fortress'];

function recommendMythicGear(char) {
    const mAtk = GEAR_POOLS.mythic.find(g => g.type === 'atk');
    const mHp = GEAR_POOLS.mythic.find(g => g.type === 'hp');
    const mGold = GEAR_POOLS.mythic.find(g => g.type === 'gold');

    if (char.passive && GOLD_PASSIVES.includes(char.passive)) {
        return { type: 'gold', item: mGold, reasonKey: 'wiki_reason_gold_synergy' };
    }
    if (char.passive && ATK_PASSIVES.includes(char.passive)) {
        return { type: 'atk', item: mAtk, reasonKey: 'wiki_reason_atk_synergy' };
    }

    const relAtk = char.baseAtk / ROSTER_STAT_AVG.atk;
    const relHp = char.baseHp / ROSTER_STAT_AVG.hp;
    const relGold = char.baseGold / ROSTER_STAT_AVG.gold;

    const best = Math.max(relAtk, relHp, relGold);
    if (best === relGold) return { type: 'gold', item: mGold, reasonKey: 'wiki_reason_strongest_side' };
    if (best === relAtk) return { type: 'atk', item: mAtk, reasonKey: 'wiki_reason_strongest_side' };
    return { type: 'hp', item: mHp, reasonKey: 'wiki_reason_strongest_side' };
}

function renderWikiBlock(rarityKey, pool, headTitle, container) {
    const rarityBlock = document.createElement('div');
    rarityBlock.className = 'wiki-rarity-block';
    rarityBlock.innerHTML = `<div class="wiki-rarity-head" style="color: ${rarityColors[rarityKey]};">${headTitle}</div>`;
    
    const list = document.createElement('div');
    list.className = 'wiki-list';

    pool.forEach(char => {
        const ownedChar = player.ownedCharacters.find(c => c.id === char.id);
        const isOwned = !!ownedChar;
        const row = document.createElement('div');
        row.className = `wiki-row ${isOwned ? 'owned' : 'unowned'}`;

        const isMythicHero = char.stars === 6;
        const ownedStatus = isOwned
            ? (isMythicHero ? icon('check') + t('wiki_status_obtained') : `${icon('check')} ${t('wiki_status_unlocked', { n: ownedChar.count })}`)
            : icon('lock') + t('wiki_status_locked');
        const rec = recommendMythicGear(char);
        const skill = spellOf(char);

        row.innerHTML = `
            <div class="wiki-row-top">
                <div class="wiki-row-name">${buildCharPortraitHTML(char, 'char-portrait-sm')}<span>${localizedName(char)}</span></div>
                <span>${ownedStatus}</span>
            </div>
            <div class="wiki-skill">${icon(skill.id)} ${tr(skill.skill)} · ${tr(skill.note)}</div>
            <div class="wiki-row-stats">
                ${t('wiki_base_stats', { copy: isMythicHero ? '' : t('wiki_one_copy') })} ${currentLang === 'en' ? 'ATK' : 'АТК'} ${char.baseAtk.toFixed(2)} | ${currentLang === 'en' ? 'HP' : 'ХП'} ${char.baseHp.toFixed(2)} | ${currentLang === 'en' ? 'GOLD' : 'ЗОЛ'} +${char.baseGold.toFixed(2)}/${t('gold_per_sec')}
            </div>
            ${char.passiveDesc ? `<div class="wiki-row-passive">${t('wiki_effect_label')} ${localizedPassiveDesc(char)}</div>` : ''}
            <div class="wiki-row-mythic-rec">${icon('gem')} ${t('wiki_best_mythic_gear')} ${localizedName(rec.item)} (${getGearLabel(rec.type)}, +${rec.item.pct}% ${t('wiki_to_total')}) — ${t(rec.reasonKey)}</div>
            ${isMythicHero ? '' : `
            <details class="wiki-copy-details">
                <summary>${t('wiki_copy_stats')}</summary>
                ${buildCopyStatsTable(char, isOwned ? ownedChar.count : 0)}
            </details>`}
        `;
        list.appendChild(row);
    });

    rarityBlock.appendChild(list);
    container.appendChild(rarityBlock);
}

function renderWikiGearList() {
    const listContainer = document.getElementById('wiki-content-list');
    if (!listContainer) return;
    listContainer.innerHTML = '';

    Object.keys(GEAR_POOLS).forEach(tier => {
        const block = document.createElement('div');
        block.className = 'wiki-rarity-block';
        block.innerHTML = `<div class="wiki-rarity-head" style="color: ${rarityColors[tier]};">${tierLabel(tier)}</div>`;

        const list = document.createElement('div');
        list.className = 'wiki-list';

        GEAR_POOLS[tier].forEach(g => {
            const owned = player.gearInventory.some(inst => inst.id === g.id);
            const row = document.createElement('div');
            row.className = `wiki-row ${owned ? 'owned' : 'unowned'}`;

            const pctLine = g.pct ? ` (${t('wiki_fixed_bonus', { pct: g.pct })})` : '';

            row.innerHTML = `
                <div class="wiki-row-top">
                    <div class="wiki-row-name">${buildGearPortraitHTML(g, 'gear-portrait-sm')}<span>${localizedName(g)}</span></div>
                    <span>${getGearLabel(g.type)}</span>
                </div>
                <div class="wiki-row-stats">
                    ${t('wiki_bonus_range', { min: g.minBonus.toFixed(2), max: g.maxBonus.toFixed(2) })} ${getGearLabel(g.type)}${pctLine}
                </div>
            `;
            list.appendChild(row);
        });

        block.appendChild(list);
        listContainer.appendChild(block);
    });
}

function grantMythicHeroChance() {
    ensureDailyHeroReservation();
    const unowned = MYTHIC_HEROES_POOL.filter(mh => !player.ownedCharacters.some(c => c.id === mh.id) && !player.dailyReward.timedExcludedHeroIds.includes(mh.id) && mh.id !== player.dailyReward.featuredHeroId);
    if (unowned.length > 0) {
        const selected = unowned[Math.floor(Math.random() * unowned.length)];
        player.ownedCharacters.push({ ...selected, count: 1 });
        showToast(t('toast_mythic_hero', { name: localizedName(selected) }), '#ff3366');
        renderInventory();
    } else {
        const reserved = MYTHIC_HEROES_POOL.some(hero => hero.id === player.dailyReward.featuredHeroId && !player.ownedCharacters.some(owned => owned.id === hero.id));
        showToast(t(reserved ? 'toast_mythic_reserved' : 'toast_mythic_all_collected'), '#ffd700');
        player.gold += 3000;
    }
    updateUI();
}

function rollMythicArtifactChance() {
    if (!pendingDroppedGear && guildRank() >= 3 && Math.random() < 0.08) {
        const mythicGear = generateRandomGear('mythic');
        if (getGearCountByRarity('mythic') >= getMaxGearLimit()) {
            pendingDroppedGear = mythicGear;
            openOverflowModal();
        } else {
            player.gearInventory.push(mythicGear);
            showToast(t('toast_mythic_artifact', { name: localizedName(mythicGear) }), '#ff3366');
            renderInventory();
        }
    }
}

function useMythicAbility(heroId) {
    if (activeRun() || !ownedHero(heroId)) return;
    if (pendingDroppedGear || player.mythicCooldowns[heroId] > 0) return;
    const hasCdrChronos = player.ownedCharacters.some(c => c.id === "mythic_cdr_buff");
    const cdrMult = hasCdrChronos ? 0.9 : 1.0;

    if (heroId === "mythic_oneclick") {
        if (campState.isActive) {
            showToast(t('toast_no_camp_kill'), "#ff3333");
            return;
        }
        currentEnemy.hp = 0;
        player.mythicCooldowns[heroId] = Math.round(300 * cdrMult);
        showToast(t('toast_annihilate'), "#ff3366");
        rollMythicArtifactChance();
    } else if (heroId === "mythic_loot") {
        const tr = Math.random();
        let selectedTier = 'epic';
        if (tr > 0.6) selectedTier = 'legendary';
        if (tr > 0.97 && guildRank() >= 3) selectedTier = 'mythic';
        
        const gear = generateRandomGear(selectedTier);
        if (getGearCountByRarity(selectedTier) >= getMaxGearLimit()) {
            pendingDroppedGear = gear;
            openOverflowModal();
        } else {
            player.gearInventory.push(gear);
            showToast(t('toast_loot_luck', { name: localizedName(gear) }), rarityColors[selectedTier]);
            renderInventory();
        }
        player.mythicCooldowns[heroId] = Math.round(300 * cdrMult);
        rollMythicArtifactChance();
    }
    updateUI();
    saveGame();
}

/**
 * Обёртка над useMythicAbility только для РУЧНОГО клика игрока по кнопке
 * способности (не используется в autoUseMythicAbilities!). Показывает
 * рекламу сразу после осознанного неигрового действия — согласно п.4.4
 * ("Вне игрового процесса"). Кулдаун способности (~5 мин) сам по себе
 * гарантирует, что реклама не сможет показываться повторно от быстрых
 * повторных кликов: пока способность на кулдауне, кнопка задизейблена
 * и onclick вообще не вызывается.
 */
function useMythicAbilityManual(heroId) {
    if (activeRun()) return showToast(say('Способности богинь доступны в кампании','Goddess skills are for campaign battles'));
    if (pendingDroppedGear || player.mythicCooldowns[heroId] > 0) return;
    useMythicAbility(heroId);
    showInstantInterstitialAd();
}

function buyMythicArtifact(type) {
    if (!ownedHero('mythic_shop_bag') || !['atk','hp','gold'].includes(type)) return;
    if (player.gold < 120000) {
        showToast(t('toast_not_enough_gold_shop'), "#ff3333");
        return;
    }
    if (getGearCountByRarity('mythic') >= getMaxGearLimit()) {
        showToast(t('alert_mythic_full'), '#ff5252');
        return;
    }
    if (!spendGold(120000)) return;
    const item = generateRandomGear('mythic', type);
    item.bonus = GEAR_POOLS.mythic.find(g => g.type === type).maxBonus;
    item.locked = true;
    player.gearInventory.push(item);
    showToast(t('toast_shop_bought', { name: localizedName(item) }), '#ff3366');
    renderInventory();
    updateUI();
    saveGame();
}

function changeEquipmentFromPicker(charId, instanceId) {
    const oldMaxHp = calculateTotalHp();
    const hpRatio = oldMaxHp > 0 ? (player.squadCurrentHp / oldMaxHp) : 1;

    player.gearInventory.forEach(g => {
        if (g.equippedTo === charId) g.equippedTo = null;
    });

    if (instanceId !== "none") {
        const gear = player.gearInventory.find(g => g.instanceId === instanceId);
        if (gear) gear.equippedTo = charId;
    }

    const newMaxHp = calculateTotalHp();
    player.squadCurrentHp = Math.min(hpRatio * newMaxHp, newMaxHp);

    renderInventory();
    updateUI();
    saveGame();
}

const RARITY_RANK = { mythic: 5, legendary: 4, epic: 3, rare: 2, common: 1 };

function sortGearForPicker(list) {
    return [...list].sort((a, b) => {
        const r = RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity];
        if (r !== 0) return r;
        return b.bonus - a.bonus;
    });
}

function getBestAvailableGearForChar(char) {
    const available = player.gearInventory.filter(spare);
    if (available.length === 0) return null;

    const recType = recommendMythicGear(char).type;
    const scored = available.map(g => {
        let score = RARITY_RANK[g.rarity] * 1000 + g.bonus;
        if (g.type === recType) score += 500;
        return { g, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].g;
}

function equipRecommendedGear(charId) {
    const char = player.ownedCharacters.find(c => c.id === charId);
    if (!char) return;

    const oldMaxHp = calculateTotalHp();
    const hpRatio = oldMaxHp > 0 ? (player.squadCurrentHp / oldMaxHp) : 1;

    if (equippedBy(charId)?.locked) return showToast(say('Реликвия защищена в кузне','Relic locked in the forge'));
    player.gearInventory.forEach(g => { if (g.equippedTo === charId) g.equippedTo = null; });
    const best = getBestAvailableGearForChar(char);

    if (!best) {
        showToast(t('toast_no_gear_available'), '#ff9800');
    } else {
        best.equippedTo = charId;
        showToast(t('toast_equipped', { name: localizedName(best) }), rarityColors[best.rarity]);
    }

    const newMaxHp = calculateTotalHp();
    player.squadCurrentHp = Math.min(hpRatio * newMaxHp, newMaxHp);

    renderInventory();
    updateUI();
    saveGame();
}

function equipRecommendedGearAll() {
    if (player.ownedCharacters.length === 0) return;
    if (!player.gearInventory.length) return showToast(t('toast_no_gear_available'));

    const oldMaxHp = calculateTotalHp();
    const hpRatio = oldMaxHp > 0 ? (player.squadCurrentHp / oldMaxHp) : 1;

    const sortedChars = [...player.ownedCharacters].sort((a,b) => Number(player.lineup.includes(b.id)) - Number(player.lineup.includes(a.id)) || b.stars-a.stars);
    player.gearInventory.forEach(g => { if (!g.locked) g.equippedTo = null; });
    sortedChars.forEach(char => {
        if (equippedBy(char.id)) return;
        const best = getBestAvailableGearForChar(char);
        if (best) best.equippedTo = char.id;
    });

    const newMaxHp = calculateTotalHp();
    player.squadCurrentHp = Math.min(hpRatio * newMaxHp, newMaxHp);

    showToast(t('toast_equipped_all'), '#ffd700');
    renderInventory();
    updateUI();
    saveGame();
}

function updateUI() {
    if (!player.journey) return;
    const pGold = calculateTotalGoldIncome();
    document.getElementById('gold-speed-display').innerText = `+${pGold.toFixed(2)}/${t('gold_per_sec')}`;

    const boostBadge = document.getElementById('gold-boost-badge');
    const boostBtn = document.getElementById('btn-gold-boost-ad');
    if (boostBadge && boostBtn) {
        if (player.goldBoostSec > 0) {
            boostBadge.style.display = 'block';
            boostBadge.innerText = t('gold_boost_active', { m: Math.floor(player.goldBoostSec / 60), s: player.goldBoostSec % 60 });
            boostBtn.style.display = 'none';
        } else {
            boostBadge.style.display = 'none';
            boostBtn.style.display = 'block';
        }
    }
    
    const adBtn = document.getElementById('btn-summon-ad');
    if (adBtn) {
        adBtn.innerText = t('ad_summon_btn', { n: getAdSummonAmount() });
    }

    guildHud();
    byId('unique-display').textContent = player.ownedCharacters.length + ' / ' + TOTAL_CHARACTERS_COUNT;
    const maxSquadHp = calculateTotalHp();
    const squadHpPercent = Math.min(100, Math.max(0, player.squadCurrentHp / maxSquadHp * 100));
    document.getElementById('squad-hp-bar').style.width = `${squadHpPercent}%`;
    document.getElementById('boss-streak-display').innerText = player.bossWinStreak;
    document.getElementById('max-boss-streak-display').innerText = player.maxBossWinStreak;
    document.getElementById('time-alive-display').innerText = formatTime(player.timeAlive);
    document.getElementById('total-time-display').innerText = formatTime(player.totalTimeAlive);

    const mythicPanel = document.getElementById('mythic-panel');
    if (mythicPanel && currentHall === 'goddess') {
        if (player.ownedCharacters.length > 0) {
            mythicPanel.style.display = 'block';
            renderMythicGate();
            const diff = 1800 - player.mythicTimer;
            document.getElementById('mythic-timer-display').innerText = t('mythic_timer', { m: Math.floor(diff/60), s: diff%60 });

            const autoToggle = document.getElementById('auto-mythic-toggle');
            if (autoToggle) autoToggle.checked = !!player.settings.autoMythicAbilities;

            document.querySelectorAll('.btn-mythic-ability-card').forEach(btn => {
                const heroId = btn.dataset.heroId;
                const cd = player.mythicCooldowns[heroId] || 0;
                btn.disabled = cd > 0;
                btn.innerText = cd > 0 ? t('btn_ability_cd', { n: cd }) : t('btn_ability_ready');
            });
            document.querySelectorAll('.btn-mythic-ability-ad').forEach(btn => {
                const heroId = btn.dataset.heroIdAd;
                const cd = player.mythicCooldowns[heroId] || 0;
                btn.style.display = cd > 0 ? 'block' : 'none';
                btn.innerText = t('btn_ability_ad_now');
            });

            const skillsContainer = document.getElementById('mythic-skills-container');
            skillsContainer.innerHTML = '';
            
            const actives = [
                { id: "mythic_oneclick", labelKey: "mythic_active_annihilate" },
                { id: "mythic_loot", labelKey: "mythic_active_loot" }
            ];
            
            actives.forEach(act => {
                const heroChar = MYTHIC_HEROES_POOL.find(c => c.id === act.id);
                if (player.ownedCharacters.some(c => c.id === act.id)) {
                    const btn = document.createElement('button');
                    btn.className = 'btn-wiki-toggle';
                    const cd = player.mythicCooldowns[act.id] || 0;
                    const fullLabel = `${t(act.labelKey)} (${heroChar ? localizedName(heroChar) : ''})`;
                    if (cd > 0) {
                        btn.innerText = `${fullLabel} (${cd}${currentLang === 'en' ? 's' : 'с'})`;
                        btn.disabled = true;
                        skillsContainer.appendChild(btn);

                        const adBtn = document.createElement('button');
                        adBtn.className = 'btn-wiki-toggle btn-mythic-ability-ad';
                        adBtn.innerText = t('btn_ability_ad_now');
                        adBtn.onclick = () => watchAdToUseMythicAbilityNow(act.id);
                        skillsContainer.appendChild(adBtn);
                    } else {
                        btn.innerText = fullLabel;
                        btn.disabled = false;
                        btn.onclick = () => useMythicAbilityManual(act.id);
                        skillsContainer.appendChild(btn);
                    }
                }
            });
            
            const hasShop = player.ownedCharacters.some(c => c.id === "mythic_shop_bag");
            byId('mythic-shop-container').hidden = !hasShop;
        } else {
            mythicPanel.style.display = 'none';
        }
    }

    renderAdventure();
}

function renderInventory() {
    player.ownedCharacters.sort((a, b) => b.stars - a.stars);
    fillParty();
    renderArenaSquadSide();
    if (currentHall === 'armory') return drawArmory();
    if (!['heroes', 'forge', 'goddess'].includes(currentHall)) return;
    if (currentHall === 'heroes') byId('positions').innerHTML = squadEditor();
    const grid = document.getElementById('inventory-grid');
    const mythicGrid = document.getElementById('mythic-squad-grid');
    if (!grid) return;
    grid.innerHTML = '';
    if (mythicGrid) mythicGrid.innerHTML = '';

    const hasCdrChronos = player.ownedCharacters.some(c => c.id === "mythic_cdr_buff");

    player.ownedCharacters.forEach(char => {
        let passiveHTML = char.passiveDesc && char.passive !== 'm_active' ? `<div class="char-passive">${localizedPassiveDesc(char)}</div>` : '';
        if (char.count >= 10 && char.stars <= 5) {
            passiveHTML += `<div class="char-passive awaken">${localizedBreakthroughDesc(char.stars)}</div>`;
        }

        let currentCharAtk = char.baseAtk * (1 + (char.count - 1) * 0.5);
        let currentCharHp = char.baseHp * (1 + (char.count - 1) * 0.5);
        let currentCharGold = char.baseGold * (1 + (char.count - 1) * 0.5);

        if (char.stars < 6 && hasCdrChronos) {
            currentCharAtk *= 1.10;
            currentCharHp *= 1.10;
            currentCharGold *= 1.10;
        }

        const currentlyEquipped = player.gearInventory.find(g => g.equippedTo === char.id);
        if (currentlyEquipped) {
            if (currentlyEquipped.type === "atk") {
                if (currentlyEquipped.rarity === 'mythic') currentCharAtk = (currentCharAtk + currentlyEquipped.bonus) * (1 + currentlyEquipped.pct / 100);
                else currentCharAtk += currentlyEquipped.bonus;
            }
            if (currentlyEquipped.type === "hp") {
                if (currentlyEquipped.rarity === 'mythic') currentCharHp = (currentCharHp + currentlyEquipped.bonus) * (1 + currentlyEquipped.pct / 100);
                else currentCharHp += currentlyEquipped.bonus;
            }
            if (currentlyEquipped.type === "gold") {
                if (currentlyEquipped.rarity === 'mythic') currentCharGold = (currentCharGold + currentlyEquipped.bonus) * (1 + currentlyEquipped.pct / 100);
                else currentCharGold += currentlyEquipped.bonus;
            }
        }

        if (char.count >= 10 && char.stars <= 5) {
            currentCharAtk *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
            currentCharHp *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
            currentCharGold *= (1 + MAX_UPGRADE_PASSIVES[char.stars].mult);
        }
        if (char.passive === "double_bm") currentCharAtk *= 2;

        let isMax = char.count >= 10 || char.stars === 6;
        currentCharAtk *= heroStatMultiplier();
        currentCharHp *= heroStatMultiplier();

        let countText = char.stars === 6 ? t('unique') : (isMax ? t('max_rank') : `x${char.count}`);

        const isExpanded = expandedCharIds.has(char.id);
        const card = document.createElement('div');
        card.className = `char-card ${char.stars >= 4 ? 'glow-' + char.stars : ''} ${isExpanded ? 'expanded' : ''}`;
        card.dataset.charId = char.id;
        card.style.setProperty('--rarity-color', rarityColors[char.stars]);
        card.innerHTML = buildCharCardHTML(char, currentCharAtk, currentCharHp, currentCharGold, passiveHTML, isMax, countText);

        if (char.stars === 6 && mythicGrid && currentHall === 'goddess') {
            mythicGrid.appendChild(card);
        } else {
            grid.appendChild(card);
        }
    });

    if (currentHall !== 'forge') return;
    renderRecipes();
    dropRanks.forEach(rarity => {
        const rGrid = document.getElementById(`gear-grid-${rarity}`);
        if (!rGrid) return;
        rGrid.innerHTML = '';

        const freeItems = player.gearInventory.filter(g => g.rarity === rarity && g.equippedTo === null);

        if (freeItems.length === 0) {
            rGrid.innerHTML = `<div class="warehouse-empty">${t('no_gear_empty')}</div>`;
            return;
        }

        freeItems.forEach(gear => {
            const row = document.createElement('div');
            row.className = 'unassigned-item';
            row.style.borderLeftColor = rarityColors[gear.rarity];
            const pctTag = gear.pct ? ` (+${gear.pct}%)` : '';
            const sellTitle = currentLang === 'en' ? `Sell for ${GEAR_SELL_PRICES[gear.rarity] || 50} ` : `Продать за ${GEAR_SELL_PRICES[gear.rarity] || 50} `;
            row.innerHTML = `
                <div class="unassigned-item-left">
                    ${buildGearPortraitHTML(gear, 'gear-portrait-sm')}
                    <span>${gear.locked?"◆ ":""}${relicName(gear)}<br>+${gear.bonus.toFixed(2)} ${getGearLabel(gear.type)}${pctTag}</span>
                </div>
                <button class="btn-sell-gear" ${gear.locked?"disabled":""} onclick="sellGear('${gear.instanceId}')" title="${sellTitle}">${icon('coin')}</button>
            `;
            rGrid.appendChild(row);
        });
    });

}

function showGachaModal(items, type) {
    const score = item => (item.stars || RARITY_RANK[item.rarity]) * 10 + (item.hit ? 3 : item.result === 'new' ? 2 : item.result === 'fragment' ? -1 : 0);
    items.sort((a,b) => score(b) - score(a));
    const modal = document.getElementById('gacha-modal');
    const grid = document.getElementById('modal-results-grid');
    if (!modal || !grid) return;

    byId('wish-recap').textContent = '';
    lastGachaModalType = type;
    grid.innerHTML = '';
    modal.style.display = 'flex';

    items.forEach((item, index) => {
        const el = document.createElement('div');
        const hero=type==='char';
        const color=rarityColors[hero?item.stars:item.rarity];
        const name=localizedName(item);
        const school=hero?schoolOf(item):null;
        const badge=hero?'★'.repeat(item.stars):tierLabel(item.rarity);
        const prize=hero?item.stars===5?face(item):miniHero(item):buildGearPortraitHTML(item,'gear-portrait-lg');
        const status=hero?resultLabel(item):'+'+item.bonus.toFixed(2)+' '+getGearLabel(item.type);
        el.className=hero?'char-card':'gear-card-anim';
        el.style.setProperty('--rarity-color',color);
        el.title=name+' · '+status;
        el.innerHTML=`
            <div class="loot-art">${prize}${hero?icon(school.id):''}</div>
            <div class="char-stars">${badge}</div>
            <div class="char-name">${name}</div>
            <small class="result-${item.result||'relic'}">${status}</small>`;
        el.style.animationDelay = Math.min(index, 12) * 65 + 'ms';
        if (item.stars >= 4 || ['legendary','mythic'].includes(item.rarity)) el.classList.add('radiant');
        grid.appendChild(el);
    });
    modal.classList.toggle('solitary',items.length===1);
    grid.classList.toggle('troupe',type==='char' && items.length>1);
    grid.scrollTop = 0;
    revealSummons(items);
}

function closeModal() {
    endReveal();
    const modal = document.getElementById('gacha-modal');
    if (modal) modal.style.display = 'none';

    if (lastGachaModalType === 'char' && !lastGachaWasRewarded) {
        showInstantInterstitialAd();
    }
    lastGachaModalType = null;
    lastGachaWasRewarded = false;
}

setInterval(() => {
    if (!gameBooted || paused || byId('onboarding-modal').style.display==='flex' || ['expeditions','armory','forge','odds','guild','heroes'].includes(currentHall) || document.visibilityState === 'hidden' || isAdFreeze || isSdkPaused) return;
    if (pendingDroppedGear !== null || document.getElementById('overflow-modal').style.display === 'flex') {
        return; 
    }

    if (activeRun() && (currentHall || document.querySelector('.modal-overlay[style*="flex"],.wiki-drawer.open'))) return;
    newDay();
    const goldSec = calculateTotalGoldIncome();
    player.gold += goldSec;

    if (player.ownedCharacters.length > 0 && player.squadCurrentHp > 0) {
        player.timeAlive++;
        player.totalTimeAlive++;
        
        advanceMythic(1);
    }

    if (player.mythicCooldowns) {
        for (let k in player.mythicCooldowns) {
            if (player.mythicCooldowns[k] > 0) player.mythicCooldowns[k]--;
        }
    }

    if (player.goldBoostSec > 0) player.goldBoostSec--;

    if (!activeRun()) autoUseMythicAbilities();
    if (pendingDroppedGear) return;

    const maxSquadHp = calculateTotalHp();

    if (!activeRun() && combatParty().some(c => c.id === "mythic_autoheal")) {
        if (!player.mythicCooldowns.mythic_autoheal) player.mythicCooldowns.mythic_autoheal = 0;
        if (player.squadCurrentHp > 0 && player.squadCurrentHp <= maxSquadHp * 0.10 && player.mythicCooldowns.mythic_autoheal <= 0) {
            player.squadCurrentHp = maxSquadHp;
            const hasCdrChronos = player.ownedCharacters.some(c => c.id === "mythic_cdr_buff");
            player.mythicCooldowns.mythic_autoheal = Math.round(600 * (hasCdrChronos ? 0.9 : 1.0));
            showToast(t('toast_phoenix'), "#ff3366");
            rollMythicArtifactChance();
        }
    }

    if (pendingDroppedGear) return;
    if (player.squadCurrentHp > maxSquadHp) {
        player.squadCurrentHp = maxSquadHp;
    }

    if (campState.isActive) {
        campState.timeLeft--;
        currentEnemy.hp = Math.max(0, campState.timeLeft);
        player.squadCurrentHp = maxSquadHp;

        if (campState.timeLeft % 5 === 0 && campState.timeLeft > 0) {
            const tier = getDynamicDropTier(player.battleStage);
            if (Math.random() < 0.15 && getGearCountByRarity(tier) < getMaxGearLimit()) {
                const gear = generateRandomGear(tier);
                player.gearInventory.push(gear);
                campState.hasDroppedGear = true;
                showToast(t('toast_campfire_gear', { name: localizedName(gear), bonus: gear.bonus.toFixed(2), label: getGearLabel(gear.type) }), rarityColors[tier]);
                renderInventory(); 
                saveGame();
            }
        }

        if (campState.timeLeft <= 0) {
            campState.isActive = false; 
            campState.timeLeft = 0;
            const tier = getDynamicDropTier(player.battleStage);
            if (!campState.hasDroppedGear && getGearCountByRarity(tier) < getMaxGearLimit()) {
                const gear = generateRandomGear(tier);
                player.gearInventory.push(gear);
                renderInventory(); 
                saveGame();
            }
            player.journey.best = Math.max(player.battleStage, player.journey.best);
            player.battleStage++;
            spawnEnemy();
            saveGame();
        }
    } else {

        fightTurn();
        if (activeRun()) {
            resolveRunTurn();
            updateUI();
            if (++saveTimerCounter >= 5) {
                saveTimerCounter = 0;
                saveGame();
            }
            return;
        }
        if (currentEnemy.hp > 0 && player.squadCurrentHp <= 0) {
            showToast(t('toast_defeat'), "#ff3333");
            playArenaSquadWipe();
            player.bossWinStreak = 0;
            player.timeAlive = 0;
            player.battleStage = Math.max(1, player.battleStage - 1);
            player.squadCurrentHp = calculateTotalHp();
            spawnEnemy();
            saveGame();
            updateUI();
            return;
        }

        if (currentEnemy.hp <= 0) {
            const reward = campaignGold();
            player.gold += reward;
            if (currentEnemy.firstClear) showToast(say('Первая победа над боссом · +1 000 монет','First boss clear · +1,000 coins'), '#ffe193');
            
            player.bossWinStreak++;
            if (player.bossWinStreak > player.maxBossWinStreak) player.maxBossWinStreak = player.bossWinStreak;
            
            if (guild().infirmary && !isBossStage()) {
                const heal = calculateTotalHp() * guild().infirmary / 100;
                player.squadCurrentHp = Math.min(calculateTotalHp(), player.squadCurrentHp + heal);
            }
            player.journey.kills++;
            if (isBossStage()) player.journey.bosses++;
            player.journey.best = Math.max(player.battleStage, player.journey.best);
            winEffect();
            const drop = player.journey.kills === 1 || isBossStage() || Math.random() < .3;
            const tier = drop && getDynamicDropTier(player.battleStage);
            player.battleStage++;
            spawnEnemy();
            if (drop) executeMonsterDrop(tier, reward);
            else showSpoils(null, reward);
            saveGame();
        }
    }

    saveTimerCounter++;
    if (saveTimerCounter >= 30) {
        saveTimerCounter = 0;
        saveGame();
    }

    updateUI();
    maybeOpenDailyRewards();
}, 1000);

function resumeCampFromSave() {
    if (!player.savedCampState || player.battleStage % 5 !== 0) return false;

    campState.isActive = true;
    campState.timeLeft = Math.min(CAMP_SECONDS, player.savedCampState.timeLeft);
    campState.hasDroppedGear = player.savedCampState.hasDroppedGear;
    player.savedCampState = null;

    const bZone = document.getElementById('battle-zone-container');
    bZone.classList.add('camp-mode');
    currentEnemy.name = buildEnemyName();
    currentEnemy.spriteId = "camp";
    currentEnemy.maxHp = CAMP_SECONDS;
    currentEnemy.hp = campState.timeLeft;
    currentEnemy.atk = 0;
    currentEnemy.firstClear = 0;
    currentEnemy.reward = 0;
    player.squadCurrentHp = calculateTotalHp();
    setArenaResting(true);
    renderArenaEnemySide();
    return true;
}

let adTimerSec = 0;
const AD_INTERVAL_SEC = 300;
let isAdFreeze = false;
let isSdkPaused = false;

async function initPlatformSDK() {
    await Bridge.init({
        onPause: () => {
            isSdkPaused = true;
            stopSounds();
            document.body.classList.add('sdk-paused');
            flushCloudSaveNow();
        },
        onResume: () => {
            isSdkPaused = false;
            document.body.classList.remove('sdk-paused');
        }
    });

    const envLang = Bridge.getEnvLanguage();
    if (envLang) {
        const lastSeenEnvLang = gameStorage.getItem('waifu_idle_env_lang');
        const isManualOverride = gameStorage.getItem('waifu_idle_lang_manual') === '1';
        const envChanged = lastSeenEnvLang !== null && lastSeenEnvLang !== envLang;

        if (!isManualOverride || envChanged) {
            setLanguage(envLang);
            gameStorage.removeItem('waifu_idle_lang_manual');
        }
        gameStorage.setItem('waifu_idle_env_lang', envLang);
    }
}

function toggleFullscreen() {
    if (Bridge.toggleFullscreen()) {
        return;
    }
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
        document.exitFullscreen().catch(() => {});
    }
}

function freezeGameForAd(freeze) {
    isAdFreeze = freeze;
    if (freeze) stopSounds();
    const overlay = document.getElementById('ad-freeze-overlay');
    if (overlay) overlay.style.display = freeze ? 'flex' : 'none';
    document.body.classList.toggle('game-frozen', freeze);
}

function runInterstitialAd() {
    Bridge.showInterstitial({
        // фризим игру только когда реклама РЕАЛЬНО открылась на экране —
        // если SDK пропустит показ (например, из-за своего внутреннего
        // кулдауна "слишком частые вызовы"), onOpen просто не вызовется
        // и фриз-оверлей вообще не появится (никакой вспышки)
        onOpen: () => { freezeGameForAd(true); adTimerSec = 0; },
        onClose: (wasShown) => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); },
        onOffline: () => { freezeGameForAd(false); }
    });
}

/**
 * Реклама ВНЕ игрового процесса (п.4.4): показывается сразу после
 * осознанного неигрового действия игрока (открытие Справочника, закрытие
 * окна результатов призыва, активация мифической способности и т.п.).
 * Без предупреждения — по документации такая реклама должна появляться
 * почти мгновенно, задержка ≤0.33с.
 *
 * Экран фриза здесь НЕ показывается заранее: runInterstitialAd() сам
 * фризит игру только когда реклама реально открылась (колбэк onOpen).
 * Если SDK пропустит показ (слишком частый вызов), игрок просто не
 * увидит вообще ничего — ни фриза, ни рекламы, без "вспышки" экрана.
 */
function showInstantInterstitialAd() {
    if (!activeRun() && Bridge.getPlatform() !== 'none' && adTimerSec >= 120) runInterstitialAd();
}

/**
 * Реклама В ПРОЦЕССЕ игры (п.4.4, real-time игра): показывается по
 * таймеру во время активного геймплея, поэтому ОБЯЗАТЕЛЬНО заметное
 * 3-секундное предупреждение с паузой перед стартом ролика. Это
 * единственный случай, когда предупреждение вообще показывается —
 * реклама по действиям игрока (см. showInstantInterstitialAd) идёт
 * без предупреждения.
 */
function showTimedInterstitialAd() {
    freezeGameForAd(true);

    const overlay = document.getElementById('ad-freeze-overlay');
    const numberEl = document.getElementById('ad-warning-number');
    const titleEl = document.getElementById('ad-freeze-title');
    const subEl = document.getElementById('ad-freeze-sub');
    if (!overlay || !numberEl || !titleEl) {
        runInterstitialAd();
        return;
    }

    overlay.classList.add('ad-warning-mode');
    if (subEl) subEl.style.display = 'none';

    let count = 3;
    numberEl.textContent = count;
    titleEl.textContent = t('ad_warning_title', { n: count });

    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            numberEl.textContent = count;
            titleEl.textContent = t('ad_warning_title', { n: count });
        } else {
            clearInterval(timer);
            overlay.classList.remove('ad-warning-mode');
            if (subEl) subEl.style.display = '';
            titleEl.textContent = t('ad_freeze_title');
            runInterstitialAd();
        }
    }, 1000);
}

function getAdSummonAmount() {
    return 1;
}

function handleRewardedSummon() {
    freezeGameForAd(true);
    const started = Bridge.showRewarded({
        onRewarded: () => grantPulls(getAdSummonAmount(), true),
        onClose: () => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); showToast(t('toast_ad_unavailable'), '#ff9800'); }
    });
    if (!started) {
        freezeGameForAd(false);
        showToast(t('toast_ad_unavailable'), '#ff9800');
    }
}

setInterval(() => {
    if (!gameBooted || paused || byId('onboarding-modal').style.display==='flex' || currentHall === 'expeditions' || activeRun() || document.hidden || Bridge.getPlatform() === 'none' || isAdFreeze || isSdkPaused) return;
    adTimerSec++;
    if (adTimerSec >= AD_INTERVAL_SEC) {
        adTimerSec = 0;
        showTimedInterstitialAd();
    }
}, 1000);

/**
 * Rewarded-видео: бесплатная перековка без затрат 3х реликвий.
 * Тир фиксирован на 'common' с тем же шансом эволюции (25%), что и у
 * обычной перековки — чтобы не давать award слишком мощный предмет
 * бесплатно за рекламу.
 */
function watchAdForBonusReforge() {
    freezeGameForAd(true);
    const started = Bridge.showRewarded({
        onRewarded: () => {
            const tier = 'common';
            const tiersOrder = ['common', 'rare', 'epic', 'legendary'];
            const currentIndex = tiersOrder.indexOf(tier);
            let finalTier = tier;
            if (currentIndex < tiersOrder.length - 1 && Math.random() <= 0.25) {
                finalTier = tiersOrder[currentIndex + 1];
            }
            const item = generateRandomGear(finalTier);
            player.gearInventory.push(item);
            showToast(t('toast_ad_reforge', { name: localizedName(item) }), rarityColors[finalTier] || '#4caf50');
            renderInventory();
            updateUI();
            saveGame();
        },
        onClose: () => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); showToast(t('toast_ad_unavailable'), '#ff9800'); }
    });
    if (!started) {
        freezeGameForAd(false);
        showToast(t('toast_ad_unavailable'), '#ff9800');
    }
}

/**
 * Rewarded-видео: временный буст золота x2 на 5 минут.
 * Если буст уже активен — досмотренная реклама просто продлевает его.
 */
function watchAdForGoldBoost() {
    freezeGameForAd(true);
    const started = Bridge.showRewarded({
        onRewarded: () => {
            player.goldBoostSec = (player.goldBoostSec || 0) + 300;
            showToast(t('toast_ad_gold_boost', { m: Math.floor(player.goldBoostSec / 60) }), '#ffd700');
            updateUI();
            saveGame();
        },
        onClose: () => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); showToast(t('toast_ad_unavailable'), '#ff9800'); }
    });
    if (!started) {
        freezeGameForAd(false);
        showToast(t('toast_ad_unavailable'), '#ff9800');
    }
}

/**
 * Rewarded-видео: ускорить приход мифической сущности на 1 минуту.
 */
function watchAdForMythicSpeedup() {
    freezeGameForAd(true);
    const started = Bridge.showRewarded({
        onRewarded: () => {
            advanceMythic(60);
            showToast(t('toast_ad_mythic_speedup', { m: 1 }), '#ffd700');
            updateUI();
            saveGame();
        },
        onClose: () => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); showToast(t('toast_ad_unavailable'), '#ff9800'); }
    });
    if (!started) {
        freezeGameForAd(false);
        showToast(t('toast_ad_unavailable'), '#ff9800');
    }
}

/**
 * Rewarded-видео: сбросить кулдаун конкретной мифической способности и
 * сразу же её применить. Реклама тут САМА является наградным действием,
 * поэтому дополнительный interstitial поверх не показываем.
 */
function watchAdToUseMythicAbilityNow(heroId) {
    if (activeRun()) return showToast(say('Только в кампании','Campaign only'));
    if ((player.mythicCooldowns[heroId] || 0) <= 0) return;
    freezeGameForAd(true);
    const started = Bridge.showRewarded({
        onRewarded: () => {
            player.mythicCooldowns[heroId] = 0;
            showToast(t('toast_ad_mythic_cd_reset'), '#ffd700');
            useMythicAbility(heroId);
        },
        onClose: () => { freezeGameForAd(false); },
        onError: () => { freezeGameForAd(false); showToast(t('toast_ad_unavailable'), '#ff9800'); }
    });
    if (!started) {
        freezeGameForAd(false);
        showToast(t('toast_ad_unavailable'), '#ff9800');
    }
}

document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

document.addEventListener('selectstart', (e) => {
    e.preventDefault();
});

document.addEventListener('dragstart', (e) => {
    e.preventDefault();
});

let cloudSaveTimer = null;
const CLOUD_SAVE_DEBOUNCE_MS = 4000;

function scheduleCloudSave() {
    if (resettingProgress) return;
    if (!Bridge.hasCloudSave()) return;
    clearTimeout(cloudSaveTimer);
    cloudSaveTimer = setTimeout(() => {
        try {
            const payload = JSON.parse(JSON.stringify(player));
            Bridge.saveCloudData(payload, false);
        } catch (e) {
            console.warn('Не удалось подготовить данные для облачного сохранения:', e);
        }
    }, CLOUD_SAVE_DEBOUNCE_MS);
}

function flushCloudSaveNow() {
    // Never let the "save on tab-hide / page-unload" safety net resurrect old
    // progress: this fires on beforeunload, which also fires for the reload()
    // we trigger right after a confirmed reset. Without this guard it would
    // re-upload the (still in-memory) pre-reset player object with flush:true
    // *after* the reset's own empty write, silently undoing the reset.
    if (resettingProgress) return;
    if (!Bridge.hasCloudSave()) return;
    clearTimeout(cloudSaveTimer);
    try {
        const payload = JSON.parse(JSON.stringify(player));
        Bridge.saveCloudData(payload, true);
    } catch (e) {  }
}

window.addEventListener('beforeunload', () => { if (gameBooted) { saveGame(); flushCloudSaveNow(); } });
document.addEventListener('visibilitychange', () => {
    if (!gameBooted) return;
    if (document.visibilityState === 'hidden') {
        stopSounds();
        saveGame();
        flushCloudSaveNow();
    } else {
        collectOfflineIncome();
        updateUI();
        showOfflineReport();
        saveGame();
        maybeOpenDailyRewards();
    }
});

/**
 * Ждёт, пока браузер реально отрисует текущее состояние DOM на экране.
 * Один rAF гарантирует только то, что мы попали в очередь СЛЕДУЮЩЕГО кадра,
 * но не то, что он уже отрисован — поэтому ждём callback ВТОРОГО rAF,
 * который браузер вызывает уже после того, как первый кадр отрисован.
 * Это нужно, чтобы notifyGameReady() не срабатывал на кадр, который
 * ещё физически не попал на экран (иначе SDK-индикатор "игра готова"
 * загорается раньше, чем игра реально видна).
 */
function waitForNextPaint() {
    return new Promise(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
}

const assetCache=new Map();

async function preloadAssets(){
    const world=[
        'aegis.png','buckler.png','crest.png','gilded.png','sigils.png','icon-192.png','icon-512.png',
        'anvil.webp','artifacts.webp','buildings.webp','cavern.webp','expeditions.webp','guardians.webp',
        'guild.webp','shrine.webp','stars.webp','vale.webp','wish.webp'
    ];
    const paths=[
        ...world.map(name=>'world/'+name),
        ...Object.keys(CHARACTER_BY_ID).map(id=>'characters/'+id+'.png'),
        ...Object.values(GEAR_POOLS).flat().map(g=>'gears/'+g.id+'.png'),
        ...MONSTER_TYPE_IDS.flatMap(id=>['mobs/'+id+'.png','mobs/'+id+BOSS_SPRITE_SUFFIX+'.png']),
        'mobs/camp.png'
    ];
    const jobs=paths.map(path=>{
        const img=new Image();
        assetCache.set(path,img);
        img.src='assets/'+path;
        return img.decode();
    });
    jobs.push(document.fonts.load('700 16px ArenaPixel','Арена 123'));
    for(const sound of Object.values(sounds)){
        sound.preload='auto';
        jobs.push(new Promise((resolve,reject)=>{
            if(sound.readyState>=2)return resolve();
            if(sound.error)return reject(sound.error);
            sound.addEventListener('loadeddata',resolve,{once:true});
            sound.addEventListener('error',reject,{once:true});
        }));
    }
    const label=byId('arrival-label'), count=byId('arrival-count'), fill=byId('arrival-fill');
    let done=0,failed=0;
    label.textContent=say('Собираем отряд','Gathering the party');
    const loading=Promise.all(jobs.map(async job=>{
        try{await job}catch{failed++}
        const pct=Math.floor(++done/jobs.length*100);
        count.textContent=pct+'%';
        fill.style.width=pct+'%';
    }));
    let timer;
    await Promise.race([loading,new Promise(resolve=>timer=setTimeout(resolve,12000))]);
    clearTimeout(timer);
    if(failed || done<jobs.length)console.warn('Assets unavailable:',failed+jobs.length-done);
    label.textContent=say('Входим на арену','Entering the arena');
}

async function bootGame() {
    const assets=preloadAssets();
    await initPlatformSDK();
    applyStaticTranslations();
    Bridge.notifyLoadingStart();

    const [loaded] = await Promise.all([loadGame(),assets]);
    if (!loaded) {
        byId('arrival-count').hidden = true;
        byId('arrival-label').textContent = say('Сохранение повреждено. Нет исправной копии.', 'Save damaged. No usable backup found.');
        const reset = byId('arrival').querySelector('button');
        reset.textContent = say('Стереть прогресс и начать заново', 'Erase progress and start over');
        reset.onclick = () => {
            if (!window.confirm(t('confirm_reset2'))) return;
            gameStorage.removeItem(SAVE_KEY);
            gameStorage.removeItem(BACKUP_KEY);
            location.reload();
        };
        reset.hidden = false;
        return;
    }
    prepareAdventure();
    if (player.pendingDrop) {
        pendingDroppedGear = player.pendingDrop;
        openOverflowModal();
    }
    if (activeRun()) {
        currentEnemy = activeRun().enemy;
        refreshEnemyNameLocalization();
        renderArenaEnemySide();
    } else if (!resumeCampFromSave()) {
        spawnEnemy();
        const saved = player.encounter;
        if (saved?.stage === player.battleStage && !campState.isActive && Number.isFinite(saved.hp) && saved.hp >= 0) {
            currentEnemy.hp = Math.min(saved.hp, currentEnemy.maxHp);
            currentEnemy.turn = saved.turn || 0;
            currentEnemy.freeze = saved.freeze || 0;
            currentEnemy.guard = saved.guard || 0;
            currentEnemy.guardCD = saved.guardCD || 0;
        }
    }
    renderInventory();
    applyStaticTranslations();
    updateUI();
    saveGame();
    document.body.style.visibility = 'visible';
    if(!player.settings.low){
        await byId('arrival').animate([{opacity:1},{opacity:1,offset:.56},{opacity:0}],{duration:660}).finished;
    }
    byId('arrival').remove();
    gameBooted = true;

    Bridge.notifyLoadingStop();
    Bridge.notifyGameplayStart();

    // Дожидаемся подтверждённой отрисовки кадра и только ПОСЛЕ этого
    // сигналим платформе, что игра готова и интерактивна.
    await waitForNextPaint();
    Bridge.notifyGameReady();


    if (recoveredProgress) showToast(say('Прогресс восстановлен из резервной копии', 'Progress restored from backup'));
    showOfflineReport();
    maybeOpenDailyRewards();
}

const ONBOARDING_SLIDES = [
    ['start','map','vale',['Первые бои','First battles'],[
        ['Отряд атакует сам. На каждом четвёртом этапе из пяти вас ждёт босс, затем привал с полным лечением.','Your party attacks automatically. Each group of five stages ends with a boss on stage four and a healing camp on stage five.'],
        ['На привале выберите один дар. Он действует до следующей остановки.','Choose one boon in camp. It lasts until the next stop.'],
        ['Если проиграли, отряд отступит на этап. Попробуйте сменить капитана или переставить героинь.','Defeat costs one stage. Try switching captains or moving heroes between slots.']
    ]],
    ['heroes','heroes','vale',['Расстановка героинь','Party formation'],[
        ['В «Героинях» выберите номер, затем героиню из резерва или «Поменять с». Ячейки 1–2 дают героине +45% HP, ячейки 3–5 дают +30% атаки.','In Heroes, select a slot and a replacement. Slots 1–2 give that hero +45% HP. Slots 3–5 give +30% ATK.'],
        ['Три героини одной стихии дают отряду +25% атаки. Четыре разные стихии дают +30% HP.','Three heroes of one element grant +25% party ATK. Four different elements grant +30% party HP.'],
        ['Выберите место и нажмите «Назначить капитаном». У каждой богини особое умение капитана. В резерве героини добывают монеты.','Select a slot and tap Set as captain. Each goddess has a unique captain skill. Reserves earn coins.']
    ]],
    ['battle','shield','shrine',['Капитан и щит','Captain and Guard'],[
        ['Нажмите на портрет под ареной. Если стихия капитана совпадает со значком у имени врага, отряд наносит на 30% больше урона.','Tap a portrait below the arena. Match the captain’s element to the icon beside the enemy name for 30% more party damage.'],
        ['При 100 энергии доступно умение капитана. Перед пятым ударом босса оставьте 30 энергии на щит.','Cast the captain’s skill at 100 energy. Save 30 for Guard before the boss’s fifth strike.'],
        ['Нажмите «Щит» при предупреждении. Следующие два удара слабее на 90%. Блок мощного удара считается парированием.','Use Guard when the warning appears. The next two hits deal 90% less damage. Blocking a heavy hit counts as a parry.']
    ]],
    ['odds','star','wish',['Призыв и гарант','Summons and guarantees'],[
        ['Стартовые 10 призывов стоят по 100 монет. Затем каждый день 10 по 2 000, ещё 10 по 3 000, остальные по 5 000. Нажмите на портрет баннера, чтобы выбрать цель.','After 10 starter summons at 100 coins each, daily prices are 2,000 for each of the first 10, 3,000 for each of the next 10, then 5,000. Tap the banner portrait to choose a target.'],
        ['За 60 призывов гарантирована хотя бы одна героиня 5★. Получение любой 5★ обнуляет счётчик.','You get at least one 5★ in 60 summons. Any 5★ resets the counter.'],
        ['Шанс получить выбранную героиню при выпадении 5★ равен 50%. Если выпала другая, следующая 5★ точно будет целью.','A 5★ has a 50% chance to be your target. If you miss, the next 5★ is guaranteed to be your target.']
    ]],
    ['pieces','comet','wish',['Фрагменты и копии','Fragments and copies'],[
        ['Для героини 3★ соберите три её фрагмента, для 4★ нужны пять. Они объединяются автоматически.','Collect three matching fragments for a 3★ or five for a 4★. They fuse automatically.'],
        ['Каждые 10 призывов дают комету. Во вкладке «Фрагменты» за кометы можно докупить недостающие части.','Every 10 summons grant a comet. Spend comets on missing pieces in Fragments.'],
        ['Копии усиливают героиню. После десятой лишние копии превращаются в жетоны. Точные характеристики есть в справочнике.','Copies increase stats. Extra copies after the tenth become tokens. Check the Codex for exact stats.']
    ]],
    ['armory','forge','anvil',['Реликвии и руны','Relics and runes'],[
        ['В Затонувшем храме выберите тип добычи. В кузне выберите героиню, затем реликвию. Зелёные числа показывают прирост после замены.','Choose your loot type in the Sunken Temple. In the forge, select a hero and a relic. Green numbers show gains after swapping.'],
        ['Закалите предмет хотя бы до +1. Нанесение руны стоит 2 осколка и заменяет старую руну.','Temper a relic to at least +1. Inscribing a rune costs 2 shards and replaces its old rune.'],
        ['Соберите 2 или 4 одинаковые руны на героинях в бою. Пламя усиливает умения, Иней лечит при парировании, Искра ускоряет заряд.','Equip 2 or 4 matching runes on active heroes. Blaze boosts skills, Rime heals on parries and Spark adds energy.']
    ]],
    ['treasures','gem','cavern',['Артефакты и тренировки','Artifacts and training'],[
        ['Пройдите три волны в Гробнице солнца. Вы получите случайный новый артефакт с доступной глубины. Если все найдены, получите осколки.','Clear three waves in the Solar Tomb for a random new artifact from that depth’s pool. Once you own them all, you earn extra shards.'],
        ['Наденьте до двух артефактов на отряд. В запасе они не дают бонусов. Смена бесплатна.','Equip up to two party artifacts. Stored artifacts grant no bonus. Swapping is free.'],
        ['Монеты и осколки повышают уровень артефакта до 10. Тренировки за монеты усиливают весь отряд навсегда.','Spend coins and shards to upgrade artifacts up to level 10. Training costs coins and permanently boosts the whole party.']
    ]],
    ['expeditions','skull','cavern',['Данжи и печати','Dungeons and seals'],[
        ['На карте выберите глубину. Победа открывает следующую. Режим ×5 запускает пять заходов подряд.','Pick a depth on the map. Win to unlock the next one. Select ×5 for five runs in a row.'],
        ['В испытании за 22 секунды снимите две печати и победите босса. Пока есть печати, у него остаётся хотя бы 1 HP.','In trials, remove both seals and defeat the boss in 22 seconds. Seals prevent the boss from dropping below 1 HP.'],
        ['В храме парируйте два мощных удара. В гробнице парируйте один и примените умение вручную.','Parry two heavy hits in the Temple. In the Tomb, parry once and manually cast your skill.']
    ]],
    ['tower','storm','shrine',['Башня и рейд','Tower and raid'],[
        ['Перед боем в Башне смотрите условие этажа. В Затишье нет критов, а в Зеркале особенно важна стихия капитана.','Read each Tower floor’s rule. Silence prevents critical hits. Mirror makes matching elements crucial.'],
        ['Каждый третий этаж даёт комету, каждый пятый приносит тройную награду жетонами.','Every third floor gives a comet. Every fifth floor triples the token reward.'],
        ['В рейде за 30 секунд пройдите как можно больше фаз дракона. За каждую дают 2 осколка, максимум 20 за рейд.','Clear as many dragon phases as possible in 30 seconds. Earn 2 shards per phase, up to 20 per raid.']
    ]],
    ['guild','guild','guild',['Гильдия и ресурсы','Guild and resources'],[
        ['Рекорд кампании открывает ранги гильдии. Улучшайте постройки за монеты и голубые осколки.','Your best campaign stage unlocks guild ranks. Upgrade buildings with coins and blue shards.'],
        ['Караван собирает 25% дохода офлайн до лимита ранга. Улучшение продлевает сбор на 30 минут. Точный расчёт ищите в разделе «Ресурсы».','The caravan earns 25% of income offline up to the rank cap. Each upgrade adds 30 minutes. See Resources for your rate.'],
        ['Фиолетовые жетоны нужны для ковки и покупки копий. Осколки расходуются на руны, артефакты и постройки.','Use purple tokens for crafting and copies. Spend shards on runes, artifacts and buildings.']
    ]],
    ['quests','chest','guild',['Задания и достижения','Quests and achievements'],[
        ['Во вкладке «Задания» нажмите на узел главы, чтобы посмотреть цель и награду. Заберите награду текущей цели для перехода дальше.','Tap a chapter node in Quests to preview its goal and reward. Claim the current reward to advance.'],
        ['Три награды дня открывают сундук. В «Летописи» копите дни с заданиями и победами. Награда — билеты на выбор 4★. Пропуски ничего не отнимают.','Three daily rewards unlock the chest. Chronicle counts separate days of quests and victories. Earn 4★ choice tickets, even if you skip days.'],
        ['Готовые достижения идут первыми. Нажмите на ступень, чтобы посмотреть требования, или заберите все доступные награды сразу.','Ready achievements appear first. Tap a tier for requirements or claim all available rewards together.']
    ]],
    ['goddess','crown','wish',['Встреча с богиней','Meeting a goddess'],[
        ['Загляните во вкладку «Богини». Для встречи выполните указанную цель и дождитесь окончания отсчёта.','Check Goddesses for the current goal. Meet it and wait for the timer to finish.'],
        ['Для следующей встречи могут понадобиться победы в Башне или испытаниях. Следите за шкалой прогресса.','The next meeting may require Tower wins or completed trials. Check your progress bar.'],
        ['Одна богиня ждёт в дарах третьего дня. Откройте «Дары дня» после достижения четвёртого этапа.','One goddess is reserved for day three. Open Daily Gifts after reaching stage four.']
    ]]
];
let onboardingIndex = 0;

function lessonList(){
    return ONBOARDING_SLIDES.map(([id,symbol,,title])=>
        `<button class="lesson" onclick="showOnboarding('${id}')">${icon(symbol)}<span>${tr(title)}</span>›</button>`).join('');
}

function explainHall(){
    const topic=currentHall==='expeditions'?pageKey:currentHall;
    const related={hub:'expeditions',result:'expeditions',medals:'quests',stats:'battle',forge:'armory',odds:wishTab==='pieces'?'pieces':'odds'};
    showOnboarding(related[topic]||topic);
}

function renderOnboardingSlide() {
    const [,symbol,scene,title,lines]=ONBOARDING_SLIDES[onboardingIndex];
    const panel=byId('onboarding-modal');
    byId('onboarding-slide-img').src='assets/world/'+scene+'.webp';
    byId('onboarding-slide-title').innerHTML=icon(symbol)+tr(title);
    byId('onboarding-slide-bullets').innerHTML=lines.map(pair=>'<li>'+tr(pair)+'</li>').join('');
    byId('onboarding-dots').innerHTML=ONBOARDING_SLIDES.map(([id,key,,name],i)=>
        `<button class="lesson-tab" title="${tr(name)}" aria-label="${tr(name)}" aria-pressed="${onboardingIndex===i}" onclick="showOnboarding('${id}')">${icon(key)}</button>`).join('');
    byId('lesson-number').textContent=(onboardingIndex+1)+' / '+ONBOARDING_SLIDES.length;
    byId('btn-onboarding-prev').disabled=onboardingIndex===0;
    const last=onboardingIndex===ONBOARDING_SLIDES.length-1;
    byId('btn-onboarding-next').textContent=last?t('btn_close'):t('onboarding_next');
    panel.querySelector('.lesson-body').scrollTop=0;
    turnPage(panel.querySelector('.lesson-body'));
}

function showOnboarding(id='start') {
    onboardingIndex=Math.max(0,ONBOARDING_SLIDES.findIndex(slide=>slide[0]===id));
    byId('onboarding-modal').style.display='flex';
    renderOnboardingSlide();
}

function onboardingNext() {
    if(onboardingIndex+1===ONBOARDING_SLIDES.length){
        skipOnboarding();
        if(!currentHall && !byId('wiki-drawer').classList.contains('open'))highlightSummonSection();
        return;
    }
    onboardingIndex++;
    renderOnboardingSlide();
}

function onboardingPrev() {
    if(!onboardingIndex)return;
    onboardingIndex--;
    renderOnboardingSlide();
}

function skipOnboarding() {
    byId('onboarding-modal').style.display='none';
    gameStorage.setItem('waifu_idle_onboarding_seen','1');
}

function highlightSummonSection() {
    const section = document.querySelector('.banner-section');
    if (!section) return;
    section.classList.add('summon-highlight');
    section.scrollIntoView({ behavior: player.settings.low?'instant':'smooth', block: 'center' });
}

function clearSummonHighlight() {
    const section = document.querySelector('.banner-section');
    if (section) section.classList.remove('summon-highlight');
}

bootGame().catch(error=>{
    console.error(error);
    if(!byId('arrival'))return;
    byId('arrival-label').textContent=say('Не удалось открыть игру','Game failed to load');
    const retry=byId('arrival').querySelector('button');
    retry.textContent=say('Повторить','Retry');
    retry.hidden=false;
});
