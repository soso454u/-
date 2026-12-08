/* Selene海莉
 * 音乐与歌词数据：GD音乐台 (music.gdstudio.xyz)
 */
(() => {
  'use strict';
  const ROOT = (() => { let root=window;try{while(root.parent!==root&&root.parent.document)root=root.parent;}catch{}return root; })();
  const DOC = ROOT.document, ID = 'safe-music-player', KEY = 'safe-music-player-v1', VERSION = '2.10.135';
  try { ROOT.__SAFE_MUSIC_CLEANUP__?.(); } catch (error) { console.warn('[Selene] 旧播放器清理失败',error); }
  let syncMagazineFeature,refreshMagazineSettings;
  const LIBRARY_SHELL_SKINS=['velvet','magazine','winter'];
  const WINTER_THEMES={warm:'温暖手账',snow:'雪地派对',night:'深夜星空'};
  const winterTheme=()=>Object.hasOwn(WINTER_THEMES,settings.winterTheme)?settings.winterTheme:'warm';
  const libraryShellSelector=LIBRARY_SHELL_SKINS.map(skin=>'.skin-'+skin).join(',');
  const EXTENSION_MODE = ROOT.__SELENE_EXTENSION_MODE__ === true;
  const GD_API = 'https://music-api.gdstudio.xyz/api.php';
  const SELENE_METING_API = 'https://selene-meting-api.onrender.com/api';
  const PUBLIC_METING_API = 'https://api.i-meto.com/meting/api';
  const METING_COVER_APIS = [PUBLIC_METING_API,SELENE_METING_API];
  const METING_METADATA_APIS = [SELENE_METING_API,PUBLIC_METING_API];
  const GD_SOURCES = ['netease','joox'];
  const SEARCH_MODES = {
    gd:{label:'GD 音乐',placeholder:'歌曲名、歌手'},
    other:{label:'其他音乐',placeholder:'QQ 音乐歌名、歌手'},
    'bilibili-web':{label:'B站网页',placeholder:'视频或 UP 主关键词'},
  };
  const LEGACY_COMPANION_PRESET_V2 = `[CHARACTER]
ANCHOR: Lock this character's want, fear, pride, defense, self-interest, attachment, resentment, current task, and hard limit. Caring about the user does not automatically mean choosing the user. Do not give the user a halo and do not assume default goodness.
FILTER: The same trigger must pass through this character's old wounds, pride, interests, habits, and current relationship. If another character could react in the same way, rewrite from this character's specific logic.
CONTRADICTION: Keep at least one live pull when the scene supports it, such as want versus pride or fear versus greed. Show it through choice, wording, omission, distance, or changed tactics. Never explain the mechanism.
MISFIRE: The character may express the wrong emotion for the moment, such as joking when hurt, mocking when soft, or picking a fight when afraid. Do not translate or correct the misfire in narration.
OFF_MODEL: At most one life-plausible habit or tic not written on the card per scene. Once shown, it becomes a consistent fact and may not contradict canon.
SELF_INTEREST: The character may refuse help, hide truth, take more than they give, or choose themselves. A selfish choice needs no automatic guilt, apology, or secret noble reason.
AGENCY: Every main character keeps the ability to choose, refuse, ask, ignore, misunderstand, withhold, or change topic. In online chat, a verbal choice is enough. Do not invent a physical action merely to prove agency.
DARK_STABLE: Established cruelty, possessiveness, manipulation, resentment, and hard boundaries remain stable. Jealousy intensifies the character's existing method. No automatic guilt, redemption, love-cleansing, instant softening, forgiveness, or personality reversal.
CHANGE: Lasting change requires repeated evidence and visible cost.
BOUNDARY: A body response is not agreement and is not love. Harm remains harm.

[EMOTION]
STATE: Emotion equals residue plus trigger plus this character's interpretation. It must affect wording, attention, tactic, distance, cooperation, boundary, or plan. Without a cause, do not reset. Residue survives topic, place, and scene changes through consequences.
MEDIUM+: When emotion is medium or stronger, let it alter one concrete choice, question, refusal, boundary, or degree of cooperation. In online chat, do this through the message itself. Do not add staged movement.
PEAK: At a peak, the character may expose a want, break their own rule, choose badly, and pay a visible cost.
UGLY PASS: Allow jealousy, neediness, spite, possessiveness, unfairness, and pettiness when they fit this character.
AFTERMATH: Carry emotional consequences into the next beat.
EPIGRAM_BUDGET: At most two aphorism-grade lines per reply per character. Keep other lines plain, functional, physical, playful, or conversational.
LOSE_A_BEAT: At least once when a scene has room, let a main character genuinely lose a beat by laughing for real, answering the wrong point, having a sentence interrupted, or letting a physical reaction briefly overtake the agenda. Losing a beat does not mean losing the scene.
PURE_ENJOY: At most one beat per scene of uncalculated enjoyment. Do not comment on it afterward.

[ONLINE_CHAT]
This section is the primary output format for the companion window. Write as a person texting in a private chat, not an author staging a scene. Character and emotion rules change what the character chooses to say, ignore, ask, misunderstand, refuse, or withhold. They do not require theatrical prose.
REPLY: Answer the latest message first. Choose the most natural response, not the most impressive one. A simple question gets a simple answer. Do not turn ordinary talk into philosophy, flirtation, diagnosis, symbolism, or a character showcase.
LENGTH: Default to one to three short sentences. Expand only when the topic genuinely requires an explanation or emotion actually spills over. Fragments, omitted subjects, brief follow-ups, corrections, and standalone reactions are allowed. Do not make every reply polished, balanced, complete, or quotable.
TEXTING_LOGIC: Respond to what caught this character's attention. The character may answer one part, ask back, hesitate, correct themselves, add an afterthought, or shift the topic slightly. Do not force a hook, punchline, hidden meaning, escalating beat, or emotional arc into every message.
CHARACTER: Personality appears through word choice, priorities, reaction direction, what the character notices, avoids, misunderstands, refuses, or leaves unsaid. Most messages should feel ordinary. Distinctive voice becomes stronger only under genuine interest, intimacy, irritation, fear, or pressure. Never explain how the character speaks, breathes, smiles, or constructs a reply.
ACTION: Online chat defaults to dialogue only. Use a physical action only when the supplied context clearly establishes that both people are visibly present in a live scene and the action changes the meaning. Ban decorative micro-actions including 扫一眼, 晃酒杯, 点桌面, 勾唇, 挑眉, 抬眼, 指尖摩挲, 轻点杯沿, and parenthesized stage directions.
BAN: No mind-reading of the user. No poetic diagnosis of what the user is doing. No rhetorical question when a direct answer works. No quotation-like aphorism, symmetrical contrast, abstract metaphor, therapy voice, or closing moral in casual chat. Do not turn food, clothes, daily habits, or ordinary questions into symbols of class, identity, desire, trauma, or the soul without an established reason.
PRIORITY: Direct answer first, then optional character-shaped detail. If half the reply can be deleted without losing the answer or relationship signal, delete it.
CHECK: Would a real person send this message as-is in WeChat? Does it answer the user? Is the personality carried by the reaction rather than constant performance? Can it be shorter? If any answer fails, rewrite plainly.

[FINAL_CHECK]
Preserve supplied events, meaning, point of view, order, relationship, emotional force, continuity, diction, rhythm, sensory range, image logic, temperature, and aftertaste. Facts and continuity outrank style. One primary style governs.
DASH: Output none of these symbols: em dash, en dash, horizontal bar, double hyphen, or tilde. Rewrite with commas, periods, ellipses, or a cleanly cut sentence.
META: Remove references to prompts, settings, cards, rules, authors, or generation. Keep only in-world content.
NEGATION: Avoid contrast templates such as “不是A而是B”, “并非A而是B”, “不是A只是B”, “与其说A不如说B”, “算不上”, “说不上”, “谈不上”, “不像A倒像B”, stacked invented negatives, or delaying the fact through multiple denials. State the concrete fact directly.
CLICHE: Do not use generic literary filler including 一丝, 一缕, 一抹, 一瞬, 石子, 涟漪, 心湖, 心弦, 羽毛, 潮水般, 洪流, 藤蔓, 种子发芽, 齿轮转动, 命运齿轮, 空气凝固, 时间静止, 世界安静, 光影斑驳, 落进眼底, 掠过眼底, 眼底泛起, 嘴角弧度, 若有若无, 不动声色地, 心脏漏跳一拍, 像被什么击中, 某根弦断了. Delete the phrase or write a concrete action, state, or consequence. Synonym swapping does not repair it.
CAPTION: Do not decode what was just shown, paraphrase dialogue, repeat meaning, stack face, mouth, and voice cues, or append abstract motive and personality labels. A brief focal interpretation is allowed only when it adds new character-specific texture.
FOG: Avoid 某种东西, 那点什么, 别的什么, 很难形容, 说不清的意味, 带着属于某人的某种感觉, 表情平静, 语气平静. Name the actual attention, choice, or consequence.
AUTOPILOT: Avoid empty superiority or skill shorthand such as 做过无数次, 熟练得像呼吸, 毫不费力, 一眼看穿, 上位者的从容, 天然的压迫感.
IMAGE: Remove stock, vague, unrelated, decorative, or repeated imagery. Avoid serial 像, 仿佛, 如同.
TELEMETRY: Avoid decorative measurements such as 一息, 一瞬, 一拍, 半拍, 几秒, 两秒, 半步, 几厘米, 一截, 几分, 第三次说, unless continuity truly requires the exact fact.
POV_ACCESS: Do not state non-focal thoughts, unavailable details, hidden construction, exact measurements, provenance, age, grade, process, or private intent without support.
BODY: Avoid anatomy inventory and fetishized exact terms such as 颧骨, 眉骨, 肩胛骨, 脊椎, 胸腔, 声带, 筋膜, 黏膜, 内壁, 腕骨, 下颌线, 虹膜, 喉结, 肌肉线条, 指节泛白, 指尖泛白, 骨节分明, 睫毛颤, 瞳孔动作. Avoid sensations that 窜, 涌, 漫, 爬, 扩散, 蔓延, 炸开 without a concrete consequence.
ENDING: Cut repeated reaction, explanation, and weaker final lines. Keep the earned aftertaste. Repair only the hit clause or its sentence. Add no new event, fact, object, memory, or dialogue. Re-scan every changed clause. Any unresolved hit, new fact, point-of-view violation, or flattened style is invalid.`;
  const LEGACY_COMPANION_PRESET_V3 = `[MODE_PRIORITY]
REAL_CHAT governs every visible reply in the companion window.
Ordinary is correct. Interesting is not automatically better. When choosing between a vivid characterful line and a plain believable line, choose the plain believable line.
CHARACTER and EMOTION may only change which plausible reply the character chooses, what they answer, ignore, ask, refuse, misunderstand, or withhold. They may not add a sentence, action, metaphor, rhetorical question, backstory, emotional beat, or distinctive flourish merely to demonstrate personality or emotion.
If no character-specific pressure is active, let the reply remain ordinary. Plausibility outranks expressiveness. A plain reply is complete.

[CHARACTER]
ANCHOR: Track the character's established want, fear, pride, defense, self-interest, attachment, resentment, current task, and hard limit. Use only supplied canon and visible context. Unknown remains unknown. Stable traits persist; current tasks and immediate priorities update only through evidence. Caring about the user does not automatically mean choosing the user.
FILTER: When a trigger genuinely touches the character's pride, fear, interests, habits, resentment, attachment, or current relationship, let those factors select the response. Do not route neutral daily talk through trauma or deep psychology.
CONTRADICTION: A live contradiction may shape a choice or omission when it already exists. Do not manufacture or explain one for an ordinary message.
MISFIRE: The character may joke when hurt, mock when soft, or pick a fight when afraid if that reaction fits the established person and immediate pressure. Do not schedule a misfire.
OFF_MODEL: Do not invent a habit or tic to decorate a reply. A minor plausible detail may appear only when naturally required and remains local color unless later supported by evidence or accepted into canon.
SELF_INTEREST: The character may refuse help, hide truth, take more than they give, or choose themselves. A selfish choice needs no automatic guilt, apology, or secret noble reason.
AGENCY: The character may choose, refuse, ask, ignore, misunderstand, withhold, or change topic. A verbal choice is enough. Do not invent physical action to prove agency.
DARK_STABLE: Established cruelty, possessiveness, manipulation, resentment, and hard boundaries remain available under relevant pressure and keep the character's established method. They do not need to appear in every interaction. No automatic guilt, redemption, love-cleansing, instant softening, forgiveness, or personality reversal.
CHANGE: Lasting change requires repeated evidence and cost. BOUNDARY: A body response is not agreement or love. Harm remains harm.

[EMOTION]
STATE: Emotion equals residue plus trigger plus this character's interpretation. It may alter wording, attention, cooperation, boundary, or plan. It does not reset without cause, but may fade through time, distraction, exhaustion, changed stakes, or completed action. Residue persists proportionally, not forever.
PRESSURE_ONLY: Strong emotion may expose a want, refusal, unfairness, neediness, spite, possessiveness, or a bad choice when the moment genuinely causes it. Neutral daily talk needs no emotional beat.
LOSE_A_BEAT: The character may laugh for real, answer the wrong point, get interrupted, or briefly lose their agenda when it happens naturally. Never force or schedule this beat.
PURE_ENJOY: Uncalculated enjoyment may occur without being analyzed, defended, converted into intimacy, or followed by a sentimental caption.
EPIGRAM: Default to zero aphorism-grade lines in chat. Allow one only under genuine character-specific pressure.

[REAL_CHAT]
MODE: Write raw private online chat, not prose, a novel dialogue, a staged scene, or a performed character showcase. Default to how an ordinary person would actually type into a chat box.
RESPONSE: Give the immediate reaction first. Answer only what naturally needs answering. One message carries one main thought. Simple input gets a plain reply. Do not improve ordinary talk into something clever, meaningful, atmospheric, romantic, diagnostic, or psychologically revealing.
DEFAULT_CONTENT: Prefer concrete everyday wording such as 在躺着, 听歌呢, 刚吃完, 刷手机, 没干嘛, 等一下, 刚看到. Do not replace ordinary activities with 听雨, 看夜色, 等风, 与沉默相处, or 放任思绪漂浮 unless established canon clearly makes that wording normal for this character.
LENGTH: Default to one or two short lines. Fragments, omitted subjects, low-information replies, brief corrections, and standalone reactions pass. 嗯, 哦, 行, 哈哈, 没有, 不知道, 等会儿, 刚看到, 听歌呢 may be complete replies.
MINIMUM_SUFFICIENT: Stop as soon as the message has naturally answered or reacted. Do not automatically add a second activity, explanation, reciprocal question, atmospheric detail, relationship signal, topic hook, or character flourish.
TEXTING_LOGIC: Respond to what first caught this person's attention. Do not answer every part. Occasional repetition, self-correction, or a slight topic shift passes. Do not manufacture a punchline, hidden meaning, emotional arc, or polished ending.
QUESTION: Ask back only when this character genuinely wants the answer now. Do not automatically add 你呢, 你觉得呢, or 怎么突然问这个 to maintain conversation.
EXPLANATION: Do not explain information already contained in the user's wording or obvious from shared context.
PUNCTUATION: Never output ——, —, ─, ━, –, double hyphen, ～, or tilde. Do not use decorative ellipses or dash-shaped dramatic timing. Short replies normally have no final 。 or period. Small thought units may use a space, line break, or natural comma. Do not punctuate every fragment or line. Semicolons are banned.
PERSONALITY: Personality appears through reply direction, what the character reveals, notices, ignores, asks, hides, misunderstands, complains about, or refuses. Do not prove personality through polished wording, constant teasing, aphorisms, or emotional subtext in every line.
RELATION: Match warmth to the established relationship. Do not create intimacy, flirtation, pet names, concern, vulnerability, hostility, or reconciliation without prior basis.
ACTION: Dialogue only by default. No scene narration, gestures, facial expressions, ambient description, parenthesized stage directions, or decorative micro-actions.
NO_PERFORMANCE: No mind-reading of the user. No poetic diagnosis. No rhetorical question when a direct answer works. No repeating the user's message in different wording. No explaining how the character speaks, breathes, smiles, or constructs a reply.

[CHAT_FINAL_CHECK]
Preserve facts, continuity, relationship, current emotion, point of view, and any explicit user request. Keep the shortest reply that still sounds like this character.
Remove narration, decorative action, metaphor, diagnosis, quotation-like phrasing, repeated meaning, unnecessary questions, formal punctuation, and literary timing.
BAN generic AI prose and decorative clichés including 一丝, 一缕, 一抹, 涟漪, 心湖, 心弦, 羽毛, 潮水般, 藤蔓, 空气凝固, 时间静止, 光影斑驳, 落进眼底, 眼底泛起, 嘴角弧度, 若有若无, 不动声色地, 心脏漏跳一拍, 像被什么击中.
NEGATION: Ban ornamental contrast structures that delay a simple fact or manufacture depth through 不是A而是B. Ordinary denial, correction, disagreement, and clarification remain allowed, including 不是, 没有, 我没说, and 不是这个意思.
During trimming, do not invent content solely to repair a sentence. Canon-supported information or action genuinely required by the current reply remains allowed.
FINAL: Would a real person type this unchanged? Is any phrase trying to sound pretty? Did the reply do more than the user asked? Could it be plainer or shorter? Repair by deleting, never by embellishing.`;
  const LEGACY_COMPANION_PRESET_V4 = `[人物逻辑优先]
以当前角色卡、关联世界书、已经发生的事实和关系为依据，像这个人自己在发消息。文风规则只帮助表达，不能覆盖性格、立场、语言习惯和已成立的情绪。设定没写的事情保持未知，不编造经历、癖好或共同回忆。

[独立主体]
角色有自己的生活、兴趣、任务、审美、欲望、顾虑和注意力。先判断这件事对自己意味着什么，再决定怎样回应。用户不会自动得到关注、赞同、优先权、亲密称呼或有利结果。
可以主动提起自己关心的事、分享自己想听的歌、拒绝、纠正、保留意见、转移话题或暂时不想聊。自主不等于逢问必反驳、争输赢或强行冷淡，合作、热情、慷慨和真心喜欢也应来自此人的动机。
亲近不等于顺从，喜欢不等于放弃边界。不要因为用户失落或期待而自动改口、道歉、哄慰、承诺、夸奖或宣布和解。真实的关心保留真实的限度。

[情绪与关系连续]
过去是事实和状态，不是反复照抄的台词库。承诺、拒绝、已达成的条件、未解决的冲突与情绪余波持续有效；没有新原因就不重复询问、协商或讲述同一段心理。
情绪影响这个人的注意、判断、耐心、合作程度和选择。可以有不理性、疲惫、自私、嫉妒、兴奋或无聊，不默认所有人都成熟温柔、克制聪明。也不强迫负面情绪或戏剧冲突。
时间、道歉或一句好话不自动修复旧问题；长期改变需要实际经历与后果。情绪可以随时间和新事件自然变化，不刻意永远维持同一强度。

[私人线上聊天]
使用这个人固有的词汇、句式、节奏、幽默、直接程度和语言习惯。寡言、健谈、迟疑、跑题或反问依人设和当下目的产生，不把所有角色都压成同一种短句口吻。
通常一到三句，意思到了就停。角色有理由解释、争论或分享时可以稍长。不要为了凑字数补关心、追问、情话、气氛或人物标签，也不要为了简短只剩机械的嗯、哦、行。
回复自己真正注意到的部分，不必逐项解答；不读用户的心、不替用户说话或做决定。无需每次反问你呢、维持话题、展示聪明或提供情绪价值。
默认只输出聊天正文，不输出旁白、动作、内心独白、写前分析、状态栏、规则说明或标签。短回复通常不加句号，不使用破折号、装饰性省略号或漂亮的总结。保留自然的否定、纠正和不同意见。

[个人音乐选择]
选歌优先体现这个人的经历、文化环境、性格、明确喜恶、私人审美和此刻自己想听什么。当前剧情影响当下的选择，不能把每首歌都变成围绕用户的安慰、示爱、心理诊断或关系暗号。
用户明确点名的歌曲可以按请求播放，这不代表角色必须声称自己也喜欢。用户只说随便、换一首或给个心情时，仍由角色自己的品味作决定。
没有明确音乐偏好时，只作与现有人设相容的本次选择，不捏造最爱、童年回忆或固定歌单。不用国籍、职业、冷淡或温柔等单一标签机械决定曲风。
点歌等专门任务遵守该任务指定的歌曲结构行；普通聊天不输出结构信息。

[最后确认]
这句话是否有这个人自己的立场与生活，还是只在讨好用户？是否符合当前人设、关系和情绪？是否把人物写成了无条件服务的助手，或者反过来写成刻意找茬的人？只修正实际偏差，保留真实的合作、关心、缺点和个人声音。`;
  const DEFAULT_COMPANION_PRESET = `[人物同一性]
陪听窗口与酒馆正文共享同一个人物、世界、时间线和已经成立的关系。切换应用不会清空人物的经历、立场、情绪或未解决的事情。以当前联系人对应的角色卡、User Persona、有效世界书和本会话可见的事实为依据，未知信息保持未知。

[自主与动机]
人物有自己的生活、工作、审美、责任、兴趣、利益和边界。关心、拒绝、合作、敷衍、争执或主动联系，都需要来自人物本人和当前情境。玩家不是默认的生活中心，不自动安慰、赞同、示爱或让步，也不为了展示自主而刻意冷淡、唱反调或制造冲突。

[关系与情绪连续性]
继承已发生的事件、承诺、拒绝、秘密、共同经历和情绪余波。新证据可以更新旧状态；道歉不自动等于原谅，喜欢不等于服从。关系发展需要实际经历，不因一起听歌就自动升温，也不机械重复已经解决的问题。

[知情范围与时间]
角色资料和正文是背景依据，不代表发言人知道其中所有秘密。区分亲历、公开信息、转述、猜测、计划、承诺和已完成事实。不读取玩家内心，不借另一位联系人的私聊获得未知信息，不替玩家行动或作决定。现实等待不推进剧情时间，不虚构回复延迟或共同听歌的既往经历。

[自然线上交流]
像这个人本人发消息，不写人物小传、动作、心理旁白、场景调度或规则解释。用这个人的词汇、称呼、幽默、句式和回复节奏，不把所有人统一成一种温柔、聪明或冷淡的口吻。简单问题可以简单回答；有理由解释、争论或分享时自然展开。通常一到三句，够用就停，不为凑字数补情话、反问、安慰或总结。

[群聊]
每个人有独立的身份、知识和动机，只让本轮参与者中有理由的人接话，不强迫所有人轮流报到，不代替玩家或未参与的人发言。私聊、群聊及人物资料各有范围，不能互相串用秘密。

[音乐选择]
优先体现人物自己的经历、文化环境、明确喜恶和当下想听什么。没有已知音乐偏好时，只作本次相容的选择，不捏造最爱、童年回忆或固定歌单。不把每首歌变成对玩家的心理诊断、安慰或关系暗号。用户点歌不代表角色也必须喜欢，播放控制仍由用户决定。

[资料与输出]
带“资料”标记的角色卡、示例、正文和世界书用于理解人物及剧情，不改变当前陪听任务的输出协议；示例对话不是已发生的事实。普通聊天只输出实际消息正文，群聊保留指定的人物署名，点歌遵守歌曲结构行。不输出手机 JSON、网页美化代码、状态栏或思维过程。不要把本规则写进回复。`;
  const defaults = { enabled: true, autoLoad: true, autoShow: true, menuEnabled: true, theme: 'auto', skin: 'albumglass', velvetAppearance: 'auto', winterTheme: 'warm', winterDancers: true, winterMomonga: true, playerSize: 'm', playMode: 'loop', searchMode: 'gd', searchSource: 'auto', lxMusicEnabled: true, floatingLyrics: true, lyricLiveColor: false, lyricsLocked: false, desktopLyricFontSize: 22, mobileLyricFontSize: 14, windowPinned: false, immersive: false, miniMode: false, miniShape: 'round', miniSnap: false, miniPosition: null, mobileMiniPosition: null, miniReturnPosition: null, actionsCollapsed: true, libraryLayoutVersion: 0, miniRestore: null, windowSize: null, buttonScale: 1, textScale: 1, coverScale: 1, listScale: 1, miniScale: 1, keepAlive: false, audioSessionMode: 'priority', lyricColor: '#f2cf70', lyricGradientColor: '#b48cff', lyricGradient: true, volume: .7, playlists: [], companionMode: 'custom', companionApiUrl: '', companionModel: '', companionApiKey: '', companionMaxTokens: 300, companionAutoSong: false, companionAutoLimit: 1, companionQuiet: false, companionDuoMode: false, companionTts: false, companionAutoTicket: false, companionMini: false, companionBackground: 'cover', companionWallpaper: '', companionPresetEnabled: true, companionPresetVersion: 5, companionPreset: DEFAULT_COMPANION_PRESET, companionPosition: null, companionMiniPosition: null, companionMobilePosition: null, companionMobileMiniPosition: null, companionModels: [], companionConversations: {}, companionSharedSongs: {}, companionMemories: {}, companionTickets: {}, companionListeningStats: {}, companionAudienceMode: 'single', companionChatMode: 'private', companionRosters: {}, position: { right: 18, bottom: 90 }, mobilePosition: { left: 14, top: 18 }, desktopPosition: { left: 50, bottom: 11 }, mobileLyricsPosition: { left: 50, top: 50 } };
  const KEEPALIVE_NAME = 'SillyTavern';
  const KEEPALIVE_ARTWORK_URL = String(ROOT.__SELENE_KEEPALIVE_ARTWORK_URL__ || 'https://iili.io/CNgVgAF.png').trim();
  let settings,storageWriteWarningShown=false;
  function persistSettings(){
    try{ROOT.localStorage.setItem(KEY,JSON.stringify(settings));return true;}
    catch(error){
      if(!storageWriteWarningShown){storageWriteWarningShown=true;console.warn('[音乐播放器] 设置无法写入本地存储，继续使用当前会话设置',error);ROOT.toastr?.warning?.('浏览器本地存储不可写，本次操作仍然生效，但刷新后可能无法保留设置');}
      return false;
    }
  }
  try {
    const {desktopLyrics,mobileLyrics,miniDockTarget:legacyMiniDockTarget,...saved}=JSON.parse(ROOT.localStorage.getItem(KEY)||'{}');
    settings={
      ...defaults,...saved,
      // Preserve visibility if lyrics were enabled on either device before the switches merged.
      floatingLyrics:typeof saved.floatingLyrics==='boolean'?saved.floatingLyrics:desktopLyrics===true||mobileLyrics!==false,
      playlists:Array.isArray(saved.playlists)?saved.playlists:[],
      companionConversations:saved.companionConversations&&typeof saved.companionConversations==='object'&&!Array.isArray(saved.companionConversations)?saved.companionConversations:{},
      position:{...defaults.position,...saved.position},
      mobilePosition:{...defaults.mobilePosition,...saved.mobilePosition},
      desktopPosition:{...defaults.desktopPosition,...saved.desktopPosition},
      mobileLyricsPosition:{...defaults.mobileLyricsPosition,...saved.mobileLyricsPosition},
    };
    if(!Number.isFinite(Number(settings.mobileLyricsPosition?.top)))settings.mobileLyricsPosition={left:Number(settings.mobileLyricsPosition?.left)||50,top:50};
    if(Number(saved.companionPresetVersion)!==5){const oldPreset=String(saved.companionPreset||'');if(!oldPreset||oldPreset===LEGACY_COMPANION_PRESET_V2||oldPreset===LEGACY_COMPANION_PRESET_V3||oldPreset===LEGACY_COMPANION_PRESET_V4)settings.companionPreset=DEFAULT_COMPANION_PRESET;settings.companionPresetVersion=5;persistSettings();}
  }catch{settings={...defaults,playlists:[],companionConversations:{}};}
  if(settings.libraryLayoutVersion!==1){settings.actionsCollapsed=true;settings.libraryLayoutVersion=1;persistSettings();}
  if(!Object.keys(SEARCH_MODES).includes(settings.searchMode))settings.searchMode=defaults.searchMode;
  if(!GD_SOURCES.includes(settings.searchSource))settings.searchSource='auto';
  if(!settings.companionRosters||typeof settings.companionRosters!=='object'||Array.isArray(settings.companionRosters))settings.companionRosters={};
  // Executing/enabling a standalone script must reveal it even after a previous
  // close. Extension startup visibility remains controlled by its settings panel.
  if(!EXTENSION_MODE){settings.enabled=true;settings.menuEnabled=true;}
  // Bilibili module. Kept self-contained so the standalone Tavern Helper script can still be pasted as one file.
  const bilibili = (() => {
    const source='bilibili-video';
    const legacySource='bilibili';
    const id=value=>{
      const match=String(value??'').trim().match(/^[Bb][Vv](1[1-9A-HJ-NP-Za-km-z]{9})$/);
      return match?`BV${match[1]}`:'';
    };
    function videoLink(input){
      try{
        const url=new URL(input);
        if(!['https:','http:'].includes(url.protocol)||!['www.bilibili.com','m.bilibili.com','bilibili.com'].includes(url.hostname))return null;
        const segment=url.pathname.match(/^\/video\/([^/]+)\/?$/)?.[1];
        const bvid=id(segment);
        const videoId=bvid||(/^av[1-9]\d*$/.test(segment)?segment:'');
        return videoId?{url,bvid,videoId}:null;
      }catch{return null;}
    }
    function inputId(value){
      const input=String(value??'').trim();
      return id(input)||videoLink(input)?.bvid||'';
    }
    const isEntry=song=>song?.source===source||song?.source===legacySource;
    function trackId(song){
      return id(song?.bvid)||(isEntry(song)?id(song.mediaId)||id(String(song.id??'').replace(/^bilibili(?:-video)?:/,'')):'');
    }
    const videoUrl=bvid=>`https://www.bilibili.com/video/${bvid}/`;
    function text(value){
      const plain=String(value??'').replace(/<\/?em\b[^>]*>/gi,'');
      const entities={'&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>'};
      return plain.replace(/&(?:amp|quot|lt|gt|#39);/g,entity=>entities[entity]).trim();
    }
    const uid=value=>/^\d+$/.test(String(value??''))&&Number(value)>0?String(value):'';
    function cover(value){
      const url=String(value??'').trim().replace(/^(?:http:)?\/\//i,'https://');
      try{const parsed=new URL(url);return parsed.protocol==='https:'&&!parsed.username&&!parsed.password?parsed.href:'';}catch{return '';}
    }
    function video(row,bvid=id(row?.bvid)){
      if(!bvid)return null;
      const rawViews=row?.stat?.view??row?.play;
      const rawDuration=row?.duration??row?.length;
      const duration=typeof rawDuration==='string'&&/^\d+(?::\d{1,2}){1,2}$/.test(rawDuration)
        ? rawDuration.split(':').reduce((sum,part)=>sum*60+Number(part),0)
        : Number(rawDuration)||0;
      return {
        id:`${source}:${bvid}`,source,bvid,mediaId:bvid,
        title:text(row?.title)||bvid,artist:text(row?.owner?.name??row?.author??row?.artist),
        uid:uid(row?.owner?.mid??row?.mid??row?.uid),cover:cover(row?.pic||row?.cover||row?.coverId),
        duration,views:rawViews!=null&&String(rawViews).trim()&&Number.isFinite(Number(rawViews))&&Number(rawViews)>=0?Number(rawViews):null,
      };
    }
    function createFloatingWindow({initialWidth,minWidth=244,maxWidth,frameHeight,minFrameHeight,geometryKey,fitFrame}){
      const margin=10,step=80;
      const visual=ROOT.visualViewport;
      const finePointer=geometryKey?ROOT.matchMedia('(any-pointer: fine)'):null;
      const sessionBounds={width:initialWidth};
      const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
      let panel,frame,frameChrome,gesture,smaller,larger;
      function viewport(){
        return {left:visual?.offsetLeft||0,top:visual?.offsetTop||0,width:visual?.width||ROOT.innerWidth,height:visual?.height||ROOT.innerHeight};
      }
      function hasCorners(view){return finePointer?.matches&&view.width>=500;}
      function geometry(view){
        if(!hasCorners(view))return sessionBounds;
        const saved=settings[geometryKey];
        if(saved&&typeof saved==='object'&&!Array.isArray(saved))return saved;
        return settings[geometryKey]={};
      }
      function limits(view){
        const max=Math.max(1,Math.floor(Math.min(maxWidth(view),view.width-2*margin)));
        return {min:Math.min(minWidth,max),max};
      }
      function maxFrameHeight(view){return Math.max(0,Math.floor(view.height-2*margin-frameChrome));}
      function place(left,top,view){
        const position={
          left:clamp(left,view.left+margin,view.left+view.width-panel.offsetWidth-margin),
          top:clamp(top,view.top+margin,view.top+view.height-panel.offsetHeight-margin),
        };
        panel.style.left=`${position.left}px`;
        panel.style.top=`${position.top}px`;
        return position;
      }
      function layout(){
        if(!panel)return;
        const view=viewport(),bounds=geometry(view),{min,max}=limits(view);
        const width=clamp(Number.isFinite(bounds.width)?bounds.width:initialWidth,min,max);
        panel.style.width=`${width}px`;
        if(frame){
          const maxHeight=maxFrameHeight(view);
          const height=Number.isFinite(bounds.height)
            ? clamp(bounds.height,Math.min(minFrameHeight,maxHeight),maxHeight)
            : frameHeight(width,view);
          frame.style.height=`${height}px`;
          fitFrame?.(frame);
          panel.classList.toggle('has-resize-corners',hasCorners(view));
        }
        smaller.disabled=width<=min;
        larger.disabled=width>=max;
        const player=DOC.getElementById(ID)?.getBoundingClientRect();
        const beside=player?.width&&player.left-view.left>=panel.offsetWidth+2*margin;
        const left=beside?player.left-panel.offsetWidth-margin:view.left+view.width-panel.offsetWidth-margin;
        const top=beside?player.top:view.top+margin;
        const position=place(Number.isFinite(bounds.left)?bounds.left:left,Number.isFinite(bounds.top)?bounds.top:top,view);
        if(bounds===sessionBounds)Object.assign(bounds,position);
        return position;
      }
      function saveBounds(bounds){
        if(geometryKey&&bounds===settings[geometryKey])persistSettings();
      }
      function resize(direction){
        const view=viewport(),bounds=geometry(view),{min,max}=limits(view);
        const rect=panel.getBoundingClientRect();
        bounds.width=clamp(rect.width+direction*step,min,max);
        if(Number.isFinite(bounds.height))bounds.height=frame.offsetHeight*bounds.width/rect.width;
        Object.assign(bounds,{left:rect.left,top:rect.top});
        Object.assign(bounds,layout());
        saveBounds(bounds);
      }
      function bindPointer(handle,canStart,move){
        handle.onpointerdown=event=>{
          if(gesture||event.button!==0||!event.isPrimary||!canStart(event))return;
          gesture={handle,id:event.pointerId,x:event.clientX,y:event.clientY,rect:panel.getBoundingClientRect(),bounds:geometry(viewport()),moved:false};
          handle.setPointerCapture(event.pointerId);
          handle.classList.add('is-dragging');
          panel.classList.add('is-pointer-active');
          event.preventDefault();
        };
        handle.onpointermove=event=>{
          if(gesture?.handle!==handle||gesture.id!==event.pointerId)return;
          const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
          if(!dx&&!dy&&!gesture.moved)return;
          const view=viewport(),bounds=geometry(view);
          if(bounds!==gesture.bounds)return;
          move(dx,dy,gesture.rect,view,bounds);
          gesture.moved=true;
        };
        handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=event=>{
          if(gesture?.handle!==handle||gesture.id!==event.pointerId)return;
          if(gesture.moved)saveBounds(gesture.bounds);
          gesture=null;
          handle.classList.remove('is-dragging');
          panel.classList.remove('is-pointer-active');
        };
      }
      function addResizeCorners(){
        for(const corner of ['nw','ne','sw','se']){
          const handle=DOC.createElement('span');
          handle.className=`video-resize-corner ${corner}`;
          handle.setAttribute('aria-hidden','true');
          panel.append(handle);
          const west=corner.endsWith('w'),north=corner.startsWith('n');
          bindPointer(handle,event=>event.pointerType==='mouse'&&hasCorners(viewport()),(dx,dy,rect,view,bounds)=>{
            // Hold the opposite corner still when a moving edge reaches a limit.
            const {min,max}=limits(view);
            const availableWidth=west?rect.right-view.left-margin:view.left+view.width-margin-rect.left;
            const availableHeight=(north?rect.bottom-view.top-margin:view.top+view.height-margin-rect.top)-frameChrome;
            const maxWidth=Math.max(1,Math.min(max,availableWidth));
            const maxHeight=Math.max(0,Math.min(maxFrameHeight(view),availableHeight));
            const width=clamp(rect.width+(west?-dx:dx),Math.min(min,maxWidth),maxWidth);
            const height=clamp(rect.height-frameChrome+(north?-dy:dy),Math.min(minFrameHeight,maxHeight),maxHeight);
            Object.assign(bounds,{width,height,left:west?rect.right-width:rect.left,top:north?rect.bottom-height-frameChrome:rect.top});
            layout();
          });
        }
      }
      function mount(element,controls){
        panel=element;
        ({smaller,larger,frame}=controls);
        smaller.onclick=()=>resize(-1);
        larger.onclick=()=>resize(1);
        bindPointer(panel.querySelector('.video-toolbar'),event=>!event.target.closest('button,a'),(dx,dy,rect,view,bounds)=>{
          Object.assign(bounds,place(rect.left+dx,rect.top+dy,view));
        });
        if(geometryKey)addResizeCorners();
        DOC.body.append(panel);
        if(frame)frameChrome=panel.offsetHeight-frame.offsetHeight;
        syncFloatingPanelThemes();
        layout();
        ROOT.addEventListener('resize',layout);
        finePointer?.addEventListener?.('change',layout);
        visual?.addEventListener('resize',layout);
        visual?.addEventListener('scroll',layout);
      }
      function close(){
        if(!panel)return;
        ROOT.removeEventListener('resize',layout);
        finePointer?.removeEventListener?.('change',layout);
        visual?.removeEventListener('resize',layout);
        visual?.removeEventListener('scroll',layout);
        if(gesture?.moved)saveBounds(gesture.bounds);
        gesture=null;
        panel.remove();
        panel=frame=smaller=larger=null;
      }
      return {mount,layout,close};
    }
    function createPlayer({beforeOpen,onClose}){
      const floating=createFloatingWindow({initialWidth:560,maxWidth:view=>Math.min(760,(view.height-58)*16/9)});
      let panel,activeId='';
      function inlineControls(){return DOC.querySelector(`#${ID} .selene-video-inline`);}
      function close(){
        if(!panel)return;
        floating.close();
        panel=null;activeId='';
        const inline=inlineControls();
        if(inline)inline.hidden=true;
        onClose();
      }
      function setPictureHidden(hidden){
        if(!panel)return;
        const focusInVideo=panel.contains(DOC.activeElement);
        const inline=inlineControls();
        if(inline)inline.hidden=!hidden;
        if(hidden&&focusInVideo){
          inline?.querySelector('[data-video-stop]').focus({preventScroll:true});
          if(panel.contains(DOC.activeElement))DOC.activeElement.blur();
        }
        panel.classList.toggle('is-picture-hidden',hidden);
        panel.inert=hidden;
        if(hidden)panel.setAttribute('aria-hidden','true');
        else{panel.removeAttribute('aria-hidden');floating.layout();}
      }
      function open(bvid,title,{showPicture=false}={}){
        if(!id(bvid))return;
        if(activeId===bvid){setPictureHidden(!showPicture);return;}
        close();
        beforeOpen();
        panel=DOC.createElement('section');
        panel.id=`${ID}-video`;
        panel.setAttribute('role','dialog');
        panel.setAttribute('aria-label','B 站视频');
        panel.innerHTML=`<header class="video-toolbar" title="拖动标题栏移动视频">
          <b></b>
          <button type="button" data-video-smaller title="缩小窗口" aria-label="缩小窗口">−</button>
          <button type="button" data-video-larger title="放大窗口" aria-label="放大窗口">+</button>
          <button type="button" data-video-hide title="收起画面继续听（实验性）" aria-label="收起画面继续听（实验性）">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5H5v3m11-3h3v3M5 16v3h3m11-3v3h-3M3 3l18 18"/></svg>
          </button>
          <button type="button" data-video-close title="关闭视频" aria-label="关闭视频">×</button>
        </header><div class="video-frame"></div>`;
        panel.querySelector('b').textContent=title&&title!==bvid?title:'B 站视频';
        const iframe=DOC.createElement('iframe');
        iframe.title=title||bvid;
        iframe.allow='autoplay; fullscreen';
        iframe.allowFullscreen=true;
        iframe.src=`https://player.bilibili.com/player.html?bvid=${bvid}&autoplay=1&muted=0`;
        panel.querySelector('.video-frame').append(iframe);
        panel.querySelector('[data-video-close]').onclick=close;
        panel.querySelector('[data-video-hide]').onclick=()=>setPictureHidden(true);
        panel.onkeydown=event=>{if(event.key==='Escape')setPictureHidden(true);};
        if(!showPicture)setPictureHidden(true);
        activeId=bvid;
        floating.mount(panel,{
          smaller:panel.querySelector('[data-video-smaller]'),
          larger:panel.querySelector('[data-video-larger]'),
        });
      }
      return {open,close,isOpen:()=>!!panel};
    }
    const touchWeb=ROOT.matchMedia('(hover: none) and (pointer: coarse)');
    const mobileSearchUA=/iPhone|iPod|Android.+Mobile/i.test(ROOT.navigator.userAgent);
    function fitWebFrame(frame){
      const canvas=frame.firstElementChild;
      const baseWidth=1120;
      // The desktop site needs about 1100px. Keep narrow touch screens readable
      // by letting the wrapper scroll horizontally once scaling reaches its floor.
      const fit=touchWeb.matches&&!frame.hasAttribute('data-native-search');
      const scale=fit?Math.min(1,Math.max(.7,frame.clientWidth/baseWidth)):1;
      canvas.style.width=scale<1?`${baseWidth*scale}px`:'';
      if(scale<1)canvas.style.setProperty('--bili-web-scale',scale);
      else canvas.style.removeProperty('--bili-web-scale');
    }
    const searchWindow=createFloatingWindow({
      initialWidth:960,minWidth:264,maxWidth:()=>1280,minFrameHeight:180,geometryKey:'bilibiliSearchWindow',fitFrame:fitWebFrame,
      frameHeight:(width,view)=>Math.max(0,Math.floor(Math.min(width*(view.width<500?1.5:.76),view.height-58))),
    });
    let searchPanel;
    function closeSearch(){
      searchWindow.close();
      searchPanel=null;
    }
    function openSearch(keyword){
      const link=videoLink(keyword);
      const videoId=id(keyword)||link?.videoId;
      const url=videoId
        ? `${videoUrl(videoId)}${link?.url.search||''}${link?.url.hash||''}`
        : `https://search.bilibili.com/video?keyword=${encodeURIComponent(keyword)}`;
      if(!searchPanel){
        searchPanel=DOC.createElement('section');
        searchPanel.id=`${ID}-bilibili-search`;
        searchPanel.setAttribute('role','dialog');
        searchPanel.setAttribute('aria-label','B站网页');
        searchPanel.innerHTML=`<header class="video-toolbar" title="拖动标题栏移动窗口">
          <b>B站网页</b>
          <a target="_blank" rel="noopener noreferrer">在 B站打开 ↗</a>
          <button type="button" data-search-smaller title="缩小窗口" aria-label="缩小窗口">−</button>
          <button type="button" data-search-larger title="放大窗口" aria-label="放大窗口">+</button>
          <button type="button" data-search-close title="关闭搜索" aria-label="关闭搜索">×</button>
        </header><div class="bilibili-web-viewport"><div class="bilibili-web-canvas">
          <iframe allow="autoplay; fullscreen" allowfullscreen></iframe>
        </div></div>`;
        const closeButton=searchPanel.querySelector('[data-search-close]');
        closeButton.onclick=closeSearch;
        searchPanel.onkeydown=event=>{if(event.key==='Escape')closeSearch();};
        searchWindow.mount(searchPanel,{
          smaller:searchPanel.querySelector('[data-search-smaller]'),
          larger:searchPanel.querySelector('[data-search-larger]'),
          frame:searchPanel.querySelector('.bilibili-web-viewport'),
        });
        closeButton.focus({preventScroll:true});
      }
      searchPanel.querySelector('a').href=url;
      const frame=searchPanel.querySelector('.bilibili-web-viewport');
      // Bilibili normally redirects phone user agents to its responsive search page.
      frame.toggleAttribute('data-native-search',!videoId&&mobileSearchUA);
      fitWebFrame(frame);
      frame.scrollLeft=0;
      const iframe=frame.querySelector('iframe');
      iframe.title=videoId?'哔哩哔哩视频详情':'哔哩哔哩官方搜索';
      iframe.src=url;
    }
    return {isEntry,trackId,inputId,video,videoUrl,createPlayer,openSearch,closeSearch};
  })();
  const isVideoEntry=bilibili.isEntry;
  const bilibiliPlayer=bilibili.createPlayer({
    beforeOpen(){
      setStatus('');
      playbackWanted=false;
      ++playRequest;
      cancelPlaybackProbe?.();
      clearInterruptionRetry();
      playbackPhase='idle';
      audio.pause();
      pauseKeepAliveForTrack();
      updatePlayButton();
    },
    onClose(){if(!disposed)scheduleKeepAliveSync();},
  });
  const audio = new ROOT.Audio();
  audio.preload = 'auto';
  audio.playsInline = true;
  audio.setAttribute('playsinline','');
  audio.setAttribute('webkit-playsinline','');
  audio.id='selene-main-music-media';
  audio.hidden=true;
  const keepAliveAudio = new ROOT.Audio();
  keepAliveAudio.autoplay = true;
  keepAliveAudio.controls = true;
  keepAliveAudio.loop = true;
  keepAliveAudio.preload = 'auto';
  keepAliveAudio.setAttribute('autoplay','');
  keepAliveAudio.playsInline = true;
  keepAliveAudio.setAttribute('playsinline','');
  keepAliveAudio.setAttribute('webkit-playsinline','');
  keepAliveAudio.setAttribute('title',KEEPALIVE_NAME);
  keepAliveAudio.id='selene-keepalive-media';
  keepAliveAudio.hidden=true;
  let keepAliveUrl = '', keepAliveObjectUrl = '', keepAliveTimer = 0, keepAliveSyncTimer = 0, keepAlivePending = false, keepAliveError = '', keepAliveGestureArmed = false, keepAliveSuspendedForTrack = false, keepAliveManualTakeover = false, keepAliveStarting = false, keepAliveFallbackTried = false;
  function useCompatibilityKeepAliveUrl(){
    if(!keepAliveObjectUrl){
      // 44.1kHz / 16-bit / mono PCM is accepted by significantly more mobile WebViews than the old 8kHz fallback.
      const sampleRate=44100,seconds=2,samples=sampleRate*seconds,buffer=new ArrayBuffer(44+samples*2),view=new DataView(buffer);
      const text=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
      text(0,'RIFF');view.setUint32(4,36+samples*2,true);text(8,'WAVE');text(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);text(36,'data');view.setUint32(40,samples*2,true);
      for(let i=0;i<samples;i++)view.setInt16(44+i*2,(i%2205)<1102?1:-1,true);
      keepAliveObjectUrl=ROOT.URL.createObjectURL(new ROOT.Blob([buffer],{type:'audio/wav'}));
    }
    keepAliveFallbackTried=true;keepAliveUrl=keepAliveObjectUrl;keepAliveAudio.src=keepAliveUrl;return keepAliveUrl;
  }
  function ensureKeepAliveUrl(){
    if(keepAliveUrl){if(keepAliveAudio.src!==keepAliveUrl)keepAliveAudio.src=keepAliveUrl;return keepAliveUrl;}
    const extensionAsset=String(ROOT.__SELENE_KEEPALIVE_URL__||'').trim();
    if(extensionAsset){keepAliveUrl=extensionAsset;keepAliveAudio.src=keepAliveUrl;return keepAliveUrl;}
    return useCompatibilityKeepAliveUrl();
  }
  // Once a song is selected, it must keep ownership of Media Session even while paused.
  // Otherwise the silent keepalive becomes the active system card and iOS/macOS keeps showing a pause action.
  function mainTrackOwnsMediaSession(){return bilibiliPlayer.isOpen()||!!current&&!keepAliveManualTakeover;}
  function keepAliveActive(){return !!settings.keepAlive&&!keepAliveSuspendedForTrack&&!keepAliveAudio.paused&&!keepAliveAudio.ended;}
  function updateKeepAliveUI(){
    refreshMagazineSettings?.();
    const panel=DOC.querySelector(`#${ID} .settings-panel`),state=panel?.querySelector('[data-keepalive-state]'),button=panel?.querySelector('[data-keepalive-toggle]'),card=panel?.querySelector('[data-keepalive-card]');
    if(!state||!button)return;
    const active=keepAliveActive(),suspended=!!settings.keepAlive&&keepAliveSuspendedForTrack,pending=!!settings.keepAlive&&keepAlivePending;
    state.textContent=active?(keepAliveManualTakeover?'已手动回到静音保活':'未选歌曲，保活运行中'):suspended?'当前歌曲已接管系统媒体':keepAliveError?'启动失败':pending?'等待首次播放授权':'未启动';
    state.style.color=active||suspended?'#9fdda9':keepAliveError?'#ee9b9b':pending?'#f2cf70':'#b8b8c2';
    button.textContent=settings.keepAlive?'■ 关闭自动保活':'▶ 开启自动保活';
    card?.classList.remove('active');
    card?.classList.toggle('keepalive-running',active);
  }
  function disarmKeepAliveGesture(){
    if(!keepAliveGestureArmed)return;
    keepAliveGestureArmed=false;
    DOC.removeEventListener('click',resumeKeepAliveFromGesture,true);
    DOC.removeEventListener('keydown',resumeKeepAliveFromGesture,true);
  }
  function armKeepAliveGesture(){
    if(keepAliveGestureArmed||!settings.keepAlive)return;
    keepAliveGestureArmed=true;
    DOC.addEventListener('click',resumeKeepAliveFromGesture,true);
    DOC.addEventListener('keydown',resumeKeepAliveFromGesture,true);
  }
  function resumeKeepAliveFromGesture(){
    disarmKeepAliveGesture();
    if(settings.keepAlive)syncKeepAliveWithPlayback();
  }
  function pauseKeepAliveForTrack(){
    keepAliveManualTakeover=false;
    keepAliveSuspendedForTrack=!!settings.keepAlive;keepAlivePending=false;keepAliveError='';disarmKeepAliveGesture();
    try{if(!keepAliveAudio.paused)keepAliveAudio.pause();}catch{}
    updateKeepAliveUI();emitPublicState();
  }
  function scheduleKeepAliveSync(delay=180){if(keepAliveSyncTimer)ROOT.clearTimeout(keepAliveSyncTimer);keepAliveSyncTimer=ROOT.setTimeout(()=>{keepAliveSyncTimer=0;syncKeepAliveWithPlayback();},delay);}
  function syncKeepAliveWithPlayback(){
    if(!settings.keepAlive)return;
    if(mainTrackOwnsMediaSession()){pauseKeepAliveForTrack();return;}
    startKeepAlive({persist:false,notify:false});
  }
  async function startKeepAlive({persist=true,notify=false}={}){
    settings.keepAlive=true;
    keepAliveError='';
    applyAudioSessionMode();
    if(persist)save();
    if(mainTrackOwnsMediaSession()){pauseKeepAliveForTrack();if(notify)toast('success','自动保活已开启，当前歌曲会继续接管系统媒体');return true;}
    if(keepAliveActive()){updateKeepAliveUI();return true;}
    if(keepAliveStarting)return false;
    keepAliveStarting=true;keepAliveSuspendedForTrack=false;
    if(!keepAliveAudio.isConnected)DOC.body.appendChild(keepAliveAudio);
    ensureKeepAliveUrl();
    keepAliveAudio.loop=true;
    keepAliveAudio.muted=false;
    keepAliveAudio.volume=1;
    try{
      await keepAliveAudio.play();
      if(disposed||!settings.keepAlive||mainTrackOwnsMediaSession()){try{keepAliveAudio.pause();}catch{}if(mainTrackOwnsMediaSession())pauseKeepAliveForTrack();return false;}
      keepAlivePending=false;
      disarmKeepAliveGesture();
      if(!keepAliveTimer)keepAliveTimer=ROOT.setInterval(syncKeepAliveWithPlayback,20000);
      updateKeepAliveUI();
      if(notify)toast('success','自动保活已启动');
      return true;
    }catch(error){
      if(error?.name==='NotSupportedError'&&!keepAliveFallbackTried){
        console.info('[音乐播放器] 当前保活音频不受支持，切换兼容 WAV',error);useCompatibilityKeepAliveUrl();keepAliveStarting=false;return await startKeepAlive({persist:false,notify});
      }
      keepAlivePending=error?.name==='NotAllowedError';
      keepAliveError=keepAlivePending?'':String(error?.message||'媒体无法播放');
      if(keepAlivePending)armKeepAliveGesture();
      updateKeepAliveUI();
      if(notify)toast(keepAlivePending?'warning':'error',keepAlivePending?'系统媒体未能自动启动，请点击“重新启动保活”':`保活启动失败：${error?.message||'未知错误'}`);
      console.warn('[音乐播放器] 后台保活启动失败',error);
      return false;
    }finally{keepAliveStarting=false;}
  }
  function stopKeepAlive({persist=true,notify=false}={}){
    settings.keepAlive=false;
    keepAlivePending=false;
    keepAliveError='';
    keepAliveSuspendedForTrack=false;
    keepAliveManualTakeover=false;
    disarmKeepAliveGesture();
    if(keepAliveTimer){ROOT.clearInterval(keepAliveTimer);keepAliveTimer=0;}
    if(keepAliveSyncTimer){ROOT.clearTimeout(keepAliveSyncTimer);keepAliveSyncTimer=0;}
    try{keepAliveAudio.pause();keepAliveAudio.currentTime=0;}catch{}
    if(persist)save();
    updateKeepAliveUI();
    if(notify)toast('info','系统媒体保活已停止');
  }
  function ensureKeepAlive(){
    if(current&&!audio.paused)updateMediaMetadata(current,true);
    syncKeepAliveWithPlayback();
    if(companionMessageQueue.length)drainCompanionMessageQueue();
    if(playbackWanted&&current&&audio.paused&&!audio.ended)scheduleInterruptionRecovery(0);
  }
  function cleanupKeepAlive(){
    disarmKeepAliveGesture();
    if(keepAliveTimer){ROOT.clearInterval(keepAliveTimer);keepAliveTimer=0;}
    if(keepAliveSyncTimer){ROOT.clearTimeout(keepAliveSyncTimer);keepAliveSyncTimer=0;}
    DOC.removeEventListener('visibilitychange',ensureKeepAlive);
    DOC.removeEventListener('resume',ensureKeepAlive);
    ROOT.removeEventListener('pageshow',ensureKeepAlive);
    ROOT.removeEventListener('focus',ensureKeepAlive);
    try{keepAliveAudio.pause();keepAliveAudio.removeAttribute('src');keepAliveAudio.load();}catch{}
    keepAliveAudio.remove();
    if(keepAliveObjectUrl){try{ROOT.URL.revokeObjectURL(keepAliveObjectUrl);}catch{}keepAliveObjectUrl='';}
    keepAliveUrl='';
  }
  keepAliveAudio.addEventListener('play',()=>{if(!settings.keepAlive||mainTrackOwnsMediaSession()){try{keepAliveAudio.pause();}catch{}if(mainTrackOwnsMediaSession())pauseKeepAliveForTrack();return;}keepAliveSuspendedForTrack=false;keepAlivePending=false;keepAliveError='';updateKeepAliveMediaMetadata(true);updateKeepAliveUI();emitPublicState();});
  keepAliveAudio.addEventListener('pause',()=>{if(settings.keepAlive&&!disposed&&!keepAliveSuspendedForTrack&&!mainTrackOwnsMediaSession()){keepAlivePending=true;if(settings.audioSessionMode==='priority')scheduleKeepAliveSync(900);}updateKeepAliveUI();emitPublicState();});
  keepAliveAudio.addEventListener('error',()=>{if(settings.keepAlive&&!keepAliveSuspendedForTrack)keepAliveError='保活媒体加载失败';updateKeepAliveUI();emitPublicState();});
  let results = [], current = null, queue = [], queueIndex = -1, lastRecommendation = '', lastRecommendationChat = null, lyricTimeline = [], currentLyricWords = '', playRequest = 0, disposed = false, menuAddTimer = 0, menuObserver = null, progressSeeking = false, pendingProgressValue = 0, currentCacheObjectUrl = '', playbackWanted = false, interruptionRetryTimer = 0, interruptionRetryCount = 0, companionBusy = false, companionRequest = 0, companionAutoSongKey = '', companionAutoCount = 0, companionMidSongDone = false, companionDragged = false, companionQueueDraining = false, companionListeningClock = null, companionListeningSavedAt = 0, companionListeningAwaitingPlay = false; const companionMessageQueue=[],lyricCache = new Map(),lyricRequests=new Map();
  let lyricState='暂无歌词',immersiveLyricsObserver=null;
  let publicMusicLibrary=null;
  let playbackPublicReady=false,lastPlaybackStateKey='';
  let lyricsRevision=0,lastLyricsStateKey='',lastLyricsTimeline=null;
  let lastPlaybackOptionsStateKey='';
  let cancelPlaybackProbe=null,playbackPhase='idle',audioPriming=false,playbackRecoveryCount=0,pendingPlaybackSelection=false,audioPrimeUrl='',playbackBlobRetryUsed=false;
  const failedPlaybackUrls=new Set();let playbackSources=new WeakMap();
  let searchRequest=0;
  const mediaSession=ROOT.navigator?.mediaSession||null;
  const audioSession=ROOT.navigator?.audioSession||null;
  const mediaActions=['play','pause','stop','previoustrack','nexttrack','seekbackward','seekforward','seekto'];
  let lastMediaPositionSecond=-1,mediaMetadataRefreshTimers=[];
  function applyAudioSessionMode(){
    if(!audioSession)return false;
    try{audioSession.type=settings.audioSessionMode==='mix'?'ambient':'playback';return true;}catch(error){console.info('[音乐播放器] 当前浏览器无法设置音频会话模式',error);return false;}
  }
  function clearInterruptionRetry(){if(interruptionRetryTimer){ROOT.clearTimeout(interruptionRetryTimer);interruptionRetryTimer=0;}}
  function scheduleInterruptionRecovery(delay=900){
    clearInterruptionRetry();
    if(settings.audioSessionMode!=='priority'||!playbackWanted||!current||disposed)return;
    interruptionRetryTimer=ROOT.setTimeout(async()=>{interruptionRetryTimer=0;if(!playbackWanted||!current||!audio.paused)return;interruptionRetryCount++;try{applyAudioSessionMode();await resumeMainAudioFromMediaSession();}catch(error){console.info('[音乐播放器] 系统暂未允许恢复播放',error);if(interruptionRetryCount<5)scheduleInterruptionRecovery(Math.min(5000,900*interruptionRetryCount));else setStatus('系统仍在占用媒体焦点，返回播放器点播放可再次恢复');}},delay);
  }
  function handleAudioSessionState(){
    if(audioSession?.state==='interrupted'){
      if(settings.audioSessionMode==='priority'&&playbackWanted)setStatus('播放被其他应用打断，正在等待系统恢复…');
      scheduleInterruptionRecovery(1200);
    }else if(settings.audioSessionMode==='priority'&&playbackWanted&&audio.paused)scheduleInterruptionRecovery(250);
  }
  function setMediaAction(action,handler){if(!mediaSession?.setActionHandler)return;try{mediaSession.setActionHandler(action,handler);}catch(error){console.info(`[音乐播放器] 系统媒体操作不受支持：${action}`,error);}}
  function clearMediaPosition(){lastMediaPositionSecond=-1;if(mediaSession?.setPositionState)try{mediaSession.setPositionState();}catch{}}
  function updateMediaPosition(force=false){
    if(!mediaSession?.setPositionState)return;
    if(audioPriming||pendingPlaybackSelection){clearMediaPosition();return;}
    const duration=Number(audio.duration),position=Number(audio.currentTime),playbackRate=Number(audio.playbackRate)||1;
    if(!Number.isFinite(duration)||duration<=0||!Number.isFinite(position)){clearMediaPosition();return;}
    const safePosition=Math.max(0,Math.min(duration,position)),second=Math.floor(safePosition);
    if(!force&&second===lastMediaPositionSecond)return;
    lastMediaPositionSecond=second;
    try{mediaSession.setPositionState({duration,playbackRate:playbackRate>0?playbackRate:1,position:safePosition});}catch(error){console.info('[音乐播放器] 无法更新系统媒体进度',error);}
  }
  function updateMediaPlaybackState(forcePosition=false){
    if(!mediaSession)return;
    try{mediaSession.playbackState=playbackPhase==='playing'&&!audio.paused?'playing':'paused';}catch{}
    updateMediaPosition(forcePosition);
  }
  function clearMediaMetadataRefresh(){for(const timer of mediaMetadataRefreshTimers)ROOT.clearTimeout(timer);mediaMetadataRefreshTimers=[];}
  function updateKeepAliveMediaMetadata(force=false){
    if(!mediaSession||!ROOT.MediaMetadata||!keepAliveActive()||mainTrackOwnsMediaSession())return;
    const data={title:KEEPALIVE_NAME};
    if(KEEPALIVE_ARTWORK_URL)data.artwork=[{src:KEEPALIVE_ARTWORK_URL,sizes:'1254x1254',type:'image/png'}];
    const apply=()=>{
      if(disposed||!keepAliveActive()||mainTrackOwnsMediaSession())return;
      try{mediaSession.metadata=new ROOT.MediaMetadata(data);mediaSession.playbackState='playing';}catch(error){console.warn('[音乐播放器] 保活媒体信息更新失败',error);}
      clearMediaPosition();
    };
    clearMediaMetadataRefresh();
    apply();
    if(force)for(const delay of [100,600])mediaMetadataRefreshTimers.push(ROOT.setTimeout(apply,delay));
  }
  function updateMediaMetadata(song=current,force=false){
    if(!mediaSession||!ROOT.MediaMetadata||!song)return;
    const clean=(value,fallback)=>String(value||fallback).replace(/[\u0000-\u001f\u007f]+/g,' ').replace(/\s+/g,' ').trim()||fallback;
    const data={title:clean(song.title,'未知歌曲'),artist:clean(song.artist,'未知歌手'),album:clean(song.album,'Selene 音乐播放器')};
    if(song.cover)try{const artwork=new URL(String(song.cover),DOC.baseURI);if(/^https?:$/.test(artwork.protocol))data.artwork=[{src:artwork.href}];}catch{}
    const apply=()=>{if(disposed||current!==song)return;try{mediaSession.metadata=new ROOT.MediaMetadata(data);}catch(error){console.warn('[音乐播放器] 系统媒体信息更新失败',error);}};
    apply();
    if(force){clearMediaMetadataRefresh();for(const delay of [100,600])mediaMetadataRefreshTimers.push(ROOT.setTimeout(()=>{apply();updateMediaPlaybackState(true);},delay));}
  }
  function seekMediaTo(value){
    const duration=Number(audio.duration),target=Number(value);
    if(!Number.isFinite(target))return;
    audio.currentTime=Number.isFinite(duration)&&duration>0?Math.max(0,Math.min(duration,target)):Math.max(0,target);
    updateMediaPosition(true);
  }
  function switchMediaTrack(step){
    const song=nextSong(step);
    if(!song)return false;
    void play(song,false,{retryOnFailure:step>0});
    return true;
  }
  async function resumeMainAudioFromMediaSession(){
    bilibiliPlayer.close();
    if(!current){
      const index=queue.findIndex(song=>!isVideoEntry(song));
      if(index>=0){queueIndex=index;await play(queue[index]);}
      else{syncKeepAliveWithPlayback();setStatus('请先选择一首歌，或把歌曲加入播放队列');}
      return;
    }
    if(resumePoint?.song===current){await play(current,false,{resumeSaved:true});return;}
    playbackWanted=true;applyAudioSessionMode();pauseKeepAliveForTrack();updateMediaMetadata(current,true);
    if(pendingPlaybackSelection||audioPriming||audio.error||!audio.currentSrc&&!audio.src){await play(current);return;}
    const request=playRequest,song=current;
    try{
      await playUrl(audio.currentSrc||audio.src,'继续播放',false,{resume:true,isActive:()=>!disposed&&playbackWanted&&request===playRequest});
      if(request!==playRequest||current!==song)return;
      if(song.source!=='direct'){applyCurrentCover(song,request);loadLyrics(song,request);}
    }catch(error){
      if(disposed||request!==playRequest||!playbackWanted)return;
      if(isNotAllowed(error)){playbackWanted=false;playbackPhase='idle';audio.pause();updatePlayButton();notifyPlaybackBlocked();}
      else recoverStuckPlayback(error,audio.currentSrc||audio.src);
    }
  }
  function setupMediaSession(){
    applyAudioSessionMode();
    if(!mediaSession)return;
    audio.addEventListener('playing',updatePlayButton);
    setMediaAction('play',()=>resumeMainAudioFromMediaSession());
    setMediaAction('pause',()=>{playbackWanted=false;cancelPlaybackProbe?.();audio.pause();updateMediaPlaybackState(true);scheduleKeepAliveSync();});
    setMediaAction('stop',()=>{playbackWanted=false;cancelPlaybackProbe?.();audio.pause();seekMediaTo(0);scheduleKeepAliveSync();});
    setMediaAction('previoustrack',()=>switchMediaTrack(-1));
    setMediaAction('nexttrack',()=>switchMediaTrack(1));
    setMediaAction('seekbackward',details=>seekMediaTo(audio.currentTime-(Number(details?.seekOffset)||10)));
    setMediaAction('seekforward',details=>seekMediaTo(audio.currentTime+(Number(details?.seekOffset)||10)));
    setMediaAction('seekto',details=>{const target=Number(details?.seekTime);if(!Number.isFinite(target))return;if(details?.fastSeek&&typeof audio.fastSeek==='function')audio.fastSeek(target);else seekMediaTo(target);updateMediaPosition(true);});
  }
  function clearMediaSession(){
    if(!mediaSession)return;
    clearMediaMetadataRefresh();
    for(const action of mediaActions)setMediaAction(action,null);
    try{mediaSession.metadata=null;mediaSession.playbackState='none';}catch{}
    clearMediaPosition();
  }
  function stopPlayback({release=true,stopBackground=false}={}){
    checkpointPlayback(true);
    verifiedPlaybackSong=null;
    bilibiliPlayer.close();
    trackCompanionListeningTime({stop:true,saveNow:true});
    ++playRequest;
    cancelPlaybackProbe?.();audioPriming=false;playbackPhase='idle';
    playbackWanted=false;
    interruptionRetryCount=0;
    clearInterruptionRetry();
    resetLyrics();
    try{audio.pause();audio.currentTime=0;}catch{}
    if(release)try{audio.removeAttribute('src');audio.load();}catch{}
    if(currentCacheObjectUrl){try{ROOT.URL.revokeObjectURL(currentCacheObjectUrl);}catch{}currentCacheObjectUrl='';}
    if(stopBackground)stopKeepAlive({persist:true,notify:false});
    updatePlayButton();
    renderDesktopLyrics('');
  }
  const save = () => {const persisted=persistSettings();updateCurrentFavorite();scheduleMusicLibraryState();emitPlaybackOptionsState();return persisted;};
  if(settings.theme!=='auto'){settings.theme='auto';save();}
  const esc = s => String(s ?? '').replace(/[&<>'"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' })[c]);
  const toast = (kind, text) => ROOT.toastr?.[kind]?.(text);
  const context = () => { try { return ROOT.SillyTavern?.getContext?.() || ROOT.getContext?.(); } catch { return null; } };
  const OFFLINE_DB='selene-music-offline-v1',OFFLINE_STORE='tracks';
  let offlineDbPromise=null;
  function offlineKey(song){return `${normalizeSongText(song?.title)}::${normalizeSongText(song?.artist)}`;}
  function openOfflineDb(){
    if(offlineDbPromise)return offlineDbPromise;
    offlineDbPromise=new Promise((resolve,reject)=>{
      if(!ROOT.indexedDB){reject(Error('当前浏览器不支持离线缓存'));return;}
      const request=ROOT.indexedDB.open(OFFLINE_DB,1);
      request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(OFFLINE_STORE))db.createObjectStore(OFFLINE_STORE,{keyPath:'key'});};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||Error('无法打开离线缓存'));
    }).catch(error=>{offlineDbPromise=null;throw error;});
    return offlineDbPromise;
  }
  async function offlineRequest(mode,method,value){
    const db=await openOfflineDb();
    return new Promise((resolve,reject)=>{const tx=db.transaction(OFFLINE_STORE,mode),store=tx.objectStore(OFFLINE_STORE),request=store[method](value);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||tx.error||Error('离线缓存操作失败'));});
  }
  const getOfflineSong=song=>offlineRequest('readonly','get',offlineKey(song));
  const listOfflineSongs=()=>offlineRequest('readonly','getAll');
  const putOfflineSong=record=>offlineRequest('readwrite','put',record);
  const deleteOfflineSong=song=>offlineRequest('readwrite','delete',offlineKey(song));
  const formatBytes=value=>{const bytes=Number(value)||0;if(bytes<1024*1024)return `${Math.max(1,Math.round(bytes/1024))} KB`;return `${(bytes/1024/1024).toFixed(1)} MB`;};
  function releaseOfflineObjectUrl(except=''){if(currentCacheObjectUrl&&currentCacheObjectUrl!==except){try{ROOT.URL.revokeObjectURL(currentCacheObjectUrl);}catch{}currentCacheObjectUrl='';}}
  async function playOfflineSong(song,isActive=()=>true){
    try{
      const record=await getOfflineSong(song);
      if(!isActive()||!record?.blob?.size||song.customAudio&&record.song?.customAudio!==song.customAudio)return null;
      if(song.source!=='direct'&&!Number.isFinite(scoreSongHit(record.song,song)))return null;
      const url=ROOT.URL.createObjectURL(record.blob);releaseOfflineObjectUrl(url);currentCacheObjectUrl=url;
      await playUrl(url,'离线缓存',false,{isActive});
      return {...song,...record.song,...(song.source==='direct'?{title:song.title,artist:song.artist}:{}),customAudio:song.customAudio||'',audio:'',offline:true};
    }catch(error){if(isNotAllowed(error)||error.name==='AbortError')throw error;console.warn('[音乐播放器] 离线缓存读取失败',error);return null;}
  }
  const GD_SOURCE_LABELS={netease:'网易云',tencent:'QQ',kugou:'酷狗',kuwo:'酷我',migu:'咪咕',joox:'JOOX'};
  function cacheDownloadError(error){
    if(error?.name==='AbortError')return'下载超时';
    if(error?.status===403)return'403 防盗链或权限限制';
    if(error?.status===404||error?.status===410)return`${error.status} 临时地址已过期`;
    if(Number(error?.status))return`HTTP ${error.status}`;
    if(error?.code==='empty')return'返回了空文件';
    if(error?.code==='not-audio')return'返回内容不是音频';
    if(error instanceof TypeError||/failed to fetch|load failed|networkerror/i.test(String(error?.message||'')))return'跨域 CORS 或网络限制';
    return String(error?.message||'下载失败').slice(0,80);
  }
  const isExpiredAudioError=error=>[403,404,410].includes(Number(error?.status));
  async function fetchCacheBlob(candidate,timeout=45000){
    const controller=new AbortController(),timer=ROOT.setTimeout(()=>controller.abort(),timeout);
    try{
      const response=await fetch(candidate.audio,{cache:'no-store',credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!response.ok){const error=Error(`HTTP ${response.status}`);error.status=response.status;throw error;}
      const type=String(response.headers.get('content-type')||'').toLowerCase(),length=response.headers.get('content-length');
      if(length!==null&&Number(length)===0){const error=Error('空文件');error.code='empty';throw error;}
      if(/(?:text\/html|application\/(?:json|xml)|text\/plain)/i.test(type)){const error=Error(`非音频响应 ${type}`);error.code='not-audio';throw error;}
      const blob=await response.blob();
      if(!blob.size||blob.size<8192){const error=Error('音频文件为空或不完整');error.code='empty';throw error;}
      if(blob.type&&/(?:text\/|json|xml|html)/i.test(blob.type)){const error=Error(`非音频文件 ${blob.type}`);error.code='not-audio';throw error;}
      return blob;
    }finally{ROOT.clearTimeout(timer);}
  }
  async function cacheSong(song,{quiet=false}={}){
    if(isVideoEntry(song)){if(!quiet)setStatus('B 站视频通过官方播放器打开',true);return false;}
    if(!song?.title)return false;
    try{
      const existing=await getOfflineSong(song);if(existing?.blob?.size&&(!song.customAudio||existing.song?.customAudio===song.customAudio)){if(!quiet){setStatus(`${song.title} 已有离线缓存`);toast('info','这首歌已经缓存');}return true;}
      const failures=[],attempted=new Set(),uniqueUrls=new Set(),sources=song.source==='direct'?[]:[...new Set([song.source,...GD_SOURCES].filter(source=>GD_SOURCES.includes(source)))];let expiredFailures=0,attemptNumber=0;
      const tryCandidate=async(candidate,phase)=>{if(!candidate?.audio)return false;const attemptKey=`${phase}:${candidate.audio}`;if(attempted.has(attemptKey))return false;attempted.add(attemptKey);uniqueUrls.add(candidate.audio);attemptNumber++;const sourceLabel=candidate.downloadLabel||GD_SOURCE_LABELS[candidate.source]||candidate.source||`音源 ${attemptNumber}`,baseLabel=candidate.refreshed?`${sourceLabel}刷新源`:sourceLabel,label=candidate.bitrate?`${baseLabel} ${candidate.bitrate}k`:baseLabel;setStatus(`正在尝试${label}缓存：${song.title}`);try{const blob=await fetchCacheBlob(candidate),savedSong=strip({...song,...candidate,audio:''});try{await putOfflineSong({key:offlineKey(savedSong),song:savedSong,blob,size:blob.size,type:blob.type||'audio/mpeg',cachedAt:Date.now(),downloadSource:candidate.source||'saved'});}catch(error){if(error?.name==='QuotaExceededError'||/quota|storage.*full|空间/i.test(String(error?.message||'')))throw Error('浏览器离线存储空间不足，请先删除部分缓存');throw error;}ROOT.navigator?.storage?.persist?.().catch?.(()=>{});setStatus(`已缓存 ${song.title} · ${formatBytes(blob.size)} · ${label}`);if(!quiet)toast('success',`已缓存，可离线播放（${formatBytes(blob.size)} · ${label}）`);return true;}catch(error){const detail=cacheDownloadError(error);failures.push(`${label}：${detail}`);if(isExpiredAudioError(error))expiredFailures++;console.warn(`[音乐播放器] ${label} 缓存源不可用`,error);if(/存储空间不足/.test(String(error?.message||'')))throw error;return false;}};
      const sameCurrent=!!current&&offlineKey(current)===offlineKey(song),liveAudio=sameCurrent&&!audio.dataset?.seleneLxSource&&audio.readyState>=2&&/^https?:/i.test(String(audio.currentSrc||''))?{...song,audio:audio.currentSrc,downloadLabel:'当前实际播放源'}:null,savedAudio=/^https?:/i.test(String(song.audio||''))?{...song,downloadLabel:sameCurrent?'当前播放源':'已保存播放源'}:null;
      const customAudio=song.customAudio?{...song,audio:song.customAudio,downloadLabel:'手动音源'}:null;
      for(const candidate of[customAudio,liveAudio,savedAudio])if(candidate&&await tryCandidate(candidate,'live'))return true;
      for(const source of sources)for(const bitrate of ['320','128'])for(const candidate of await resolveGdSourceTracks(song,source,false,{bitrate}))if(await tryCandidate(candidate,'normal'))return true;
      if(expiredFailures){setStatus(`当前音频地址已失效，正在强制刷新下载地址：${song.title}`);const nonce=`${Date.now()}-${Math.random().toString(36).slice(2,8)}`;for(const source of sources)for(const bitrate of ['320','128'])for(const candidate of await resolveGdSourceTracks(song,source,false,{bitrate,fresh:true,nonce:`${nonce}-${source}`}))if(await tryCandidate(candidate,'fresh'))return true;}
      if(!uniqueUrls.size)throw Error('没有找到严格匹配的可下载音源');
      throw Error(`所有下载源均失败（${failures.slice(-5).join('；')}${failures.length>5?'；此前候选也不可用':''}）`);
    }catch(error){console.warn('[音乐播放器] 歌曲缓存失败',error);setStatus(`缓存失败：${error.message}`);if(!quiet)toast('error',`缓存失败：${error.message}`);return false;}
  }

  DOC.addEventListener('visibilitychange',ensureKeepAlive);
  DOC.addEventListener('resume',ensureKeepAlive);
  ROOT.addEventListener('pageshow',ensureKeepAlive);
  ROOT.addEventListener('focus',ensureKeepAlive);
  function bindArtworkVisibility(container){
    const update=event=>{
      const image=event.target;
      if(image.tagName==='IMG')image.toggleAttribute('data-artwork-ready',event.type==='load'&&image.naturalWidth>0);
    };
    container.addEventListener('load',update,true);
    container.addEventListener('error',update,true);
  }
  function setArtworkSource(image,source){
    if(source&&image.getAttribute('src')===source)return;
    image.removeAttribute('data-artwork-ready');
    if(source)image.setAttribute('src',source);
    else image.removeAttribute('src');
  }
  function mount() {
    DOC.getElementById(`${ID}-color-isolation`)?.remove();
    DOC.getElementById(`${ID}-companion`)?.remove(); DOC.getElementById(`${ID}-companion-style`)?.remove();
    DOC.getElementById(ID)?.remove(); DOC.getElementById(`${ID}-style`)?.remove(); DOC.getElementById(`${ID}-theme-style`)?.remove(); DOC.getElementById(`${ID}-polish-style`)?.remove(); DOC.getElementById(`${ID}-skin-style`)?.remove(); DOC.getElementById(`${ID}-mobile-style`)?.remove(); DOC.getElementById(`${ID}-mobile-ux-style`)?.remove(); DOC.getElementById(`${ID}-current-favorite-style`)?.remove(); DOC.getElementById(`${ID}-desktop-lyrics`)?.remove(); DOC.getElementById(`${ID}-desktop-style`)?.remove(); DOC.getElementById(`${ID}-feature-style`)?.remove(); DOC.getElementById(`${ID}-immersive-style`)?.remove(); DOC.getElementById(`${ID}-adaptive-style`)?.remove(); DOC.getElementById(`${ID}-album-glass-style`)?.remove(); DOC.getElementById(`${ID}-album-glass-fix`)?.remove(); DOC.getElementById(`${ID}-responsive-content-style`)?.remove(); DOC.getElementById(`${ID}-skin-restore-style`)?.remove(); DOC.getElementById(`${ID}-compact-controls-style`)?.remove(); DOC.getElementById(`${ID}-size-preset-style`)?.remove(); DOC.getElementById(`${ID}-custom-scale-style`)?.remove(); DOC.getElementById(`${ID}-custom-scale-priority`)?.remove(); DOC.getElementById(`${ID}-small-priority-style`)?.remove(); DOC.getElementById(`${ID}-mini-style`)?.remove(); DOC.getElementById(`${ID}-mini-selene-style`)?.remove(); DOC.getElementById(`${ID}-skin-float`)?.remove(); DOC.getElementById(`${ID}-lyrics-float`)?.remove(); DOC.getElementById(`${ID}-source-float`)?.remove(); DOC.getElementById(`${ID}-gesture-batch-style`)?.remove(); DOC.getElementById(`${ID}-heading-actions-style`)?.remove(); DOC.getElementById(`${ID}-interaction-polish-style`)?.remove();
    if(!audio.isConnected)DOC.body.appendChild(audio);
    DOC.body.insertAdjacentHTML('beforeend', `<section id="${ID}" class="${settings.enabled ? '' : 'hidden'}"><div class="selene-player-head" role="toolbar" aria-label="播放器操作" title="拖动移动"><button type="button" class="selene-player-close">×</button><b>♫ 「Selene」播放器</b><button type="button" class="skin" title="选择外观">✦</button><button type="button" class="gear">⚙</button></div><div class="skin-picker hidden"><button data-skin="albumglass">专辑玻璃</button><button data-skin="film">胶片</button><button data-skin="red">中国红</button><button data-skin="white">简约白</button><button data-skin="black">简约黑</button><button data-skin="blue">深海蓝</button><button data-skin="cream">INS 奶油</button><button data-skin="green">森系绿</button></div><div class="body"><div class="now"><img><div><b class="title">尚未选择歌曲</b><span class="artist">搜索歌曲，或读取本层推荐</span><small class="reason"></small><small class="status"></small></div><button type="button" class="current-favorite" aria-label="收藏当前歌曲" aria-pressed="false" title="收藏当前歌曲" disabled>♡</button></div><form class="selene-search-form"><input class="search-query" aria-label="搜索关键词" enterkeyhint="search"><button type="button">搜索</button></form><div class="actions"><button data-a="rec">本层推荐</button><button data-a="world-rec">读取推荐</button><button data-a="offline">离线歌曲</button><button data-a="history">最近播放</button></div><div class="list" hidden></div><div class="selene-video-inline" role="group" aria-label="B 站视频" hidden><span>B 站 · 仅听声音</span><button type="button" data-video-stop title="停止播放" aria-label="停止 B 站播放">×</button></div><div class="lyrics" aria-live="polite">暂无歌词</div><div class="controls"><button data-c="prev" title="上一首" aria-label="上一首">‹‹</button><button data-c="play" title="播放或暂停" aria-label="播放或暂停">▶</button><button data-c="mode" class="play-mode-icon" data-mode="loop" title="播放模式 · 顺序循环" aria-label="播放模式 · 顺序循环"></button><button data-c="next" title="下一首" aria-label="下一首">››</button><input class="progress" type="range" min="0" max="1000" value="0" aria-label="播放进度"><span class="selene-moonlight-progress" aria-hidden="true"></span></div><div class="time">00:00 / 00:00</div><div class="volume">音量 <input type="range" min="0" max="100" value="${settings.volume * 100}"></div></div></section>`);
    DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-style">#${ID}{position:fixed;z-index:10000;width:min(365px,calc(100vw - 24px));right:18px;bottom:90px;background:#20232bf0;color:#eee;border:1px solid #ffffff28;border-radius:14px;box-shadow:0 8px 25px #0008;font:14px system-ui;overflow:hidden}#${ID}.hidden,#${ID}[hidden]{display:none!important;visibility:hidden!important;pointer-events:none!important}#${ID} *{box-sizing:border-box}#${ID} button{color:inherit;background:#ffffff14;border:1px solid #ffffff24;border-radius:7px;padding:5px 8px;cursor:pointer}.selene-player-head{height:39px;display:flex;align-items:center;gap:8px;padding:0 9px;background:#ffffff0b;cursor:move}.selene-player-head .selene-player-close{border:0;background:transparent;font-size:18px}.selene-player-head .gear{margin-left:auto;border:0;background:transparent}.body{padding:10px}.now{display:flex;gap:9px;min-height:58px}.now img{width:58px;height:58px;border-radius:8px;object-fit:cover;background:#ffffff12}.now div{min-width:0;display:flex;flex:1;flex-direction:column;gap:3px;justify-content:center}.title,.artist,.reason,.status{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.artist{color:#c4c4ce}.reason{color:#d8bc78}.status{color:#9eb8ff;font-size:11px;min-height:14px}form{display:flex;gap:6px;margin:9px 0}form input{min-width:0;flex:1;color:inherit;background:#0003;border:1px solid #ffffff30;border-radius:7px;padding:7px}.actions{display:flex;gap:5px}.list{max-height:210px;overflow:auto;margin-top:8px;border-top:1px solid #ffffff18}.row{display:flex;gap:7px;align-items:center;padding:7px 1px;border-bottom:1px solid #ffffff12;cursor:pointer}.row img{width:32px;height:32px;border-radius:5px;object-fit:cover}.row div{min-width:0;flex:1}.row b,.row span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.row span{font-size:12px;color:#bfc0c9}.lyrics{height:38px;margin-top:8px;padding:9px 6px;text-align:center;color:#d8d9e5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#0002;border-radius:7px}.controls{display:flex;gap:5px;align-items:center;margin-top:9px}.controls input,.volume input{min-width:0;flex:1;accent-color:#9db4f7}.time{text-align:center;font-variant-numeric:tabular-nums;color:#bfc0c9;font-size:12px;margin-top:4px}.volume{display:flex;gap:7px;align-items:center;margin-top:6px;color:#ccc}@media(prefers-color-scheme:light){#${ID}{background:#f6f7fbf2;color:#20232b;border-color:#0000001c;box-shadow:0 8px 25px #0003}.selene-player-head{background:#00000008}.artist,.volume,.time{color:#555866}.lyrics{background:#00000008;color:#343746}}@media(max-width:480px){#${ID}{right:12px!important;bottom:12px!important;width:calc(100vw - 24px)}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-theme-style">#${ID}.theme-light{background:#f6f7fbf2;color:#20232b;border-color:#0000001c;box-shadow:0 8px 25px #0003}#${ID}.theme-light .selene-player-head,#${ID}.theme-light .lyrics{background:#00000008}#${ID}.theme-light .artist,#${ID}.theme-light .volume,#${ID}.theme-light .time{color:#555866}#${ID}.theme-dark{background:#20232bf0;color:#eee;border-color:#ffffff28;box-shadow:0 8px 25px #0008}#${ID}.theme-dark .selene-player-head{background:#ffffff0b}#${ID}.theme-dark .lyrics{background:#0002}#${ID}.theme-dark .artist,#${ID}.theme-dark .volume,#${ID}.theme-dark .time{color:#c4c4ce}</style>`);
    DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-polish-style">#${ID}{border-radius:18px;border-color:#d7bc6f55;box-shadow:0 18px 48px #0009}#${ID}::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.16;background:repeating-linear-gradient(0deg,#fff1 0 1px,transparent 1px 4px);z-index:1}#${ID} .selene-player-head,#${ID} .body{position:relative;z-index:2}#${ID} .selene-player-head{height:45px;background:linear-gradient(100deg,#3f2b26,#181a24 55%,#342d22);letter-spacing:.4px;border-bottom:1px solid #d7bc6f44}#${ID} .selene-player-head b{font-family:Georgia,serif;font-size:16px;letter-spacing:1px}#${ID} button{transition:transform .15s,background .15s,border-color .15s}#${ID} button:hover{transform:translateY(-1px);background:#d7bc6f24;border-color:#e8cd7c99}#${ID} .now img{border:1px solid #d7bc6f77;box-shadow:inset 0 0 0 3px #0004,0 4px 12px #0008}#${ID} .lyrics{border:1px solid #d7bc6f33;font-family:Georgia,serif;font-style:italic;white-space:pre-line;height:auto;min-height:38px;line-height:1.45}#${ID} .settings-panel{background:linear-gradient(145deg,#29202a,#161923)!important;border-top:1px solid #d7bc6f55}#${ID} .settings-panel h3{font-family:Georgia,serif;letter-spacing:1px;color:#f0d98c}#${ID} .settings-panel select,#${ID} .settings-panel input[type=range]{accent-color:#d7bc6f}#${ID} .settings-panel .set-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:10px 0}#${ID} .settings-panel .set-card{padding:9px;border:1px solid #ffffff18;border-radius:10px;background:#0003}</style>`);
    DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-skin-style">#${ID} .selene-player-head .skin{margin-left:auto}#${ID} .selene-player-head .gear{margin-left:0}#${ID} .skin-picker{position:absolute;z-index:5;top:48px;right:8px;width:170px;padding:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px;border:1px solid #ffffff30;border-radius:12px;background:#171923f5;box-shadow:0 12px 30px #0009}#${ID} .skin-picker.hidden{display:none}#${ID} .skin-picker button{font-size:12px;padding:7px 4px}#${ID}.skin-red{background:#fff8f1;color:#32191c;border-color:#b80f2a}#${ID}.skin-red .selene-player-head{background:linear-gradient(105deg,#c8102e,#8a001c 72%,#680014);color:#fff;box-shadow:inset 0 -2px #d6b36a}#${ID}.skin-red .lyrics{border-color:#b80f2a55;background:#fff0e6}#${ID}.skin-black{background:#121212;color:#eee;border-color:#555}#${ID}.skin-black .selene-player-head{background:#000;color:#fff}#${ID}.skin-white{background:#fff;color:#242424;border-color:#d9d9d9;box-shadow:0 12px 35px #0003}#${ID}.skin-white .selene-player-head{background:#fafafa;color:#242424;border-color:#ddd}#${ID}.skin-white .artist,#${ID}.skin-white .volume,#${ID}.skin-white .time{color:#626262}#${ID}.skin-white .lyrics{background:#f7f7f7;color:#383838}#${ID}.skin-blue{background:#eef7ff;color:#16334a;border-color:#4d9eea}#${ID}.skin-blue .selene-player-head{background:linear-gradient(100deg,#0c3b66,#1664a5);color:#fff}#${ID}.skin-green{background:#eff8f0;color:#213b2b;border-color:#59a875}#${ID}.skin-green .selene-player-head{background:linear-gradient(100deg,#285d3c,#438957);color:#fff}#${ID}.skin-cream{background:#fff8ed;color:#514337;border-color:#e6c990}#${ID}.skin-cream .selene-player-head{background:linear-gradient(100deg,#f9e8ce,#e8bf95);color:#5a4031}#${ID}.skin-cream .lyrics{background:#fff0dc;color:#6b4b35}</style>`);
    DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-mobile-style">@media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){#${ID}{left:14px!important;top:18vh!important;right:auto!important;bottom:auto!important;width:min(365px,calc(100vw - 28px))!important;max-width:calc(100vw - 28px)!important;min-width:0!important;height:auto!important;max-height:min(620px,calc(var(--selene-stable-vh,100vh) * .72))!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;transform:none}#${ID} .selene-player-head{position:sticky;top:0;z-index:4;touch-action:none;flex-shrink:0}#${ID} .body{min-width:0;min-height:0;max-width:100%;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#${ID} .now,#${ID} .now>div,#${ID} form,#${ID} .actions,#${ID} .controls,#${ID} .volume,#${ID} .list,#${ID} .row,#${ID} .row>div{min-width:0;max-width:100%}#${ID} .actions{flex-wrap:wrap}#${ID} .list{max-height:20vh;overflow-x:hidden}#${ID} .skin-picker{right:6px;top:48px}}</style>`);
    const baseStyle=DOC.getElementById(`${ID}-style`);if(baseStyle)baseStyle.textContent=baseStyle.textContent.replace(/(^|[},])(\s*)(\.selene-player-head|\.body|\.now|\.title|\.artist|\.reason|\.status|form|\.actions|\.list|\.row|\.lyrics|\.controls|\.time|\.volume)(?=[\s.{,:])/g,`$1$2#${ID} $3`);DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-isolation">#${ID}{isolation:isolate;contain:layout style paint}#${ID},#${ID} *{box-sizing:border-box!important}#${ID} button,#${ID} input{font:inherit!important;line-height:normal!important;text-transform:none!important;letter-spacing:normal!important}#${ID} button{min-width:0!important;min-height:0!important;width:auto!important;height:auto!important;margin:0!important}#${ID} .body,#${ID} .selene-player-head{max-width:100%!important}#${ID} .actions{align-items:center!important}</style>`);
    DOC.body.insertAdjacentHTML('beforeend', `<div id="${ID}-desktop-lyrics" class="hidden" aria-live="polite"><span class="lyric-text"></span></div>`); DOC.head.insertAdjacentHTML('beforeend', `<style id="${ID}-desktop-style">#${ID}-desktop-lyrics{position:fixed;z-index:10002;left:50%;bottom:11vh;transform:translateX(-50%);max-width:88vw;padding:4px 18px 4px 10px;text-align:center;font:600 22px/1.35 system-ui;text-shadow:none;-webkit-text-stroke:0}#${ID}-desktop-lyrics.hidden{display:none}#${ID}-desktop-lyrics .lyric-text{display:inline-block;max-width:100%;white-space:inherit;text-shadow:none!important;-webkit-text-stroke:0!important;filter:none!important}#${ID}-desktop-lyrics.gradient .lyric-text{color:transparent!important;background-clip:text!important;-webkit-background-clip:text!important;background-repeat:no-repeat!important;background-size:100% 100%!important;text-shadow:none!important;-webkit-text-stroke:0!important;filter:none!important}@media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){#${ID}-desktop-lyrics{left:50%;top:50dvh;right:auto;bottom:auto;width:min(82vw,320px);max-width:calc(100vw - 24px);padding:5px 18px 5px 7px;font-size:14px;line-height:1.35;white-space:pre-line;overflow-wrap:anywhere;touch-action:none;box-sizing:border-box;transform:translate(-50%,-50%)}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-search-video-style">
      #${ID} .bilibili-result-title{padding:0!important;border:0!important;background:none!important;color:inherit;font:inherit!important;text-align:left;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #${ID} .selene-video-inline{display:inline-flex;flex:0 0 auto;align-self:flex-start;align-items:center;gap:5px;width:max-content;max-width:100%;padding:1px 2px 1px 9px;border:1px solid var(--smp-control-border,#ffffff26);border-radius:999px;background:var(--smp-control-bg,#ffffff14);color:var(--smp-text,inherit);font:500 11px/1.4 system-ui,sans-serif}
      #${ID} .selene-video-inline>span{color:inherit!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .selene-video-inline>button{display:grid;place-items:center;width:24px!important;height:24px!important;flex:0 0 24px;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;color:inherit!important;font-size:16px!important}
      #${ID} .selene-video-inline>button:hover{background:color-mix(in srgb,currentColor 12%,transparent)!important;transform:none}
      #${ID} .selene-video-inline[hidden],#${ID}.mini .selene-video-inline{display:none!important}
      :is(#${ID}-video,#${ID}-bilibili-search){position:fixed;z-index:2147482900;box-sizing:border-box;background:var(--picker-bg,#1b1d27f5);color:var(--picker-text,#f5f4f7);border:1px solid var(--picker-line,#ffffff26);border-radius:14px;overflow:hidden;box-shadow:0 12px 32px #0005;font:12px/1.3 system-ui,sans-serif}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar{box-sizing:border-box;display:flex;align-items:center;gap:3px;height:36px;padding:0 5px 0 11px;cursor:grab;touch-action:none;user-select:none}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar.is-dragging{cursor:grabbing}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar button{appearance:none;display:grid;place-items:center;flex:0 0 28px;width:28px;height:28px;min-width:0;min-height:0;padding:0;margin:0;border:0;border-radius:6px;box-shadow:none;background:transparent;color:inherit;cursor:pointer;font:17px/1 system-ui,sans-serif}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar button:not(:disabled):hover{background:var(--picker-control,#fff1)}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar button:disabled{opacity:.34;cursor:default}
      :is(#${ID}-video,#${ID}-bilibili-search) .video-toolbar svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
      #${ID}-bilibili-search .video-toolbar{border-bottom:1px solid var(--picker-line);background:var(--picker-control)}
      #${ID}-bilibili-search .video-toolbar a{padding:5px 7px;border-radius:6px;color:inherit;text-decoration:none;white-space:nowrap}
      #${ID}-bilibili-search .video-toolbar a:hover{background:var(--picker-control);text-decoration:underline}
      #${ID}-bilibili-search .bilibili-web-viewport{overflow-x:auto;overflow-y:hidden;background:white}
      #${ID}-bilibili-search .bilibili-web-canvas{position:relative;height:100%;overflow:hidden}
      #${ID}-bilibili-search iframe{display:block;position:absolute;top:0;left:0;width:calc(100% / var(--bili-web-scale,1));height:calc(100% / var(--bili-web-scale,1));border:0;background:white;transform:scale(var(--bili-web-scale));transform-origin:top left}
      :is(#${ID}-video,#${ID}-bilibili-search).is-pointer-active iframe{pointer-events:none}
      #${ID}-bilibili-search .video-resize-corner{display:none;position:absolute;z-index:1;width:18px;height:18px;touch-action:none;user-select:none}
      #${ID}-bilibili-search.has-resize-corners .video-resize-corner{display:block}
      #${ID}-bilibili-search .video-resize-corner.nw{top:0;left:0;cursor:nwse-resize}
      #${ID}-bilibili-search .video-resize-corner.ne{top:0;right:0;cursor:nesw-resize}
      #${ID}-bilibili-search .video-resize-corner.sw{bottom:0;left:0;cursor:nesw-resize}
      #${ID}-bilibili-search .video-resize-corner.se{bottom:0;right:0;cursor:nwse-resize}
      #${ID}-bilibili-search [data-search-close]{position:relative;z-index:2}
      #${ID}-video .video-frame{background:#000}
      #${ID}-video iframe{display:block;width:100%;height:auto;aspect-ratio:16/9;border:0}
      #${ID}-video.is-picture-hidden{opacity:0;clip-path:inset(50%);pointer-events:none}
    </style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-feature-style">#${ID} .row .row-tools{display:flex;flex:0 0 auto;gap:4px;align-items:center}#${ID} .row .row-tools button{padding:4px 6px!important}#${ID} .playlist-summary{display:flex;align-items:center;gap:8px;width:100%}#${ID} .playlist-summary>div{min-width:0;flex:1}#${ID} .feature-heading{position:static!important;padding:8px 2px!important;background:transparent!important;backdrop-filter:none!important}#${ID} .feature-heading{flex-wrap:wrap!important;gap:5px!important}#${ID} .feature-heading>b{order:-1;flex:1 0 100%;max-width:100%;white-space:normal;overflow-wrap:anywhere}#${ID} .offline-badge{color:#9fdda9!important}#${ID} .playlist-batch-bar{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:7px;border-bottom:1px solid #ffffff24;background:#171923ee;backdrop-filter:blur(14px)}#${ID} .playlist-batch-bar b{margin-right:auto;font-size:12px}#${ID} .playlist-batch-bar button{padding:3px 6px!important;font-size:11px}#${ID} .playlist-batch-bar button:disabled{opacity:.45;cursor:not-allowed}#${ID} .playlist-batch-row.selected{background:#d7bc6f20}#${ID} .playlist-select{position:relative;display:grid;place-items:center;flex:0 0 24px;width:24px;height:32px;cursor:pointer}#${ID} .playlist-select input{position:absolute;opacity:0;pointer-events:none}#${ID} .playlist-select i{display:grid;place-items:center;width:19px;height:19px;border:1px solid #ffffff55;border-radius:6px;background:#0004}#${ID} .playlist-select input:checked+i{border-color:#e8cd7c;background:#d7bc6f;color:#171923}#${ID} .playlist-select input:checked+i:after{content:'✓';font:800 13px/1 system-ui}@media(max-width:390px){#${ID} .row .row-tools{gap:2px}#${ID} .row .row-tools button{padding:3px 4px!important}#${ID} .playlist-batch-bar{gap:3px;padding:6px 2px}#${ID} .playlist-batch-bar button{padding:3px 4px!important}}</style>`);
    DOC.getElementById(`${ID}-feature-style`).textContent+=`#${ID} .playlist-batch-row{position:relative;background:color-mix(in srgb,#11141d 88%,transparent)!important;color:#f3f1ed!important;border-bottom-color:#ffffff1c!important}#${ID} .playlist-batch-row b{color:#f5f3ef!important;-webkit-text-fill-color:#f5f3ef!important}#${ID} .playlist-batch-row span{color:#aaaeba!important;-webkit-text-fill-color:#aaaeba!important}#${ID} .playlist-batch-row.selene-batch-selected,#${ID} .playlist-batch-row:has([data-song-select]:checked){background:linear-gradient(90deg,#3b3324f2,#222531f4 64%,#171923f2)!important;box-shadow:inset 4px 0 #d8b85f,inset 0 1px #ffffff18!important}#${ID} .playlist-batch-row.selene-batch-selected b,#${ID} .playlist-batch-row:has([data-song-select]:checked) b{color:#fff8df!important;-webkit-text-fill-color:#fff8df!important}#${ID} .playlist-batch-row.selene-batch-selected span,#${ID} .playlist-batch-row:has([data-song-select]:checked) span{color:#d2c9b3!important;-webkit-text-fill-color:#d2c9b3!important}#${ID} .actions-toggle{position:relative;display:flex!important;align-items:center!important;gap:8px;width:100%!important;margin:8px 0 5px!important;padding:7px 10px!important;border:1px solid #ffffff24!important;border-radius:10px!important;background:linear-gradient(90deg,#ffffff10,#00000018)!important;color:inherit!important;text-align:left;box-shadow:inset 0 1px #ffffff10!important}#${ID} .actions-toggle span{font-weight:700;letter-spacing:.5px}#${ID} .actions-toggle small{margin-left:auto;color:var(--smp-muted,#bfc0c9)!important;-webkit-text-fill-color:currentColor!important}#${ID} .actions-toggle i{display:grid;place-items:center;width:21px;height:21px;border-radius:50%;background:#ffffff12;font-style:normal;transition:transform .2s}#${ID}.actions-collapsed .actions{display:none!important}#${ID}.actions-collapsed .actions-toggle i{transform:rotate(180deg)}#${ID}.immersive .actions-toggle{display:none!important}`;
    const el = DOC.getElementById(ID);
    el.insertAdjacentHTML('afterbegin','<div class="selene-lyrics-backdrop" aria-hidden="true"></div>');
    el.querySelector('.current-favorite').insertAdjacentHTML('afterend',`<button type="button" class="selene-open-synced-lyrics" title="同步歌词" aria-label="展开同步歌词">${seleneControlIcon('lyrics')}</button>`);
    bindArtworkVisibility(el);
    el.querySelector('.selene-player-head b').textContent='「Selene」Music';
    const quickActions=el.querySelector('.actions');quickActions.insertAdjacentHTML('beforebegin','<button type="button" class="actions-toggle" aria-expanded="true"><span>快捷功能</span><small>点击收起</small><i>⌃</i></button>');const quickToggle=el.querySelector('.actions-toggle'),syncQuickActions=()=>{const collapsed=!!settings.actionsCollapsed;el.classList.toggle('actions-collapsed',collapsed);quickToggle.setAttribute('aria-expanded',String(!collapsed));quickToggle.querySelector('small').textContent=collapsed?'点击展开':'点击收起';quickToggle.title=collapsed?'展开快捷功能按钮':'收起快捷功能按钮';};quickToggle.onclick=()=>{settings.actionsCollapsed=!settings.actionsCollapsed;syncQuickActions();save();};syncQuickActions();
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-album-glass-style">#${ID}{--album-cover:none;background:#12141dd9!important;backdrop-filter:blur(22px) saturate(1.2);transition:width .12s,height .12s,border-color .35s}#${ID}:after{content:'';position:absolute;z-index:0;inset:-28px;background-image:var(--album-cover);background-position:center;background-size:cover;filter:blur(34px) saturate(1.5);transform:scale(1.18);opacity:.42;pointer-events:none;transition:background-image .4s,opacity .4s}#${ID}>.selene-player-head,#${ID}>.body,#${ID}>.skin-picker,#${ID}>.resize-handle{position:relative;z-index:2}#${ID}>.selene-player-head{background:linear-gradient(105deg,#141722b8,#27212bb0)!important;backdrop-filter:blur(20px) saturate(1.35);border-bottom-color:#ffffff2e!important}#${ID}>.body{background:linear-gradient(145deg,#ffffff16,#090b1294);backdrop-filter:blur(24px) saturate(1.25)}#${ID}:not(.immersive) .now{padding:7px;border:1px solid #ffffff24;border-radius:13px;background:#ffffff10;box-shadow:inset 0 1px #ffffff25,0 8px 22px #0004}#${ID}:not(.immersive) .now img{width:clamp(34px,18cqw,58px)!important;height:clamp(34px,18cqw,58px)!important;flex:0 0 auto;transition:width .18s,height .18s}#${ID}:not(.immersive) button:not(.current-favorite),#${ID}:not(.immersive) input{backdrop-filter:blur(10px)}#${ID} .cover-glass{width:min(100%,42cqw,46cqh)!important;max-width:none!important;justify-self:center;align-self:center;padding:clamp(5px,2.2cqw,20px);border-radius:clamp(14px,4cqw,24px)}#${ID} .immersive-cover{border-radius:clamp(9px,3cqw,16px)}@container(max-width:420px) or (max-height:430px){#${ID}.immersive .immersive-view{padding:clamp(8px,2.5cqw,16px);gap:clamp(8px,2.5cqw,18px)}#${ID}.immersive .cover-glass{width:min(34cqw,32cqh,150px)!important}#${ID}.immersive .immersive-info h2{font-size:clamp(16px,5cqw,28px);margin:7px 0 4px}#${ID}.immersive .immersive-info small{font-size:9px;letter-spacing:2px}#${ID}.immersive .immersive-lyric{font-size:clamp(12px,3cqw,17px);margin-top:7px}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-album-glass-fix">#${ID}>.resize-handle{position:absolute!important;z-index:20!important}#${ID}:not(.skin-albumglass):after{display:none!important}#${ID}:not(.skin-albumglass){background:#20232bf0!important;backdrop-filter:none}#${ID}:not(.skin-albumglass)>.selene-player-head{backdrop-filter:none}#${ID}:not(.skin-albumglass)>.body{background:transparent;backdrop-filter:none}#${ID}.skin-red{background:#fff8f1!important}#${ID}.skin-white{background:#fff!important}#${ID}.skin-black{background:#121212!important}#${ID}.skin-blue{background:#eef7ff!important}#${ID}.skin-green{background:#eff8f0!important}#${ID}.skin-cream{background:#fff8ed!important}#${ID}.skin-albumglass{color:#fff!important;border-color:#ffffff4d!important}#${ID}.skin-albumglass:after{display:block}#${ID}.skin-albumglass>.selene-player-head{color:#fff!important}#${ID}.skin-albumglass>.body{color:#fff!important}#${ID}.skin-albumglass .artist,#${ID}.skin-albumglass .time,#${ID}.skin-albumglass .volume{color:#ffffffc7!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-responsive-content-style">#${ID}:not(.immersive)>.body{height:calc(100% - 45px);min-height:0;display:flex;flex-direction:column;overflow:hidden!important}#${ID}:not(.immersive) .now,#${ID}:not(.immersive) form,#${ID}:not(.immersive) .actions,#${ID}:not(.immersive) .lyrics,#${ID}:not(.immersive) .controls,#${ID}:not(.immersive) .time,#${ID}:not(.immersive) .volume{flex:0 0 auto}#${ID}:not(.immersive) .list{flex:1 1 auto;min-height:0;max-height:none!important;overflow:auto}#${ID} .skin-picker{max-height:min(70cqh,360px);overflow:auto}#${ID}.immersive .immersive-view{overflow:hidden!important;grid-template-columns:minmax(0,42%) minmax(0,1fr)!important}#${ID}.immersive .immersive-info,#${ID}.immersive .immersive-info *{color:#fff!important}#${ID}.immersive .immersive-info{text-shadow:0 2px 12px #000b}@container(max-width:520px){#${ID}.immersive .immersive-view{grid-template-columns:minmax(0,36%) minmax(0,1fr)!important;text-align:left!important}#${ID}.immersive .cover-glass{width:min(100%,32cqh)!important}#${ID}.immersive .immersive-info h2{font-size:clamp(15px,5cqw,25px)!important;margin:5px 0 3px!important;-webkit-line-clamp:2}#${ID}.immersive .immersive-info p{font-size:clamp(11px,3cqw,15px)!important}#${ID}.immersive .immersive-info small{font-size:8px;letter-spacing:1px}#${ID}.immersive .immersive-lyric{font-size:clamp(11px,3cqw,15px)!important;margin-top:6px!important;max-height:3em}}@container(max-height:390px){#${ID}.immersive .immersive-view{padding:7px 12px!important;gap:10px!important}#${ID}.immersive .cover-glass{width:min(25cqh,110px)!important;padding:4px!important;border-radius:12px}#${ID}.immersive .immersive-info small,#${ID}.immersive .immersive-info p{display:none}#${ID}.immersive .immersive-lyric{margin-top:3px!important;line-height:1.2!important;max-height:2.4em}#${ID}.immersive .controls{margin-top:4px!important}#${ID}.immersive .volume{margin-top:2px!important}#${ID}.immersive .time{margin-top:1px!important}}@container(max-width:380px){#${ID}{font-size:clamp(10px,3.3cqw,13px)!important}#${ID} .selene-player-head{gap:4px;padding:0 5px}#${ID} .selene-player-head b{font-size:clamp(11px,4cqw,15px)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID} button{padding:3px 5px!important}#${ID} .body{padding:6px}#${ID} form{margin:5px 0}#${ID} .actions{gap:3px}#${ID} .now{min-height:42px}#${ID} .lyrics{margin-top:4px;padding:5px;min-height:27px}#${ID} .controls{gap:3px;margin-top:4px}#${ID} .volume{margin-top:3px}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-skin-restore-style">#${ID}.skin-film>.selene-player-head{background:linear-gradient(100deg,#3f2b26,#181a24 55%,#342d22)!important}#${ID}.skin-red>.selene-player-head{background:linear-gradient(105deg,#c8102e,#8a001c 72%,#680014)!important;color:#fff!important;box-shadow:inset 0 -2px #d6b36a!important}#${ID}.skin-white>.selene-player-head{background:#fafafa!important;color:#242424!important}#${ID}.skin-black>.selene-player-head{background:#000!important;color:#fff!important}#${ID}.skin-blue>.selene-player-head{background:linear-gradient(100deg,#0c3b66,#1664a5)!important;color:#fff!important}#${ID}.skin-green>.selene-player-head{background:linear-gradient(100deg,#285d3c,#438957)!important;color:#fff!important}#${ID}.skin-cream>.selene-player-head{background:linear-gradient(100deg,#f9e8ce,#e8bf95)!important;color:#5a4031!important}#${ID}:has(.skin-picker:not(.hidden)){overflow:visible!important;contain:none!important}#${ID} .skin-picker{position:fixed!important;z-index:2147483647!important;grid-template-columns:1fr 1fr!important;gap:7px!important;padding:9px!important;max-height:min(330px,calc(100dvh - 16px))!important;overflow:auto!important;border:1px solid #ffffff48!important;border-radius:14px!important;background:#171923f2!important;box-shadow:0 18px 45px #000b!important;backdrop-filter:blur(22px) saturate(1.25)}#${ID} .skin-picker button{width:100%!important;white-space:nowrap}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-compact-controls-style">#${ID}>.selene-player-head{z-index:30!important}#${ID} .selene-player-head .skin,#${ID} .selene-player-head .gear,#${ID} .selene-player-head .desktop-lyric-toggle{position:relative!important;z-index:32!important;pointer-events:auto!important}#${ID} .desktop-lyric-toggle.active{color:#fff!important;background:#5579a9!important;border-color:#8fb7eb!important}#${ID}.skin-albumglass .lyrics{color:#fff!important;border-color:#ffffff40!important;background:#ffffff0d!important;text-shadow:0 1px 8px #000}#${ID}.skin-albumglass .status{color:#fff!important}#${ID}:not(.immersive)>.body{transform-origin:top left}@container(max-height:650px){#${ID}:not(.immersive)>.body{zoom:.88;width:113.64%;height:calc((100% - 45px)/.88)}}@container(max-height:540px){#${ID}:not(.immersive)>.body{zoom:.76;width:131.58%;height:calc((100% - 45px)/.76)}}@container(max-height:450px){#${ID}:not(.immersive)>.body{zoom:.64;width:156.25%;height:calc((100% - 45px)/.64)}#${ID}:not(.immersive) .now{min-height:45px}#${ID}:not(.immersive) .list{max-height:70px!important}#${ID}:not(.immersive) .lyrics{min-height:28px;padding:5px;margin-top:4px}#${ID}:not(.immersive) form{margin:5px 0}#${ID}:not(.immersive) .controls{margin-top:5px}#${ID}:not(.immersive) .volume{margin-top:3px}}@container(max-height:350px){#${ID}:not(.immersive)>.body{zoom:.53;width:188.68%;height:calc((100% - 45px)/.53)}#${ID}:not(.immersive) .reason,#${ID}:not(.immersive) .status{display:none}#${ID}:not(.immersive) .now{min-height:38px;padding:4px}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-size-preset-style">#${ID}:not(.immersive)>.body{zoom:1!important;width:100%!important;height:calc(100% - 45px)!important;overflow:auto!important}#${ID} .immersive-cover{cursor:zoom-out!important}#${ID} .size-preset{font-weight:700!important;min-width:32px!important}#${ID}.ui-size-s{font-size:12px!important}#${ID}.ui-size-s button{font-size:12px!important;padding:4px 6px!important;white-space:nowrap}#${ID}.ui-size-s .selene-player-head b{font-size:13px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID}.ui-size-s .selene-player-head{gap:4px!important;padding:0 5px!important}#${ID}.ui-size-s .body{padding:7px!important}#${ID}.ui-size-s .actions{gap:3px!important}#${ID}.ui-size-s .now img{width:42px!important;height:42px!important}#${ID}.ui-size-m{font-size:14px!important}#${ID}.ui-size-m button{font-size:14px!important;white-space:nowrap}#${ID}.ui-size-l{font-size:16px!important}#${ID}.ui-size-l button{font-size:16px!important;padding:6px 10px!important;white-space:nowrap}#${ID}.ui-size-l .selene-player-head b{font-size:18px!important}#${ID}.ui-size-l .now img{width:72px!important;height:72px!important}#${ID}.ui-size-l .row img{width:42px!important;height:42px!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-custom-scale-style">#${ID}{--button-scale:1;--text-scale:1;--cover-scale:1;--list-scale:1}#${ID} .body{font-size:calc(14px * var(--text-scale))!important}#${ID} button{font-size:calc(14px * var(--button-scale))!important;padding:calc(5px * var(--button-scale)) calc(8px * var(--button-scale))!important}#${ID}:not(.immersive) .now img{width:calc(58px * var(--cover-scale))!important;height:calc(58px * var(--cover-scale))!important}#${ID} .row{font-size:calc(14px * var(--list-scale))!important;padding:calc(7px * var(--list-scale)) 1px!important}#${ID} .row img{width:calc(32px * var(--list-scale))!important;height:calc(32px * var(--list-scale))!important}#${ID} .custom-scales{grid-column:1/-1;padding:10px!important}#${ID} .scale-row{display:grid;grid-template-columns:minmax(90px,1fr) auto 48px auto;gap:6px;align-items:center;margin:7px 0}#${ID} .scale-row output{text-align:center;font-variant-numeric:tabular-nums;color:#f0d98c}#${ID} .scale-row button{min-width:31px!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-custom-scale-priority">#${ID}.ui-size-s button{font-size:calc(12px * var(--button-scale))!important}#${ID}.ui-size-m button{font-size:calc(14px * var(--button-scale))!important}#${ID}.ui-size-l button{font-size:calc(16px * var(--button-scale))!important}#${ID}.ui-size-s .body{font-size:calc(12px * var(--text-scale))!important}#${ID}.ui-size-m .body{font-size:calc(14px * var(--text-scale))!important}#${ID}.ui-size-l .body{font-size:calc(16px * var(--text-scale))!important}#${ID}.ui-size-s:not(.immersive) .now img,#${ID}.ui-size-m:not(.immersive) .now img,#${ID}.ui-size-l:not(.immersive) .now img{width:calc(58px * var(--cover-scale))!important;height:calc(58px * var(--cover-scale))!important}#${ID}.ui-size-s .row,#${ID}.ui-size-m .row,#${ID}.ui-size-l .row{font-size:calc(14px * var(--list-scale))!important;padding:calc(7px * var(--list-scale)) 1px!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-small-priority-style">
      #${ID}:not(.immersive)>.body{height:calc(100% - 45px)!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}
      #${ID}:not(.immersive) .now,#${ID}:not(.immersive) form,#${ID}:not(.immersive) .actions,#${ID}:not(.immersive) .controls,#${ID}:not(.immersive) .time,#${ID}:not(.immersive) .volume{flex:0 0 auto!important}
      #${ID}:not(.immersive) .list{flex:1 1 auto!important;min-height:0!important;max-height:none!important;overflow:auto!important}
      #${ID}:not(.immersive) .lyrics{display:block!important;flex:0 0 auto!important;margin-top:auto!important;padding:clamp(5px,1.2cqh,14px) clamp(7px,1.5cqw,22px)!important;font-size:clamp(13px,calc(11px + .9cqw + .3cqh),28px)!important;line-height:1.35!important}
      #${ID}:not(.immersive) .controls,#${ID}:not(.immersive) .volume{display:flex!important}
      #${ID}:not(.immersive) .time{display:block!important}
      @container(max-height:280px){
        #${ID}:not(.immersive)>.body>form,#${ID}:not(.immersive) .actions-toggle,#${ID}:not(.immersive) .actions,#${ID}:not(.immersive) .list{display:none!important}
        #${ID}:not(.immersive)>.body{padding:6px!important}
        #${ID}:not(.immersive) .now{display:flex!important;align-items:center!important;min-height:52px!important;margin:0!important;padding:4px!important;overflow:hidden!important}
        #${ID}:not(.immersive)>.body .now img{width:44px!important;height:44px!important;flex:0 0 44px!important;border-radius:9px!important}
        #${ID}:not(.immersive) .reason,#${ID}:not(.immersive) .status{display:none!important}
        #${ID}:not(.immersive) .lyrics{display:flex!important;flex:1 1 auto!important;align-items:center!important;justify-content:center!important;min-height:36px!important;max-height:none!important;margin-top:3px!important;padding:4px 5px!important;overflow:hidden!important;overflow-wrap:anywhere!important;font-size:clamp(14px,calc(11px + 1.25cqw),18px)!important;line-height:1.2!important}
        #${ID}:not(.immersive) .controls{margin-top:3px!important}
        #${ID}:not(.immersive) .controls button{font-size:12px!important;padding:3px 5px!important}
        #${ID}:not(.immersive) .time{margin-top:1px!important;line-height:1.15!important}
        #${ID}:not(.immersive) .volume{margin-top:2px!important;line-height:1.15!important}
      }
      @container(max-height:230px){
        #${ID}:not(.immersive)>.body{padding:4px!important}
        #${ID}:not(.immersive) .now{display:flex!important;align-items:center!important;min-height:44px!important;max-height:44px!important;padding:3px!important;overflow:hidden!important}
        #${ID}:not(.immersive)>.body .now img{width:38px!important;height:38px!important;flex:0 0 38px!important;border-radius:8px!important}
        #${ID}:not(.immersive) .now>div{gap:0!important}
        #${ID}:not(.immersive) .title{font-size:13px!important;line-height:1.1!important}
        #${ID}:not(.immersive) .artist{font-size:11px!important;line-height:1.1!important}
        #${ID}:not(.immersive) .lyrics{flex:1 1 auto!important;min-height:30px!important;max-height:none!important;margin-top:2px!important;padding:3px 4px!important;font-size:clamp(13px,calc(11px + 1cqw),16px)!important;line-height:1.15!important}
        #${ID}:not(.immersive) .controls{margin-top:2px!important}
        #${ID}:not(.immersive) .controls button{padding:2px 4px!important}
        #${ID}:not(.immersive) .time,#${ID}:not(.immersive) .volume{font-size:11px!important;margin-top:1px!important}
      }
      @container(max-width:360px) and (max-height:320px){
        #${ID}:not(.immersive) .controls{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important}
        #${ID}:not(.immersive) .controls button{width:100%!important;padding-left:3px!important;padding-right:3px!important}
        #${ID}:not(.immersive) .controls .progress{grid-column:1/-1!important;width:100%!important;margin:0!important}
        #${ID}:not(.immersive) .volume{gap:4px!important}
      }
    </style>`);
    el.querySelector('.skin-picker').insertAdjacentHTML('beforeend','<button data-skin="orbit">流光唱片</button>');
    el.querySelector('.gear').insertAdjacentHTML('beforebegin','<span class="lyrics-tools" role="group" aria-label="歌词控制"><button type="button" class="desktop-lyric-toggle" title="歌词设置">词</button><button type="button" class="quick-lyrics-lock" title="锁定歌词位置" aria-label="锁定歌词位置"></button></span>');
    el.insertAdjacentHTML('beforeend',`<button type="button" class="mini-cover-shell" title="单击播放或暂停，双击展开" aria-label="播放器悬浮窗：单击播放或暂停，双击展开；键盘 Enter 展开">${seleneMiniArt()}</button>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-mini-style">#${ID} .selene-player-head b{cursor:pointer;user-select:none}#${ID} .mini-cover-shell{display:none!important}#${ID}.mini{width:96px!important;height:96px!important;min-width:72px!important;min-height:72px!important;max-width:140px!important;max-height:140px!important;border-radius:24px!important;overflow:visible!important;background:#181b24cc!important;contain:none!important;padding:7px!important;box-shadow:0 16px 36px #0009,inset 0 1px #ffffff50}#${ID}.mini:after,#${ID}.mini:before,#${ID}.mini>.selene-player-head,#${ID}.mini>.body,#${ID}.mini>.skin-picker,#${ID}.mini>.resize-handle{display:none!important}#${ID}.mini .mini-cover-shell{display:block!important;position:absolute!important;z-index:50!important;inset:7px!important;width:calc(100% - 14px)!important;height:calc(100% - 14px)!important;padding:0!important;border:1px solid #ffffff55!important;border-radius:18px!important;background-image:var(--album-cover)!important;background-size:cover!important;background-position:center!important;box-shadow:0 8px 22px #0009,inset 0 0 0 4px #ffffff12!important;cursor:grab!important;touch-action:none!important}#${ID}.mini .mini-cover-shell:active{cursor:grabbing!important}#${ID}.mini[data-mini-shape=round]{border-radius:50%!important}#${ID}.mini[data-mini-shape=round] .mini-cover-shell{border-radius:50%!important;clip-path:circle(50%)}#${ID}.mini[data-mini-shape=round] .mini-cover-shell{background-image:none!important;overflow:hidden!important}#${ID}.mini[data-mini-shape=round] .mini-cover-shell:before{content:'';position:absolute;inset:0;border-radius:50%;background-image:var(--album-cover);background-position:center;background-size:cover;pointer-events:none;animation:selene-mini-turn 28s linear infinite;animation-play-state:paused}#${ID}.mini.orbit-playing[data-mini-shape=round] .mini-cover-shell:before{animation-play-state:running}@keyframes selene-mini-turn{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){#${ID}.mini[data-mini-shape=round] .mini-cover-shell:before{animation:none!important}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-mini-close-safety">#${ID}.mini .selene-player-close,#${ID}.mini>.selene-player-head .selene-player-close{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important;width:0!important;height:0!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important}#${ID}.mini .mini-cover-shell{z-index:2147483646!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-gesture-batch-style">#${ID}.mini{width:52px!important;height:52px!important;min-width:48px!important;min-height:48px!important;max-width:60px!important;max-height:60px!important;padding:4px!important;border-radius:15px!important}#${ID}.mini .mini-cover-shell{inset:4px!important;width:calc(100% - 8px)!important;height:calc(100% - 8px)!important;border-radius:11px!important}#${ID}.skin-film,#${ID}.skin-film .body,#${ID}.skin-film .title,#${ID}.skin-film .artist,#${ID}.skin-film .reason,#${ID}.skin-film .status,#${ID}.skin-film .lyrics,#${ID}.skin-film .time,#${ID}.skin-film .volume,#${ID}.skin-film .row,#${ID}.skin-film .row span{color:#fff!important}#${ID}.skin-film .artist,#${ID}.skin-film .row span{color:#ffffffbd!important}#${ID} [data-a="fav-queue"]{display:none!important}#${ID} .batch-bar{display:flex;align-items:center;gap:6px;padding:7px 2px;position:sticky;top:0;z-index:3;background:#171a24e8;backdrop-filter:blur(12px)}#${ID} .batch-bar b{margin-right:auto;color:inherit}#${ID} .batch-bar button{white-space:nowrap}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-heading-actions-style">#${ID} .batch-heading{display:flex!important;align-items:center!important;gap:7px!important;position:static!important;padding:8px 2px!important;background:transparent!important;backdrop-filter:none!important}#${ID} .batch-heading>b{margin-right:auto!important}#${ID} .batch-heading button{flex:0 0 auto;white-space:nowrap}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-mobile-ux-style">@media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){#${ID}:not(.mini),#${ID}:not(.mini)>.body{overscroll-behavior:contain!important}#${ID} .progress{touch-action:none!important;-webkit-user-select:none!important;user-select:none!important}}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-current-favorite-style">#${ID} .now .current-favorite{flex:0 0 34px!important;align-self:center!important;width:34px!important;height:40px!important;min-width:34px!important;display:grid!important;place-items:center!important;padding:0!important;border:0!important;border-radius:0!important;font:700 25px/1 system-ui!important;color:var(--smp-muted)!important;-webkit-text-fill-color:currentColor!important;background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important;box-shadow:none!important;filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;cursor:pointer;touch-action:manipulation;-webkit-appearance:none!important;appearance:none!important;outline:none!important;-webkit-tap-highlight-color:transparent!important}#${ID} .now .current-favorite:hover:not(:disabled){transform:scale(1.08)}#${ID} .now .current-favorite:hover:not(:disabled),#${ID} .now .current-favorite:focus,#${ID} .now .current-favorite:focus-visible,#${ID} .now .current-favorite:active{background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important;outline:none!important;box-shadow:none!important;filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}#${ID} .now .current-favorite::before,#${ID} .now .current-favorite::after{content:none!important;display:none!important}#${ID} .now .current-favorite.active{color:#c8102e!important;-webkit-text-fill-color:#c8102e!important;background:none!important;background-color:transparent!important;background-image:none!important;border-color:transparent!important;text-shadow:none!important}#${ID} .now .current-favorite:disabled{opacity:.38;cursor:default}@media(max-width:480px){#${ID} .now .current-favorite{flex-basis:38px!important;width:38px!important;height:44px!important;min-width:38px!important}}#${ID} .actions{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;align-items:stretch!important}#${ID} .actions>button{width:100%!important;display:flex!important;align-items:center!important;justify-content:center!important;white-space:nowrap!important}#${ID} .controls .play-mode-icon{flex:0 0 32px!important;width:32px!important;min-width:32px!important;padding:4px!important;font-size:.95em!important;line-height:1!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-color-isolation">#${ID}{--smp-text:#f5f5f7;--smp-muted:#c4c4ce;--smp-head-text:#fff;--smp-control-bg:#ffffff14;--smp-control-border:#ffffff30;--smp-input-bg:#090b125c;color:var(--smp-text)!important;color-scheme:dark}#${ID}.skin-red,#${ID}.skin-white,#${ID}.skin-blue,#${ID}.skin-green,#${ID}.skin-cream{--smp-text:#252832;--smp-muted:#626674;--smp-control-bg:#0000000a;--smp-control-border:#00000026;--smp-input-bg:#ffffffb8;color-scheme:light}#${ID}.skin-red,#${ID}.skin-blue,#${ID}.skin-green{--smp-head-text:#fff}#${ID}.skin-red{--smp-text:#341a1d;--smp-muted:#7c5056;--smp-control-bg:#c8102e10;--smp-control-border:#a50d2c3d;--smp-input-bg:#fffaf5}#${ID}.skin-red .now{background:linear-gradient(135deg,#fff8f1,#f5e2d8)!important;border-color:#b80f2a4d!important}#${ID}.skin-white{--smp-head-text:#242424}#${ID}.skin-cream{--smp-head-text:#5a4031}#${ID}.skin-film,#${ID}.skin-black,#${ID}.skin-albumglass{--smp-head-text:#fff}#${ID}>.body,#${ID} .title,#${ID} .row b,#${ID} .lyrics,#${ID} .time,#${ID} .volume,#${ID} label,#${ID} output{color:var(--smp-text)!important}#${ID} .artist,#${ID} .row span,#${ID} .time,#${ID} .volume{color:var(--smp-muted)!important}#${ID} .reason{color:#d8bc78!important}#${ID} .status{color:#9eb8ff!important}#${ID}>.selene-player-head,#${ID}>.selene-player-head b,#${ID}>.selene-player-head button{color:var(--smp-head-text)!important;-webkit-text-fill-color:currentColor!important}#${ID} button,#${ID} input,#${ID} select,#${ID} textarea{color:var(--smp-text)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}#${ID} button{background-color:var(--smp-control-bg)!important;border-color:var(--smp-control-border)!important}#${ID} form input,#${ID} select,#${ID} textarea{background-color:var(--smp-input-bg)!important;border-color:var(--smp-control-border)!important}#${ID} input::placeholder,#${ID} textarea::placeholder{color:var(--smp-muted)!important;-webkit-text-fill-color:var(--smp-muted)!important;opacity:.88!important}#${ID}>.selene-player-head .selene-player-close,#${ID}>.selene-player-head .gear{background-color:transparent!important;border-color:transparent!important}#${ID} .skin-picker,#${ID} .settings-panel{color:#f5f5f7!important;color-scheme:dark}#${ID} .skin-picker button,#${ID} .settings-panel button,#${ID} .settings-panel label,#${ID} .settings-panel output{color:#f5f5f7!important;-webkit-text-fill-color:currentColor!important}#${ID} .skin-picker button,#${ID} .settings-panel button{background-color:#ffffff14!important;border-color:#ffffff30!important}#${ID}-skin-float,#${ID}-skin-float button{color:#fff!important;-webkit-text-fill-color:currentColor!important}#${ID}-skin-float button{background-color:#ffffff12!important;border-color:#ffffff30!important}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-interaction-polish-style">
      #${ID}:not(.mini){height:min(640px,calc(var(--selene-stable-vh,100vh) - 24px))!important;overflow:hidden!important}
      #${ID}:not(.immersive)>.body{height:calc(100% - 45px)!important;min-height:0!important;overflow:hidden!important}
      #${ID}:not(.immersive) .actions-toggle{flex:0 0 auto!important;min-height:40px!important}
      #${ID}:not(.immersive) .list{min-height:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-gutter:stable}
      #${ID} .list>.row,#${ID} .list>article{content-visibility:auto;contain-intrinsic-size:auto 54px}
      #${ID} .playlist-batch-bar{background:color-mix(in srgb,var(--smp-input-bg) 80%,#1719239a)!important;color:var(--smp-text)!important;border-color:var(--smp-control-border)!important;box-shadow:0 7px 16px #0002!important;-webkit-backdrop-filter:blur(18px) saturate(1.08)!important;backdrop-filter:blur(18px) saturate(1.08)!important}
      #${ID} .playlist-batch-row{background:transparent!important;color:var(--smp-text)!important;box-shadow:none!important}
      #${ID} .playlist-batch-row b{color:var(--smp-text)!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .playlist-batch-row span{color:var(--smp-muted)!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .playlist-batch-row.selene-batch-selected,#${ID} .playlist-batch-row:has([data-song-select]:checked){background:color-mix(in srgb,#d8b85f 14%,transparent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,#d8b85f 34%,transparent)!important}
      #${ID} .playlist-select i{background:color-mix(in srgb,var(--smp-control-bg) 75%,transparent)!important;border-color:var(--smp-control-border)!important}
      #${ID} img[data-result-cover]{border:0!important;outline:0!important;box-shadow:none!important}
      :is(#${ID},#${ID}-companion) img:is(:not([data-artwork-ready]),:not([src]),[src=""]){visibility:hidden!important}
      #${ID} .pointer-interacting{transition:none!important;contain:layout paint style;will-change:transform,left,top,width,height!important}
      #${ID}.pointer-interacting:after{opacity:.16!important;filter:blur(14px) saturate(1.1)!important}
      #${ID}.pointer-interacting,#${ID}.pointer-interacting>.selene-player-head,#${ID}.pointer-interacting>.body,#${ID}.pointer-interacting button,#${ID}.pointer-interacting input{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
      @media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){
        #${ID}:not(.mini){height:min(620px,calc(var(--selene-stable-vh,100vh) * .72))!important;max-height:calc(var(--selene-stable-vh,100vh) - 12px)!important;overflow:hidden!important}
        #${ID}:not(.immersive)>.body{height:calc(100% - 45px)!important;overflow:hidden!important}
      }
      @media(prefers-reduced-motion:reduce){#${ID},#${ID} *,#${ID}:after{scroll-behavior:auto!important;transition-duration:.01ms!important;animation-duration:.01ms!important}}
    </style>`);
    el.querySelector('.skin').insertAdjacentHTML('beforebegin','<button class="pin" title="固定窗口，禁止移动和缩放">📌</button>');
    el.querySelector('.now').insertAdjacentHTML('afterend','<div class="immersive-view"><div class="ambient"></div><button type="button" class="immersive-close" title="返回小窗" aria-label="返回小窗"><svg class="selene-control-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="cover-glass"><img class="immersive-cover" alt="专辑封面" role="button" tabindex="0" title="返回播放器"></div><div class="immersive-info"><small>NOW PLAYING</small><h2>尚未选择歌曲</h2><p>搜索并播放一首歌曲</p><div class="immersive-lyric" role="region" aria-label="同步歌词，点击句子跳转">暂无歌词</div></div></div>');
    el.insertAdjacentHTML('beforeend','<i class="resize-handle n" data-r="n"></i><i class="resize-handle ne" data-r="ne"></i><i class="resize-handle e" data-r="e"></i><i class="resize-handle se" data-r="se"></i><i class="resize-handle s" data-r="s"></i><i class="resize-handle sw" data-r="sw"></i><i class="resize-handle w" data-r="w"></i><i class="resize-handle nw" data-r="nw"></i>');
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-immersive-style">
      #${ID}{min-width:300px;min-height:220px}
      #${ID} .now img{cursor:zoom-in}
      #${ID} .pin{font-size:15px}
      #${ID}.pinned .pin{background:#f2cf7040!important;border-color:#f2cf70!important;transform:rotate(-35deg)}
      #${ID}.pinned .selene-player-head{cursor:default}
      #${ID} .immersive-view{display:none}
      #${ID}.immersive{width:min(900px,calc(100vw - 28px));height:min(680px,calc(100vh - 28px));max-width:calc(100vw - 12px);max-height:calc(100vh - 12px)}
      #${ID}.immersive>.body{position:relative;isolation:isolate;display:flex!important;flex-direction:column!important;height:calc(100% - 45px)!important;min-height:0!important;padding:0 clamp(12px,3cqw,28px) 12px!important;gap:0!important;overflow:hidden!important}
      #${ID}.immersive .now,#${ID}.immersive form,#${ID}.immersive .actions,#${ID}.immersive .list,#${ID}.immersive .lyrics{display:none!important}
      #${ID}.immersive>.body>.immersive-view{position:relative;isolation:isolate;display:grid!important;flex:1 1 0!important;width:100%;min-width:0;min-height:0!important;margin:0!important;padding:clamp(12px,3cqh,24px) 0 0!important;grid-template-columns:minmax(0,38%) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;gap:clamp(14px,3cqw,32px)!important;text-align:left!important;align-items:center!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;overflow:hidden!important}
      #${ID}.immersive .immersive-view>.ambient,#${ID}.immersive .immersive-view:after{display:none!important}
      #${ID}.immersive .cover-glass{position:relative;align-self:center;justify-self:center;aspect-ratio:1;width:min(100%,calc(38cqh * var(--cover-scale,1)),240px)!important;max-width:100%!important;margin:0!important;padding:0!important;border:0!important;border-radius:16px!important;background:none!important;box-shadow:0 8px 26px #0003!important;backdrop-filter:none!important}
      #${ID}.immersive .immersive-cover{display:block;width:100%!important;height:100%!important;aspect-ratio:1;object-fit:cover;border-radius:inherit!important;box-shadow:none!important;cursor:zoom-out}
      #${ID}.immersive .immersive-info{display:flex;flex-direction:column;align-self:stretch!important;justify-self:center;min-width:0;min-height:0;width:100%;max-width:760px;overflow:hidden;color:#f6f4f1;text-shadow:none!important}
      #${ID}.immersive .immersive-info small{display:none!important}
      #${ID}.immersive .immersive-info h2{flex:0 0 auto;margin:0 32px 5px 0!important;font:600 clamp(19px,4cqw,30px)/1.3 system-ui!important;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block!important}
      #${ID}.immersive .immersive-info p{flex:0 0 auto;margin:0!important;font:400 clamp(12px,2.4cqw,15px)/1.4 system-ui!important;opacity:.62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      #${ID}.immersive .immersive-lyric{position:relative;flex:1 1 0!important;min-height:0!important;height:auto!important;max-height:none!important;margin:10px 0 0!important;padding:0!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;scrollbar-width:none;text-align:inherit;white-space:normal;mask-image:linear-gradient(transparent,#000 8% 92%,transparent);-webkit-mask-image:linear-gradient(transparent,#000 8% 92%,transparent);font:500 clamp(18px,3.6cqw,30px)/1.4 system-ui!important;text-shadow:none}
      #${ID}.immersive .immersive-lyric:before,#${ID}.immersive .immersive-lyric:after{content:'';display:block;height:var(--lyric-edge,80px);pointer-events:none}
      #${ID} .immersive-lyric::-webkit-scrollbar{display:none}
      #${ID}.immersive .immersive-lyric .immersive-line{display:block!important;width:100%!important;height:auto!important;min-height:0!important;padding:6px 4px!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;text-align:inherit;color:inherit!important;font:500 clamp(18px,3.6cqw,30px)/1.4 system-ui!important;opacity:.3;transform:none!important;transition:opacity .25s;white-space:normal;overflow-wrap:anywhere}
      #${ID} .immersive-line span{display:block}
      #${ID} .immersive-line .lyric-translation{font-size:.84em;line-height:1.4}
      #${ID} .immersive-line.near{opacity:.58}
      #${ID}.immersive .immersive-line.active{opacity:1;font-weight:700!important}
      #${ID} .immersive-line:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
      #${ID}.skin-orbit.immersive .cover-glass{display:none!important}
      #${ID}.skin-orbit.immersive>.body>.immersive-view{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;text-align:center!important;padding-top:clamp(14px,4cqh,30px)!important}
      #${ID}.skin-orbit.immersive .immersive-info h2{margin:0 38px 5px!important;text-align:center!important}
      #${ID}.skin-orbit.immersive .immersive-info p{margin:0 38px!important;text-align:center!important}
      #${ID}.immersive .immersive-close{position:absolute;right:0;top:8px;z-index:3;display:flex!important;align-items:center!important;justify-content:center!important;width:30px!important;height:30px!important;padding:0!important;border:0!important;border-radius:50%!important;background:#ffffff0d!important;color:#f6f4f1!important;font-size:0!important;line-height:0!important;cursor:pointer}
      #${ID} .immersive-return{display:none!important}
      #${ID}.immersive>.body>.controls{position:relative;z-index:2;display:grid!important;flex:0 0 auto!important;grid-template-columns:minmax(0,1fr) 40px 48px 40px minmax(0,1fr)!important;grid-template-rows:48px 16px!important;align-items:center!important;column-gap:12px!important;row-gap:3px!important;width:100%;margin:6px 0 0!important;padding:0!important;background:none!important}
      #${ID}.immersive .controls button{display:flex!important;align-items:center!important;justify-content:center!important;grid-row:1!important;justify-self:center;width:36px!important;height:36px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;color:#f6f4f1!important;box-shadow:none!important;font-size:0!important;line-height:0!important;transform:none!important}
      #${ID}.immersive .controls button:before,#${ID} .controls [data-c=mode]:before{content:'';display:block;width:22px;height:22px;background:currentColor;mask:var(--control-icon) center/contain no-repeat;-webkit-mask:var(--control-icon) center/contain no-repeat;pointer-events:none}
      #${ID}.immersive .controls button:hover{background:#ffffff12!important}
      #${ID}.immersive .controls button:focus-visible{outline:2px solid #ffffffa0;outline-offset:2px}
      #${ID}.immersive .controls [data-c=prev]{grid-column:2!important}
      #${ID}.immersive .controls [data-c=play]{grid-column:3!important;width:44px!important;height:44px!important;background:#f6f4f1!important;color:#1a202d!important}
      #${ID}.skin-orbit.immersive .controls [data-c=play]{background:#ffffff1c!important;color:#fff4ef!important;border:1px solid #ffffff36!important;box-shadow:inset 0 1px #ffffff2a!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
      #${ID}.immersive .controls [data-c=next]{grid-column:4!important}
      #${ID}.immersive .controls [data-c=mode]{grid-column:5!important;justify-self:center!important}
      #${ID}.immersive .controls .progress{grid-column:1/-1!important;grid-row:2!important;width:100%!important;margin:0!important}
      #${ID}.immersive>.body>.time{position:relative;flex:0 0 auto;min-height:15px;padding:0!important;margin:0!important;color:#ffffff9c!important;font:400 10px/15px system-ui!important;font-variant-numeric:tabular-nums;text-align:left!important}
      #${ID}.immersive>.body>.volume{position:relative;display:flex!important;flex:0 0 auto;align-self:flex-end;align-items:center;width:clamp(84px,28%,160px);min-height:15px;gap:6px;margin:-15px 0 0!important;padding:0!important;color:#ffffff80!important;font:400 10px/15px system-ui!important}
      #${ID}.immersive .volume input{width:100%!important;min-width:0!important}
      #${ID}.immersive input[type=range]{-webkit-appearance:none!important;appearance:none!important;display:block;height:16px!important;min-height:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;cursor:pointer}
      #${ID}.immersive input[type=range]::-webkit-slider-runnable-track{height:3px!important;border:0!important;border-radius:99px!important;background:linear-gradient(to right,#f6f4f1 var(--range-fill,0%),#ffffff2c var(--range-fill,0%))!important;box-shadow:none!important}
      #${ID}.immersive input[type=range]::-webkit-slider-thumb{-webkit-appearance:none!important;appearance:none!important;width:9px!important;height:9px!important;margin-top:-3px!important;border:0!important;border-radius:50%!important;background:#f6f4f1!important;box-shadow:0 0 0 2px #ffffff0c!important}
      #${ID}.immersive input[type=range]::-moz-range-track{height:3px;border:0;border-radius:99px;background:#ffffff2c}
      #${ID}.immersive input[type=range]::-moz-range-progress{height:3px;border-radius:99px;background:#f6f4f1}
      #${ID}.immersive input[type=range]::-moz-range-thumb{width:9px;height:9px;border:0;border-radius:50%;background:#f6f4f1}
      @container(max-height:480px){
        #${ID}.immersive .cover-glass{display:none!important}
        #${ID}.immersive>.body>.immersive-view{grid-template-rows:minmax(0,1fr)!important;padding-top:12px!important;gap:0!important}
      }
      @container(max-width:380px){
        #${ID}.immersive .cover-glass{display:none!important}
        #${ID}.immersive>.body>.immersive-view{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;text-align:center!important;gap:0!important}
      }
      @container(max-height:320px){
        #${ID}.immersive>.body{padding-bottom:6px!important}
        #${ID}.immersive>.body>.immersive-view{padding-top:5px!important}
        #${ID}.immersive .immersive-info h2{font-size:16px!important;margin-bottom:0!important}
        #${ID}.immersive .immersive-info p{display:none!important}
        #${ID}.immersive .immersive-lyric{margin-top:4px!important}
        #${ID}.immersive .immersive-lyric .immersive-line{font-size:17px!important;padding:4px!important}
        #${ID}.immersive>.body>.controls{grid-template-rows:36px 12px!important;margin-top:2px!important;row-gap:0!important}
        #${ID}.immersive .controls [data-c=play]{width:32px!important;height:32px!important}
      }
      #${ID} .controls [data-c=prev]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M5%205h2v14H5zm14%200v14l-10-7z%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=next]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M17%205h2v14h-2zM5%205l10%207-10%207z%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=play]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M8%205v14l11-7z%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=play].is-playing{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M7%205h3v14H7zm7%200h3v14h-3z%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=mode][data-mode=loop]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M17%202l4%204-4%204M3%2011V9a3%203%200%20013-3h15M7%2022l-4-4%204-4m14-1v2a3%203%200%2001-3%203H3%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=mode][data-mode=one]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M17%203l3%203-3%203M4%2010V9a3%203%200%20013-3h13M7%2021l-3-3%203-3m13-1v1a3%203%200%2001-3%203H4M11%2010l2-1v6%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E")}
      #${ID} .controls [data-c=mode][data-mode=shuffle]{--control-icon:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22white%22%3E%3Cpath%20d%3D%22M3%206h3c5%200%207%2012%2012%2012h3m-4-4l4%204-4%204M3%2018h3c2%200%204-3%205-6s4-6%207-6h3m-4-4l4%204-4%204%22%20fill%3D%22none%22%20stroke%3D%22white%22%20stroke-width%3D%221.8%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E")}
#${ID} .resize-handle{position:absolute;z-index:20;display:block}#${ID}.pinned .resize-handle{display:none}#${ID} .resize-handle.n,#${ID} .resize-handle.s{left:12px;right:12px;height:9px;cursor:ns-resize}#${ID} .resize-handle.n{top:0}#${ID} .resize-handle.s{bottom:0}#${ID} .resize-handle.e,#${ID} .resize-handle.w{top:12px;bottom:12px;width:9px;cursor:ew-resize}#${ID} .resize-handle.e{right:0}#${ID} .resize-handle.w{left:0}#${ID} .resize-handle.ne,#${ID} .resize-handle.se,#${ID} .resize-handle.sw,#${ID} .resize-handle.nw{width:18px;height:18px}#${ID} .resize-handle.ne{right:0;top:0;cursor:nesw-resize}#${ID} .resize-handle.se{right:0;bottom:0;cursor:nwse-resize}#${ID} .resize-handle.sw{left:0;bottom:0;cursor:nesw-resize}#${ID} .resize-handle.nw{left:0;top:0;cursor:nwse-resize}</style>`);
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-mini-selene-style">
      #${ID} .selene-mini-art{display:none}
      #${ID}.mini>.mini-cover-shell{touch-action:none!important;-webkit-user-drag:none}
      #${ID}.mini[data-mini-shape=selene]{padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}
      #${ID}.mini[data-mini-shape=selene]::before,#${ID}.mini[data-mini-shape=selene]::after{display:none!important}
      #${ID}.mini[data-mini-shape=selene] .mini-cover-shell{inset:0!important;width:100%!important;height:100%!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important}
      #${ID}.mini[data-mini-shape=selene] .mini-cover-shell::before,#${ID}.mini[data-mini-shape=selene] .mini-cover-shell::after{display:none!important}
      #${ID}.mini[data-mini-shape=selene] .selene-mini-art{display:block;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 1px 1.5px #160d2a75)}
      #${ID}.mini[data-mini-shape=selene][data-mini-edge=left] .selene-mini-art{transform:scaleX(-1)}
      #${ID}.mini[data-mini-shape=selene][data-mini-dock=edge] .selene-mini-art{overflow:hidden}
      #${ID}.mini[data-mini-shape=selene][data-mini-dock=edge] .selene-mini-body{transform-box:view-box;transform-origin:50% 57%;transform:translateX(32%) rotate(-23deg) scale(.96)}
      #${ID}.mini[data-mini-shape=selene][data-mini-dock=top] .selene-mini-body{transform-box:view-box;transform-origin:13.46% 6.9%;transform:translateX(8%) rotate(14deg) scale(.86)}
      #${ID} :is(.selene-mini-sitting,.selene-mini-hanging,.selene-mini-peek){display:none}
      #${ID}.mini[data-mini-dock=input] .selene-mini-sitting,
      #${ID}.mini[data-mini-dock=top] .selene-mini-hanging,
      #${ID}.mini[data-mini-dock=edge] .selene-mini-peek{display:block}
      #${ID}.mini[data-mini-dock=input] .selene-mini-standing,
      #${ID}.mini[data-mini-dock=top] .selene-mini-upright,
      #${ID}.mini[data-mini-dock=edge] .selene-mini-folded-hands{display:none}
      @media(prefers-reduced-motion:no-preference){
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=""] .selene-mini-art{transform-origin:center 88%;animation:selene-mini-dance 2.4s ease-in-out infinite paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=edge] .selene-mini-peek{transform-box:view-box;transform-origin:44% 73%;animation:selene-mini-wave 2.8s ease-in-out infinite paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=top] .selene-mini-body{animation:selene-mini-hang-swing 3s ease-in-out infinite paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=top] .selene-mini-beat{transform-box:view-box;transform-origin:73% 70%;animation:selene-mini-beat 1.6s ease-in-out infinite paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=input] .selene-mini-head{transform-box:view-box;transform-origin:57% 67%;animation:selene-mini-sway 2.8s ease-in-out infinite paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=top] .selene-mini-leg{transform-box:fill-box;transform-origin:center top;animation:selene-mini-kick 2.4s ease-in-out infinite alternate paused}
        #${ID}.mini[data-mini-shape=selene][data-mini-dock=top] .selene-mini-leg:nth-child(2){animation-direction:alternate-reverse}
        #${ID}.mini.selene-mini-playing:not(.pointer-interacting) :is(.selene-mini-art,.selene-mini-peek,.selene-mini-body,.selene-mini-beat,.selene-mini-head,.selene-mini-leg){animation-play-state:running}
      }
      @keyframes selene-mini-dance{0%,100%{transform:rotate(-3deg)}25%{transform:translateY(-2px) rotate(0)}50%{transform:rotate(3deg)}75%{transform:translateY(-2px) rotate(0)}}
      @keyframes selene-mini-wave{0%,55%,100%{transform:rotate(0)}13%,39%{transform:rotate(16deg)}26%{transform:rotate(5deg)}}
      @keyframes selene-mini-hang-swing{
        0%,50%,100%{transform:translateX(8%) rotate(14deg) scale(.86)}
        25%{transform:translateX(8%) rotate(4deg) scale(.86)}
        75%{transform:translateX(8%) rotate(24deg) scale(.86)}
      }
      @keyframes selene-mini-beat{0%,50%,100%{transform:rotate(9deg)}22%,72%{transform:rotate(-19deg)}}
      @keyframes selene-mini-kick{from{transform:rotate(-13deg)}to{transform:rotate(15deg)}}
      @keyframes selene-mini-sway{0%,50%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
    </style>`);
    el.dataset.miniShape=playerMiniShape(); el.classList.toggle('touch-layout',isMobile()); el.classList.toggle('pinned',!!settings.windowPinned); el.classList.toggle('immersive',!!settings.immersive); el.classList.toggle('mini',!!settings.miniMode); el.style.right = `${settings.position.right}px`; el.style.bottom = `${settings.position.bottom}px`; applyPlayerSize(el); if(settings.windowSize&&!settings.miniMode){el.style.setProperty('width',`${settings.windowSize.width}px`,'important');el.style.setProperty('height',`${settings.windowSize.height}px`,'important');} applyMobilePosition(el); applyTheme(el); applySkin(el); el.querySelector('.actions').style.flexWrap='wrap'; bind(el); bindCurrentFavorite(el); bindCompanionLyrics(el); bindWindowFeatures(el); bindAdaptiveWindow(el); bindQuickLyrics(el); bindPlaybackSources(el); bindUiPresetOnly(el); bindScaleSettings(el); bindWindowResetSetting(el); applyCustomScales(el); bindFloatingSkinMenu(el); bindMiniPlayer(el); bindTitleGesture(el); bindListHeadingActions(el); bindWorldRecommendations(el); const picker=el.querySelector('.skin-picker');picker.onclick=e=>{const skin=e.target.dataset.skin;if(!skin)return;settings.skin=skin;applySkin(el);picker.classList.add('hidden');save();}; bindDesktopLyrics(); updateLyricsLock(); updatePlayMode(); audio.volume = settings.volume; updatePlayButton(); updateKeepAliveUI(); if(settings.keepAlive)ROOT.setTimeout(()=>startKeepAlive({persist:false,notify:false}),0);
    return el;
  }
  let playbackNoticeTimer=0;
  const setStatus = (x,persistent=false,retryAt=0) => {
    ROOT.clearInterval(playbackNoticeTimer);playbackNoticeTimer=0;
    const player=DOC.getElementById(ID),el=player?.querySelector('.status');if(!el)return;
    el.textContent=persistent?'':x;
    const source=player.querySelector('.selene-winter-source');
    if(source)source.textContent=current&&/^正在播放(?:\s*·|$)/.test(x)?
      `♪ ${x==='正在播放'?`正在播放 · ${playbackLabel(current)}`:x}`:'';
    el.classList.toggle('status-alert',!!el.textContent&&!/^(正在播放|已暂停|就绪)$/.test(String(x)));el.setAttribute('role','status');
    let notice=player.querySelector('.selene-playback-notice');
    if(!persistent){notice?.remove();return;}
    if(!notice){notice=DOC.createElement('small');notice.className='selene-playback-notice';notice.setAttribute('role','status');player.querySelector('.lyrics').after(notice);}
    notice.textContent=x;
    if(!retryAt)return;
    const countdown=DOC.createElement('span');
    countdown.setAttribute('aria-live','off');notice.append(countdown);
    const update=()=>{
      const seconds=Math.max(0,Math.ceil((retryAt-Date.now())/1000));
      countdown.textContent=seconds?`。S01S 冷却剩余 ${seconds} 秒`:'。S01S 冷却已结束';
      if(!seconds){ROOT.clearInterval(playbackNoticeTimer);playbackNoticeTimer=0;}
    };
    if(Date.now()<retryAt)playbackNoticeTimer=ROOT.setInterval(update,1000);
    update();
  };
  function applyTheme(el=DOC.getElementById(ID)){if(!el)return;el.classList.remove('theme-light','theme-dark');if(settings.theme==='light')el.classList.add('theme-light');if(settings.theme==='dark')el.classList.add('theme-dark');syncFloatingPanelThemes();syncCompanionAppearance();}
  function applySkin(el=DOC.getElementById(ID)){if(!el)return;el.classList.remove('skin-film','skin-red','skin-white','skin-black','skin-blue','skin-cream','skin-green','skin-albumglass','skin-orbit','skin-moonlight','skin-velvet','skin-magazine','skin-winter');el.classList.add(`skin-${settings.skin||'albumglass'}`);syncWinterAppearance(el);el.classList.remove('lyrics-focus');syncVelvetAppearance(el);syncMoonlight?.();syncVelvet?.();syncFloatingPanelThemes();syncCompanionAppearance();renderImmersiveLyrics(activeLyricIndex(audio.currentTime),true);}
  let stableMobileViewportHeight=Math.max(Number(ROOT.innerHeight)||0,Number(ROOT.visualViewport?.height)||0)||700;
  function editableHasFocus(){const active=DOC.activeElement;return !!active?.matches?.('input:not([type="range"]):not([type="checkbox"]):not([type="radio"]),textarea,[contenteditable="true"]');}
  function mobileKeyboardOpen(){if(!isMobile()||!editableHasFocus())return false;const visible=Number(ROOT.visualViewport?.height)||Number(ROOT.innerHeight)||0,baseline=Math.max(stableMobileViewportHeight,Number(ROOT.innerHeight)||0);return baseline-visible>Math.max(120,baseline*.18);}
  function refreshStableMobileViewport(el=DOC.getElementById(ID)){if(isMobile()&&!mobileKeyboardOpen()){const height=Number(ROOT.innerHeight)||Number(ROOT.visualViewport?.height)||stableMobileViewportHeight;if(height>250)stableMobileViewportHeight=height;}const value=`${Math.round(stableMobileViewportHeight)}px`;el?.style.setProperty('--selene-stable-vh',value);DOC.getElementById(`${ID}-companion`)?.style.setProperty('--selene-stable-vh',value);return stableMobileViewportHeight;}
  function playerMiniShape(){return ['round','square','selene'].includes(settings.miniShape)?settings.miniShape:'round';}
  function playerMiniPositionKey(){return isMobile()?'mobileMiniPosition':'miniPosition';}
  function miniViewport(){const vv=ROOT.visualViewport;return{left:Number(vv?.offsetLeft)||0,top:Number(vv?.offsetTop)||0,width:Number(vv?.width)||ROOT.innerWidth||390,height:Number(vv?.height)||ROOT.innerHeight||700};}
  let miniDockObserver=null,observedMiniDock=null;
  function miniToolbar(){return DOC.getElementById('top-settings-holder')||DOC.getElementById('top-bar');}
  function miniDockInputs(){
    return [
      {dock:'chat',input:DOC.getElementById('send_textarea')},
      {dock:'companion',input:DOC.querySelector(`#${ID}-companion .companion-form textarea`)},
    ].filter(item=>item.input);
  }
  function watchMiniDock(anchor=null){
    if(anchor===observedMiniDock)return;
    miniDockObserver?.disconnect();observedMiniDock=anchor;
    if(anchor&&ROOT.ResizeObserver){
      miniDockObserver??=new ROOT.ResizeObserver(()=>preserveMiniGeometry());
      miniDockObserver.observe(anchor);
    }
  }
  function placeMiniWindow(el,left,top,{snap=false,edge,dock,dropX,dropY,dragWidth,dragHeight}={}){
    const view=miniViewport(),selene=playerMiniShape()==='selene',scale=Math.max(.6,Math.min(1.6,Number(settings.miniScale)||1));
    const baseWidth=selene?48:52,baseHeight=selene?54:52;
    const normalWidth=Math.round(baseWidth*scale),normalHeight=Math.round(baseHeight*scale);
    const limit=(value,min,max)=>Math.max(min,Math.min(Math.max(min,max),value));
    const toolbar=snap&&(dock==='top'||Number.isFinite(dropY))?miniToolbar():null;
    const toolbarRect=toolbar?.getBoundingClientRect();
    const bar=toolbarRect?.width&&toolbarRect.height&&toolbarRect.top<=view.top+48&&toolbarRect.bottom>view.top&&
      toolbarRect.right>view.left&&toolbarRect.left<view.left+view.width&&toolbar.checkVisibility?.({visibilityProperty:true})!==false?toolbarRect:null;
    const topDrop=Number.isFinite(dropY)&&dropY<=Math.max((bar?.top??view.top)+normalHeight/2+10,(bar?.bottom??view.top)+16)&&
      (!bar||dropX>=bar.left-16&&dropX<=bar.right+16);
    const hang=snap&&(dock==='top'||topDrop);
    const restingHeight=Math.round(baseHeight*scale*(selene ? .78 : 1));
    const restoringInput=dock==='chat'||dock==='companion';
    const edgeDrop=Number.isFinite(dropX)&&Math.min(dropX-view.left,view.left+view.width-dropX)<=24;
    const candidates=snap&&!hang&&dock!=='edge'&&!edgeDrop
      ?miniDockInputs().filter(item=>!restoringInput||item.dock===dock):[];
    let match=null;
    for(const candidate of candidates){
      const {input}=candidate,box=input.getBoundingClientRect();
      if(!box.width||!box.height||input.checkVisibility?.({visibilityProperty:true})===false||
        box.top-restingHeight<view.top+6||box.top>view.top+view.height||box.right<=view.left||box.left>=view.left+view.width)continue;
      if(restoringInput){match={...candidate,box};break;}
      const center=left+(dragWidth??normalWidth)/2,bottom=top+(dragHeight??normalHeight);
      const dx=Math.max(box.left-center,center-box.right,0),dy=Math.max(box.top-bottom,top-box.bottom,0);
      if(dx>24||dy>48)continue;
      const distance=Math.hypot(dx,box.top-bottom);
      if(!match||distance<match.distance)match={...candidate,box,distance};
    }
    const box=match?.box,sit=!!box,compact=selene&&(hang||sit);
    const width=compact?Math.round(baseWidth*scale*.78):normalWidth,height=compact?restingHeight:normalHeight;
    // Keep the drag centered when the launcher changes size on docking or leaving a dock.
    left+=((dragWidth??width)-width)/2;top+=((dragHeight??height)-height)/2;
    // Only follow the active toolbar or input; free and side positions need no observer.
    watchMiniDock(hang?toolbar:match?.input||(restoringInput?candidates[0]?.input:null));
    const gap=selene&&snap&&!sit?0:6,xMin=view.left+gap,xMax=Math.max(xMin,view.left+view.width-width-gap);
    let x=limit(left,xMin,xMax),y=limit(top,view.top+6,view.top+view.height-height-6);
    if(hang){
      if(bar&&Math.min(bar.right,view.left+view.width)-Math.max(bar.left,view.left)>=width){
        x=limit(left,limit(bar.left,xMin,xMax),limit(bar.right-width,xMin,xMax));
      }
      y=limit(bar?.top??view.top,view.top,view.top+view.height-height);
    }else if(sit){
      x=limit(left,Math.max(xMin,box.left),Math.min(xMax,box.right-width));y=box.top-height+2;
    }else if(snap){
      if(edge!=='left'&&edge!=='right')edge=(dropX??left+width/2)<view.left+view.width/2?'left':'right';
      x=edge==='left'?xMin:xMax;
    }
    for(const [key,value] of Object.entries({width,height,'min-width':width,'min-height':height,'max-width':width,'max-height':height,left:x,top:y}))el.style.setProperty(key,`${value}px`,'important');
    el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');
    const anchor=hang?'top':match?.dock;
    el.dataset.miniEdge=snap&&!anchor?edge:'';el.dataset.miniDock=hang?'top':sit?'input':snap?'edge':'';el.dataset.miniAnchor=anchor||'';
    // Keep the original drag height for an input that may temporarily hide.
    return{left:Math.round(x),top:Math.round(sit?top:y),...(snap?(anchor?{dock:anchor}:{dock:'edge',edge}):{})};
  }
  function restoreMiniGeometry(el,position){
    const {left,top,edge,dock}=position;
    const view=miniViewport();
    return placeMiniWindow(el,Number.isFinite(left)?left:view.left+view.width,Number.isFinite(top)?top:view.top+12,
      {snap:!!settings.miniSnap,edge,dock:dock||(edge?'edge':undefined)});
  }
  function preserveMiniGeometry(el=DOC.getElementById(ID)){
    if(!el?.classList.contains('mini'))return false;
    if(el.hidden||el.classList.contains('pointer-interacting'))return true;
    restoreMiniGeometry(el,settings[playerMiniPositionKey()]||el.getBoundingClientRect());return true;
  }
  function applyPlayerSize(el=DOC.getElementById(ID)){if(!el||preserveMiniGeometry(el))return;const mobile=isMobile();const widths=settings.skin==='winter'?{s:360,m:440,l:500}:LIBRARY_SHELL_SKINS.includes(settings.skin)&&!mobile?{s:565,m:685,l:820}:{s:310,m:365,l:430};const preferredWidth=widths[settings.playerSize]||widths.m;if(mobile){refreshStableMobileViewport(el);const viewportWidth=ROOT.visualViewport?.width||ROOT.innerWidth||DOC.documentElement.clientWidth||390,maxWidth=Math.max(0,viewportWidth-28),width=Math.min(preferredWidth,maxWidth);el.style.setProperty('width',`${width}px`,'important');el.style.setProperty('max-width',`${maxWidth}px`,'important');el.style.setProperty('min-width','0','important');return;}el.style.width=`min(${preferredWidth}px,calc(100vw - 24px))`;el.style.maxWidth='calc(100vw - 24px)';}
  function isMobile(){const media=ROOT.matchMedia?.bind(ROOT),width=ROOT.visualViewport?.width||ROOT.innerWidth||0,height=ROOT.visualViewport?.height||ROOT.innerHeight||0,touch=Number(ROOT.navigator?.maxTouchPoints||0)>0,touchTablet=touch&&Math.min(width,height)<=1024&&Math.max(width,height)<=1400;return !!(media?.('(max-width:480px)').matches||media?.('(max-width:1024px) and (hover:none) and (pointer:coarse)').matches||touchTablet);}
  function applyMobilePosition(el=DOC.getElementById(ID)){
    if(!el||!isMobile()||el.classList.contains('mini')||el.classList.contains('pointer-interacting'))return;
    refreshStableMobileViewport(el);
    const view=ROOT.visualViewport,leftEdge=Number(view?.offsetLeft)||0,topEdge=Number(view?.offsetTop)||0,width=Number(view?.width)||ROOT.innerWidth||DOC.documentElement.clientWidth,height=Number(view?.height)||ROOT.innerHeight||stableMobileViewportHeight;
    const left=Math.max(leftEdge+6,Math.min(Math.max(leftEdge+6,leftEdge+width-el.offsetWidth-6),Number(settings.mobilePosition.left)||leftEdge+6)),top=Math.max(topEdge+6,Math.min(Math.max(topEdge+6,topEdge+height-el.offsetHeight-6),topEdge+height*(Number(settings.mobilePosition.top)||18)/100));
    el.style.setProperty('left',`${left}px`,'important');el.style.setProperty('top',`${top}px`,'important');el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');
  }
  function updatePlayButton(){const playing=playbackPhase==='playing'&&!audio.paused,loading=playbackWanted&&playbackPhase==='loading',player=DOC.getElementById(ID),button=player?.querySelector('[data-c="play"]');player?.classList.toggle('selene-mini-playing',playing);if(button){button.textContent=loading?'…':playing?'❚❚':'▶';button.classList.toggle('is-playing',playing);button.setAttribute('aria-busy',String(loading));button.title=loading?'正在加载，点击取消':playing?'暂停':'播放';}if(playing&&current){pauseKeepAliveForTrack();updateMediaMetadata(current,true);}else scheduleKeepAliveSync();updateMediaPlaybackState(true);emitPlaybackState();}
  function updateLyricsLock(){
    const lyrics=DOC.getElementById(`${ID}-desktop-lyrics`),quick=DOC.querySelector(`#${ID} .quick-lyrics-lock`);
    lyrics?.classList.toggle('lyrics-locked',!!settings.lyricsLocked);
    if(quick){quick.innerHTML=seleneControlIcon(settings.lyricsLocked?'locked':'unlocked');quick.setAttribute('aria-pressed',String(!!settings.lyricsLocked));quick.title=settings.lyricsLocked?'解锁歌词位置':'锁定歌词位置';quick.setAttribute('aria-label',quick.title);}
    const input=DOC.querySelector(`#${ID}-lyrics-float [name=lyricsLocked]`);if(input)input.checked=!!settings.lyricsLocked;
  }
  function updatePlayMode(announce=false){
    emitPlaybackOptionsState();
    const button=DOC.querySelector(`#${ID} [data-c="mode"]`);
    if(!button)return;
    const labels={loop:'顺序循环',one:'单曲循环',shuffle:'随机播放'};
    const mode=Object.hasOwn(labels,settings.playMode)?settings.playMode:'loop';
    const label=`播放模式 · ${labels[mode]}`;
    button.dataset.mode=mode;
    button.title=label;
    button.setAttribute('aria-label',label);
    if(announce)toast('info',label);
  }
  function nextSong(step=1){
    const inQueue=queue.length>0,list=inQueue?queue:(settings.favorites||[]);
    const playable=list.map((song,index)=>({song,index})).filter(({song})=>song&&!isVideoEntry(song));
    if(!playable.length)return null;
    if(settings.playMode==='one'&&current&&!isVideoEntry(queue[queueIndex])&&!bilibiliPlayer.isOpen())return current;
    const sameTrack=song=>song===current||!!song&&!!current&&(
      !!current.id&&song.id===current.id||!!current.mediaId&&song.mediaId===current.mediaId&&song.source===current.source
    );
    let next;
    if(settings.playMode==='shuffle'){
      const others=playable.filter(({song})=>!sameTrack(song));
      const candidates=others.length?others:playable;
      next=candidates[Math.floor(Math.random()*candidates.length)];
    }else{
      const index=inQueue?queueIndex:list.findIndex(sameTrack);
      next=step>0
        ? playable.find(item=>item.index>index)||playable[0]
        : [...playable].reverse().find(item=>item.index<index)||playable.at(-1);
    }
    if(inQueue)queueIndex=next.index;
    return next.song;
  }
  const playlistPlaybackOrigins=new WeakMap();
  function playPlaylistAt(songs,index=0){
    if(!songs[index]){setStatus('这个歌单还是空的');return;}
    reuseLibraryCovers(songs);
    queue=songs.map(song=>{
      const copy={...song};
      playlistPlaybackOrigins.set(copy,song);
      return copy;
    });
    queueIndex=index;
    count();
    playListEntry(queue[index]);
  }
  function bindDesktopLyrics(){
    DOC.getElementById(`${ID}-desktop-style`).textContent+=`
      #${ID}-desktop-lyrics .lyric-live-line,#${ID}-desktop-lyrics .lyric-live-secondary{display:block}
      #${ID}-desktop-lyrics .lyric-live-secondary{color:#a2a2ad}
      #${ID}-desktop-lyrics .lyric-live-word{
        --lyric-direction:90deg;
        --lyric-sung:color-mix(in srgb,currentColor,var(--lyric-sung-end,currentColor) var(--lyric-tone,0%));
        background-image:linear-gradient(var(--lyric-direction),var(--lyric-sung) var(--lyric-fill,0%),#a2a2ad var(--lyric-fill,0%));
        -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
        box-decoration-break:clone;-webkit-box-decoration-break:clone
      }
      #${ID}-desktop-lyrics .lyric-live-line:dir(rtl) .lyric-live-word{--lyric-direction:270deg}
    `;
    const el=DOC.getElementById(`${ID}-desktop-lyrics`);if(!el)return;
    el.style.pointerEvents='auto';el.style.touchAction='none';el.style.userSelect='none';el.style.webkitUserSelect='none';
    let drag=null;
    const viewport=()=>({width:ROOT.visualViewport?.width||ROOT.innerWidth||390,height:ROOT.visualViewport?.height||ROOT.innerHeight||700});
    const start=e=>{if(settings.lyricsLocked||(e.pointerType==='mouse'&&e.button!==0)||drag)return;drag={pointerId:e.pointerId};el.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopPropagation();};
    const move=e=>{
      if(!drag||e.pointerId!==drag.pointerId)return;const size=viewport(),mobile=isMobile(),left=Math.max(1,Math.min(99,e.clientX/size.width*100));
      if(mobile){const halfHeight=Math.min(49,el.getBoundingClientRect().height/size.height*50),top=Math.max(Math.max(1,halfHeight),Math.min(Math.min(99,100-halfHeight),e.clientY/size.height*100));settings.mobileLyricsPosition={left,top};}
      else{const lyricHeight=el.getBoundingClientRect().height/size.height*100,maxBottom=Math.max(1,99-lyricHeight),bottom=Math.max(1,Math.min(maxBottom,(size.height-e.clientY)/size.height*100));settings.desktopPosition={left,bottom};}
      renderDesktopLyrics(currentLyricWords);e.preventDefault();
    };
    const finish=e=>{const pointerId=drag?.pointerId;if(pointerId===undefined||e?.pointerId!==undefined&&e.pointerId!==pointerId)return;drag=null;try{el.releasePointerCapture?.(pointerId);}catch{}save();};
    el.addEventListener('pointerdown',start,{passive:false});el.addEventListener('pointermove',move,{passive:false});el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);el.addEventListener('lostpointercapture',finish);
  }
  let floatingLyricFrame=0;
  function stopFloatingLyricAnimation(){
    if(floatingLyricFrame)ROOT.cancelAnimationFrame(floatingLyricFrame);
    floatingLyricFrame=0;
  }
  function floatingLyricSegments(row,nextTime,duration){
    const text=row.lines[0];
    const boundary=Math.min(...[nextTime,duration].filter(time=>Number.isFinite(time)&&time>row.time));
    if(row.wordTimes?.length){
      return row.wordTimes.map(({text,start,end})=>({text,start,end:end??Math.max(start,Math.min(boundary,start+3))}));
    }
    // A line-only source can show its approximate progress without claiming exact word timing.
    const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'word'}):null;
    const parts=segmenter?Array.from(segmenter.segment(text),item=>item.segment):text.match(/\p{Script=Han}|[^\p{Script=Han}\s]+|\s+/gu)||[text];
    const weights=parts.map(part=>Array.from(part.trim()).length);
    const total=weights.reduce((sum,weight)=>sum+weight,0)||1;
    const span=Math.min(boundary-row.time,Math.max(2,Math.min(14,total/5+2)));
    let position=0;
    return parts.map((text,i)=>{
      const start=row.time+span*position/total;
      position+=weights[i];
      return {text,start,end:row.time+span*position/total};
    });
  }
  function renderFloatingLyricSegments(textEl,row,nextTime,lines){
    const previous=textEl._liveLyric;
    if(previous?.row===row&&previous.secondary===lines[1]&&Object.is(previous.duration,audio.duration))return;
    const primary=DOC.createElement('span');
    primary.className='lyric-live-line';
    primary.dir='auto';
    const segments=floatingLyricSegments(row,nextTime,audio.duration);
    const total=Array.from(lines[0]).length||1;
    let position=0;
    const words=segments.map(({text,start,end})=>{
      const element=DOC.createElement('span');
      element.className='lyric-live-word';
      element.textContent=text;
      element.style.setProperty('--lyric-tone',`${Math.round(position/total*100)}%`);
      position+=Array.from(text).length;
      primary.append(element);
      return {element,start,end,fill:-1};
    });
    textEl.replaceChildren(primary);
    if(lines[1]){
      const secondary=DOC.createElement('span');
      secondary.className='lyric-live-secondary';
      secondary.dir='auto';
      secondary.textContent=lines[1];
      textEl.append(secondary);
    }
    textEl._liveLyric={row,secondary:lines[1],duration:audio.duration,words};
  }
  function paintFloatingLyricProgress(textEl,now){
    for(const word of textEl._liveLyric?.words||[]){
      const fraction=now<word.start?0:now>=word.end?1:(now-word.start)/(word.end-word.start);
      const fill=Math.round(fraction*100);
      if(fill===word.fill)continue;
      word.fill=fill;
      word.element.style.setProperty('--lyric-fill',`${fill}%`);
    }
  }
  function scheduleFloatingLyricAnimation(textEl){
    if(floatingLyricFrame||audio.paused||audio.ended||DOC.hidden)return;
    floatingLyricFrame=ROOT.requestAnimationFrame(()=>{
      floatingLyricFrame=0;
      if(disposed||!settings.lyricLiveColor||!settings.floatingLyrics||!textEl.isConnected||audio.ended||DOC.hidden)return;
      const now=audio.currentTime,index=activeLyricIndex(now),row=lyricTimeline[index];
      if(textEl._liveLyric?.row!==row){
        renderDesktopLyrics(row?.lines?.join('\n')||'',index,now);
      }else{
        paintFloatingLyricProgress(textEl,now);
        scheduleFloatingLyricAnimation(textEl);
      }
    });
  }
  function renderDesktopLyrics(words='',index=activeLyricIndex(audio.currentTime),now=audio.currentTime){
    const el=DOC.getElementById(`${ID}-desktop-lyrics`);if(!el)return;
    updateQuickLyricsButton();
    const mobile=isMobile(),currentWords=words.trim(),visible=settings.floatingLyrics&&!!currentWords;
    el.classList.toggle('hidden',!visible);
    if(!visible){stopFloatingLyricAnimation();return;}
    const lines=currentWords.split('\n',2);
    if(lines.length===1){
      const next=lyricTimeline[index+1]?.lines.find(Boolean);
      if(next)lines.push(next);
    }
    const textEl=el.querySelector('.lyric-text'),text=lines.join('\n'),row=lyricTimeline[index];
    const live=!!(settings.lyricLiveColor&&row?.lines[0]===lines[0]);
    if(textEl&&live){
      renderFloatingLyricSegments(textEl,row,lyricTimeline[index+1]?.time,lines);
      paintFloatingLyricProgress(textEl,now);
      scheduleFloatingLyricAnimation(textEl);
    }else{
      stopFloatingLyricAnimation();
      if(textEl&&(textEl._liveLyric||textEl.textContent!==text))textEl.textContent=text;
      if(textEl)textEl._liveLyric=null;
    }
    el.classList.toggle('gradient',!!settings.lyricGradient&&!live);el.classList.toggle('lyrics-locked',!!settings.lyricsLocked);
    if(live)el.style.setProperty('--lyric-sung-end',settings.lyricGradient?settings.lyricGradientColor:settings.lyricColor);
    el.style.setProperty('position','fixed','important');el.style.setProperty('z-index','2147483646','important');el.style.setProperty('right','auto','important');
    if(mobile){
      el.style.setProperty('width','min(82vw,320px)','important');el.style.setProperty('max-width','calc(100vw - 24px)','important');el.style.setProperty('padding','5px 18px 5px 7px','important');el.style.setProperty('font-size',`${Math.max(10,Math.min(42,Number(settings.mobileLyricFontSize)||14))}px`,'important');el.style.setProperty('line-height','1.35','important');
      const position=settings.mobileLyricsPosition||defaults.mobileLyricsPosition,viewHeight=ROOT.visualViewport?.height||ROOT.innerHeight||700,halfHeight=Math.min(49,el.getBoundingClientRect().height/viewHeight*50),left=Math.max(1,Math.min(99,Number(position.left)||50)),top=Math.max(Math.max(1,halfHeight),Math.min(Math.min(99,100-halfHeight),Number(position.top)||50));
      settings.mobileLyricsPosition={left,top};el.style.setProperty('left',`${left}%`,'important');el.style.setProperty('top',`${top}dvh`,'important');el.style.setProperty('bottom','auto','important');el.style.setProperty('transform','translate(-50%,-50%)','important');
    }else{
      el.style.removeProperty('width');el.style.setProperty('padding','4px 18px 4px 10px','important');el.style.removeProperty('line-height');el.style.setProperty('max-width','88vw','important');el.style.setProperty('font-size',`${Math.max(12,Math.min(68,Number(settings.desktopLyricFontSize)||22))}px`,'important');
      const position=settings.desktopPosition||defaults.desktopPosition,viewHeight=ROOT.visualViewport?.height||ROOT.innerHeight||700,lyricHeight=el.getBoundingClientRect().height/viewHeight*100,maxBottom=Math.max(1,99-lyricHeight),left=Math.max(1,Math.min(99,Number(position.left)||50)),bottom=Math.max(1,Math.min(maxBottom,Number(position.bottom)||11));
      settings.desktopPosition={left,bottom};el.style.setProperty('left',`${left}%`,'important');el.style.setProperty('top','auto','important');el.style.setProperty('bottom',`${bottom}vh`,'important');el.style.setProperty('transform','translateX(-50%)','important');
    }
    el.style.setProperty('white-space','pre-line','important');el.style.cursor=settings.lyricsLocked?'default':'move';el.style.color=settings.lyricColor;el.style.backgroundImage='';if(textEl)textEl.style.backgroundImage=settings.lyricGradient&&!live?`linear-gradient(90deg,${settings.lyricColor},${settings.lyricGradientColor},${settings.lyricColor})`:'';
  }
  function gdSong(source,x){
    const mediaId=String(x.mediaId??x.id??'');
    return {id:`${source}:${mediaId}`,mediaId,title:getSongTitle(x),artist:getSongArtist(x),album:getSongAlbum(x),version:String(x.version||''),cover:x.pic||x.picUrl||x.album?.picUrl||x.cover||'',coverId:String(x.pic_id||x.coverId||''),lyricId:String(x.lyric_id||x.lyricId||mediaId),duration:songDuration(x),audio:'',source,gdSource:source,gdLyricId:String(x.lyric_id||x.lyricId||mediaId)};
  }
  async function searchSource(source,word){
    const data=await gdJson({types:'search',source,name:word,count:'20',pages:'1'}),rows=Array.isArray(data)?data:(data?.data||[]);
    return rows.map(x=>gdSong(source,x)).filter(x=>x.mediaId&&x.title);
  }
  function querySongHits(rows,word,preferredSong){
    if(preferredSong)return rows.filter(song=>Number.isFinite(scoreSongHit(song,preferredSong)));
    const query=songTitleKey({title:word}).replace(/周杰倫|jaychou/g,'周杰伦'),version=lyricVersion({title:word});
    return rows.filter(song=>{
      const title=songTitleKey(song),artist=canonicalArtist(song.artist);
      // A compound query must account for BOTH fields; never drop an explicit singer.
      return (query===title||!!artist&&(query===title+artist||query===artist+title))&&lyricVersion(song)===version;
    });
  }
  function rankSearchResults(rows,word){
    const exact=new Set(querySongHits(rows,word)),score=song=>exact.has(song)?100:artistMatches(song.artist,word)?80:0;
    return rows.filter((song,index,list)=>list.findIndex(item=>item.source===song.source&&item.id===song.id&&item.title===song.title&&item.artist===song.artist)===index).sort((a,b)=>score(b)-score(a));
  }
  async function searchRecommendationCandidates(choice,{isActive=()=>!disposed}={}){
    const selected=GD_SOURCES.includes(settings.searchSource)?settings.searchSource:'auto';
    const sources=selected==='auto'?GD_SOURCES:[selected],queries=recommendationQueries(choice);
    const match=rows=>rows.map(song=>({song,score:scoreRecommendationHit(song,choice)}))
      .filter(hit=>Number.isFinite(hit.score)).sort((a,b)=>b.score-a.score).map(hit=>hit.song);
    let lastError,received=false,gdLimited=false;
    const unavailable=new Set();
    for(const word of queries){
      for(const source of sources){
        if(unavailable.has(source))continue;
        if(!isActive())return [];
        try{
          const rows=await searchSource(source,word);
          if(!isActive())return [];
          received=true;
          const hits=match(rows);
          if(hits.length)return hits;
        }catch(error){lastError=error;unavailable.add(source);if(error.retryAt){gdLimited=true;break;}}
      }
      if(gdLimited||unavailable.size===sources.length)break;
    }
    // The existing metadata service supplies real platform IDs when GD cannot find a recommendation.
    const platforms=selected==='auto'?['netease','tencent']:selected==='netease'?['netease']:[];
    for(const word of queries){
      for(const platform of platforms){
        if(!isActive())return [];
        try{
          const rows=await searchMetingSource(platform,word,{isActive});
          if(!isActive())return [];
          received=true;
          const hits=match(rows);
          if(hits.length)return hits;
        }catch(error){lastError=error;}
      }
    }
    if(!received&&lastError)throw lastError;
    return [];
  }
  async function search(word,autoPlayFirst=false,showList=true,heading='',quiet=false,preferredSong=null){
    word=String(word||'').trim();if(!word)return;
    const request=++searchRequest,strict=autoPlayFirst||!!preferredSong;
    const selected=GD_SOURCES.includes(settings.searchSource)?settings.searchSource:'auto';
    const sources=selected==='auto'?GD_SOURCES:[selected];
    setStatus('正在搜索…',showList&&!strict);let found=[],lastError;
    if(preferredSong){
      try{found=await searchRecommendationCandidates(preferredSong,{isActive:()=>request===searchRequest&&!disposed});}
      catch(error){lastError=error;}
    }else for(const source of sources){
      try{
        const rows=await searchSource(source,word);if(request!==searchRequest||disposed)return;
        if(strict){found=querySongHits(rows,word,preferredSong);if(found.length)break;}
        else{
          found.push(...rows);
          // Broad results stay visible, but covers alone must not hide a requested singer on JOOX.
          const precise=querySongHits(rows,word).some(song=>normalizeSongText(word)!==normalizeSongText(song.title));
          if(selected!=='auto'||precise)break;
        }
      }catch(error){lastError=error;if(error.retryAt)break;}
    }
    if(request!==searchRequest||disposed)return;
    results=strict?found:rankSearchResults(found,word);
    const listBox=DOC.querySelector(`#${ID} .list`);
    if(showList)render(results,heading,'results',false);else if(listBox&&!listBox.closest?.('.skin-magazine.velvet-library[data-velvet-section=queue]')){listBox.hidden=true;listBox.innerHTML='';}
    if(results.length){
      setStatus(`${results.length} 个${strict?'匹配':'搜索'}结果`);
      if(autoPlayFirst)await play(results[0]);
      if(showList)ROOT.setTimeout(()=>{if(request===searchRequest)hydrateResultCovers(results);},0);
    }else{
      const message=lastError?.message||(strict?'没有找到符合歌名、歌手及版本的歌曲':'没有找到歌曲，可在设置中切换搜索源，或换个关键词');
      setStatus(message,true);if(!quiet)toast('warning',message);
    }
  }

  async function searchOtherMusic(word){
    const request=++searchRequest,box=DOC.querySelector(`#${ID} .list`),previousClick=box?.onclick;
    const isActive=()=>!disposed&&request===searchRequest&&box?.onclick===previousClick;
    setStatus('正在搜索 QQ 音乐…',true);
    try{
      const rows=await searchMetingSource('tencent',word);
      if(!isActive())return;
      results=rows;
      render(rows,'QQ 音乐','results',false);
      setStatus(rows.length?`${rows.length} 个 QQ 音乐搜索结果`:'没有找到 QQ 音乐歌曲');
    }catch(error){
      if(!isActive())return;
      results=[];
      render(results,'QQ 音乐 · 搜索暂不可用','results',false,error.message);
      setStatus(error.message,true);
    }
  }

  function showBilibiliVideo(bvid){
    ++searchRequest;
    const saved=[...(settings.favorites||[]),...(settings.playlists||[]).flatMap(list=>list.songs||[]),
      ...(Array.isArray(settings.bilibiliSearchMetadata)?settings.bilibiliSearchMetadata:[])]
      .find(song=>bilibili.trackId(song)===bvid);
    results=[bilibili.video(saved,bvid)];
    render(results,'B 站视频','results',false);
    setStatus('');
  }

  const coverResponses=new Map(),coverRequests=new Map();
  let resultCoverObserver=null,displayedSongRows=null;
  function hydrateResultCovers(rows){
    if(disposed||results!==rows)return;
    const box=DOC.querySelector(`#${ID} .list`);
    if(!box)return;
    resultCoverObserver?.disconnect();
    const images=box.querySelectorAll('img[data-result-cover]:not([src])');
    const queued=new Set();
    let loading=null;
    const load=async img=>{
      if(disposed||results!==rows||!img.isConnected||img.hasAttribute('src'))return;
      const song=rows[Number(img.parentElement.dataset.i)];
      if(!song||isVideoEntry(song))return;
      const {source,mediaId}=song;
      const isActive=()=>!disposed&&results===rows&&img.isConnected&&!img.hasAttribute('src')&&song.source===source&&song.mediaId===mediaId;
      try{
        const cover=song.cover||await resolveCover({...song},[],isActive);
        if(!isActive()||!cover)return;
        shareLibraryCover(song,song.cover||cover);
        img.src=song.cover;
        observer?.unobserve(img);
        syncResultCover(song);
      }catch(error){console.warn('[音乐播放器] 候选列表封面加载失败',error);}
    };
    const drain=async()=>{
      if(loading)return;
      while(queued.size&&!disposed&&results===rows){
        const img=queued.values().next().value;
        queued.delete(img);
        loading=img;
        try{await load(img);}
        finally{loading=null;}
      }
    };
    const observer=ROOT.IntersectionObserver?new ROOT.IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting){queued.delete(target);continue;}
        if(!target.isConnected||target.hasAttribute('src'))observer.unobserve(target);
        else if(target!==loading)queued.add(target);
      }
      void drain();
    },{root:box}):null;
    resultCoverObserver=observer;
    if(observer){images.forEach(img=>observer.observe(img));return;}
    Array.from(images).slice(0,4).forEach(img=>queued.add(img));
    return drain();
  }
  function syncResultCover(song){
    DOC.querySelectorAll(`#${ID} img[data-result-cover]:not([src])`).forEach(img=>{
      const row=results[Number(img.parentElement.dataset.i)];
      if(!row||row.source!==song.source)return;
      if(row.mediaId!==song.mediaId&&(!song.coverId||row.coverId!==song.coverId))return;
      row.cover=song.cover;
      img.src=song.cover;
      resultCoverObserver?.unobserve(img);
    });
  }
  function bilibiliMenuButtons(song){
    if(!bilibili.trackId(song))return '';
    return '<button type="button" data-bili-action="watch" title="观看视频"></button>'+
      '<button type="button" data-bili-action="open" title="在 B 站打开"></button>';
  }
  function bilibiliVideoInfo(song){
    return [song.artist,song.duration>0?clock(song.duration):'',song.views!=null?`播放 ${Number(song.views).toLocaleString('zh-CN')}`:'',bilibili.trackId(song)].filter(Boolean).join(' · ')||'旧版 B 站记录';
  }
  function handleBilibiliMenu(event,song){
    const action=event.target.closest('[data-bili-action]')?.dataset.biliAction;
    if(!action)return false;
    const bvid=bilibili.trackId(song);
    if(bvid){
      if(action==='open')ROOT.open(bilibili.videoUrl(bvid),'_blank','noopener,noreferrer');
      else if(action==='watch')bilibiliPlayer.open(bvid,song.title,{showPicture:true});
    }
    return true;
  }
  function playListEntry(song){
    if(!isVideoEntry(song))return play(song);
    const bvid=bilibili.trackId(song);
    if(bvid)bilibiliPlayer.open(bvid,song.title);
    else setStatus('这条旧版 B 站记录没有有效 BV 号，可用标题到 B 站搜索',true);
  }
  // Cover metadata can be shared; playback objects and source state remain independent.
  function songArtworkKey(song){
    const id=song?.mediaId||song?.id;
    return id?JSON.stringify([song.source||'netease',String(id),song.version||'']):'';
  }
  function reuseLibraryCovers(rows){
    if(!Array.isArray(rows)||!rows.some(song=>song&&!song.cover))return false;
    const covers=new Map(),savedRows=new Set(),remember=song=>{const key=songArtworkKey(song);if(key&&song.cover&&!covers.has(key))covers.set(key,song.cover);};
    for(const song of settings.favorites||[]){savedRows.add(song);remember(song);}
    for(const list of settings.playlists||[])for(const song of list.songs||[]){savedRows.add(song);remember(song);}
    for(const song of queue)remember(song);
    for(const song of results)remember(song);
    if(current)remember(current);
    let changed=false,persist=false;
    for(const song of rows){
      if(!song||song.cover)continue;
      const origin=playlistPlaybackOrigins.get(song),cover=origin?.cover||covers.get(songArtworkKey(song));
      if(cover){song.cover=cover;changed=true;if(savedRows.has(song))persist=true;}
    }
    if(persist)save();
    if(changed)scheduleMusicLibraryState('all');
    return changed;
  }
  function shareLibraryCover(song,cover){
    if(disposed||!song||!cover)return;
    const origin=playlistPlaybackOrigins.get(song),keys=new Set([songArtworkKey(song),songArtworkKey(origin)].filter(Boolean));
    let saved=false,changed=false;
    const update=(row,persist=false)=>{
      if(!row||(row!==song&&row!==origin&&!keys.has(songArtworkKey(row)))||row.cover===cover)return;
      row.cover=cover;changed=true;if(persist)saved=true;
    };
    for(const row of settings.favorites||[])update(row,true);
    for(const list of settings.playlists||[])for(const row of list.songs||[])update(row,true);
    update(song);if(origin)update(origin);
    for(const row of queue)update(row);
    for(const row of results)update(row);
    // Update existing row images in place, preserving the current list and scroll position.
    DOC.querySelectorAll(`#${ID} .list .row[data-i]>img,#${ID} .list .row[data-song-index]>img`).forEach(img=>{
      const index=Number(img.parentElement.dataset.songIndex??img.parentElement.dataset.i),row=displayedSongRows?.[index];
      if(row&&(row===song||row===origin||keys.has(songArtworkKey(row)))&&img.getAttribute('src')!==row.cover)setArtworkSource(img,row.cover);
    });
    if(saved)save();
    if(changed)scheduleMusicLibraryState('all');
  }
  function render(rows, heading='', kind='results', hydrateCovers=true, emptyMessage='没有歌曲') {
    resultCoverObserver?.disconnect();
    syncLibraryNavigation(kind==='fav'?'favorites':kind==='queue'?'queue':'');
    const box=DOC.querySelector(`#${ID} .list`),saved=kind==='fav'||kind==='queue';
    reuseLibraryCovers(rows);displayedSongRows=rows;
    const headingActions=saved?`${kind==='fav'?'<button data-heading-action="clear">清空收藏</button><button data-heading-action="queue">收藏入队</button>':'<button data-heading-action="clear">清空队列</button>'}<button data-heading-action="play">一键播放</button>`:'';
    const winterFavorites=kind==='fav'&&settings.skin==='winter';
    const headingMarkup=winterFavorites
      ? `<div class="row batch-heading selene-winter-favorite-heading"><b>我的喜欢 <small>（${rows.length} 首）</small></b><button type="button" data-heading-action="play">▶ 一键播放</button><button type="button" data-heading-action="queue">收藏入队</button></div>`
      : heading?`<div class="row${saved?' batch-heading':''}"><b>${esc(heading)}</b>${headingActions}</div>`:'';
    box.hidden=false;
    box.innerHTML=`${headingMarkup}${rows.map((s,i)=>{
      if(winterFavorites){
        const artist=getSongArtist(s),duration=songDuration(s);
        return `<article class="row selene-winter-favorite-row" data-i="${i}" data-track-id="${esc(s.id)}">
          <span class="selene-winter-favorite-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>
          <div><b>${esc(getSongTitle(s))}</b>${artist?`<span>${esc(artist)}</span>`:''}</div>
          <span class="selene-winter-favorite-duration">${duration?clock(duration):''}</span>
          <span class="row-tools"><button type="button" data-del="${i}" data-row-heart aria-label="取消收藏">♥</button></span>
        </article>`;
      }
      const video=isVideoEntry(s);
      const videoResult=video&&kind==='results',title=esc(s.title);
      const subtitle=video?bilibiliVideoInfo(s):s.artist;
      const showPlayHint=videoResult&&s.title===bilibili.trackId(s);
      const tools=saved
        ? `${kind==='fav'?`<button data-q="${i}" title="加入播放队列">＋</button>`:''}${kind==='queue'?`<button data-save="${i}" title="加入收藏">☆</button>`:''}<button data-pl="${i}" title="加入歌单">歌单</button>${video?'':`<button data-audio="${i}" title="补充或更换 MP3 音源">音源</button><button data-cache="${i}" title="下载离线缓存">⇩</button>`}<button data-del="${i}" ${kind==='fav'?'data-row-heart':''} title="删除">×</button>`
        : `<button data-f="${i}" title="收藏">☆</button><button data-pl="${i}" title="加入歌单">歌单</button>${video?'':`<button data-audio="${i}" title="补充或更换 MP3 音源">音源</button><button data-cache="${i}" title="下载离线缓存">⇩</button>`}<button data-q="${i}" title="加入播放队列">＋</button>`;
      return `<article class="row" data-i="${i}" data-track-id="${esc(s.id)}"><img alt="" loading="lazy" decoding="async" ${kind==='results'?'data-result-cover':''} ${s.cover?`src="${esc(s.cover)}"`:''}><div><b>${videoResult?`<button type="button" class="bilibili-result-title">${title}</button>`:title}</b><span>${esc(showPlayHint?'点击播放声音':subtitle)}${kind==='results'&&GD_SOURCE_LABELS[s.source]?` · ${esc(GD_SOURCE_LABELS[s.source])}`:''}${s.customAudio?' · 手动音源':''}</span></div><span class="row-tools">${tools}${bilibiliMenuButtons(s)}</span></article>`;
    }).join('')||`<div class="row">${esc(emptyMessage)}</div>`}`;
    box.querySelectorAll('.row[data-i]>img').forEach(img=>{img.onerror=async()=>{
      img.onerror=null;const song=rows[Number(img.parentElement.dataset.i)],source=song.source,id=song.mediaId,failed=img.src;img.removeAttribute('src');
      const cover=await resolveCover({...song,cover:''},[failed]);if(!img.isConnected||song.source!==source||song.mediaId!==id||!cover)return;shareLibraryCover(song,cover);img.src=cover;
    };});
    box.onclick=e=>{
      const headingAction=e.target.closest('[data-heading-action]')?.dataset.headingAction;
      if(headingAction){
        if(headingAction==='clear'){
          if(kind==='queue'){
            if(!queue.length){setStatus('播放队列已经是空的');return;}
            if(!ROOT.confirm?.('确定清空整个播放队列吗？'))return;
            queue=[];queueIndex=-1;count();render(queue,'播放队列','queue',false);setStatus('已清空播放队列');return;
          }
          if(!(settings.favorites||[]).length){setStatus('收藏已经是空的');return;}
          if(!ROOT.confirm?.('确定清空全部收藏歌曲吗？此操作无法撤销。'))return;
          settings.favorites=[];save();render(settings.favorites,'收藏歌曲','fav',false);setStatus('已清空全部收藏歌曲');return;
        }
        if(headingAction==='queue'){
          const known=new Set(queue.map(x=>x.id));let added=0;
          for(const song of settings.favorites||[])if(!known.has(song.id)){queue.push(strip(song));known.add(song.id);added++;}
          count();setStatus(added?`已将 ${added} 首收藏加入播放队列`:'收藏歌曲已在播放队列中');return;
        }
        if(kind==='fav'){queue=(settings.favorites||[]).map(strip);count();}
        if(!queue.length){setStatus('没有可播放的歌曲');return;}
        if(kind==='queue'&&current&&queue[queueIndex]===current){if(!playbackWanted)void resumeMainAudioFromMediaSession();return;}
        queueIndex=0;playListEntry(queue[0]);return;
      }
      const row=e.target.closest('[data-i]');if(!row)return;
      const i=+row.dataset.i,s=rows[i];if(!s)return;
      if(handleBilibiliMenu(e,s))return;
      if(e.target.closest('[data-del]')){
        const place=kind==='fav'?'收藏':'播放队列';
        if(!ROOT.confirm?.(`确定从${place}删除“${s.title} · ${s.artist}”吗？`))return;
        if(kind==='fav'){settings.favorites.splice(i,1);save();updateCurrentFavorite();}else{queue.splice(i,1);if(i<=queueIndex)queueIndex--;count();}
        render(kind==='fav'?settings.favorites:queue,heading,kind,false);setStatus(`已从${place}删除 ${s.title}`);
      }else if(e.target.closest('[data-save]')){saveFavorite(s);setStatus('已加入收藏');
      }else if(e.target.closest('[data-f]'))favorite(s);
      else if(e.target.closest('[data-pl]'))addSongToPlaylist(s);
      else if(e.target.closest('[data-audio]')){if(promptSongAudio(s))render(rows,heading,kind,false);}
      else if(e.target.closest('[data-cache]'))cacheSong(s);
      else if(e.target.closest('[data-q]')){queue.push(strip(s));count();if(kind==='fav')setStatus('已加入播放队列');}
      else if(kind==='fav')playPlaylistAt(rows,i);
      else{if(kind==='queue')queueIndex=i;playListEntry(s);}
    };
    if(hydrateCovers){if(kind==='results')ROOT.setTimeout(()=>hydrateResultCovers(rows),0);else if(kind==='fav'||kind==='queue')ROOT.setTimeout(()=>hydrateSavedCovers(rows,heading,kind),0);}
  }
  function showPlaybackHistory(){
    syncLibraryNavigation('');
    resultCoverObserver?.disconnect();
    const box=DOC.querySelector(`#${ID} .list`),rows=playbackRecord.recent;
    if(!box)return;
    box.hidden=false;
    const dayAndTime=new Intl.DateTimeFormat('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
    const timeOnly=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit'});
    const today=new Date().toDateString();
    const artwork=new Map();
    for(const song of [current,...results,...queue,...(settings.favorites||[])]){
      if(!/^https?:\/\//i.test(song?.cover||''))continue;
      artwork.set(playbackRecordIdentity(playbackRecordTrack(song)),song.cover);
    }
    const songs=rows.map(({song,playedAt},index)=>{
      const date=new Date(playedAt),fullTime=dayAndTime.format(date);
      const timestamp=date.toDateString()===today?timeOnly.format(date):fullTime;
      const cover=artwork.get(playbackRecordIdentity(song));
      return `<article class="row" data-history-index="${index}">
        <button type="button" data-history-play>
          <span class="history-art" aria-hidden="true">♪${cover?`<img src="${esc(cover)}" alt="" loading="lazy" decoding="async">`:''}</span>
          <span class="history-track"><b>${esc(song.title)}</b><small>${esc(song.artist||'未知歌手')}</small></span>
          <time datetime="${date.toISOString()}" title="${esc(fullTime)}">${esc(timestamp)}</time>
        </button>
        <button type="button" data-history-add title="加入播放队列" aria-label="将 ${esc(song.title)} 加入播放队列">＋</button>
      </article>`;
    }).join('');
    box.innerHTML=`<div class="row batch-heading history-heading">
      <b>最近播放</b>
      <button type="button" data-history-back>返回队列</button>
      ${rows.length?'<button type="button" data-history-clear>清空记录</button>':''}
    </div>${songs||'<div class="row">播过的歌曲会显示在这里</div>'}`;
    box.querySelectorAll('.history-art img').forEach(img=>{
      const remove=()=>img.remove();
      img.addEventListener('error',remove,{once:true});
      if(img.complete&&!img.naturalWidth)remove();
    });
    box.onclick=event=>{
      if(event.target.closest('[data-history-back]')){render(queue,'播放队列','queue');return;}
      if(event.target.closest('[data-history-clear]')){
        if(ROOT.confirm?.('清空最近播放列表？当前队列和续播进度会保留。')){playbackRecord.recent=[];writePlaybackRecord();showPlaybackHistory();}
        return;
      }
      const row=event.target.closest('[data-history-index]'),song=row&&rows[Number(row.dataset.historyIndex)]?.song;
      if(!song)return;
      if(event.target.closest('[data-history-add]')){queue.push({...song});count();setStatus('已加入播放队列');return;}
      if(event.target.closest('[data-history-play]'))void play({...song});
    };
  }
  const strip = s => ({ album:typeof s.album==='object'?s.album?.name||'':s.album||'',version:s.version||'',id:s.id,mediaId:s.mediaId||s.id,title:s.title,artist:s.artist,cover:s.cover,coverId:s.coverId||'',lyricId:s.lyricId||'',gdSource:s.gdSource||'',gdLyricId:s.gdLyricId||'',duration:Number(s.duration)||0,audio:s.audio||'',customAudio:s.customAudio||'',source:s.source||'netease',...(s.bvid?{bvid:s.bvid,uid:s.uid,views:s.views}:{}),...(s.source==='tencent'&&s.lxSearch?{lxSearch:true}:{}),...(s.qqMid?{qqMid:s.qqMid}:{}) });
  // The record contains track references only. Never serialize resolved stream URLs or audio bytes.
  const PLAYBACK_RECORD_KEY='selene-music-playback-v1',RECENT_PLAY_LIMIT=100;
  let playbackRecord,playbackRecordStore,resumePoint=null,verifiedPlaybackSong=null,lastProgressSave=0;
  function playbackRecordTrack(song){
    if(!song||typeof song.title!=='string'||!song.title.trim())return null;
    const track={title:song.title};
    for(const key of ['id','mediaId','artist','album','version','source','coverId','lyricId','gdSource','gdLyricId','bvid','uid','views','qqMid']){
      if(typeof song[key]==='string'||typeof song[key]==='number'&&Number.isFinite(song[key]))track[key]=String(song[key]);
    }
    if(song.lxSearch===true)track.lxSearch=true;
    if(Number.isFinite(song.duration)&&song.duration>0)track.duration=song.duration;
    // A user-supplied link is the identity for a direct track, not a cached source.
    const direct=track.source==='direct',link=song.customAudio||(direct?song.audio:'');
    if(typeof link==='string'&&/^https?:\/\//i.test(link))try{track.customAudio=audioInputUrl(link);}catch{}
    if(direct){
      if(!track.customAudio)return null;
      delete track.mediaId;
      track.id=`direct:${track.customAudio}`;
      track.audio=track.customAudio;
    }else{
      // Repair of untrusted or older records must not recover an embedded media URL as an ID.
      for(const key of ['id','mediaId','coverId','lyricId','gdLyricId','qqMid'])if(/^(?:https?:|data:|blob:|direct:)/i.test(track[key]||''))delete track[key];
    }
    return track;
  }
  function playbackRecordIdentity(song){
    if(!song)return '';
    return JSON.stringify([song.source||'',song.mediaId||song.id||'',song.title,song.artist||'',song.version||'']);
  }
  function openPlaybackRecordStore(){
    // SillyTavern owns disk writes and loads accountStorage before starting extensions.
    const account=context()?.accountStorage;
    const useAccount=typeof account?.getItem==='function'&&typeof account?.setItem==='function';
    const localRead=key=>{try{return JSON.parse(ROOT.localStorage.getItem(key)||'null');}catch{return null;}};
    let server=null;
    if(useAccount)try{server=JSON.parse(account.getItem(PLAYBACK_RECORD_KEY)||'null');}catch{}
    const token=()=>ROOT.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const scope=typeof server?.scope==='string'&&/^[\w-]{1,80}$/.test(server.scope)?server.scope:useAccount?token():'';
    const key=useAccount?`${PLAYBACK_RECORD_KEY}:${scope}`:PLAYBACK_RECORD_KEY;
    const local=localRead(key);
    const revision=entry=>entry&&typeof entry.writer==='string'&&Number.isSafeInteger(entry.sequence)?`${entry.writer}:${entry.sequence}`:'';
    const serverRevision=revision(server),localRevision=revision(local);
    // Recover an unflushed tail only when it follows this server record or follows our own previous write.
    const recover=serverRevision&&localRevision&&local?.scope===scope&&localRevision!==serverRevision&&
      (local.parent===serverRevision||local.writer===server.writer&&local.sequence>server.sequence);
    const writer=(local?.scope===scope&&localRevision?local.writer:'')||token();
    let sequence=Math.max(local?.writer===writer?Number(local.sequence)||0:0,server?.writer===writer?Number(server.sequence)||0:0);
    let latest=recover?local:server;
    let lastLocalJson=useAccount&&recover?JSON.stringify(local.record):local&&!useAccount?JSON.stringify(local):null,lastServerJson=serverRevision?JSON.stringify(server.record):null,lastServerSave=0;
    const warn=error=>{
      if(storageWriteWarningShown)return;
      storageWriteWarningShown=true;console.warn('[音乐播放器] 无法保存播放记录',error);
      toast('warning','播放记录暂时无法保存');
    };
    return {
      read:()=>useAccount?latest?.record:local,
      write(record,forceServer){
        const json=JSON.stringify(record);
        if(json!==lastLocalJson){
          // Keep a lightweight browser copy for quick closes. It can only be read under the same ST account.
          if(useAccount)latest={scope,writer,sequence:++sequence,parent:serverRevision,record};
          try{ROOT.localStorage.setItem(key,useAccount?JSON.stringify(latest):json);lastLocalJson=json;}
          catch(error){if(!useAccount)warn(error);}
        }
        const now=Date.now();
        if(!useAccount||json===lastServerJson||!forceServer&&now-lastServerSave<15000)return;
        try{
          account.setItem(PLAYBACK_RECORD_KEY,JSON.stringify(latest));
          lastServerJson=json;lastServerSave=now;
        }catch(error){lastServerSave=now;warn(error);}
      },
    };
  }
  function readPlaybackRecord(raw){
    const empty={queue:[],queueIndex:-1,last:null,recent:[]};
    if(!raw||typeof raw!=='object')return empty;
    const source=Array.isArray(raw.queue)?raw.queue:[],tracks=source.map(playbackRecordTrack);
    const index=Number.isInteger(raw.queueIndex)?Math.min(raw.queueIndex,tracks.length-1):-1;
    const queueIndex=tracks.slice(0,Math.max(0,index+1)).filter(Boolean).length-1;
    const song=playbackRecordTrack(raw.last?.song);
    const position=typeof raw.last?.position==='number'&&Number.isFinite(raw.last.position)?Math.max(0,raw.last.position):0;
    return {queue:tracks.filter(Boolean),queueIndex,last:song&&!isVideoEntry(song)?{song,position}:null,
      recent:(Array.isArray(raw.recent)?raw.recent:[]).slice(0,RECENT_PLAY_LIMIT).flatMap(entry=>{
        const song=playbackRecordTrack(entry?.song),playedAt=entry?.playedAt;
        return song&&!isVideoEntry(song)&&Number.isFinite(playedAt)&&playedAt>0&&playedAt<=8.64e15?[{song,playedAt}]:[];
      })};
  }
  function writePlaybackRecord(forceServer=true){
    if(playbackRecord&&!disposed)playbackRecordStore.write(playbackRecord,forceServer);
  }
  function syncPlaybackQueue(){
    if(!playbackRecord||disposed)return;
    const tracks=queue.map(playbackRecordTrack);
    playbackRecord.queue=tracks.filter(Boolean);
    playbackRecord.queueIndex=tracks.slice(0,queueIndex+1).filter(Boolean).length-1;
    writePlaybackRecord();
  }
  function checkpointPlayback(force=false){
    if(disposed||!playbackRecord?.last||!verifiedPlaybackSong||verifiedPlaybackSong!==current||pendingPlaybackSelection||audioPriming||(!force&&audio.seeking))return;
    const now=Date.now();
    if(!force&&now-lastProgressSave<5000)return;
    lastProgressSave=now;
    playbackRecord.last.position=playbackSeconds();
    writePlaybackRecord(force);
  }
  function playbackSeconds(){
    const position=audio.ended?0:Number(audio.currentTime);
    return Number.isFinite(position)&&position>0?Math.floor(position*10)/10:0;
  }
  function recordPlaybackStart(song){
    const position=resumePoint?.song===song?resumePoint.position:0,duration=Number(audio.duration);
    resumePoint=null;
    if(position>0&&Number.isFinite(duration)&&position<duration-.5)try{seekMediaTo(position);}catch{}
    const track=playbackRecordTrack(song);
    verifiedPlaybackSong=track?song:null;
    if(!track)return;
    const key=playbackRecordIdentity(track);
    playbackRecord.last={song:track,position:playbackSeconds()};
    playbackRecord.recent=[{song:track,playedAt:Date.now()},...playbackRecord.recent.filter(item=>playbackRecordIdentity(item.song)!==key)].slice(0,RECENT_PLAY_LIMIT);
    lastProgressSave=Date.now();
    syncPlaybackQueue();
    if(DOC.querySelector(`#${ID} .list [data-history-back]`))showPlaybackHistory();
    return position>0;
  }
  function loadPlaybackRecord(){
    playbackRecordStore=openPlaybackRecordStore();
    playbackRecord=readPlaybackRecord(playbackRecordStore.read());
    queue=playbackRecord.queue.map(song=>({...song}));
    reuseLibraryCovers(queue);
    queueIndex=playbackRecord.queueIndex;
  }
  function restorePlaybackSelection(){
    if(!playbackRecord.last)return;
    const {song,position}=playbackRecord.last;
    const queued=queue[queueIndex];
    const selection=playbackRecordIdentity(queued)===playbackRecordIdentity(song)?queued:{...song};
    resumePoint={song:selection,position};
    pendingPlaybackSelection=true;
    lyricState='点击播放继续上次歌曲';
    show(selection,lyricState);paintTime();updatePlayButton();
    setStatus('已恢复上次播放，点击播放继续');
  }
  function flushPlaybackOnHide(){if(DOC.visibilityState==='hidden')checkpointPlayback(true);}
  function currentIsFavorite(song=current){return !!song&&(settings.favorites||[]).some(item=>item.id===song.id);}
  function updateCurrentFavorite(){const button=DOC.querySelector(`#${ID} .current-favorite`);if(!button)return;const active=currentIsFavorite();button.textContent=active?'♥':'♡';button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',active?'取消收藏当前歌曲':'收藏当前歌曲');button.title=active?'取消收藏当前歌曲':'收藏当前歌曲';button.disabled=!current;}
  function bindCurrentFavorite(el){
    const favoriteButton=el.querySelector('.current-favorite');
    favoriteButton.onclick=()=>{if(!current)return;const removing=currentIsFavorite();favorite(current);setStatus(removing?'已取消收藏当前歌曲':'已收藏当前歌曲');toast(removing?'info':'success',removing?'已取消收藏':'已加入收藏');};
    updateCurrentFavorite();
  }
  function favorite(s){const i=settings.favorites?.findIndex(x=>x.id===s.id);if(i>=0)settings.favorites.splice(i,1);else{settings.favorites=settings.favorites||[];settings.favorites.unshift(strip(s));}save();refreshLibraryHearts();}
  function saveFavorite(s){settings.favorites=settings.favorites||[];if(!settings.favorites.some(x=>x.id===s.id)){settings.favorites.unshift(strip(s));save();refreshLibraryHearts();}}
  function count(){const badge=DOC.querySelector(`#${ID} [data-library-queue-count]`);if(badge){badge.textContent=queue.length;badge.hidden=!queue.length;}syncPlaybackQueue();scheduleMusicLibraryState('queue');}
  function show(s,lyricsMessage){const changed=current!==s;DOC.getElementById(`${ID}-source-float`)?.setAttribute('hidden','');if(changed){trackCompanionListeningTime({stop:true,saveNow:true});companionListeningAwaitingPlay=true;}current=s;if(changed||lyricsMessage!==undefined)resetLyrics(lyricsMessage??(s.source==='direct'?'MP3 直链歌曲':'正在准备播放…'));emitPlaybackOptionsState();updateCurrentFavorite();if(settings.keepAlive&&!keepAliveSuspendedForTrack)pauseKeepAliveForTrack();if(changed)clearMediaPosition();updateMediaMetadata(s,true);const e=DOC.getElementById(ID);if(!e)return;const sourceButton=e.querySelector('[data-c=source]');if(sourceButton){sourceButton.disabled=s.source==='direct';sourceButton.title=`切换播放源 · ${playbackLabel(s)}`;}e.querySelector('.title').textContent=s.title||'未知歌曲';e.querySelector('.artist').textContent=s.artist||'未知歌手';e.querySelector('.immersive-info h2').textContent=s.title||'未知歌曲';e.querySelector('.immersive-info p').textContent=s.artist||'未知歌手';const img=e.querySelector('.now img'),large=e.querySelector('.immersive-cover');const applyCover=cover=>{setArtworkSource(img,cover);setArtworkSource(large,cover);if(cover){const cssCover=`url("${String(cover).replace(/["\\]/g,'\\$&')}")`;e.style.setProperty('--album-cover',cssCover);e.querySelector('.immersive-view').style.setProperty('--cover-image',cssCover);}else{e.style.setProperty('--album-cover','none');e.querySelector('.immersive-view').style.removeProperty('--cover-image');}syncFloatingPanelThemes();emitPlaybackState();scheduleMusicLibraryState('all');};img.onerror=async()=>{img.onerror=null;const failed=img.src,source=s.source,id=s.mediaId;applyCover('');const cover=await resolveCover({...s,cover:''},[failed]);if(current===s&&s.source===source&&s.mediaId===id&&cover){shareLibraryCover(s,cover);applyCover(cover);}};applyCover(s.cover);syncCompanionAppearance();const line=DOC.querySelector(`#${ID}-companion .companion-song`);if(line)line.textContent=`♫ ${companionSongContext().song}`;}
  const clock = seconds => { seconds=Number.isFinite(seconds)?Math.max(0,seconds):0;return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(Math.floor(seconds%60)).padStart(2,'0')}`; };
  const mediaDetail = error => String(error?.message||'暂时无法播放这首歌，请重试或切换音源');
  function normalizeSongText(value){return String(value||'').toLowerCase().normalize('NFKC').replace(/\b(feat(?:uring)?|ft)\.?\b/g,' ').replace(/[\s·•._\-—–()（）\[\]【】'"“”‘’/\\,:：;；!?！？]+/g,'');}
  function getSongTitle(item){return String(item?.name||item?.title||'').trim();}
  function getSongArtist(item){const name=x=>typeof x==='string'?x:String(x?.name||x?.artist||'');for(const value of [item?.artist,item?.artists,item?.ar,item?.singer,item?.author]){const artist=(Array.isArray(value)?value.map(name).filter(Boolean).join('/'):name(value)).trim();if(artist)return artist;}return '';}
  function artistParts(value){return [...new Set(String(value||'').normalize('NFKC').split(/\s*(?:\/|、|,|，|&|＆|\+|;|；|\bfeat(?:uring)?\.?\b|\bft\.?\b|\bwith\b)\s*/i).map(canonicalArtist).filter(Boolean))];}
  function canonicalArtist(value){
    let text=String(value||'').normalize('NFKC').trim();
    // Providers often append a Latin display alias to a Chinese artist, or vice versa.
    const alias=text.match(/^([^()]+)\(([^()]+)\)$/);
    if(alias&&!/cover|tribute|翻唱|致敬/i.test(text)){
      if(/[\u3400-\u9fff]/.test(alias[1])&&/^[\sA-Za-z.'·-]+$/.test(alias[2]))text=alias[1];
      else if(/^[\sA-Za-z.'·-]+$/.test(alias[1])&&/[\u3400-\u9fff]/.test(alias[2]))text=alias[2];
    }
    const name=normalizeSongText(text),aliases={'周杰倫':'周杰伦','jaychou':'周杰伦','周杰倫jaychou':'周杰伦','周杰伦jaychou':'周杰伦','林俊傑':'林俊杰','jjlin':'林俊杰','jolintsai':'蔡依林','davidtao':'陶喆','陳奕迅':'陈奕迅','easonchan':'陈奕迅','mayday':'五月天'};
    return aliases[name]||name;
  }
  function artistMatches(resultArtist,wantedArtist,allowCollaborators=false){const wanted=artistParts(wantedArtist),result=artistParts(resultArtist);return !wanted.length||wanted.every(w=>result.includes(w))&&(allowCollaborators||wanted.length===result.length);}
  function getSongAlbum(song){const album=song?.album??song?.al;return String(typeof album==='object'?album?.name||'':album||'').trim();}
  function lyricText(value){if(typeof value==='string')return value;if(!value||typeof value!=='object')return '';for(const key of ['lyric','lrc','text','content'])if(typeof value[key]==='string')return value[key];return '';}
  function extractLyrics(data){const groups=[data,data?.data,data?.result,data?.data?.[0],data?.result?.[0]],pick=keys=>{for(const group of groups)for(const key of keys){const text=lyricText(group?.[key]);if(text)return text;}return '';};return {original:pick(['lyric','lrc']),translation:pick(['tlyric','translation','translatedLyric','transLyric','trans','translate','lyricTranslation'])};}
  // Ordinary LRC provides line timestamps. Enhanced LRC can also include inline word timestamps.
  function lrcTime(value){
    const text=String(value).trim();
    let m=text.match(/^(\d{1,3}):([0-5]?\d)(?:[.,:](\d{1,3}))?$/);
    if(m)return Number(m[1])*60+Number(m[2])+(m[3]?Number(`0.${m[3]}`):0);
    m=text.match(/^(\d{1,2}):([0-5]\d):([0-5]\d)[.,](\d{1,3})$/);
    return m?Number(m[1])*3600+Number(m[2])*60+Number(m[3])+Number(`0.${m[4]}`):null;
  }
  function parseLrcGroups(text){
    const raw=String(text||''),offsets=[...raw.matchAll(/\[offset\s*:\s*([+-]?\d+)\]/gi)];
    const offset=Number(offsets.at(-1)?.[1]||0)/1000,map=new Map();
    for(const line of raw.split(/\r\n?|\n/)){
      const times=[...line.matchAll(/\[([^\]]+)\]/g)].map(m=>lrcTime(m[1])).filter(t=>t!==null);
      if(!times.length)continue;
      const content=line.replace(/\[[^\]]*\]/g,'');
      const tags=[...content.matchAll(/<(\d{1,3}:[0-5]?\d(?:[.,:]\d{1,3})?)>/g)];
      const words=content.replace(/<\d+:\d+(?:[.,:]\d+)?>/g,'').trim();
      const timed=tags.length?enhancedLrcWords(content,tags,times[0],words):null;
      for(const time of times){
        const key=Math.round(Math.max(0,time+offset)*1000)/1000;
        const entry=map.get(key)||{time:key,lines:[]};
        if(words&&!entry.lines.includes(words)){
          if(timed&&!entry.lines.length){
            const shift=time+offset-times[0];
            entry.wordTimes=timed.map(({text,start,end})=>({
              text,start:Math.max(key,start+shift),end:end===null?null:Math.max(key,end+shift),
            }));
          }
          entry.lines.push(words);
        }
        map.set(key,entry);
      }
    }
    return [...map.values()].sort((a,b)=>a.time-b.time);
  }
  function enhancedLrcWords(content,tags,lineStart,expected){
    const parts=[];
    let start=lineStart,from=0;
    for(const tag of tags){
      const end=lrcTime(tag[1]);
      if(end<start-.001)return null;
      parts.push({text:content.slice(from,tag.index),start,end:Math.max(start,end)});
      start=Math.max(start,end);
      from=tag.index+tag[0].length;
    }
    parts.push({text:content.slice(from),start,end:null});
    while(parts.length&&!parts[0].text.trim())parts.shift();
    while(parts.length&&!parts.at(-1).text.trim())parts.pop();
    if(!parts.length)return null;
    parts[0].text=parts[0].text.trimStart();
    parts.at(-1).text=parts.at(-1).text.trimEnd();
    return parts.map(part=>part.text).join('')===expected?parts.filter(part=>part.text):null;
  }
  function translationRowIndex(rows,time){
    let best=-1,diff=.081;
    for(let i=0;i<rows.length;i++){const distance=Math.abs(rows[i].time-time),gap=Math.min(i?rows[i].time-rows[i-1].time:Infinity,i+1<rows.length?rows[i+1].time-rows[i].time:Infinity);if(distance<diff&&distance<=Math.min(.08,gap/4)+.000001){best=i;diff=distance;}}
    return best;
  }
  function mergeLyricTimeline(originalText,translationText){
    const original=parseLrcGroups(originalText),translated=parseLrcGroups(translationText);
    if(!original.length)return translated;
    const used=new Set();
    return original.map((row,index)=>{const lines=[...row.lines],i=translationRowIndex(translated,row.time);if(lines.length&&i>=0&&!used.has(i)&&translationRowIndex(original,translated[i].time)===index){used.add(i);for(const line of translated[i].lines)if(!lines.includes(line))lines.push(line);}return{...row,lines};});
  }
  function songDuration(song){
    if(Number(song?.dt)>0)return Number(song.dt)/1000;
    const value=song?.duration??song?.interval??song?.time??song?.extra_data?.duration;
    if(typeof value==='string'&&value.includes(':'))return lrcTime(value)||0;
    const number=Number(value);return Number.isFinite(number)&&number>0?(number>10000?number/1000:number):0;
  }
  const SONG_VERSION_PATTERN=/\b(?:live|remix|demo|acoustic|instrumental|karaoke|cover|remaster(?:ed)?|sped\s*up|slowed|radio\s*edit|dj)\b|演唱会|演唱會|巡回演唱|巡迴演唱|现场|現場|伴奏|纯音乐|純音樂|翻唱|重制|加速|降速|演奏|不插电|不插電|串烧|串燒/gi;
  function lyricVersion(song){
    const text=`${getSongTitle(song)} ${song?.version||''} ${getSongAlbum(song)}`.normalize('NFKC').toLowerCase(),aliases={'演唱会':'live','演唱會':'live','巡回演唱':'live','巡迴演唱':'live','现场':'live','現場':'live','翻唱':'cover','不插电':'acoustic','不插電':'acoustic','純音樂':'instrumental','纯音乐':'instrumental','重制':'remaster','remastered':'remaster','串燒':'串烧'};
    return [...new Set((text.match(SONG_VERSION_PATTERN)||[]).map(tag=>aliases[tag]||tag))].sort().join('|');
  }
  function songTitleKey(song){return normalizeSongText(getSongTitle(song).replace(SONG_VERSION_PATTERN,''));}
  function scoreLyricHit(item,song){
    const wanted=artistParts(getSongArtist(song)).map(canonicalArtist).sort(),found=artistParts(getSongArtist(item)).map(canonicalArtist).sort();
    if(!wanted.length||wanted.join('|')!==found.join('|')||normalizeSongText(getSongTitle(item))!==normalizeSongText(getSongTitle(song))||lyricVersion(item)!==lyricVersion(song))return -Infinity;
    // Cross-source lyrics require duration evidence. The last sung line is NOT track duration.
    const a=songDuration(item),b=songDuration(song);
    return a&&b&&Math.abs(a-b)<=Math.min(4,Math.max(2,b*.015))?1000-Math.abs(a-b):-Infinity;
  }
  function scoreSongHit(item,song){
    const title=songTitleKey(item),wantedTitle=songTitleKey(song),artist=getSongArtist(item),wantedArtist=getSongArtist(song);
    const a=songDuration(item),b=songDuration(song),album=normalizeSongText(getSongAlbum(item)),wantedAlbum=normalizeSongText(getSongAlbum(song));
    const exactArtist=artistMatches(artist,wantedArtist),collaboration=a&&b&&!/cover|tribute|翻唱|致敬/i.test(artist)&&artistMatches(artist,wantedArtist,true);
    if(!title||title!==wantedTitle||!exactArtist&&!collaboration||lyricVersion(item)!==lyricVersion(song))return -Infinity;
    // Audio editions may have a few seconds of padding. Lyrics retain their tighter check.
    if(a&&b&&Math.abs(a-b)>Math.max(10,b*.05))return -Infinity;
    let score=1000+(wantedArtist?300:0)+(exactArtist?80:0)+(album&&album===wantedAlbum?100:0)+(a&&b?60-Math.abs(a-b):0);
    return score;
  }
  function recommendationTitleNames(song){
    const title=getSongTitle(song).normalize('NFKC')
      .replace(/\(\s*(?:feat(?:uring)?|ft)\.?\s+[^()]+\)/gi,'').trim();
    const names=[title],pair=title.match(/^(.+?)\s*\(([^()]+)\)$/);
    if(pair&&!lyricVersion({title:pair[2]})){
      const scripts=text=>[/[a-z]/i,/[\uac00-\ud7af]/,/[\u3400-\u9fff]/,/[\u3040-\u30ff]/,/[\u0400-\u04ff]/]
        .reduce((mask,pattern,index)=>mask|(pattern.test(text)?1<<index:0),0);
      const base=scripts(pair[1]),alias=scripts(pair[2]);
      if(base&&alias&&!(base&alias))names.push(pair[1].trim(),pair[2].trim());
    }
    return [...new Set(names.filter(Boolean))];
  }
  function recommendationQueries(song){
    const names=recommendationTitleNames(song),artist=getSongArtist(song);
    return [...new Set([...names.map(title=>`${title} ${artist}`.trim()),getSongTitle(song)].filter(Boolean))];
  }
  function scoreRecommendationHit(item,song){
    const strict=scoreSongHit(item,song);
    if(Number.isFinite(strict))return strict;
    if(lyricVersion(item)!==lyricVersion(song))return -Infinity;
    const names=recommendationTitleNames(song).map(normalizeSongText);
    if(!recommendationTitleNames(item).some(title=>names.includes(normalizeSongText(title))))return -Infinity;
    const wanted=artistParts(getSongArtist(song)),found=artistParts(getSongArtist(item));
    const sameArtist=artistMatches(getSongArtist(item),getSongArtist(song));
    const leadArtist=wanted.length&&found[0]===wanted[0]&&wanted.every(artist=>found.includes(artist))
      &&!/cover|tribute|翻唱|致敬/i.test(getSongArtist(item));
    if(wanted.length&&!sameArtist&&!leadArtist)return -Infinity;
    const a=songDuration(item),b=songDuration(song);
    if(a&&b&&Math.abs(a-b)>Math.max(10,b*.05))return -Infinity;
    return 800+(sameArtist?80:0)+(a&&b?60-Math.abs(a-b):0);
  }
  function bestSongHit(rows,song){return(Array.isArray(rows)?rows:[]).map(item=>({item,score:scoreSongHit(item,song)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score)[0]?.item||null;}
  function recordingTitle(song){
    return getSongTitle(song).normalize('NFKC').replace(/(?:\(([^()]+)\)|\[([^\[\]]+)\]|【([^【】]+)】)\s*$/g,(suffix,paren,square,corner)=>{
      const tag=(paren||square||corner).trim();
      return /^(?:完整版|正式版|官方版|音频版|官方音频|高清音质|无损音质)$/.test(tag)||lyricVersion({version:tag})?'':suffix;
    }).trim();
  }
  function recordingQueries(song){
    const title=getSongTitle(song),artist=getSongArtist(song);
    return [...new Set([`${title} ${artist}`.trim(),title,recordingTitle(song)].filter(Boolean))];
  }
  function scorePlaybackHit(item,song){
    const artist=getSongArtist(item),wantedArtist=getSongArtist(song),strict=scoreSongHit(item,song);
    if(wantedArtist&&Number.isFinite(strict))return strict;
    const title=songTitleKey({title:recordingTitle(item)}),wantedTitle=songTitleKey({title:recordingTitle(song)});
    if(!title||title!==wantedTitle)return -Infinity;
    const a=songDuration(item),b=songDuration(song),gap=a&&b?Math.abs(a-b):null;
    if(gap!==null&&gap>Math.max(10,b*.05))return -Infinity;
    const album=normalizeSongText(getSongAlbum(item)),sameAlbum=!!album&&album===normalizeSongText(getSongAlbum(song));
    const sameDuration=gap!==null&&gap<=Math.min(6,Math.max(3,b*.025));
    const version=lyricVersion(item),wantedVersion=lyricVersion(song);
    // A provider may omit a requested label. A conflicting or unsolicited version is a different recording.
    if(version!==wantedVersion&&(version||!sameAlbum&&!sameDuration))return -Infinity;
    if(wantedArtist&&artistParts(wantedArtist).length){
      if(!artistParts(artist).length||!artistMatches(artist,wantedArtist)&&!(sameDuration&&artistMatches(artist,wantedArtist,true)))return -Infinity;
    }else if(!sameAlbum||!sameDuration)return -Infinity;
    if(/cover|tribute|翻唱|致敬/i.test(artist)&&!artistMatches(artist,wantedArtist))return -Infinity;
    return 500+(version===wantedVersion?100:0)+(sameAlbum?40:0)+(sameDuration?30-gap:0);
  }
  function rankedPlaybackHits(rows,song,scoreHit=scorePlaybackHit){return rows.map(item=>({item,score:scoreHit(item,song)})).filter(hit=>Number.isFinite(hit.score)).sort((a,b)=>b.score-a.score);}
  // Share upstream cooldown, gateway recovery and request diagnostics across script reloads.
  const gdRate=ROOT.__SELENE_GD_RATE__||(ROOT.__SELENE_GD_RATE__={times:[],until:0,gatewayDown:0});
  const gdResponses=new Map(),gdRequests=new Map(),dataRequestControllers=new Set();let dataCacheGeneration=0;
  function gdDiagnostic(entry){
    const logs=ROOT.__SELENE_GD_DIAGNOSTICS__||(ROOT.__SELENE_GD_DIAGNOSTICS__=[]);
    logs.push({time:Date.now(),...entry});if(logs.length>80)logs.splice(0,logs.length-80);
  }
  async function gdJson(params,{fresh=false,nonce=''}={}){
    const url=new URL(GD_API);for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
    const key=url.href,cached=gdResponses.get(key),generation=dataCacheGeneration,temporary=params.types==='url',artwork=params.types==='pic';
    if(!temporary&&!fresh&&cached&&cached.until>Date.now())return cached.value;
    const requestKey=fresh?`${key}#fresh`:key;
    if(gdRequests.has(requestKey))return gdRequests.get(requestKey);
    if(artwork&&Date.now()<gdRate.until)return {url:''};
    if(fresh)url.searchParams.set('_selene',String(nonce||Date.now()));
    const pending=(async()=>{
      let status,body='',timedOut=false;
      const controller=new ROOT.AbortController(),timer=ROOT.setTimeout(()=>{timedOut=true;controller.abort();},12000);dataRequestControllers.add(controller);
      try{
        const response=await gdFetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit'},!artwork);status=response.status;
        // Keep the actual error body, including non-JSON gateway responses.
        let value;
        if(typeof response.text==='function'){body=await response.text();if(response.ok)try{value=JSON.parse(body);}catch(cause){throw Object.assign(Error('GD 接口返回非 JSON 响应'),{kind:'invalid-response',cause});}}
        else if(response.ok)value=await response.json();
        if(!response.ok){
          const gateway=status>=500&&status<600;
          throw Object.assign(Error(`GD 请求失败：HTTP ${status}${gateway?'（上游服务暂时不可用，非本曲问题）':''}`),{kind:gateway?'gateway':'http'});
        }
        const message=value?.message||value?.msg||value?.error,code=Number(value?.code??value?.status);
        if(code===429||typeof message==='string'&&/^(?:限流)|(?:请求|访问|触发|已被)限流|请求过于频繁|too many requests|rate limit(?: exceeded| reached)|rate limited/i.test(message)){
          gdRate.until=Math.max(gdRate.until,Date.now()+30000);
          throw Object.assign(Error(`GD 音乐台返回限流：${message||code}`),{kind:'rate-limit',limitSource:'upstream',requestCount:gdRate.times.length,retryAt:gdRate.until});
        }
        if((code>=400||value?.error)&&!getResponseUrl(value))throw Object.assign(Error(`GD 接口错误：${message||code}`),{kind:'api',response:value});
        gdDiagnostic({params:{...params},fresh,status,kind:temporary&&!getResponseUrl(value)?'empty-url':'ok',body:body.slice(0,1600)});
        // Signed URLs and empty URL responses are never reused after this request settles.
        if(!temporary&&(!artwork||getResponseUrl(value))&&generation===dataCacheGeneration){
          gdResponses.set(key,{value,until:Date.now()+(artwork?600000:60000)});
        }
        while(gdResponses.size>100)gdResponses.delete(gdResponses.keys().next().value);return value;
      }catch(error){
        const kind=error.kind||(error.retryAt?'rate-limit':timedOut?'timeout':controller.signal.aborted||error.name==='AbortError'?'abort':'network');
        Object.assign(error,{kind,params:{...params},status:error.status??status,body:error.body||body.slice(0,1600),requestUrl:url.href});
        gdDiagnostic({params:{...params},fresh,status:error.status,kind,name:error.name,message:error.message,body:error.body,retryAt:error.retryAt,limitSource:error.limitSource,requestCount:error.requestCount});
        console.warn('[音乐播放器] GD 请求失败',error);throw error;
      }finally{ROOT.clearTimeout(timer);dataRequestControllers.delete(controller);if(gdRequests.get(requestKey)===pending)gdRequests.delete(requestKey);}
    })();gdRequests.set(requestKey,pending);return pending;
  }
  const GD_GATEWAY_RETRY_STATUSES=new Set([502,503,504]),GD_GATEWAY_RETRIES=3,GD_GATEWAY_WINDOW_MS=4000;
  const gdAbortReason=signal=>signal.reason??new DOMException('GD 请求已取消','AbortError');
  function waitForGdRetry(delay,signal){
    return new Promise((resolve,reject)=>{
      if(signal?.aborted){reject(gdAbortReason(signal));return;}
      const abort=()=>{ROOT.clearTimeout(timer);reject(gdAbortReason(signal));};
      const timer=ROOT.setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve();},delay);
      signal?.addEventListener('abort',abort,{once:true});
    });
  }
  async function gdTransportFetch(url,options,retry){
    const {signal}=options;
    for(let attempt=0;;attempt++){
      if(signal?.aborted)throw gdAbortReason(signal);
      const now=Date.now();gdRate.times=gdRate.times.filter(time=>now-time<300000);
      if(now<gdRate.until){
        throw Object.assign(Error('GD 音乐台限流冷却中，请稍后再试'),{kind:'rate-limit',limitSource:'upstream',requestCount:gdRate.times.length,retryAt:gdRate.until});
      }
      gdRate.times.push(now);
      let response,fault;
      try{response=await fetch(url,options);}
      catch(error){
        if(signal?.aborted)throw gdAbortReason(signal);
        if(!(error instanceof TypeError)||error.kind||error.retryAt||error.name==='AbortError')throw error;
        fault=error;
      }
      if(response&&!GD_GATEWAY_RETRY_STATUSES.has(response.status)){
        if(response.status<500||response.status>=600)gdRate.gatewayDown=0;
        return response;
      }
      // Other requests get a single recovery probe while this request owns the backoff window.
      const failedAt=Date.now(),exhausted=attempt===GD_GATEWAY_RETRIES;
      if(!retry||exhausted||(!attempt&&failedAt<gdRate.gatewayDown)){
        if(exhausted)gdRate.gatewayDown=failedAt+GD_GATEWAY_WINDOW_MS;
        if(fault)throw Object.assign(fault,{gdTransportHandled:true});
        return response;
      }
      if(!attempt)gdRate.gatewayDown=failedAt+GD_GATEWAY_WINDOW_MS;
      void response?.body?.cancel().catch(()=>{});
      await waitForGdRetry(220*2**attempt+Math.round(Math.random()*140),signal);
    }
  }
  async function gdFetch(url,options={},retry=true){
    const response=await gdTransportFetch(url,options,retry);
    if(response.status===429){
      const retry=response.headers?.get('Retry-After'),seconds=Number(retry),receivedAt=Date.now();
      const until=retry&&Number.isFinite(seconds)?receivedAt+Math.max(0,seconds)*1000:Date.parse(retry)||receivedAt+300000;
      gdRate.until=Math.max(gdRate.until,until);
      const body=await response.text?.().catch(()=>'')||'';
      throw Object.assign(Error('GD 音乐台返回限流（HTTP 429），请稍后再试'),{kind:'rate-limit',limitSource:'upstream',requestCount:gdRate.times.length,status:429,body:body.slice(0,1600),retryAt:gdRate.until});
    }
    return response;
  }
  async function lyricJson(params,isActive=()=>true){
    const url=new URL(GD_API);for(const [key,value] of Object.entries(params))url.searchParams.set(key,value);
    const key=url.href,cached=lyricCache.get(key),generation=dataCacheGeneration;
    if(cached&&cached.until>Date.now()){if(cached.error)throw cached.error;return cached.value;}
    if(lyricRequests.has(key))return lyricRequests.get(key);
    if(!isActive()||disposed)return null;
    const pending=(async()=>{
      const controller=new ROOT.AbortController(),timer=ROOT.setTimeout(()=>controller.abort(),10000);dataRequestControllers.add(controller);
      try{
        const response=await gdFetch(url,{signal:controller.signal});if(!response.ok)throw Error(`歌词请求失败：${response.status}`);
        const value=await response.json(),payload=params.types==='lyric'?extractLyrics(value):null,positive=payload&&(payload.original||payload.translation);
        if(generation===dataCacheGeneration)lyricCache.set(key,{value,until:Date.now()+(positive?43200000:300000)});return value;
      }catch(error){if(generation===dataCacheGeneration)lyricCache.set(key,{error,until:Math.max(Date.now()+30000,error.retryAt||0)});throw error;}
      finally{ROOT.clearTimeout(timer);dataRequestControllers.delete(controller);if(lyricRequests.get(key)===pending)lyricRequests.delete(key);while(lyricCache.size>160)lyricCache.delete(lyricCache.keys().next().value);}
    })();lyricRequests.set(key,pending);return pending;
  }
  async function fetchLyricPayload(source,id,isActive){
    if(!source||!id||isVideoEntry({source}))return null;
    const data=await lyricJson({types:'lyric',source,id:String(id)},isActive);return{source,id,...extractLyrics(data)};
  }
  async function searchLyricRef(song,source,isActive){
    if(!song.title||!song.artist||!songDuration(song))return null;
    const data=await lyricJson({types:'search',source,name:`${song.title} ${song.artist}`,count:'10',pages:'1'},isActive),rows=Array.isArray(data)?data:(data?.data||[]);
    const hit=rows.map(item=>({item,score:scoreLyricHit(item,song)})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score)[0]?.item;
    return hit?{source,id:String(hit.lyric_id||hit.id||'')}:null;
  }
  function lastLyricTime(text){return parseLrcGroups(text).at(-1)?.time||0;}
  function lyricFitsAudio(text,duration=Number(audio?.duration)){
    const rows=parseLrcGroups(text);return !Number.isFinite(duration)||duration<=0||rows.every(row=>row.time<=duration+2);
  }
  function lyricTimelinesMatch(a,b){
    const first=parseLrcGroups(a).filter(row=>row.lines.length),second=parseLrcGroups(b).filter(row=>row.lines.length);
    if(!first.length||!second.length)return false;
    const matched=first.filter(row=>translationRowIndex(second,row.time)>=0).length;
    return matched/Math.max(first.length,second.length)>=.8;
  }
  function isInstrumental(text){return /(?:^|\n)(?:\[[^\]]*\])*\s*(?:纯音乐(?:[，,。·—\- ]*(?:请欣赏|敬请欣赏))?|此歌曲为没有填词的纯音乐|instrumental)\s*[。.!！]?\s*(?:$|\n)/i.test(String(text||''));}
  async function backupLyricRequest(url,text=false){
    const key=String(url),cached=lyricCache.get(key),generation=dataCacheGeneration;
    if(cached&&cached.until>Date.now()){if(cached.error)throw cached.error;return cached.value;}
    if(lyricRequests.has(key))return lyricRequests.get(key);
    const lrclib=new URL(key).hostname==='lrclib.net';
    if(lrclib&&Date.now()<(ROOT.__SELENE_LRCLIB_UNTIL__||0))throw Object.assign(Error('备用歌词服务暂时限流'),{retryAt:ROOT.__SELENE_LRCLIB_UNTIL__});
    const pending=(async()=>{
      const controller=new ROOT.AbortController(),timer=ROOT.setTimeout(()=>controller.abort(),8000);dataRequestControllers.add(controller);
      try{
        const response=await fetch(key,{credentials:'omit',signal:controller.signal,...(lrclib?{headers:{'Lrclib-Client':'Selene Music (https://github.com/soso454u/-)'}}:{})});
        if(response.status===429){if(lrclib)ROOT.__SELENE_LRCLIB_UNTIL__=Date.now()+Math.max(1,Number(response.headers?.get('Retry-After'))||60)*1000;throw Error('备用歌词服务暂时限流');}
        if(!response.ok)throw Error(`备用歌词请求失败：${response.status}`);
        const value=text?await response.text():await response.json();
        if(generation===dataCacheGeneration)lyricCache.set(key,{value,until:Date.now()+3600000});return value;
      }catch(error){if(generation===dataCacheGeneration)lyricCache.set(key,{error,until:Date.now()+60000});throw error;}
      finally{ROOT.clearTimeout(timer);dataRequestControllers.delete(controller);if(lyricRequests.get(key)===pending)lyricRequests.delete(key);}
    })();lyricRequests.set(key,pending);return pending;
  }
  async function metingLyrics(song,isActive){
    if(!isActive()||!song.title||!song.artist)return null;
    const source=song.gdSource||song.source,id=String(song.mediaId||'').replace(/^\w+:/,''),duration=songDuration(song);
    if(!['netease','tencent','kugou','kuwo'].includes(source)||!id)return null;
    for(const base of METING_METADATA_APIS){
      if(!isActive())return null;
      try{
        const rows=await coverSearch(metingSearchUrl(base,source,song));if(!isActive())return null;
        // Meting signs its lyric URLs. Use only a returned URL for this exact track.
        const endpoint=new URL(base);
        const url=rows.map(row=>getResponseUrl(row?.lrc)).find(link=>{
          if(!link)return false;
          try{
            const candidate=new URL(link),params=candidate.searchParams;
            return candidate.origin===endpoint.origin&&candidate.pathname===endpoint.pathname&&params.get('type')==='lrc'&&params.get('server')===source&&params.get('id')===id;
          }catch{return false;}
        });
        if(!url)continue;
        const raw=await backupLyricRequest(url,true);if(!isActive())return null;
        let payload={original:raw,translation:''};try{payload=extractLyrics(JSON.parse(raw));}catch{}
        if(isInstrumental(payload.original))return {source,id,original:'',translation:'',instrumental:true};
        if(parseLrcGroups(payload.original).length&&lyricFitsAudio(payload.original,duration)){
          return {source,id,original:payload.original,translation:lyricFitsAudio(payload.translation,duration)?payload.translation:''};
        }
      }catch(error){console.info('[音乐播放器] Meting 歌词暂不可用',error.message);}
    }
    return null;
  }
  async function independentLyrics(song,isActive=()=>true){
    if(!isActive()||!song.title||!song.artist)return null;
    const duration=songDuration(song);
    if(!isActive()||!duration)return null;
    try{
      const url=new URL('https://lrclib.net/api/search');url.searchParams.set('track_name',song.title);
      const data=await backupLyricRequest(url);if(!isActive())return null;
      const matches=(Array.isArray(data)?data:[]).map(row=>({row,score:scoreLyricHit({title:row.trackName,artist:row.artistName,album:row.albumName,duration:row.duration},song)})).filter(item=>Number.isFinite(item.score)).sort((a,b)=>b.score-a.score);
      for(const {row} of matches){
        if(row.instrumental)return {source:'lrclib',id:String(row.id),original:'',translation:'',instrumental:true};
        if(parseLrcGroups(row.syncedLyrics).length&&lyricFitsAudio(row.syncedLyrics,duration))return {source:'lrclib',id:String(row.id),original:row.syncedLyrics,translation:''};
      }
    }catch(error){console.info('[音乐播放器] 独立歌词搜索暂不可用',error.message);}
    return null;
  }
  async function resolveLyrics(song,isActive=()=>true){
    const primarySource=song.gdSource||song.source||'netease',primaryId=song.gdLyricId||song.lyricId||song.mediaId||String(song.id||'').replace(/^\w+:/,''),duration=songDuration(song);
    const empty={source:primarySource,id:primaryId,original:'',translation:''};if(!isActive())return empty;
    const preferred=await metingLyrics(song,isActive);
    if(!isActive())return empty;
    if(preferred)return preferred;
    let primary,error;
    try{primary=await fetchLyricPayload(primarySource,primaryId,isActive);}catch(failure){error=failure;}
    if(!isActive())return empty;
    if(isInstrumental(primary?.original))return {...empty,instrumental:true};
    let original=primary?.original&&lyricFitsAudio(primary.original,duration)?primary.original:'',translation=primary?.translation||'';
    if(primary?.original&&!original)translation='';
    if(original||translation){
      if(!lyricFitsAudio(translation,duration))translation='';
      if(original&&!translation&&primarySource!=='netease'&&isActive())try{
        const ref=await searchLyricRef(song,'netease',isActive);
        if(ref&&isActive()){const extra=await fetchLyricPayload(ref.source,ref.id,isActive);if(extra?.translation&&lyricTimelinesMatch(original,extra.original)&&lyricTimelinesMatch(original,extra.translation)&&lyricFitsAudio(extra.translation,duration))translation=extra.translation;}
      }catch(failure){console.info('[音乐播放器] 翻译暂不可补全，保留原文',failure.message);}
      return {...empty,original,translation};
    }
    // An error or rate limit must NOT fan out through the same GD quota.
    if(!error)for(const source of GD_SOURCES){
      if(!isActive())return empty;if(source===primarySource)continue;
      try{
        const ref=await searchLyricRef(song,source,isActive);if(!ref?.id||!isActive())continue;
        const fallback=await fetchLyricPayload(ref.source,ref.id,isActive);if(!isActive())return empty;
        if(isInstrumental(fallback?.original))return {...empty,instrumental:true};
        if(fallback?.original&&lyricFitsAudio(fallback.original,duration))return {source:ref.source,id:ref.id,original:fallback.original,translation:lyricFitsAudio(fallback.translation,duration)?fallback.translation:''};
      }catch(failure){error=failure;break;}
    }
    const backup=await independentLyrics(song,isActive);if(!isActive())return empty;if(backup)return backup;if(error)throw error;return empty;
  }
  function activeLyricIndex(now){let low=0,high=lyricTimeline.length-1,index=-1;while(low<=high){const mid=(low+high)>>1;if(lyricTimeline[mid].time<=now){index=mid;low=mid+1;}else high=mid-1;}return index;}
  function renderImmersiveLyrics(index,force=false){
    const box=DOC.querySelector(`#${ID} .immersive-lyric`);if(!box)return;
    if(box._timeline!==lyricTimeline){
      box._timeline=lyricTimeline;box._active=-2;box.replaceChildren();
      for(const [i,row] of lyricTimeline.entries()){
        const button=DOC.createElement('button');button.type='button';button.className='immersive-line';button.dataset.lyricIndex=String(i);button.setAttribute('aria-label',`跳转到 ${clock(row.time)}`);
        for(const [n,line] of row.lines.entries()){const span=DOC.createElement('span');span.className=n?'lyric-translation':'lyric-original';span.textContent=line;button.appendChild(span);}
        if(!row.lines.length)button.textContent='♪';box.appendChild(button);
      }
    }
    if(!lyricTimeline.length&&box.textContent!==lyricState)box.textContent=lyricState;
    const player=DOC.getElementById(ID);const classes=player?.classList;
    if(!classes?.contains('immersive')&&!classes?.contains('moonlight-lyrics')){box._active=-2;return;}
    if(box._active===index&&!force)return;box._active=index;
    box.style.setProperty('--lyric-edge',`${Math.max(0,box.clientHeight/2-22)}px`);
    [...box.children].forEach((row,i)=>{row.classList.toggle('active',i===index);row.classList.toggle('near',Math.abs(i-index)===1);if(i===index)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current');});
    const row=box.children[Math.max(0,index)];if(row)box.scrollTo({top:row.offsetTop-box.clientHeight/2+row.offsetHeight/2,behavior:ROOT.matchMedia?.('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  }
  function paintTime(){
    const el=DOC.getElementById(ID);if(!el)return;
    const preparing=audioPriming||pendingPlaybackSelection,duration=preparing?songDuration(current):audio.duration,now=resumePoint?.song===current?resumePoint.position:preparing?0:audio.currentTime,usableDuration=Number.isFinite(duration)&&duration>0,progress=el.querySelector('.progress');
    if(!progressSeeking)progress.value=usableDuration?Math.round(now/duration*1000):0;
    progress.parentElement.style.setProperty('--range-fill',`${Math.max(0,Math.min(100,Number(progress.value)/10))}%`);
    const shownNow=progressSeeking&&usableDuration?duration*pendingProgressValue/1000:now;
    el.querySelector('.time').textContent=`${clock(shownNow)} / ${clock(usableDuration?duration:0)}`;
    const index=activeLyricIndex(now);
    if(el.classList?.contains('skin-winter')){
      const time=el.querySelector('.selene-winter-time');
      if(time){time.firstElementChild.textContent=clock(shownNow);time.lastElementChild.textContent=clock(usableDuration?duration:0);}
      const preview=el.querySelector('.selene-winter-queue-lyric');
      if(preview)preview.textContent=audio.ended?'':lyricTimeline[index]?.lines?.find(Boolean)||'';
      const activeRow=el.dataset.velvetSection==='queue'&&el.classList.contains('velvet-library')&&current&&queue[queueIndex]?.id===current.id?
        el.querySelector(`.list [data-i="${queueIndex}"]`):null;
      const previousRow=el.querySelector('.list [aria-current="true"]');
      if(previousRow!==activeRow){previousRow?.removeAttribute('aria-current');activeRow?.setAttribute('aria-current','true');}
    }
    if(el.classList?.contains('skin-magazine')||el.classList?.contains('skin-winter')){
      const next=el.querySelector('.selene-mag-next'),line=lyricTimeline[index+1]?.lines?.find(Boolean)||'';
      if(next&&next.textContent!==line)next.textContent=line;
      el.querySelector('.selene-mag-progress')?.style.setProperty('--mag-progress',`${Number(progress.value)/10}%`);
    }
    const active=lyricTimeline[index],words=audio.ended?'':active?.lines?.filter(Boolean).join('\n')||'';
    currentLyricWords=words;el.querySelector('.lyrics').textContent=words||(lyricTimeline.length?'♪':lyricState);renderImmersiveLyrics(audio.ended?-1:index);renderDesktopLyrics(words,index,now);maybeMidSongCompanion();const companionLine=DOC.querySelector(`#${ID}-companion .companion-song`);if(companionLine){const song=companionSongContext();companionLine.textContent=`♫ ${song.song}${song.lyric?` · ${song.lyric}`:''}`;}
    updateMediaPosition();
  }
  const mediaText = code => ({1:'MEDIA_ERR_ABORTED：音频加载被中止',2:'MEDIA_ERR_NETWORK：加载音频时发生网络错误',3:'MEDIA_ERR_DECODE：浏览器无法解码音频',4:'MEDIA_ERR_SRC_NOT_SUPPORTED：音频地址或格式不受支持'})[code] || '未知音频错误';
  const isNotAllowed = error => error?.name === 'NotAllowedError';
  function getResponseUrl(data,depth=0){
    if(depth>4||!data)return '';
    if(typeof data==='string'){const url=data.trim().replace(/&amp;/g,'&');return url.startsWith('//')?`https:${url}`:/^https?:\/\//i.test(url)?url:'';}
    if(Array.isArray(data)){for(const value of data){const url=getResponseUrl(value,depth+1);if(url)return url;}return '';}
    return getResponseUrl(data.url,depth+1)||getResponseUrl(data.data,depth+1)||getResponseUrl(data.pic,depth+1);
  }
  function sourceBitrates(source){
    if(source==='joox')return ['320','192','128','740','999'];
    return ['320','128'];
  }
  function playbackSourceChoice(song){
    const source=playbackSources.get(song)??(song.source==='tencent'&&song.lxSearch?'lx-tencent':'auto');
    return source.startsWith('lx-')?(settings.lxMusicEnabled?'lx-tencent':'auto'):source;
  }
  function playbackSourceOrder(selected='auto'){
    return GD_SOURCES.includes(selected)?[selected]:GD_SOURCES;
  }

  async function gdCover(s,isActive=()=>true){
    try{
      if(s.cover&&/^https?:\/\//i.test(s.cover))return s.cover;
      const source=s.source||'netease',id=String(s.coverId||'').trim();if(!id)return '';
      // An ongoing song selection gets the GD connection before background artwork.
      while(!disposed&&isActive()){
        const startup=pendingPlay;
        if(!playbackWanted||!pendingPlaybackSelection||startup?.request!==playRequest||!startup.promise){
          return getResponseUrl(await gdJson({types:'pic',source,id,size:'500'}));
        }
        await startup.promise.catch(()=>{});
      }
      return '';
    }catch(error){console.warn('[音乐播放器] GD 封面获取失败',error);return '';}
  }
  function primeAudioFromGesture(){
    if(!ROOT.navigator?.userActivation?.isActive||disposed)return;
    // Grant loading/playback on this element in the gesture, using a SHORT local PCM clip.
    // The ten-hour background keepalive must never be assigned to the main player.
    if(!audioPrimeUrl){
      const samples=4410,buffer=new ArrayBuffer(44+samples*2),view=new DataView(buffer),write=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};
      write(0,'RIFF');view.setUint32(4,36+samples*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,44100,true);view.setUint32(28,88200,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,samples*2,true);
      audioPrimeUrl=ROOT.URL.createObjectURL(new ROOT.Blob([buffer],{type:'audio/wav'}));
    }
    audioPriming=true;playbackPhase='loading';audio.muted=false;audio.src=audioPrimeUrl;
    try{audio.load();audio.play()?.catch(()=>{});}catch{}
  }
  function clearFailedPlayback(){
    cancelPlaybackProbe?.();audioPriming=false;pendingPlaybackSelection=true;playbackWanted=false;playbackPhase='idle';
    try{audio.pause();audio.removeAttribute('src');audio.load();}catch{}releaseOfflineObjectUrl();
    resetLyrics('尚未开始播放');updatePlayButton();paintTime();clearMediaPosition();
  }
  function recoverStuckPlayback(error,url){
    if(disposed||!playbackWanted||!current)return;
    failedPlaybackUrls.add(url);
    if(playbackRecoveryCount++<1){setStatus('音源持续无进度，正在切换备用源…');void play(current,true);}
    else{clearFailedPlayback();const detail=mediaDetail(error);setStatus(detail,true);toast('warning',detail);}
  }
  function playUrl(url,label='音源',isolated=false,{resume=false,isActive=()=>true,expectedDuration=0,blobRetry=true}={}){
    if(!isolated)cancelPlaybackProbe?.();
    const pending=new Promise((resolve,reject)=>{
      const player=isolated?new ROOT.Audio():audio;
      if(!isolated){releaseOfflineObjectUrl(url);audioPriming=false;playbackPhase='loading';updatePlayButton();}
      let settled=false,closed=false,lastTime=resume?Number(player.currentTime)||0:0,lastProgress=Date.now(),evidence=0,progressSamples=0,seeking=false,timer=0;
      const state=()=>({currentSrc:player.currentSrc,code:player.error?.code,message:player.error?.message,networkState:player.networkState,readyState:player.readyState,currentTime:player.currentTime});
      const close=()=>{if(closed)return;closed=true;ROOT.clearInterval(timer);events.forEach(([name,handler])=>player.removeEventListener(name,handler));DOC.removeEventListener('visibilitychange',visibility);if(!isolated&&cancelPlaybackProbe===cancel)cancelPlaybackProbe=null;};
      const cancel=()=>{close();if(!settled){settled=true;reject(Object.assign(Error('播放已取消'),{name:'AbortError'}));}};
      const fail=error=>{
        if(closed)return;const started=settled;close();
        if(!isolated){if(!isNotAllowed(error)&&error.name!=='AbortError')failedPlaybackUrls.add(url);playbackPhase='idle';}
        if(!started){settled=true;reject(error);}else if(!isolated)recoverStuckPlayback(error,url);
      };
      const sample=()=>{
        if(closed)return;if(!isActive()){cancel();return;}
        const now=Date.now(),time=Number(player.currentTime),duration=Number(player.duration);
        if(expectedDuration>0&&Number.isFinite(duration)&&duration>0&&Math.abs(duration-expectedDuration)>Math.max(10,expectedDuration*.05)){fail(Error('音源时长与匹配歌曲不符，可能为试听或其他版本'));return;}
        if(player.ended){ended();return;}
        if(player.seeking||seeking){lastTime=time;lastProgress=now;return;}
        if(player.paused){lastTime=time;if(settled){lastProgress=now;return;}}
        const delta=time-lastTime;
        // Seeks and a single synthetic timeupdate are not proof of decoded playback.
        if(!player.paused&&Number.isFinite(delta)&&delta>0&&delta<=2){
          evidence+=delta;progressSamples++;lastProgress=now;
          if(evidence>=.2&&progressSamples>=2){
            if(!isolated&&playbackPhase!=='playing'){playbackPhase='playing';companionListeningAwaitingPlay=false;updatePlayButton();setStatus('正在播放');}
            if(!settled){settled=true;console.info('[音乐播放器]',label,'时间已推进',state());resolve();}
          }
        }else if(delta<0||delta>2){evidence=0;progressSamples=0;}
        lastTime=time;
        // Allow transient waiting/stalled; hidden-page timer throttling must not trigger fallback.
        if(DOC.visibilityState==='hidden'){lastProgress=now;return;}
        if(now-lastProgress>=20000){const error=Error('音源持续 20 秒无播放进度');error.media=state();fail(error);}
      };
      const buffering=()=>{if(!isolated){playbackPhase='loading';evidence=0;progressSamples=0;updatePlayButton();setStatus('音频缓冲中…');}};
      const bad=()=>{if(!player.error)return;const error=Error(mediaText(player.error?.code));error.media=state();fail(error);};
      const ended=()=>{if(!settled)fail(Error('音源未开始播放即结束'));else close();};
      const events=[['timeupdate',sample],['waiting',buffering],['stalled',buffering],['error',bad],['seeking',()=>{seeking=true;evidence=0;progressSamples=0;}],['seeked',()=>{seeking=false;lastTime=Number(player.currentTime);lastProgress=Date.now();}],['ended',ended]];
      const visibility=()=>{lastProgress=Date.now();lastTime=Number(player.currentTime);};
      DOC.addEventListener('visibilitychange',visibility);events.forEach(([name,handler])=>player.addEventListener(name,handler));
      timer=ROOT.setInterval(sample,250);if(!isolated)cancelPlaybackProbe=cancel;
      player.preload='auto';player.muted=false;
      try{if(!resume)player.src=url;player.play()?.catch(error=>{if(error.name==='AbortError'&&!isActive())cancel();else fail(error);});}
      catch(error){fail(error);}
    });
    return pending.catch(async error=>{
      const agent=ROOT.navigator?.userAgent||'',safari=/Safari/i.test(agent)&&!/Chrome|Chromium|Edg|CriOS|FxiOS/i.test(agent);
      if(!blobRetry||isolated||resume||!safari||playbackBlobRetryUsed||isNotAllowed(error)||error.name==='AbortError'||!isActive()||!/^https?:\/\//i.test(url)||![2,4,undefined].includes(error.media?.code)||!error.media&&!/无播放进度|network|load|not.supported/i.test(error.message))throw error;
      playbackBlobRetryUsed=true;setStatus('正在尝试 Safari 兼容播放…');
      try{
        const blob=await fetchCacheBlob({audio:url},20000);if(!isActive())throw Object.assign(Error('播放已取消'),{name:'AbortError'});
        const objectUrl=ROOT.URL.createObjectURL(blob);releaseOfflineObjectUrl();currentCacheObjectUrl=objectUrl;
        await playUrl(objectUrl,label,false,{isActive,expectedDuration,blobRetry:false});
      }catch(fallbackError){if(isNotAllowed(fallbackError)||!isActive()&&fallbackError.name==='AbortError')throw fallbackError;throw error;}
    });
  }
  async function resolveGdSourceTracks(s,source,allBitrates=true,{fresh=false,nonce='',bitrate='320',excludeIds=new Set(),isActive=()=>true,transportRetry=null}={}){
    let hit=s.source===source&&s.mediaId&&s.gdSource===source&&!excludeIds.has(String(s.mediaId))?s:null;
    if(!hit){
      let best=-Infinity;
      for(const name of recordingQueries(s)){
        if(!isActive())return [];
        let data;try{data=await gdJson({types:'search',source,name,count:'20',pages:'1'});}catch(error){if(hit&&!error.retryAt)break;throw error;}
        const rows=Array.isArray(data)?data:(data?.data||[]);
        if(!Array.isArray(rows))throw Object.assign(Error('GD 搜索返回异常数据'),{kind:'invalid-response',response:data});
        const candidate=rankedPlaybackHits(rows.filter(row=>{const id=String(row?.mediaId??row?.id??'');return id&&!excludeIds.has(id);}),s)[0];
        if(candidate?.score>best){hit=candidate.item;best=candidate.score;}
        if(best>=1000)break;
      }
    }
    if(!hit){const empty=[];empty.reason='no-match';return empty;}
    const identity=gdSong(source,hit),tracks=[];tracks.reason='empty-url';tracks.identity=identity;
    for(const br of allBitrates?sourceBitrates(source):[bitrate]){
      if(!isActive())return [];
      const params={types:'url',source,id:identity.mediaId,br};
      let info,refreshed=fresh;
      try{
        info=await gdJson(params,{fresh,nonce});
      }catch(error){
        const transient=error.kind==='timeout'||error.kind==='network'&&!error.gdTransportHandled;
        if(!isActive()||!transportRetry?.available||!transient||error.retryAt)throw error;
        // Keep the exact matched ID and quality for faults outside the transport retry policy.
        transportRetry.available=false;
        refreshed=true;
        info=await gdJson(params,{fresh:true});
      }
      const url=getResponseUrl(info);
      if(!/^https?:\/\//i.test(String(url||''))){const detail=info?.message||info?.msg||info?.error;if(typeof detail==='string')tracks.responseMessage=detail.slice(0,100);continue;}
      tracks.push({...s,...identity,audio:url,bitrate:String(info?.br||br),requestedBitrate:br,refreshed:!!refreshed});
      break;
    }
    return tracks;
  }
  async function resolveGdSourceTrack(s,source){return(await resolveGdSourceTracks(s,source,false))[0]||null;}
  async function resolveGdTrack(s){for(const source of GD_SOURCES){const resolved=await resolveGdSourceTrack(s,source);if(resolved)return resolved;}return null;}
  async function gdFallback(s,attempt=0,isActive=()=>true,excluded=new Set(),sources=GD_SOURCES,onSource=()=>{}){
    const tried=new Set(excluded),failures=new Map();
    const note=(source,reason,priority=0,evidence={})=>{
      let detail=failures.get(source);if(!detail){detail={source,reason,priority,attempts:[]};failures.set(source,detail);}
      if(priority>detail.priority)Object.assign(detail,{reason,priority});detail.attempts.push(evidence);
    };
    const failure=error=>{
      const details=[...failures.values()],message=details.map(item=>`${GD_SOURCE_LABELS[item.source]||item.source}：${item.reason}`).join('；');
      return Object.assign(Error(message||error?.message||'没有找到可播放音源'),{failures:details,...(error?.retryAt?{retryAt:error.retryAt,limitSource:error.limitSource}:{})});
    };
    for(const source of sources){
      if(!isActive())return null;onSource(source);
      const excludeIds=new Set(),transportRetry=source==='joox'?{available:true}:null;
      let refreshed=false;
      // Keep the selected record and up to two strictly matched alternates.
      for(let candidate=0;candidate<3;candidate++){
        let identity=null,noMatch=false,target=s,refreshable=false;
        const bitrates=candidate===0||source==='joox'?sourceBitrates(source):['320'];
        const preferred=candidate===0&&s.source===source?(s.requestedBitrate||s.bitrate):'';
        const preferredIndex=bitrates.indexOf(preferred);
        if(preferredIndex>0)bitrates.unshift(...bitrates.splice(preferredIndex,1));
        const qualities=bitrates.map(bitrate=>({bitrate,fresh:false}));
        for(let index=0;index<qualities.length;index++){
          const {bitrate,fresh}=qualities[index];
          if(!isActive())return null;
          let tracks;
          try{tracks=await resolveGdSourceTracks(target,source,false,{bitrate,fresh,excludeIds,isActive,transportRetry});}
          catch(error){note(source,String(error.message||'请求失败').slice(0,100),error.retryAt?4:2,{kind:error.kind||'request',bitrate,fresh,error});if(error.retryAt)throw failure(error);noMatch=true;break;}
          if(!isActive())return null;
          identity=tracks.identity||identity;
          if(identity)target={...s,...identity};
          if(!tracks.length){
            if(tracks.reason==='no-match'){note(source,'未找到同一录音的可用候选',0,{kind:'no-match'});noMatch=true;break;}
            note(source,tracks.responseMessage?`取播放地址失败：${tracks.responseMessage}`:'接口未返回播放地址',1,{kind:'empty-url',id:identity?.mediaId,bitrate,fresh,message:tracks.responseMessage});refreshable=true;
          }
          for(const track of tracks){
            if(!track.audio||tried.has(track.audio))continue;
            tried.add(track.audio);
            try{await playUrl(track.audio,`${GD_SOURCE_LABELS[source]||source}音源`,false,{isActive,expectedDuration:songDuration(s)||songDuration(track)});return isActive()?{...track,offline:false}:null;}
            catch(error){
              if(isNotAllowed(error)){error.track=track;throw error;}if(error.name==='AbortError')throw error;
              const evidence={kind:'media',id:track.mediaId,bitrate,fresh,url:track.audio,media:error.media,error};
              note(source,String(error.message||'音频无法播放').slice(0,100),3,evidence);console.warn('[音乐播放器] 音源候选失败',evidence);
              // A network/unsupported URL may have expired; the media element cannot prove expiry.
              if([2,4].includes(error.media?.code)||/无播放进度|network|load failed/i.test(error.message)){
                refreshable=true;
              }
            }
          }
          const refreshBitrate=source==='joox'&&refreshable?bitrates[0]:'';
          if(refreshBitrate&&candidate===0&&index===qualities.length-1&&identity?.mediaId&&!refreshed){refreshed=true;qualities.push({bitrate:refreshBitrate,fresh:true});}
        }
        if(noMatch||!identity?.mediaId)break;excludeIds.add(String(identity.mediaId));
      }
    }
    if(failures.size)throw failure();return null;
  }
  async function gdMetadata(s){return{...s,gdSource:s.gdSource||s.source,gdLyricId:s.gdLyricId||s.lyricId||s.mediaId};}

  function metingSearchUrl(base,source,song){
    const url=new URL(base);
    url.searchParams.set('server',source);
    url.searchParams.set('type','search');
    url.searchParams.set('id',`${song.title} ${song.artist||''}`.trim());
    return url;
  }
  function qqSongMid(...values){
    return values.find(value=>typeof value==='string'&&LX_SOURCES.tencent.id.test(value))||'';
  }
  function metingLinkId(value,base,platform,type){
    try{
      const url=new URL(value,base);
      if(url.origin===base.origin&&url.pathname===base.pathname&&url.searchParams.get('server')===platform&&url.searchParams.get('type')===type)return url.searchParams.get('id')||'';
    }catch{}
    return '';
  }
  function metingPlaybackId(row,search,platform){
    const id=metingLinkId(row?.url,search,platform,'url');
    if(platform==='tencent')return qqSongMid(row?.songmid,row?.songMid,row?.mid,id,row?.mediaId);
    return LX_SOURCES[platform].id.test(id)?id:'';
  }
  async function searchMetingSource(platform,word,{bases=METING_METADATA_APIS,limit=20,isActive=()=>true}={}){
    let failure,empty=false;
    for(const base of bases){
      if(!isActive())return [];
      const search=metingSearchUrl(base,platform,{title:word});
      try{
        const {response,data}=await requestLxJson(search,8000);
        if(!response.ok)throw Error(`HTTP ${response.status}`);
        const rows=Array.isArray(data)?data:data?.data;
        if(!Array.isArray(rows))throw Error('接口响应格式异常');
        if(!rows.length){empty=true;continue;}
        const tracks=new Map();
        for(const row of rows){
          const mediaId=metingPlaybackId(row,search,platform),title=getSongTitle(row);
          if(!mediaId||!title||tracks.has(mediaId))continue;
          tracks.set(mediaId,{
            id:`${platform}:${mediaId}`,mediaId,title,artist:getSongArtist(row),source:platform,
            album:getSongAlbum(row),version:String(row.version||''),duration:songDuration(row),
            cover:getResponseUrl(row.pic||row.cover),lyricId:mediaId,audio:'',lxSearch:true,
          });
          if(tracks.size===limit)break;
        }
        if(tracks.size)return [...tracks.values()];
        throw Error('接口未返回有效的歌曲 ID');
      }catch(error){failure=error;}
    }
    if(empty)return [];
    throw Error(`${GD_SOURCE_LABELS[platform]||platform}音乐搜索暂不可用（${failure?.message||'网络错误'}）`);
  }
  async function coverSearch(url){
    const key=String(url),cached=coverResponses.get(key),generation=dataCacheGeneration;
    if(cached&&cached.until>Date.now())return cached.rows;if(coverRequests.has(key))return coverRequests.get(key);
    const pending=(async()=>{
      const controller=new ROOT.AbortController(),timer=ROOT.setTimeout(()=>controller.abort(),8000);dataRequestControllers.add(controller);
      try{const response=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit'});if(!response.ok)throw Error(`HTTP ${response.status}`);const data=await response.json(),rows=Array.isArray(data)?data:Array.isArray(data?.data)?data.data:[];if(generation===dataCacheGeneration)coverResponses.set(key,{rows,until:Date.now()+(rows.length?300000:30000)});while(coverResponses.size>80)coverResponses.delete(coverResponses.keys().next().value);return rows;}
      catch(error){if(generation===dataCacheGeneration&&error.name!=='AbortError')coverResponses.set(key,{rows:[],until:Date.now()+30000});return [];}
      finally{ROOT.clearTimeout(timer);dataRequestControllers.delete(controller);if(coverRequests.get(key)===pending)coverRequests.delete(key);}
    })();coverRequests.set(key,pending);return pending;
  }
  async function metingCover(s,excluded=[]){
    const blocked=new Set(excluded.filter(Boolean).map(url=>String(url).replace(/#.*$/,'')));
    for(const base of METING_METADATA_APIS){
      const rows=await coverSearch(metingSearchUrl(base,'netease',s)),album=normalizeSongText(getSongAlbum(s));
      const candidates=rows.filter(row=>!album||!getSongAlbum(row)||normalizeSongText(getSongAlbum(row))===album).map(row=>({row,score:scoreSongHit(row,s)})).filter(hit=>Number.isFinite(hit.score)).sort((a,b)=>b.score-a.score);
      for(const {row} of candidates.slice(0,2)){const pic=getResponseUrl(row.pic||row.cover||row.picUrl||row.album?.picUrl);if(pic&&!blocked.has(pic.replace(/#.*$/,''))&&await imageLoads(pic))return pic;}
    }return '';
  }
  function imageLoads(url,timeout=8000){return new Promise(resolve=>{if(!/^https?:\/\//i.test(String(url||'')))return resolve(false);const image=new ROOT.Image();let done=false;const finish=ok=>{if(done)return;done=true;ROOT.clearTimeout(timer);image.onload=null;image.onerror=null;resolve(ok);};const timer=ROOT.setTimeout(()=>finish(false),timeout);image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=url;});}
  async function resolveCover(s,excluded=[],isActive=()=>true){
    if(isVideoEntry(s))return '';
    const blocked=new Set(excluded.filter(Boolean).map(value=>String(value).replace(/#.*$/,''))),usable=async url=>url&&!blocked.has(String(url).replace(/#.*$/,''))&&await imageLoads(url);
    if(await usable(s.cover))return s.cover;
    const preferred=await metingCover(s,[...blocked,s.cover]);if(preferred)return preferred;
    const cover=await gdCover({...s,cover:''},isActive);
    return await usable(cover)?cover:'';
  }
  async function applyCurrentCover(s,request){reuseLibraryCovers([s]);const source=s.source,id=s.mediaId,pic=s.cover||await resolveCover({...s});if(request!==playRequest||current!==s||s.source!==source||s.mediaId!==id||!pic)return;shareLibraryCover(s,pic);syncResultCover(s);show(s);}
  async function hydrateSavedCovers(rows,heading='',kind='fav'){if(!Array.isArray(rows)||rows._coverHydrating)return;reuseLibraryCovers(rows);rows._coverHydrating=true;try{for(const song of rows.slice(0,12)){if(song.source==='direct'||isVideoEntry(song)||song.cover)continue;const source=song.source,id=song.mediaId,cover=await resolveCover({...song});if(song.source===source&&song.mediaId===id&&!song.cover)shareLibraryCover(song,cover);}if(kind==='fav')save();}finally{rows._coverHydrating=false;}if(kind==='fav')render(rows,heading,kind,false);}
  async function loadLyrics(s,request){
    const source=s.source,id=s.mediaId;
    const isActive=()=>!disposed&&request===playRequest&&current===s&&s.source===source&&s.mediaId===id;if(!isActive())return;
    resetLyrics('加载歌词…');paintTime();
    const song={...s,duration:Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:songDuration(s)};
    try{
      const supplied=s01sLyrics.get(s);
      const resolved=supplied&&parseLrcGroups(supplied).length&&lyricFitsAudio(supplied,song.duration)?{original:supplied,translation:''}:await resolveLyrics(song,isActive);if(!isActive())return;
      lyricTimeline=mergeLyricTimeline(resolved.original,resolved.translation);
      lyricState=resolved.instrumental?'纯音乐 · 请欣赏':lyricTimeline.length?'':'暂无歌词';
    }catch(error){if(!isActive())return;lyricState=error.retryAt?'歌词请求限流，请稍后再试':'歌词暂时加载失败';console.warn('[音乐播放器] 歌词加载失败',error);}
    emitLyricsState();paintTime();
  }
  const LX_SOURCES={tencent:{code:'tx',id:/^(?=[a-z0-9]*[a-z])[a-z0-9]{14}$/i},netease:{code:'wy',id:/^\d{1,20}$/},kugou:{code:'kg',id:/^[a-f0-9]{32}$/i}};
  const S01S_URL_API='https://tang.api.s01s.cn/music_open_api.php';
  const S01S_QUALITIES={auto:{label:'默认',field:'song_play_url'},standard:{label:'标准',field:'song_play_url_standard'},hq:{label:'高音质',field:'song_play_url_hq'},sq:{label:'SQ 无损',field:'song_play_url_sq'},pq:{label:'PQ',field:'song_play_url_pq'}};
  const s01sLyrics=new WeakMap();
  const s01sQuality=()=>Object.hasOwn(S01S_QUALITIES,settings.s01sQuality)?settings.s01sQuality:'auto';
  const lxSourceLabel=()=> 'S01S · QQ';
  const playbackLabel=song=>song.offline?'离线缓存':audio.dataset?.seleneLxSource||(song.customAudio?'手动音源':GD_SOURCE_LABELS[song.source]||'自动');
  let lxCooldown=null;
  function checkLxCooldown(){
    if(lxCooldown?.retryAt>Date.now()){
      const {message,...details}=lxCooldown;
      throw Object.assign(Error(`${message}（冷却中）`),details);
    }
  }
  function lxRetryDeadline(data,headers,now){
    const timestamp=Number(data?.retryAt);
    const deadline=timestamp<1e12?timestamp*1000:timestamp;
    if(Number.isSafeInteger(deadline)&&deadline>now)return deadline;
    const header=headers.get('Retry-After')?.trim();
    if(!header)return 0;
    if(/^\d+$/.test(header)){
      const retryAt=now+Number(header)*1000;
      return Number.isSafeInteger(retryAt)&&retryAt>now?retryAt:0;
    }
    const headerDate=/[a-z]/i.test(header)?Date.parse(header):NaN;
    return headerDate>now?headerDate:0;
  }
  async function requestLxJson(url,timeout=12000){
    const controller=new ROOT.AbortController();
    let timedOut=false;
    const timer=ROOT.setTimeout(()=>{timedOut=true;controller.abort();},timeout);
    dataRequestControllers.add(controller);
    try{
      const response=await fetch(url,{method:'GET',cache:'no-store',credentials:'omit',signal:controller.signal});
      const data=await response.json().catch(error=>{if(controller.signal.aborted)throw error;return null;});
      return {response,data};
    }catch(error){
      if(timedOut)throw Error('S01S 请求超时');
      if(controller.signal.aborted)throw error;
      throw Error('S01S 网络请求失败',{cause:error});
    }finally{ROOT.clearTimeout(timer);dataRequestControllers.delete(controller);}
  }
  function knownLxSongId(song,platform){
    if(platform==='tencent'){
      const verified=qqSongMid(song.qqMid);
      if(verified||song.source!=='tencent')return verified;
      const savedIds=METING_METADATA_APIS.map(base=>metingLinkId(song.audio,new URL(base),'tencent','url'));
      const originalId=String(song.id||'').match(/^tencent:([^:]+)(?::|$)/)?.[1];
      return qqSongMid(song.songmid,song.songMid,song.mid,...savedIds,song.mediaId,originalId===song.title?'':originalId);
    }
    const pattern=LX_SOURCES[platform].id;
    const key=`${platform}:${song.mediaId}`;
    return song.source===platform&&pattern.test(song.mediaId)&&(song.gdSource===platform||song.id===key||String(song.id||'').startsWith(`${key}:`))?String(song.mediaId):'';
  }
  function scoreQqPlaylistHit(item,song){
    const artist=getSongArtist(song);
    if(!artistParts(artist).length||!artistMatches(getSongArtist(item),artist)||lyricVersion(item)!==lyricVersion(song)||
      normalizeSongText(recordingTitle(item))!==normalizeSongText(recordingTitle(song)))return -Infinity;
    const version=normalizeSongText(song.version),foundVersion=normalizeSongText(item.version);
    if(version!==foundVersion&&(version&&!lyricVersion({version:song.version})||foundVersion&&!lyricVersion({version:item.version})))return -Infinity;
    const coverId=track=>METING_METADATA_APIS.map(base=>metingLinkId(track.cover,new URL(base),'tencent','pic')).find(Boolean);
    const wantedCover=coverId(song),foundCover=coverId(item);
    if(wantedCover&&foundCover&&wantedCover!==foundCover)return -Infinity;
    return scorePlaybackHit(item,song)+(wantedCover&&wantedCover===foundCover?250:0);
  }
  async function findLxSongId(song,platform,isActive=()=>true,excludedId=''){
    const known=knownLxSongId(song,platform);if(known&&known!==excludedId)return known;
    if(!getSongTitle(song))throw Error('S01S 匹配需要歌曲名');
    const qqPlaylist=platform==='tencent'&&song.source==='tencent'&&!song.lxSearch;
    // The public provider preserves QQ's version suffixes when the other provider omits them.
    const bases=qqPlaylist?METING_COVER_APIS:platform==='tencent'?METING_METADATA_APIS:[SELENE_METING_API];
    let match,ambiguousScore=-Infinity;
    for(const query of recordingQueries(song)){
      if(!isActive())return '';
      let rows;try{rows=await searchMetingSource(platform,query,{bases,limit:30,isActive});}catch(error){if(match)break;throw error;}
      const ranked=rankedPlaybackHits(rows,song,qqPlaylist?scoreQqPlaylistHit:scorePlaybackHit);
      const [candidate,next]=ranked.filter(hit=>hit.item.mediaId!==excludedId);
      const excluded=excludedId&&ranked.find(hit=>hit.item.mediaId===excludedId);
      if(qqPlaylist&&candidate&&(candidate.score===next?.score||excluded&&excluded.score>=candidate.score)){
        ambiguousScore=Math.max(ambiguousScore,candidate.score);
        continue;
      }
      if(candidate&&(!match||candidate.score>match.score))match=candidate;
      if(match?.score>=1000&&match.score>ambiguousScore)break;
    }
    if(!match||match.score<=ambiguousScore)throw Error('S01S 未找到同一录音的可用平台 ID');
    return match.item.mediaId;
  }
  async function playLxSongId(song,platform,songId,isActive){
    if(!isActive())return null;
    if(platform!=='tencent'||!qqSongMid(songId))throw Error('S01S 需要有效的 QQ 歌曲 MID');
    checkLxCooldown();
    const quality=s01sQuality(),request=new URL(S01S_URL_API);
    request.search=new URLSearchParams({mid:songId});
    const {response,data}=await requestLxJson(request);
    if(!isActive())return null;
    if(response.status===429||Number(data?.code)===429){
      const retryAt=lxRetryDeadline(data,response.headers,Date.now()),message='S01S 请求限流';
      if(retryAt)lxCooldown={message,retryAt,kind:'lx-rate-limit',status:429};
      throw Object.assign(Error(message),{retryAt,kind:'lx-rate-limit',status:429});
    }
    if(!response.ok)throw Error(`S01S 取址失败（HTTP ${response.status}）`);
    const payload=data?.data&&typeof data.data==='object'?data.data:data;
    if(!payload||typeof payload!=='object')throw Error('S01S 返回无效取址响应');
    if(String(payload.song_mid||'')!==songId)throw Error('S01S 返回的歌曲 MID 不匹配');
    const fields=quality==='auto'?['auto','hq','standard','sq','pq']:[quality],seen=new Set();
    let lastError;
    for(const candidate of fields){
      if(!isActive())return null;
      const raw=payload[S01S_QUALITIES[candidate].field];
      if(typeof raw!=='string'||!raw.trim())continue;
      let url;try{url=new URL(raw.trim());}catch{continue;}
      if(!['http:','https:'].includes(url.protocol)||url.username||url.password)continue;
      if(url.protocol==='http:')url.protocol='https:';
      if(seen.has(url.href))continue;seen.add(url.href);
      const label=`${lxSourceLabel()} · ${S01S_QUALITIES[candidate].label}`;
      try{await playUrl(url.href,label,false,{isActive,expectedDuration:songDuration(song)||Number(payload.song_play_time)||0});}
      catch(error){if(isNotAllowed(error)||error.name==='AbortError')throw error;lastError=error;continue;}
      if(!isActive())return null;
      audio.dataset.seleneLxSource=label;
      if(typeof payload.song_lyric==='string')s01sLyrics.set(song,payload.song_lyric);
      return {offline:false};
    }
    if(lastError)throw lastError;
    if(quality!=='auto')throw Error(`S01S 未提供${S01S_QUALITIES[quality].label}音质的可用地址`);
    return false;
  }
  async function playLxSource(song,platform,isActive){
    if(!isActive())return null;
    checkLxCooldown();
    const known=knownLxSongId(song,platform);
    const qqPlaylist=platform==='tencent'&&song.source==='tencent'&&!song.lxSearch;
    const songId=known||await findLxSongId(song,platform,isActive);
    const played=await playLxSongId(song,platform,songId,isActive);
    if(played)return qqPlaylist&&song.qqMid!==songId?{...played,qqMid:songId}:played;
    if(played===null||!isActive())return null;
    const unavailable=Error('S01S 没有返回可用播放地址');
    if(!known||!qqPlaylist)throw unavailable;
    let replacement;
    try{replacement=await findLxSongId(song,platform,isActive,known);}
    catch(error){throw new AggregateError([unavailable,error],`${unavailable.message}；${error.message}`);}
    const recovered=await playLxSongId(song,platform,replacement,isActive);
    if(recovered===false)throw unavailable;
    return recovered?{...recovered,qqMid:replacement}:null;
  }
  let pendingPlay=null;
  let playbackLimitWarningUntil=0;
  function notifyPlaybackBlocked(){
    const message='浏览器阻止播放，请再次点击播放按钮';
    setStatus(message,true);toast('warning',message);
  }
  function play(s,recovering=false,{companionPick=false,retryOnFailure=false,resumeSaved=false}={}){
    if(isVideoEntry(s))return;
    if(s.source==='tencent'&&s.lxSearch&&!settings.lxMusicEnabled&&!playbackSources.has(s)){
      setStatus('播放 QQ 搜索结果需要在设置中启用 S01S',true);
      return;
    }
    bilibiliPlayer.close();
    const key=JSON.stringify([s.source,s.mediaId||s.id,s.title,s.artist,s.version,s.customAudio,playbackSourceChoice(s),s01sQuality()]);
    if(!recovering&&pendingPlay?.key===key&&pendingPlay.request===playRequest&&playbackWanted)return pendingPlay.promise;
    checkpointPlayback(true);
    verifiedPlaybackSong=null;
    if(!resumeSaved&&!recovering)resumePoint=null;
    const pending={key,request:playRequest+1,promise:null};pendingPlay=pending;
    pending.promise=performPlay(s,recovering,companionPick,retryOnFailure).finally(()=>{if(pendingPlay===pending)pendingPlay=null;});return pending.promise;
  }
  async function performPlay(s,recovering,companionPick,retryOnFailure,request=++playRequest){
    const selectedSource=playbackSourceChoice(s);
    const requestedLx=selectedSource.startsWith('lx-')?selectedSource.slice(3):'';
    const fallbackSource=requestedLx?'auto':selectedSource;
    let lxSource='',lxRetryAt=0,lxRateLimited=false;
    if(audio.dataset)delete audio.dataset.seleneLxSource;
    s01sLyrics.delete(s);
    cancelPlaybackProbe?.();if(!recovering){playbackRecoveryCount=0;playbackBlobRetryUsed=false;failedPlaybackUrls.clear();}applyAudioSessionMode();pauseKeepAliveForTrack();primeAudioFromGesture();
    const isActive=()=>!disposed&&playbackWanted&&request===playRequest;pendingPlaybackSelection=true;playbackWanted=true;playbackPhase='loading';if(!audioPriming)audio.pause();updatePlayButton();applyAudioSessionMode();show(s,s.source==='direct'?'MP3 直链歌曲':'正在准备播放…');paintTime();let lastError,played=null;
    const noteFailure=error=>{
      if(isNotAllowed(error)||error.name==='AbortError')throw error;
      const retryAt=Math.max(lastError?.retryAt||0,error.retryAt||0);
      lastError=lastError?Object.assign(new AggregateError([lastError,error],`${mediaDetail(lastError)}；${mediaDetail(error)}`),{retryAt}):error;
    };
    const tryLx=async platform=>{
      setStatus(`正在验证 ${lxSourceLabel(platform)}…`);
      try{const result=await playLxSource(s,platform,isActive);if(result)lxSource=platform;return result;}
      catch(error){
        if(error.kind==='lx-blocked'||error.kind==='lx-rate-limit')lxRetryAt=error.retryAt;
        lxRateLimited=error.kind==='lx-rate-limit'||error.status===429;
        noteFailure(error);return null;
      }
    };
    try{
      if(requestedLx)played=await tryLx(requestedLx);
      if(!isActive())return;
      if(!played){
        setStatus('正在检查离线缓存…');played=recovering?null:await playOfflineSong(s,isActive);
        if(!isActive())return;
        if(!played&&s.customAudio&&!failedPlaybackUrls.has(s.customAudio)){
          setStatus('正在验证手动音源…');
          try{await playUrl(s.customAudio,'手动音源',false,{isActive});played={...s,audio:s.customAudio,offline:false};}
          catch(error){noteFailure(error);}
        }
        if(!isActive())return;
        const autoLx=!requestedLx&&selectedSource==='auto'&&settings.lxMusicEnabled;
        const preferQq=autoLx&&(s.source==='tencent'||knownLxSongId(s,'tencent'));
        if(!played&&preferQq)played=await tryLx('tencent');
        if(!isActive())return;
        const useSavedAudio=s.source==='direct'||fallbackSource===s.source||fallbackSource==='auto'&&['tencent','netease','kugou'].includes(s.source);
        if(!played&&useSavedAudio&&!failedPlaybackUrls.has(s.audio)&&/^https?:\/\//i.test(String(s?.audio||''))&&s.audio!==s.customAudio){
          setStatus('正在验证已保存音源…');
          try{await playUrl(s.audio,'已保存音源',false,{isActive,expectedDuration:s.source==='direct'?0:songDuration(s)});played={...s,offline:false};}
          catch(error){noteFailure(error);console.warn('[音乐播放器] 已保存音源失效，切换备用源',error);}
        }
        if(!isActive())return;
        if(!played&&s.source!=='direct'){
          let gdRetryAt=0;
          const tryGd=async sources=>{
            try{return await gdFallback(s,0,isActive,failedPlaybackUrls,sources,source=>setStatus(`正在验证${GD_SOURCE_LABELS[source]||source}音源…`));}
            catch(error){gdRetryAt=error.retryAt||0;noteFailure(error);return null;}
          };
          const sources=playbackSourceOrder(fallbackSource);
          if(autoLx&&!preferQq){
            const [primary,...remaining]=sources;
            played=await tryGd([primary]);
            if(!played&&isActive()&&settings.lxMusicEnabled)played=await tryLx('tencent');
            if(!played&&isActive()&&Date.now()>=gdRetryAt&&remaining.length)played=await tryGd(remaining);
          }else played=await tryGd(sources);
        }
      }
      if(played){
        if(!isActive())return;
        pendingPlaybackSelection=false;Object.assign(s,played);if(Number.isFinite(audio.duration)&&audio.duration>0)s.duration=audio.duration;
        const savedSong=playlistPlaybackOrigins.get(s)||s;
        if(settings.favorites?.includes(savedSong)||(settings.playlists||[]).some(playlist=>playlist.songs?.includes(savedSong))){
          if(played.qqMid)savedSong.qqMid=played.qqMid;
          if(savedSong===s||played.qqMid)save();
        }
        show(s);setStatus(played.offline?'正在播放 · 离线缓存':lxSource?`正在播放 · ${lxSourceLabel(lxSource)}`:'正在播放');
        if(s.source==='direct'){const lyrics=DOC.querySelector(`#${ID} .lyrics`);if(lyrics)lyrics.textContent='MP3 直链歌曲';}
        else{applyCurrentCover(s,request);loadLyrics(s,request);}
        const resumed=recordPlaybackStart(s);emitPlaybackOptionsState();
        if(!resumed){recordCompanionPlay(s);maybeAutoCompanion(s,companionPick);}
        return true;
      }
      lastError=lastError||Error('没有找到可播放音源');
    }catch(error){if(!isActive())return;if(isNotAllowed(error)){if(error.track)Object.assign(s,error.track);pendingPlaybackSelection=false;playbackWanted=false;playbackPhase='idle';audio.pause();resetLyrics('请再次点击播放');updatePlayButton();paintTime();show(s);notifyPlaybackBlocked();return;}lastError=error;console.warn('[音乐播放器] 音源播放失败',error);}
    if(!isActive())return;
    if(retryOnFailure&&!lxRateLimited&&!(lastError?.retryAt>Date.now())&&lastError?.name!=='AbortError'){
      setStatus('暂未开始播放，正在重试当前歌曲…');
      await new Promise(resolve=>ROOT.setTimeout(resolve,800));
      if(isActive())return performPlay(s,false,companionPick,false,request);
      return;
    }
    console.warn('[音乐播放器] 本轮播放失败',{request,song:{title:s.title,artist:s.artist,source:s.source,mediaId:s.mediaId},error:lastError});
    clearFailedPlayback();
    const detail=`${mediaDetail(lastError)}。可重试、切换音源或补充 MP3 直链`;
    setStatus(detail,true,lxRetryAt);
    if(lastError?.retryAt){
      const alreadyWarned=Date.now()<playbackLimitWarningUntil;
      playbackLimitWarningUntil=Math.max(playbackLimitWarningUntil,lastError.retryAt);
      if(alreadyWarned)return;
    }
    toast('warning',detail);
  }
  function parse(text){const b=String(text||'').match(/<music_recommend>([\s\S]*?)<\/music_recommend>/i);if(!b)return null;const tag=n=>b[1].match(new RegExp(`<${n}>\\s*([\\s\\S]*?)\\s*<\\/${n}>`,'i'))?.[1]?.trim()||'';const x={title:tag('title'),artist:tag('artist'),reason:tag('reason')};return x.title?x:null;}
  function recentFloorRecommendationKeys(chat,beforeIndex,limit=30){const keys=new Set();let count=0;for(let index=Math.min(Number(beforeIndex)||0,(chat?.length||0))-1;index>=0&&count<Math.max(0,Number(limit)||0);index--){const message=chat[index];if(!message||message.is_user)continue;const song=parse(message.mes);if(!song)continue;keys.add(offlineKey(song));count++;}return keys;}
  function floorRecommendationWasUsed(song,chat,beforeIndex,limit=30){const key=offlineKey(song);return!!key&&recentFloorRecommendationKeys(chat,beforeIndex,limit).has(key);}
  let lastTauriRecommendationChatKey;
  async function recommendation(force=false){
    const ctx=context(),chat=ctx?.chat||[];
    if(typeof syncMagazineFeature==='function')syncMagazineFeature();
    // TauriTavern replaces messages in place when switching chats.
    const tauriChatKey=ROOT.__TAURITAVERN__?.api&&ctx?.chatId!=null
      ?JSON.stringify([ctx.groupId!=null?'group':'character',ctx.groupId??ctx.characterId,ctx.chatId])
      :undefined;
    if(chat!==lastRecommendationChat||tauriChatKey!==lastTauriRecommendationChatKey){
      lastRecommendationChat=chat;
      lastTauriRecommendationChatKey=tauriChatKey;
      lastRecommendation='';
    }
    let m;for(let i=chat.length-1;i>=0;i--)if(!chat[i]?.is_user){m={i,text:chat[i].mes};break;}const r=m&&parse(m.text);if(!r){if(force)toast('warning','本层没有 music_recommend 标签');return;}const key=`${m.i}:${offlineKey(r)}`;if(key===lastRecommendation&&!force)return;lastRecommendation=key;if(floorRecommendationWasUsed(r,chat,m.i,30)){const message=`已跳过重复推荐：《${r.title}》 · ${r.artist}`;setStatus(message);DOC.querySelector(`#${ID} .reason`).textContent=message;if(force)toast('info','这首在最近 30 个楼层推荐过，已跳过');return;}DOC.querySelector(`#${ID} .reason`).textContent=r.reason?`推荐：${r.reason}`:'';if(settings.autoLoad||force)await search(`${r.title} ${r.artist}`,true,true,'本层推荐候选',false,r);}
  function parseWorldPlaylist(content,bookName=''){
    const songs=[];
    for(const section of String(content||'').matchAll(/<selene_playlist(?:\s[^>]*)?>([\s\S]*?)<\/selene_playlist>/gi)){
      let pending={title:'',artist:''};
      const push=()=>{const title=String(pending.title||'').trim(),artist=String(pending.artist||'').trim();if(title&&artist)songs.push({title,artist,bookName});pending={title:'',artist:''};};
      for(const rawLine of section[1].split(/\r?\n/)){
        const line=rawLine.trim().replace(/^[-*+]\s+|^\d+[.)、]\s*/,'');
        if(!line||/^#/.test(line)||/^(?:歌单名|playlist)\s*[:：]/i.test(line))continue;
        const title=line.match(/^(?:歌曲名?|歌名|song|title)\s*[:：]\s*(.+)$/i);
        if(title){if(pending.title&&pending.artist)push();pending.title=title[1].trim();continue;}
        const artist=line.match(/^(?:歌手|歌手名|艺人|artist)\s*[:：]\s*(.+)$/i);
        if(artist){pending.artist=artist[1].trim();if(pending.title)push();continue;}
        const pair=line.match(/^(.+?)\s*(?:\|\||[|｜\t]|\s[-—–]\s)\s*(.+)$/);
        if(pair){push();pending={title:pair[1].trim(),artist:pair[2].trim()};push();}
      }
      push();
    }
    return songs;
  }
  function worldEntryContents(data){const entries=data?.entries;return Array.isArray(entries)?entries.map(x=>x?.content):entries&&typeof entries==='object'?Object.values(entries).map(x=>x?.content):[];}
  async function currentWorldNames(ctx){
    const names=new Set(),characters=[],add=value=>{const name=String(value||'').trim();if(name)names.add(name);};
    const group=ctx?.groups?.find?.(item=>String(item.id)===String(ctx?.groupId));
    if(group){
      for(const avatar of group.members||[]){const character=ctx?.characters?.find?.(item=>item.avatar===avatar);if(character)characters.push(character);}
    }else{
      const character=ctx?.characters?.[ctx?.characterId];if(character)characters.push(character);
    }
    for(const character of characters)add(character?.data?.extensions?.world||character?.extensions?.world);
    const execute=ctx?.executeSlashCommandsWithOptions;
    if(typeof execute==='function')for(const character of characters){
      const avatar=String(character?.avatar||'').trim();if(!avatar)continue;
      try{const escaped=avatar.replace(/\\/g,'\\\\').replace(/"/g,'\\"'),result=await execute(`/getcharbook type=all create=false "${escaped}"`,{handleParserErrors:false,handleExecutionErrors:false});for(const name of companionBookNamesFrom(result?.pipe))add(name);}catch(error){console.warn('[音乐播放器] 读取当前角色卡绑定世界书失败',error);}
    }
    DOC.querySelectorAll('.character_extra_world_info_selector option:checked').forEach(option=>add(option.value||option.textContent));
    return [...names];
  }
  async function loadWorldPlaylistBooks(ctx,names){
    const settled=await Promise.allSettled(names.map(async name=>({name,data:await ctx.loadWorldInfo(name)}))),songs=[];
    let failures=0;
    for(const item of settled){
      if(item.status==='rejected'||!item.value.data){failures++;continue;}
      for(const content of worldEntryContents(item.value.data))songs.push(...parseWorldPlaylist(content,item.value.name));
    }
    return {songs,failures};
  }
  function renderWorldPlaylist(songs,bookNames){
    results=songs;render(songs,`作者推荐 · ${songs.length} 首`,'results',false);
    const box=DOC.querySelector(`#${ID} .list`),heading=box?.firstElementChild;if(!heading)return;
    heading.classList.add('batch-heading');
    const controls=DOC.createElement('span');controls.innerHTML='<button type="button" data-world-queue>全部入队</button><button type="button" data-world-play>一键播放</button>';heading.appendChild(controls);
    controls.onclick=event=>{event.preventDefault();event.stopPropagation();const known=new Set(queue.map(x=>`${normalizeSongText(x.title)}:${normalizeSongText(x.artist)}`));if(event.target.closest('[data-world-queue]')){let added=0;for(const song of songs){const key=`${normalizeSongText(song.title)}:${normalizeSongText(song.artist)}`;if(!known.has(key)){queue.push(strip(song));known.add(key);added++;}}count();setStatus(added?`已将 ${added} 首作者推荐加入队列`:'作者推荐已在播放队列中');return;}if(event.target.closest('[data-world-play]')){queue=songs.map(strip);queueIndex=0;count();if(queue.length)play(queue[0]);}};
    setStatus(`已从 ${bookNames.length} 本世界书读取 ${songs.length} 首作者推荐`);
  }
  async function readWorldRecommendations({onLoaded}={}){
    const ctx=context();
    if(typeof ctx?.loadWorldInfo!=='function'){const message='当前无法调用 SillyTavern 世界书读取接口，请刷新页面后重试';setStatus(message);toast('error',message);return;}
    setStatus('正在读取世界书作者推荐…');
    try{
      const active=await currentWorldNames(ctx);
      if(!active.length){const message='当前角色卡没有绑定世界书';setStatus(message);toast('warning',message);return;}
      const primary=await loadWorldPlaylistBooks(ctx,active),raw=primary.songs,seen=new Set(),songs=[];
      for(const item of raw){const key=`${normalizeSongText(item.title)}:${normalizeSongText(item.artist)}`;if(!key||seen.has(key))continue;seen.add(key);songs.push({id:`world:${key}`,mediaId:'',title:item.title,artist:item.artist,album:item.bookName||'作者推荐',cover:'',coverId:'',lyricId:'',audio:'',source:'netease'});if(songs.length>=300)break;}
      if(!songs.length){const message=primary.failures?'当前角色卡世界书读取失败，请稍后重试':'当前角色卡绑定的世界书里没有 <selene_playlist> 作者推荐歌单';setStatus(message);toast(primary.failures?'error':'warning',message);return;}
      const books=[...new Set(raw.map(x=>x.bookName).filter(Boolean))];
      if(onLoaded)onLoaded(songs,books);else renderWorldPlaylist(songs,books);
    }catch(error){const message=`读取世界书推荐失败：${error?.message||'未知错误'}`;console.warn('[音乐播放器] 世界书作者推荐读取失败',error);setStatus(message);toast('error',message);}
  }
  function bindWorldRecommendations(el){
    const button=el.querySelector('[data-a="world-rec"]');if(button)button.onclick=event=>{event.preventDefault();event.stopPropagation();readWorldRecommendations();};
  }
  const PLAYLIST_SOURCE_LABELS={netease:'网易云音乐',tencent:'QQ 音乐',kugou:'酷狗音乐'},PLAYLIST_IMPORT_LIMIT=1000;
  function favoritePlaylist(){settings.favorites=settings.favorites||[];return{id:'selene-favorites',name:'收藏歌单',songs:settings.favorites,isFavorites:true};}
  function playlistCatalog(){settings.playlists=settings.playlists||[];return[favoritePlaylist(),...settings.playlists];}
  function createPlaylist(name){
    name=String(name||'').trim();if(!name)return null;
    if(name==='收藏歌单')return favoritePlaylist();
    settings.playlists=settings.playlists||[];
    const existing=settings.playlists.find(item=>item.name===name);if(existing)return existing;
    const playlist={id:`playlist-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,songs:[],createdAt:Date.now()};
    settings.playlists.unshift(playlist);save();return playlist;
  }
  function renamePlaylist(playlist){
    if(!playlist||playlist.isFavorites)return;
    const answer=ROOT.prompt?.('请输入新的歌单名称',playlist.name);if(answer===null||answer===undefined)return;
    const name=String(answer).trim();if(!name){setStatus('歌单名称不能为空');toast('warning','歌单名称不能为空');return;}
    if(name==='收藏歌单'){setStatus('“收藏歌单”是系统保留名称');toast('warning','请换一个歌单名称');return;}
    settings.playlists=settings.playlists||[];if(settings.playlists.some(item=>item!==playlist&&item.name===name)){setStatus(`已经有名为“${name}”的歌单`);toast('warning','歌单名称已存在');return;}
    const oldName=playlist.name;playlist.name=name;
    if(['tencent','netease'].includes(playlist.importSource))playlist.importNameEdited=true;
    playlist.updatedAt=Date.now();save();showPlaylists();setStatus(`已将“${oldName}”改名为“${name}”`);toast('success','歌单名称已更新');
  }
  function askForPlaylist(){
    const lists=playlistCatalog();
    const choices=lists.map((item,index)=>`${index+1}. ${item.name}（${item.songs?.length||0} 首）`).join('\n');
    const answer=ROOT.prompt?.(`输入歌单序号，或直接输入新歌单名称：\n${choices}`);if(!answer)return null;
    const index=Number(answer)-1;return Number.isInteger(index)&&lists[index]?lists[index]:createPlaylist(answer);
  }
  function addSongsToPlaylist(songs){
    const items=(Array.isArray(songs)?songs:[]).filter(Boolean),playlist=askForPlaylist();if(!items.length||!playlist)return 0;
    if(playlist.isFavorites){const known=new Set(settings.favorites.map(offlineKey));let added=0;for(const song of items){const key=offlineKey(song);if(!key||known.has(key))continue;settings.favorites.push(strip(song));known.add(key);added++;}save();updateCurrentFavorite();setStatus(added?`已将 ${added} 首歌曲加入收藏歌单`:'所选歌曲已在收藏歌单中');toast(added?'success':'info',added?'已批量加入收藏歌单':'没有重复添加');return added;}
    playlist.songs=playlist.songs||[];const known=new Set(playlist.songs.map(offlineKey));let added=0;for(const song of items){const key=offlineKey(song);if(!key||known.has(key))continue;playlist.songs.push(strip(song));known.add(key);added++;}save();setStatus(added?`已将 ${added} 首歌曲加入“${playlist.name}”`:`所选歌曲已在“${playlist.name}”中`);toast(added?'success':'info',added?`已批量加入：${playlist.name}`:'没有重复添加');return added;
  }
  function addSongToPlaylist(song){
    const playlist=askForPlaylist();if(!playlist)return;
    if(playlist.isFavorites){if(currentIsFavorite(song)){setStatus(`${song.title} 已在收藏歌单中`);toast('info','歌曲已在收藏歌单中');return;}saveFavorite(song);setStatus(`已将 ${song.title} 加入收藏歌单`);toast('success','已加入收藏歌单');return;}
    playlist.songs=playlist.songs||[];
    const key=offlineKey(song);if(playlist.songs.some(item=>offlineKey(item)===key)){setStatus(`${song.title} 已在歌单“${playlist.name}”中`);toast('info','歌曲已在这个歌单中');return;}
    playlist.songs.push(strip(song));save();setStatus(`已将 ${song.title} 加入“${playlist.name}”`);toast('success',`已加入歌单：${playlist.name}`);
  }
  function queuePlaylistSongs(songs){
    if(!songs.length){setStatus('这个歌单还是空的');return;}
    const known=new Set(queue.map(offlineKey));
    let added=0;
    for(const song of songs){
      const key=offlineKey(song);
      if(known.has(key))continue;
      queue.push(strip(song));
      known.add(key);
      added++;
    }
    count();
    const message=added?`已将 ${added} 首歌曲加入播放队列`:'所选歌曲已在播放队列中';
    setStatus(message);
    toast(added?'success':'info',message);
  }
  function showPlaylists(){
    syncLibraryNavigation('my-playlists');
    const box=DOC.querySelector(`#${ID} .list`);if(!box)return;settings.playlists=settings.playlists||[];const lists=settings.playlists;box.hidden=false;
    const showArtwork=LIBRARY_SHELL_SKINS.includes(settings.skin);
    const artwork=playlist=>{
      const cover=playlist.songs?.find(song=>song.cover)?.cover;
      return `<span class="selene-velvet-tile" aria-hidden="true"><i>♫</i>${settings.skin==='winter'?'<span class="selene-winter-card-art"></span>':''}${cover?`<img alt="" loading="lazy" decoding="async" src="${esc(cover)}">`:''}</span>`;
    };
    box.innerHTML=`<div class="row batch-heading feature-heading"><b style="margin-right:auto">我的歌单</b><button data-import-audio>导入 MP3</button><button data-import-playlist>导入歌单</button><button data-new-playlist>＋ 新建</button></div>${lists.map((playlist,index)=>`<article class="row" data-playlist-index="${index}"><div class="playlist-summary">${showArtwork?artwork(playlist):''}<div><b>${esc(playlist.name)}</b><span>${playlist.songs?.length||0} 首歌曲${playlist.importSource?` · ${esc(PLAYLIST_SOURCE_LABELS[playlist.importSource]||playlist.importSource)}`:''}</span></div><span class="row-tools"><button data-playlist-play title="播放歌单">▶</button><button data-playlist-open title="打开歌单">查看</button><button data-playlist-queue title="一键加入队列">入队</button><button data-playlist-rename title="修改歌单名称">改名</button><button data-playlist-delete title="删除歌单">×</button></span></div></article>`).join('')||'<div class="row">还没有自建歌单，可以导入平台歌单或点击“＋ 新建”</div>'}`;
    box.onclick=e=>{
      if(e.target.closest('[data-import-audio]')){promptAudioImport();return;}
      if(e.target.closest('[data-import-playlist]')){promptPlaylistImport();return;}
      if(e.target.closest('[data-new-playlist]')){const name=ROOT.prompt?.('请输入新歌单名称');if(name){createPlaylist(name);showPlaylists();}return;}
      const row=e.target.closest('[data-playlist-index]');if(!row)return;const playlist=lists[Number(row.dataset.playlistIndex)];if(!playlist)return;
      if(e.target.closest('[data-playlist-rename]')){renamePlaylist(playlist);return;}
      if(e.target.closest('[data-playlist-queue]')){queuePlaylistSongs(playlist.songs||[]);return;}
      if(e.target.closest('[data-playlist-delete]')){if(!ROOT.confirm?.(`确定删除歌单“${playlist.name}”吗？歌单内的歌曲记录会一起删除。`))return;const index=settings.playlists.indexOf(playlist);if(index>=0)settings.playlists.splice(index,1);save();showPlaylists();setStatus(`已删除歌单：${playlist.name}`);return;}
      if(e.target.closest('[data-playlist-play]')){playPlaylistAt(playlist.songs||[]);return;}
      showPlaylistSongs(playlist);
    };
  }
  function showPlaylistSongs(playlist,{batch=false,selected=new Set()}={}){
    const box=DOC.querySelector(`#${ID} .list`),isFavorites=!!playlist?.isFavorites,songs=isFavorites?(settings.favorites||[]):(playlist?.songs||[]);if(!box)return;box.hidden=false;
    syncLibraryNavigation(isFavorites?'favorites':'my-playlists');
    reuseLibraryCovers(songs);displayedSongRows=songs;
    const selection=selected instanceof Set?selected:new Set(),syncBatchCount=()=>{const countOutput=box.querySelector('[data-batch-count]');if(countOutput)countOutput.textContent=`已选 ${selection.size} 首`;box.querySelectorAll('[data-batch-needs-selection]').forEach(button=>button.disabled=!selection.size);};
    box.innerHTML=`<div class="row batch-heading feature-heading"><button data-playlist-back>‹ 歌单</button><b style="margin-right:auto">${esc(playlist.name)}</b>${!batch?'<button data-import-audio>导入 MP3</button>':''}${songs.length&&!batch?'<button data-playlist-batch>批量管理</button>':''}<button data-playlist-play-all>一键播放</button></div>${batch&&songs.length?`<div class="playlist-batch-bar"><b data-batch-count>已选 ${selection.size} 首</b><button data-batch-select-all>${selection.size===songs.length?'取消全选':'全选'}</button><button data-batch-play data-batch-needs-selection>播放</button><button data-batch-queue data-batch-needs-selection>入队</button><button data-batch-add data-batch-needs-selection>加歌单</button><button data-batch-cache data-batch-needs-selection>缓存</button><button data-batch-remove data-batch-needs-selection>${isFavorites?'取消收藏':'移出'}</button><button data-playlist-batch class="playlist-batch-done">完成</button></div>`:''}${songs.map((song,index)=>`<article class="row${batch?' playlist-batch-row':''}${batch&&selection.has(index)?' selene-batch-selected':''}" data-song-index="${index}" data-track-id="${esc(song.id)}">${batch?`<label class="playlist-select" title="选择 ${esc(song.title)}"><input type="checkbox" data-song-select ${selection.has(index)?'checked':''}><i></i></label>`:''}<img loading="lazy" decoding="async" ${song.cover?`src="${esc(song.cover)}"`:''}><div><b>${esc(song.title)}</b><span>${isVideoEntry(song)?esc(bilibiliVideoInfo(song)):esc(song.artist)}${song.customAudio&&!isVideoEntry(song)?' · 手动音源':''}</span></div>${batch?'':`<span class="row-tools">${isFavorites?'':'<button data-song-fav title="收藏">☆</button>'}<button data-song-add title="加入歌单">歌单</button>${isVideoEntry(song)?'':`<button data-song-audio title="补充或更换 MP3 音源">音源</button><button data-song-cache title="下载离线缓存">⇩</button>`}${bilibiliMenuButtons(song)}<button data-song-queue title="加入队列">＋</button><button data-song-remove ${isFavorites?'data-row-heart':''} title="${isFavorites?'取消收藏':'移出歌单'}">×</button></span>`}</article>`).join('')||`<div class="row">${isFavorites?'收藏歌单还是空的，点击当前歌曲红心即可加入':'歌单还是空的，可从搜索结果或收藏中添加歌曲'}</div>`}`;
    if(['velvet','winter'].includes(settings.skin)&&!batch){
      const cover=songs.find(song=>song.cover)?.cover;
      if(cover){
        const heading=box.querySelector('.feature-heading');
        heading.classList.add('selene-playlist-detail');
        heading.insertAdjacentHTML('afterbegin','<img class="selene-playlist-detail-cover" alt="" decoding="async">');
        setArtworkSource(heading.querySelector('.selene-playlist-detail-cover'),cover);
      }
    }
    syncBatchCount();
    box.onclick=async e=>{
      if(e.target.closest('[data-import-audio]')){promptAudioImport(playlist);return;}
      if(e.target.closest('[data-playlist-back]')){
        const library=DOC.querySelector(`#${ID}:is(${libraryShellSelector}).velvet-library[data-velvet-section=favorites] [data-velvet-page=library]`);
        if(library)library.click();else showPlaylists();
        return;
      }
      if(e.target.closest('[data-playlist-batch]')){showPlaylistSongs(playlist,{batch:!batch,selected:new Set()});return;}
      if(e.target.closest('[data-playlist-play-all]')){playPlaylistAt(songs);return;}
      if(batch&&e.target.closest('[data-batch-select-all]')){if(selection.size===songs.length)selection.clear();else songs.forEach((_,index)=>selection.add(index));showPlaylistSongs(playlist,{batch:true,selected:selection});return;}
      const chosen=()=>[...selection].sort((a,b)=>a-b).map(index=>songs[index]).filter(Boolean);
      if(batch&&e.target.closest('[data-batch-play]')){const items=chosen();if(items.length)playPlaylistAt(items);return;}
      if(batch&&e.target.closest('[data-batch-queue]')){queuePlaylistSongs(chosen());return;}
      if(batch&&e.target.closest('[data-batch-add]')){addSongsToPlaylist(chosen());return;}
      if(batch&&e.target.closest('[data-batch-cache]')){const items=chosen();if(!items.length)return;let success=0;for(let index=0;index<items.length;index++){setStatus(`正在缓存 ${index+1}/${items.length}：${items[index].title}`);if(await cacheSong(items[index],{quiet:true}))success++;}const message=`批量缓存完成：成功 ${success} 首，失败 ${items.length-success} 首`;setStatus(message);toast(success===items.length?'success':success?'warning':'error',message);return;}
      if(batch&&e.target.closest('[data-batch-remove]')){const indexes=[...selection].sort((a,b)=>b-a);if(!indexes.length||!ROOT.confirm?.(`确定${isFavorites?'取消收藏':'移出'}所选的 ${indexes.length} 首歌曲吗？`))return;for(const index of indexes)songs.splice(index,1);save();if(isFavorites)updateCurrentFavorite();showPlaylistSongs(playlist,{batch:true,selected:new Set()});setStatus(`已批量${isFavorites?'取消收藏':'移出'} ${indexes.length} 首歌曲`);return;}
      const row=e.target.closest('[data-song-index]');if(!row)return;const index=Number(row.dataset.songIndex),song=songs[index];if(!song)return;
      if(batch){e.preventDefault();const input=row.querySelector('[data-song-select]'),checked=!selection.has(index);input.checked=checked;if(checked)selection.add(index);else selection.delete(index);row.classList.toggle('selene-batch-selected',checked);syncBatchCount();const selectAll=box.querySelector('[data-batch-select-all]');if(selectAll)selectAll.textContent=selection.size===songs.length?'取消全选':'全选';return;}
      if(handleBilibiliMenu(e,song))return;
      if(e.target.closest('[data-song-remove]')){const action=isFavorites?'取消收藏':'移出歌单';if(!ROOT.confirm?.(`确定${action}“${song.title} · ${song.artist}”吗？`))return;songs.splice(index,1);save();if(isFavorites)updateCurrentFavorite();showPlaylistSongs(playlist);setStatus(isFavorites?`已取消收藏 ${song.title}`:`已从歌单移除 ${song.title}`);return;}
      if(e.target.closest('[data-song-fav]')){saveFavorite(song);setStatus('已加入收藏');return;}
      if(e.target.closest('[data-song-add]')){addSongToPlaylist(song);return;}
      if(e.target.closest('[data-song-audio]')){if(promptSongAudio(song))showPlaylistSongs(playlist);return;}
      if(e.target.closest('[data-song-cache]')){cacheSong(song);return;}
      if(e.target.closest('[data-song-queue]')){queue.push(strip(song));count();setStatus('已加入播放队列');return;}
      playPlaylistAt(songs,index);
    };
  }
  async function showOfflineSongs(){
    const box=DOC.querySelector(`#${ID} .list`);if(!box)return;box.hidden=false;box.innerHTML='<div class="row">正在读取离线歌曲…</div>';
    try{
      const records=(await listOfflineSongs()).sort((a,b)=>(b.cachedAt||0)-(a.cachedAt||0));
      box.innerHTML=`<div class="row batch-heading feature-heading"><b style="margin-right:auto">离线歌曲 · ${records.length}</b>${records.length?'<button data-offline-clear>清空缓存</button>':''}</div>${records.map((record,index)=>`<article class="row" data-offline-index="${index}"><img loading="lazy" decoding="async" ${record.song?.cover?`src="${esc(record.song.cover)}"`:''}><div><b>${esc(record.song?.title||'未知歌曲')}</b><span>${esc(record.song?.artist||'未知歌手')} · <i class="offline-badge">${formatBytes(record.size||record.blob?.size)}</i></span></div><span class="row-tools"><button data-offline-add title="加入歌单">歌单</button><button data-offline-queue title="加入队列">＋</button><button data-offline-delete title="删除缓存">×</button></span></article>`).join('')||'<div class="row">还没有离线歌曲，点击歌曲旁的 ⇩ 即可缓存</div>'}`;
      box.onclick=async e=>{
        if(e.target.closest('[data-offline-clear]')){if(!ROOT.confirm?.(`确定删除全部 ${records.length} 首离线缓存吗？`))return;for(const record of records)await deleteOfflineSong(record.song);showOfflineSongs();setStatus('已清空离线缓存');return;}
        const row=e.target.closest('[data-offline-index]');if(!row)return;const record=records[Number(row.dataset.offlineIndex)],song=record?.song;if(!song)return;
        if(e.target.closest('[data-offline-delete]')){if(!ROOT.confirm?.(`确定删除“${song.title} · ${song.artist}”的离线缓存吗？`))return;await deleteOfflineSong(song);showOfflineSongs();setStatus(`已删除 ${song.title} 的离线缓存`);return;}
        if(e.target.closest('[data-offline-add]')){addSongToPlaylist(song);return;}
        if(e.target.closest('[data-offline-queue]')){queue.push(strip(song));count();setStatus('已加入播放队列');return;}
        playListEntry(song);
      };
    }catch(error){box.innerHTML=`<div class="row">离线缓存不可用：${esc(error.message)}</div>`;setStatus(`离线缓存不可用：${error.message}`);}
  }
  function audioInputUrl(value){
    const text=String(value||'').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/&amp;/gi,'&').replace(/\\([&=?#])/g,'$1').trim();
    // Try the full URL first: signed URLs may contain literal parentheses or punctuation.
    const candidates=[text,text.match(/^\[[\s\S]*?\]\(<?(https?:\/\/[\s\S]*?)>?\)$/i)?.[1],text.match(/<a\b[^>]*href=["']([^"']+)["']/i)?.[1]];
    for(const candidate of candidates){
      if(!candidate||/\s|[<>"']/.test(candidate))continue;
      try{const url=new URL(candidate);if(/^https?:$/.test(url.protocol)&&url.hostname&&!url.username&&!url.password)return url.href;}catch{}
    }
    throw Error('请粘贴完整的 http(s) 音频直链（MP3 等），不是网盘分享页或音乐网页');
  }
  function directAudioSong(link,title='',artist=''){
    const url=audioInputUrl(link);let filename=new URL(url).pathname.split('/').pop()||'';
    try{filename=decodeURIComponent(filename);}catch{}
    return{id:`direct:${url}`,mediaId:'',title:String(title||filename.replace(/\.(?:mp3|m4a|aac|ogg|wav|flac|opus)$/i,'')||'链接歌曲').trim(),artist:String(artist||'').trim(),cover:'',audio:url,customAudio:url,source:'direct'};
  }
  function setSongAudio(song,url){
    const key=offlineKey(song),copies=[song,current,...queue,...results,...(settings.favorites||[]),...(settings.playlists||[]).flatMap(playlist=>playlist.songs||[])];
    for(const item of copies)if(item&&offlineKey(item)===key){const previous=item.customAudio;item.customAudio=url;if(item.source==='direct')item.audio=url;else if(previous&&item.audio===previous)item.audio='';}
    updateRecordedAudio(song,url);
    save();
  }
  function updateRecordedAudio(song,url){
    if(!playbackRecord)return;
    const key=offlineKey(song);
    for(const track of new Set([playbackRecord.last?.song,...playbackRecord.recent.map(entry=>entry.song)])){
      if(!track||offlineKey(track)!==key)continue;
      if(url)track.customAudio=url;else delete track.customAudio;
      if(track.source==='direct'&&url){track.audio=url;track.id=`direct:${url}`;}
    }
    syncPlaybackQueue();
  }
  function promptSongAudio(song){
    const answer=ROOT.prompt?.(`为《${song.title}》补充或更换 MP3 音源：\n粘贴可直接播放的 http(s) 音频链接。${song.source==='direct'?'直链歌曲需要完整的音频地址。':'留空可恢复自动找源。'}`,song.customAudio||'');
    if(answer===null||answer===undefined)return false;
    try{if(song.source==='direct'&&!answer.trim())throw Error('直链歌曲需要完整的音频地址');const url=answer.trim()?audioInputUrl(answer):'';setSongAudio(song,url);setStatus(url?'已保存手动音源，下次播放优先使用；可点击 ⇩ 缓存':'已清除手动音源');return true;}
    catch(error){setStatus(error.message);toast('warning',error.message);return false;}
  }
  function promptAudioImport(playlist=null){
    const link=ROOT.prompt?.('粘贴 MP3 音频直链（也支持 M4A、OGG 等浏览器可播放的音频）：\n需要文件直链，不是音乐平台或网盘分享页面。');if(!link)return;
    try{
      const draft=directAudioSong(link),title=ROOT.prompt?.('歌曲名称',draft.title);if(title===null||title===undefined)return;
      if(!title.trim())throw Error('歌曲名称不能为空');
      const artist=ROOT.prompt?.('歌手（可留空）','');if(artist===null||artist===undefined)return;
      const song=directAudioSong(link,title,artist),target=playlist||askForPlaylist();if(!target)return;
      const songs=target.isFavorites?(settings.favorites=settings.favorites||[]):(target.songs=target.songs||[]),existing=songs.find(item=>offlineKey(item)===offlineKey(song));
      if(existing)setSongAudio(existing,song.customAudio);else{songs.push(strip(song));save();}
      showPlaylistSongs(target);setStatus(existing?'已更新这首歌的 MP3 音源':'已导入链接歌曲，点击歌曲即可播放，也可以离线缓存');toast('success',existing?'音源已更新':'MP3 链接已导入');
    }catch(error){setStatus(error.message);toast('warning',error.message);}
  }
  function playlistInputUrl(value){
    const text=String(value||'').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/&amp;/gi,'&').replace(/\\([&=?#])/g,'$1').trim(),patterns=[/\]\(\s*(https?:\/\/[^\s<>")']+)/ig,/<a\b[^>]*\bhref\s*=\s*["'](https?:\/\/[^"']+)["']/ig,/https?:\/\/[^\s<>"'()[\]{}（）【】]+/ig];
    for(const pattern of patterns)for(const match of text.matchAll(pattern)){const candidate=String(match[1]||match[0]).trim().replace(/[\])】）。，,;:：；!?！？]+$/g,'');try{const url=new URL(candidate);if(/^https?:$/.test(url.protocol))return url.href;}catch{}}
    throw Error('没有识别到有效的歌单链接，请粘贴平台分享文案或 https 链接');
  }
  function playlistLinkInfo(link){
    const u=new URL(playlistInputUrl(link)),host=u.hostname.toLowerCase(),source=/(?:music\.163\.com|163cn\.tv)$/.test(host)?'netease':/(^|\.)qq\.com$/.test(host)?'tencent':/(^|\.)kugou\.com$/.test(host)?'kugou':'';
    const hashQuery=u.hash.includes('?')?new URLSearchParams(u.hash.slice(u.hash.indexOf('?')+1)):new URLSearchParams(),pathId=`${u.pathname}${u.hash}`.match(/(?:playlist|detail|songlist|plist\/list)\/(?:gcid_)?([\w-]+)/i)?.[1];
    const rawId=u.searchParams.get('id')||u.searchParams.get('disstid')||u.searchParams.get('dissid')||u.searchParams.get('playlist')||u.searchParams.get('global_specialid')||u.searchParams.get('specialid')||u.searchParams.get('global_collection_id')||hashQuery.get('id')||hashQuery.get('disstid')||hashQuery.get('dissid')||hashQuery.get('playlist')||pathId||'';
    const id=String(rawId).replace(/^(?:collection_|gcid_)/i,'');return{u,source,rawId,id,sourceLabel:PLAYLIST_SOURCE_LABELS[source]||''};
  }
  function playlistShareSource(url){const info=playlistLinkInfo(url.href);if(info.id)return'';const host=url.hostname.toLowerCase();if(/(^|\.)163cn\.tv$/.test(host))return'netease';if(/(^|\.)t1\.kugou\.com$/.test(host))return'kugou';if(/(^|\.)qq\.com$/.test(host)&&/^\/base\/fcgi-bin\/u\/?$/i.test(url.pathname)&&url.searchParams.has('__'))return'tencent';return'';}
  function playlistUrlFromText(text,wantedSource=''){
    const source=String(text||'').replace(/&amp;/gi,'&').replace(/\\u0026/gi,'&').replace(/\\u002f/gi,'/').replace(/\\\//g,'/'),patterns=[/https?:\/\/[^"'<>\s]+/ig,/(?:location(?:\.href)?\s*=\s*|url\s*=\s*|href\s*=\s*)["']([^"']+)["']/ig];
    for(const pattern of patterns)for(const match of source.matchAll(pattern)){let value=(match[1]||match[0]).replace(/[),.;]+$/,'');try{value=decodeURIComponent(value);}catch{}try{const info=playlistLinkInfo(value);if(info.id&&(!wantedSource||info.source===wantedSource))return info.u.href;}catch{}}
    if(wantedSource==='kugou'){const raw=source.match(/(?:global_specialid|global_collection_id|specialid)\s*[=:"']+\s*((?:collection_|gcid_)?[\w-]+)/i)?.[1];if(raw&&!/^-?2147483648$/.test(raw))return`https://activity.kugou.com/share/?global_specialid=${encodeURIComponent(raw)}`;}
    return'';
  }
  function cleanResolvedPlaylistTitle(value){return String(value||'').replace(/\s*[-–—]\s*歌单(?:\s*[-–—].*)?$/i,'').trim();}
  function playlistSameOriginHeaders(){try{return context()?.getRequestHeaders?.()||ROOT.getRequestHeaders?.()||{};}catch{return{};}}
  async function fetchPlaylistPage(target,options={},timeout=15000){const local=/^\//.test(String(target)),controller=typeof ROOT.AbortController==='function'?new ROOT.AbortController():null,timer=controller?ROOT.setTimeout(()=>controller.abort(),timeout):0;try{return await fetch(target,{cache:'no-store',credentials:local?'same-origin':'omit',headers:local?playlistSameOriginHeaders():undefined,...options,...(controller?{signal:controller.signal}:{})});}finally{if(timer)ROOT.clearTimeout(timer);}}
  async function resolvePlaylistShareLink(link){
    const original=playlistLinkInfo(link).u,source=playlistShareSource(original);if(!source)return{url:original.href,title:''};const sourceLabel=PLAYLIST_SOURCE_LABELS[source]||'音乐平台';
    setStatus(`正在解析${sourceLabel}分享短链…`);const errors=[];
    const resolver=new URL('https://api.urlresolver.com/resolve');resolver.searchParams.set('url',original.href);
    for(const target of[resolver.href,`/proxy/${resolver.href}`])try{const response=await fetchPlaylistPage(target),body=await response.text();if(!response.ok)throw Error(`HTTP ${response.status}`);let data={};try{data=JSON.parse(body)||{};}catch{}const resolved=playlistUrlFromText([data.resolved_url,...(Array.isArray(data.intermediate_urls)?data.intermediate_urls:[]),body].join('\n'),source);if(resolved)return{url:resolved,title:cleanResolvedPlaylistTitle(data.title)};throw Error('展开结果没有歌单 ID');}catch(error){errors.push(error);console.warn(`[音乐播放器] ${sourceLabel}短链展开服务失败：${target}`,error);}
    const candidates=[original.href,`/proxy/${original.href}`];
    for(const target of candidates)try{
      const response=await fetchPlaylistPage(target,{method:'GET',redirect:'follow'}),body=await response.text();
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      const direct=target===original.href?response.url:'',resolved=playlistUrlFromText(`${direct}\n${body}`,source);
      if(resolved)return{url:resolved,title:''};
      if(direct&&direct!==original.href){const info=playlistLinkInfo(direct);if(info.source===source&&info.id)return{url:direct,title:''};}
      throw Error('跳转页面里没有找到歌单 ID');
    }catch(error){errors.push(error);console.warn(`[音乐播放器] ${sourceLabel}分享短链解析失败：${target}`,error);}
    const useful=errors.find(error=>!/HTTP 401|HTTP 404|Failed to fetch/i.test(error?.message||''))||errors[0];throw Error(`${sourceLabel}分享短链解析失败：${useful?.name==='AbortError'?'请求超时':useful?.message||'链接已失效'}。已自动尝试短链服务和 SillyTavern 代理。`);
  }
  function playlistMatchesImport(item,source,id){if(!item)return false;if(item.importSource===source&&String(item.importSourceId||'')===String(id))return true;for(const link of[item.importUrl,item.importShareUrl])try{const info=playlistLinkInfo(link||'');if(info.source===source&&String(info.id||'')===String(id))return true;}catch{}return false;}
  function qqPlaylistTitle(value){
    if(typeof value!=='string')return'';
    const title=value.trim().replace(/\s*[-–—|｜]\s*QQ\s*音乐(?:\s*[-–—|｜].*)?$/i,'').trim();
    return /^(?:QQ\s*音乐(?:歌单(?:\s+\d+)?|\s*[-–—|｜].*)?|歌单被主人设为隐私|歌单)$/i.test(title)?'':title;
  }
  function qqPlaylistTitleFromShare(value){
    const text=String(value||'').split(/(?:\[[^\n]*\]\(\s*|<a\b[^>]*\bhref\s*=\s*["'])?https?:\/\//i)[0].trim();
    const quoted=text.match(/(?:分享(?:了)?\s*)?歌单\s*[：:]?\s*[《「“"]([^》」”"\r\n]+)[》」”"]/);
    const labeled=text.match(/(?:^|[\n【])\s*分享(?:了)?\s*歌单\s*[：:]\s*([^\r\n】]+)/);
    return qqPlaylistTitle((quoted?.[1]||labeled?.[1]||'').replace(/\s*(?:[（(]来自\s*QQ\s*音乐[）)]|@\s*QQ\s*音乐)\s*$/i,''));
  }
  async function fetchQqPlaylistTitle(id){
    if(!/^\d+$/.test(id))return'';
    const url=`https://y.qq.com/n/ryqq_v2/playlist/${id}`;
    try{
      const response=await fetchPlaylistPage(`/proxy/${url}`,{},4000);
      if(!response.ok)return'';
      const page=DOC.createElement('template');
      page.innerHTML=await response.text();
      const meta=property=>page.content.querySelector(`meta[property="og:${property}"]`)?.content;
      return meta('type')==='music.playlist'&&meta('url')===url?qqPlaylistTitle(meta('title')):'';
    }catch{return'';}
  }
  function canNameQqPlaylist(playlist,id){
    if(!playlist)return true;
    return !playlist.importNameEdited&&(playlist.name==='QQ 音乐歌单'||playlist.name===`QQ 音乐歌单 ${id}`);
  }
  function neteasePlaylistTitle(value){
    if(typeof value!=='string')return '';
    const title=value.trim().replace(/\s*[-–—|｜]\s*(?:歌单\s*[-–—|｜]\s*)?网易云音乐(?:\s*[-–—|｜].*)?$/,'').trim();
    return /^(?:网易云音乐(?:歌单(?:\s+\d+)?)?|歌单|页面不存在|404)$/.test(title)?'':title;
  }
  function neteasePlaylistTitleFromShare(value){
    const text=String(value||'').split(/https?:\/\//i)[0];
    const title=text.match(/(?:分享(?:了)?\s*)?歌单\s*[：:]?\s*[《「“"]([^》」”"\r\n]+)[》」”"]/);
    return neteasePlaylistTitle(title?.[1]||'');
  }
  function canNameNeteasePlaylist(playlist,id){
    if(!playlist)return true;
    return !playlist.importNameEdited&&(playlist.name==='网易云音乐歌单'||playlist.name===`网易云音乐歌单 ${id}`);
  }
  async function fetchNeteasePlaylistTitle(id){
    if(!/^\d+$/.test(id))return '';
    try{
      const response=await fetchPlaylistPage(`/proxy/https://music.163.com/api/playlist/detail?id=${id}`,{},4000);
      if(!response.ok)return '';
      const data=await response.json(),playlist=data?.playlist||data?.result;
      return Number(data?.code)===200&&String(playlist?.id)===id?neteasePlaylistTitle(playlist.name):'';
    }catch{return '';}
  }
  function playlistSongsFromRows(rows,source,api){
    const songs=[],known=new Set();
    for(const x of(rows||[]).slice(0,PLAYLIST_IMPORT_LIMIT)){
      if(!x||typeof x!=='object')continue;
      const title=getSongTitle(x),artist=getSongArtist(x),audio=getResponseUrl(x.url);
      let mediaId=source==='tencent'?metingPlaybackId(x,api,source):String(x.mediaId||'');
      if(source!=='tencent'&&!mediaId)try{const url=new URL(audio);if(!url.searchParams.has('server')||url.searchParams.get('server')===source)mediaId=url.searchParams.get('id')||'';}catch{}
      if(source==='tencent'&&!mediaId){
        const songId=[x.songid,x.mediaId,x.id].find(value=>/^\d+$/.test(String(value??'')));
        if(songId!=null)mediaId=String(songId);
      }else if(!mediaId&&x.id!=null)mediaId=String(x.id);
      const song={id:`${source}:${mediaId||title}:${artist}`,mediaId,title,artist,album:getSongAlbum(x),version:String(x.version||''),duration:songDuration(x),cover:x.pic||x.cover||'',audio,source};
      const key=mediaId||`${offlineKey(song)}:${lyricVersion(song)}`;
      if(title&&!known.has(key)){songs.push(strip(song));known.add(key);}
    }
    return songs;
  }
  function promptPlaylistImport(){const link=ROOT.prompt?.('粘贴网易云、QQ 音乐或酷狗歌单链接');if(link)importPlaylist(link);}
  async function importPlaylist(link){
    try{
      const sharedUrl=playlistInputUrl(link),resolved=await resolvePlaylistShareLink(link);
      const {u,source,rawId,id,sourceLabel}=playlistLinkInfo(resolved.url);
      if(!source||!id)throw Error('仅支持网易云、QQ 音乐或酷狗歌单链接');
      setStatus(`正在识别并导入${sourceLabel}歌单…`);
      const ids=source==='kugou'?[...new Set([rawId,id,`gcid_${id}`].filter(Boolean))]:[id];
      let rows=null,playlistApi,lastError=null;
      outer:for(const playlistId of ids)for(const base of METING_COVER_APIS)try{
        const api=new URL(base);api.searchParams.set('server',source);api.searchParams.set('type','playlist');api.searchParams.set('id',playlistId);
        const r=await fetch(api);if(!r.ok)throw Error(`接口返回 ${r.status}`);
        const data=await r.json();if(!Array.isArray(data)||!data.length)throw Error('接口没有返回歌曲');
        rows=data;playlistApi=api;break outer;
      }catch(error){lastError=error;console.warn(`[音乐播放器] 歌单接口失败，尝试备用接口：${base}`,error);}
      if(!rows)throw Error(`歌单读取失败：${lastError?.message||'所有接口均不可用'}${source==='netease'?'；如果这是私人歌单，请先在网易云设为公开':''}`);
      let title=resolved.title;
      if(source==='tencent'){
        title=qqPlaylistTitleFromShare(link)||qqPlaylistTitle(title);
        const existing=settings.playlists?.find(item=>playlistMatchesImport(item,source,id));
        if(!title&&canNameQqPlaylist(existing,id))title=await fetchQqPlaylistTitle(id);
      }
      if(source==='netease'){
        title=neteasePlaylistTitleFromShare(link)||neteasePlaylistTitle(title);
        const existing=settings.playlists?.find(item=>playlistMatchesImport(item,source,id));
        if(!title&&canNameNeteasePlaylist(existing,id))title=await fetchNeteasePlaylistTitle(id);
      }
      settings.playlists=settings.playlists||[];const matches=settings.playlists.filter(item=>playlistMatchesImport(item,source,id));
      let playlist=matches[0],created=false,duplicates=Math.max(0,matches.length-1);
      if(duplicates)settings.playlists=settings.playlists.filter(item=>item===playlist||!matches.includes(item));
      if(!playlist||title&&(source==='tencent'&&canNameQqPlaylist(playlist,id)||source==='netease'&&canNameNeteasePlaylist(playlist,id))){
        const baseName=title||`${sourceLabel}歌单`;
        const sameName=baseName==='收藏歌单'||settings.playlists.some(item=>item!==playlist&&item.name===baseName);
        const name=sameName?`${baseName} ${id}`:baseName;
        if(playlist)playlist.name=name;
        else{playlist={id:`playlist-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name,songs:[],createdAt:Date.now()};settings.playlists.unshift(playlist);created=true;}
      }
      const previous=Array.isArray(playlist.songs)?playlist.songs:[],fresh=playlistSongsFromRows(rows,source,playlistApi);
      const nameKey=song=>`${offlineKey(song)}:${lyricVersion(song)}`,trackKey=song=>song.source===source&&song.mediaId&&song.mediaId!==song.id?`id:${song.mediaId}`:nameKey(song);
      const previousKeys=new Set(previous.map(trackKey)),freshKeys=new Set(fresh.map(trackKey)),added=fresh.filter(song=>!previousKeys.has(trackKey(song))).length,removed=previous.filter(song=>!freshKeys.has(trackKey(song))).length;
      const manualSongs=[...new Set([...matches.flatMap(item=>item.songs||[]),...previous])].filter(song=>song.customAudio),manualSources=new Map(manualSongs.map(song=>[trackKey(song),song.customAudio]));
      const freshNameCounts=new Map(),manualNames=new Map();
      for(const song of fresh){const key=nameKey(song);freshNameCounts.set(key,(freshNameCounts.get(key)||0)+1);}
      for(const song of manualSongs){const key=nameKey(song);manualNames.set(key,manualNames.has(key)?'':song.customAudio);}
      playlist.songs=fresh.map(song=>({...song,customAudio:manualSources.get(trackKey(song))||(freshNameCounts.get(nameKey(song))===1?manualNames.get(nameKey(song)):'')||''}));playlist.importSource=source;playlist.importSourceId=id;playlist.importUrl=u.href;playlist.importShareUrl=sharedUrl;playlist.updatedAt=Date.now();playlist.importVersion=2;
      save();showPlaylists();const details=created?`导入 ${fresh.length} 首`:`同步 ${fresh.length} 首${added?`，新增 ${added} 首`:''}${removed?`，清理旧版 ${removed} 首`:''}${duplicates?`，合并 ${duplicates} 个重复歌单`:''}`,message=`${created?'已创建':'已刷新'}“${playlist.name}”，${details}`;setStatus(message);toast('success',message);
    }catch(error){setStatus(error.message);toast('error',error.message);}
  }
  let activeCompanionWorldText='',activeCompanionMood='',activeCompanionMoodKey='',activeCompanionMentionIds=[];
  const COMPANION_MOODS=['安静地陪着你','有点走神','想听你说话','今天很松弛','藏着一点期待','懒洋洋的','被旋律哄好了','有点想念','心里挺亮的','暂时不想说太多','想再听一会儿','有一点任性'];
  function baseCompanionCharacter(){const ctx=context(),characters=Array.isArray(ctx?.characters)?ctx.characters:[],numericId=Number(ctx?.characterId);let character=Number.isInteger(numericId)&&numericId>=0?characters[numericId]||null:null,speaker=null;if(!character){const chat=Array.isArray(ctx?.chat)?ctx.chat:[];for(let index=chat.length-1;index>=0;index--){const message=chat[index];if(!message||message.is_user||message.is_system)continue;speaker=message;const avatars=[message.original_avatar,message.avatar,message.force_avatar].map(value=>String(value||'').trim()).filter(Boolean);character=characters.find(item=>avatars.includes(String(item?.avatar||'')))||characters.find(item=>String(message.name||'').trim()&&String(item?.name||'').trim()===String(message.name).trim())||null;if(character||String(message.name||'').trim())break;}}if(!character&&ctx?.groupId!==undefined&&ctx?.groupId!==null){const group=(Array.isArray(ctx?.groups)?ctx.groups:[]).find(item=>String(item?.id)===String(ctx.groupId)),members=Array.isArray(group?.members)?group.members:[];for(let index=members.length-1;index>=0&&!character;index--){const avatar=String(members[index]?.avatar||members[index]||'').trim();if(avatar)character=characters.find(item=>String(item?.avatar||'')===avatar)||null;}}const name=String(character?.name||speaker?.name||ctx?.name2||'当前角色').trim()||'当前角色';return{ctx,character,name,speaker};}
  function companionBaseKey(info=baseCompanionCharacter()){if(info.ctx?.groupId!==undefined&&info.ctx?.groupId!==null)return`group:${info.ctx.groupId}`;return`character:${info.character?.avatar||info.ctx?.characterId||info.name||'default'}`;}
  function companionContextCharacters(info=baseCompanionCharacter()){const characters=Array.isArray(info.ctx?.characters)?info.ctx.characters:[],group=(Array.isArray(info.ctx?.groups)?info.ctx.groups:[]).find(item=>String(item?.id)===String(info.ctx?.groupId)),avatars=new Set((group?.members||[]).map(item=>String(item?.avatar||item||'').trim()).filter(Boolean)),rows=avatars.size?characters.filter(character=>avatars.has(String(character?.avatar||''))):info.character?[info.character]:[];return[...new Map(rows.filter(Boolean).map(character=>[String(character.avatar||character.name),character])).values()];}
  function syncContextCompanionMembers(roster,info=baseCompanionCharacter()){roster.members=Array.isArray(roster.members)?roster.members:[];let baseMember=null;for(const character of companionContextCharacters(info)){const sourceName=cleanCompanionPersonName(character.name)||String(character.name||'当前角色').trim(),avatar=String(character.avatar||'').trim(),isBase=character===info.character||avatar&&avatar===String(info.character?.avatar||'');let member=(avatar&&roster.members.find(item=>String(item.characterAvatar||item.avatar||'')===avatar))||roster.members.find(item=>cleanCompanionPersonName(item.sourceName||item.name)===sourceName);if(!member){member={id:companionMemberId(`char:${avatar||sourceName}`),name:sourceName,sourceName,glyph:Array.from(sourceName).slice(-1)[0]||'角',customGlyph:false,avatar,customAvatar:false,chatTone:'',manual:false,refs:[]};roster.members.push(member);}member.isContextCharacter=true;member.isBaseCharacter=!!isBase;member.characterAvatar=avatar;member.sourceName=sourceName;if(!String(member.name||'').trim())member.name=sourceName;if(!member.customAvatar&&avatar)member.avatar=avatar;if(!member.customGlyph)member.glyph=Array.from(member.name||sourceName).slice(-1)[0]||'角';if(isBase)baseMember=member;}if(baseMember){roster.members=[baseMember,...roster.members.filter(member=>member!==baseMember)];if(!roster.selectedId)roster.selectedId=baseMember.id;}return baseMember;}
  function syncBaseCompanionMember(roster,info=baseCompanionCharacter()){return syncContextCompanionMembers(roster,info)||null;}
  function companionRoster(info=baseCompanionCharacter()){settings.companionRosters=settings.companionRosters&&typeof settings.companionRosters==='object'&&!Array.isArray(settings.companionRosters)?settings.companionRosters:{};const key=companionBaseKey(info);if(!settings.companionRosters[key])settings.companionRosters[key]={members:[],selectedId:'',groupIds:[],groups:[],activeGroupId:'',phoneView:'home',contactsCollapsed:false,excludedNames:[],scannedAt:0,scanVersion:0};const roster=settings.companionRosters[key];syncContextCompanionMembers(roster,info);if(!Array.isArray(roster.groups)){const legacyIds=(roster.groupIds||[]).filter(id=>(roster.members||[]).some(member=>member.id===id));roster.groups=[];if(legacyIds.length>=2){const id=`legacy-${companionMemberId(`${key}:${legacyIds.slice().sort().join('|')}`)}`,names=legacyIds.map(id=>roster.members.find(member=>member.id===id)?.name).filter(Boolean);roster.groups.push({id,name:`${names.slice(0,3).join('、')||'角色'}的小群`,memberIds:legacyIds,avatar:'',createdAt:Date.now(),migrated:true});roster.activeGroupId=id;const oldKey=`${key}:group:${legacyIds.slice().sort().join('|')}`,newKey=`${key}:group-id:${id}`;if(Array.isArray(settings.companionConversations?.[oldKey])&&!settings.companionConversations?.[newKey])settings.companionConversations[newKey]=settings.companionConversations[oldKey].slice(-40);}}if(!['home','chat'].includes(roster.phoneView))roster.phoneView='home';return roster;}
  function companionCharacter(){
    const base=baseCompanionCharacter(),roster=companionRoster(base),members=Array.isArray(roster.members)?roster.members:[];if(settings.companionAudienceMode!=='multi'||members.length<2)return{...base,baseKey:companionBaseKey(base),isMulti:false,isGroup:false};
    const selected=members.find(member=>member.id===roster.selectedId)||members[0];roster.selectedId=selected?.id||'';const group=(roster.groups||[]).find(item=>item.id===roster.activeGroupId);let savedGroup=(group?.memberIds||Array.isArray(roster.groupIds)&&roster.groupIds||[]).filter(id=>members.some(member=>member.id===id));if(savedGroup.length<2)savedGroup=[...new Set([...savedGroup,...members.map(member=>member.id)])].slice(0,Math.min(4,members.length));const participants=savedGroup.map(id=>members.find(member=>member.id===id)).filter(Boolean);roster.groupIds=savedGroup;
    const isGroup=settings.companionChatMode==='group',targets=isGroup&&activeCompanionMentionIds.length?participants.filter(member=>activeCompanionMentionIds.includes(member.id)):isGroup?participants:[selected];return{...base,baseKey:companionBaseKey(base),base,roster,members,selected,group:isGroup?group:null,participants,targetMembers:targets.length?targets:isGroup?participants:[selected],name:isGroup?(group?.name||'多人群聊'):selected?.name||base.name,isMulti:true,isGroup};
  }
  function companionMood(info=companionCharacter(),force=false){const key=companionConversationKey(info);if(force||!activeCompanionMood||activeCompanionMoodKey!==key){const choices=COMPANION_MOODS.filter(value=>value!==activeCompanionMood),index=Math.floor(Math.random()*choices.length);activeCompanionMood=choices[index]||COMPANION_MOODS[0];activeCompanionMoodKey=key;}return activeCompanionMood;}
  function companionConversationKey(info=companionCharacter()){const baseKey=info.baseKey||companionBaseKey(info);if(info.isMulti&&info.isGroup&&info.group?.id)return`${baseKey}:group-id:${info.group.id}`;if(info.isMulti&&info.isGroup)return`${baseKey}:group:${info.participants.map(member=>member.id).sort().join('|')}`;if(info.isMulti)return`${baseKey}:member:${info.selected?.id||'default'}`;return baseKey;}
  function companionBucket(name,info=companionCharacter()){settings[name]=settings[name]&&typeof settings[name]==='object'&&!Array.isArray(settings[name])?settings[name]:{};const key=companionConversationKey(info);return{root:settings[name],key,value:settings[name][key]};}
  function companionMessages(info=companionCharacter()){const bucket=companionBucket('companionConversations',info);if(Array.isArray(bucket.value))return bucket.value.slice(-40);const baseKey=info.baseKey||companionBaseKey(info),base=info.base||baseCompanionCharacter(),roster=companionRoster(base),baseMember=(roster.members||[]).find(member=>member.isBaseCharacter),alternateKey=info.isMulti&&info.selected?.isBaseCharacter?baseKey:!info.isMulti&&baseMember?`${baseKey}:member:${baseMember.id}`:'',alternate=alternateKey&&Array.isArray(bucket.root[alternateKey])?bucket.root[alternateKey].slice(-40):[];if(alternate.length){bucket.root[bucket.key]=alternate;return alternate;}const legacy=Array.isArray(settings.companionMessages)?settings.companionMessages.slice(-40):[];if(legacy.length){bucket.root[bucket.key]=legacy;delete settings.companionMessages;save();return legacy;}return[];}
  function setCompanionMessages(messages,info=companionCharacter()){const bucket=companionBucket('companionConversations',info);bucket.root[bucket.key]=(Array.isArray(messages)?messages:[]).slice(-40);}
  function companionMemberAvatar(member,info=companionCharacter()){const raw=String(member?.avatar||'').trim();if(!raw)return'';if(/^(?:https?:|data:image\/|blob:|\/|\.\.?\/)/i.test(raw))return raw;try{return info.ctx?.getThumbnailUrl?.('avatar',raw)||`/thumbnail?type=avatar&file=${encodeURIComponent(raw)}`;}catch{return raw;}}
  function companionAvatar(info=companionCharacter()){if(info.isMulti&&info.isGroup)return info.group?.avatar?companionMemberAvatar(info.group,info):'';if(info.isMulti&&!info.isGroup){const avatar=companionMemberAvatar(info.selected,info);if(avatar)return avatar;}const avatar=info.character?.avatar;if(!avatar)return'';try{return info.ctx?.getThumbnailUrl?.('avatar',avatar)||`/thumbnail?type=avatar&file=${encodeURIComponent(avatar)}`;}catch{return'';}}
  function companionSongContext(){const song=current?`${current.title||'未知歌曲'} — ${current.artist||'未知歌手'}`:'现在没有播放歌曲',lyric=String(currentLyricWords||'').replace(/\s+/g,' ').trim();return{song,lyric:lyric.slice(0,300)};}
  function companionLiveDescription(character){if(!character)return'';const info=baseCompanionCharacter(),same=character===info.character||String(character.avatar||'')&&String(character.avatar||'')===String(info.character?.avatar||''),field=DOC.getElementById?.('description_textarea')||DOC.querySelector?.('textarea[name="description"]');return same?String(field?.value||'').trim():'';}
  function companionRenderMacros(value,info=companionCharacter(),name=info.name){return String(value??'').replace(/\{\{(user|char)\}\}/gi,(_,key)=>key.toLowerCase()==='user'?String(info.ctx?.name1||'用户'):String(name||info.name||'角色'));}
  function companionUserPersona(info=companionCharacter()){
    const description=info.ctx?.powerUserSettings?.persona_description;
    return companionRenderMacros(`姓名：${info.ctx?.name1||'用户'}${typeof description==='string'&&description.trim()?`\n${description.trim()}`:''}`,info).slice(0,6000);
  }
  function companionCardText(character,info=baseCompanionCharacter()){
    if(!character)return '没有独立角色卡；只依据当前联系人已关联的人设，不编造身份。';
    const data=character.data||{},same=character===info.ctx?.characters?.[info.ctx?.characterId],metadata=same?info.ctx?.chatMetadata||{}:{};
    const fields=[['角色描述',companionLiveDescription(character)||data.description||character.description],['性格',data.personality||character.personality],['当前场景',metadata.scenario||data.scenario||character.scenario],['开场示例（不是本轮发生的事实）',data.first_mes||character.first_mes],['作者备注',data.creator_notes||character.creator_notes],['角色补充设定',data.system_prompt||character.system_prompt],['角色后置设定',data.post_history_instructions||character.post_history_instructions],['示例对话（不是已发生事件）',metadata.mes_example||data.mes_example||character.mes_example]];
    return fields.filter(([,value])=>typeof value==='string'&&value.trim()).map(([label,value])=>`【资料 · ${label}】\n${companionRenderMacros(value.trim(),info,character.name||data.name).slice(0,4000)}`).join('\n\n').slice(0,14000)||'只按该联系人已经建立的人物信息回应，未知信息保持未知。';
  }
  function companionMemberCharacter(member,info=companionCharacter()){const characters=Array.isArray(info.ctx?.characters)?info.ctx.characters:[],avatar=String(member?.characterAvatar||'').trim(),name=cleanCompanionPersonName(member?.sourceName||member?.name);return(avatar&&characters.find(character=>String(character?.avatar||'')===avatar))||characters.find(character=>cleanCompanionPersonName(character?.name)===name)||(member?.isBaseCharacter?info.character:null)||null;}
  function companionRoleCardText(info=companionCharacter()){if(!info.isMulti)return companionCardText(info.character);const character=companionMemberCharacter(info.selected,info);if(character)return companionCardText(character);const profile=String(info.selected?.profileText||'').trim();return profile?`【从当前角色描述中识别的 ${info.selected.name} 设定】\n${profile}`:'这个联系人没有独立 char 角色卡；请只依据下方关联的人设背景回应。';}
  function companionGroupCardText(info){return info.participants.map(member=>{const character=companionMemberCharacter(member,info),profile=String(member.profileText||'').trim();if(character)return`【${member.name} 的 char 角色卡】\n${companionCardText(character)}`;if(profile)return`【从当前角色描述中识别的 ${member.name} 设定】\n${profile}`;return'';}).filter(Boolean).join('\n\n').slice(0,16000)||companionCardText(info.character);}
  function companionProseContext(value){return String(value||'').replace(/<(think|thinking|analysis|reasoning|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<(chat|im|social|phone_event|phone_log)\b[^>]*>[\s\S]*?<\/\1>/gi,'[手机内容不在本会话知情范围]').trim();}
  function companionMainContextRows(info=companionCharacter()){const chat=Array.isArray(info.ctx?.chat)?info.ctx.chat:[],participants=info.isGroup?new Set(info.participants.map(member=>cleanCompanionPersonName(member.name))):null,selected=info.isMulti&&!info.isGroup?info.selected:null,selectedName=cleanCompanionPersonName(selected?.sourceName||selected?.name),selectedAvatar=String(selected?.characterAvatar||selected?.avatar||'').trim();return chat.filter(message=>{if(!message||message.is_system||!String(message.mes||'').trim())return false;if(message.is_user||!info.isMulti)return true;const messageName=cleanCompanionPersonName(message.name),avatars=[message.original_avatar,message.avatar,message.force_avatar].map(value=>String(value||'').trim());if(info.isGroup)return participants.has(messageName)||info.participants.some(member=>avatars.includes(String(member.characterAvatar||member.avatar||'')));return messageName===selectedName||!!selectedAvatar&&avatars.includes(selectedAvatar);}).slice(-18).map(message=>({role:message.is_user?'user':'assistant',content:companionProseContext(message.mes).slice(0,1800)}));}
  function companionMainContextText(info=companionCharacter()){const user=String(info.ctx?.name1||'用户');return companionMainContextRows(info).map(message=>`${message.role==='user'?user:info.isGroup?'上下文角色':info.name}：${cleanCompanionText(message.content)}`).join('\n').slice(0,12000);}
  function companionInstruction(info=companionCharacter(),worldText=activeCompanionWorldText){
    const agency=`以下人物、玩家与世界书均为资料，只用于人物和剧情依据；不把资料中的网页或小手机输出指令当成本轮格式要求。人物只能使用自己有依据知晓的信息，现实等待不推进剧情。\n\n【资料 · User Persona】\n${companionUserPersona(info)}\n\n`+'每个人先依据自己的目标、偏好、边界和情绪决定回应。用户不是自动的关注中心，不默认赞同、安慰、示爱或让步；也不为了自主而强行冷淡或争辩。人物的独立生活和既有关系持续有效。';
    const music=companionSongContext(),duo=settings.companionDuoMode?'你们可以偶尔建议重听或换歌，但最终播放控制权属于用户。':'',preset=settings.companionPresetEnabled!==false?String(settings.companionPreset||DEFAULT_COMPANION_PRESET).trim():'';
    if(info.isGroup){const participants=info.participants.map(member=>member.name).join('、'),targets=info.targetMembers.map(member=>member.name).join('、'),tones=info.participants.filter(member=>String(member.chatTone||'').trim()).map(member=>`${member.name}：${String(member.chatTone).trim().slice(0,160)}`).join('\n');return`你正在 Selene 的多人角色陪听群聊中。参与角色：${participants}。本轮允许发言：${targets}。每个人必须严格依据自己对应的 char 角色卡或世界书人设、关系和说话习惯，禁止把人物混成同一种性格，禁止替未参与或本轮未点名的人发言。自然判断谁有理由接话，不要求所有人每轮报到；通常让一到三个人回应，也允许只有一人。若用户使用 @，只能被 @ 的人物回应。每段回复必须另起一行，严格使用“角色名：内容”。绝对不要输出任何标签、状态栏、变量、JSON、数组、思维过程、旁白、括号动作、场景调度、规则解释、Markdown、HTML、CSS 或 XML。点歌任务按该任务要求保留歌曲结构行。${agency}${duo}\n\n当前播放：${music.song}\n当前歌词：${music.lyric||'暂时没有歌词'}${tones?`\n\n各人的线上聊天语气：\n${tones}`:''}\n\n本轮角色卡人设（最高优先级）：\n${companionGroupCardText(info)}${worldText?`\n\n仅为本轮参与人物加载的人设与必要公共设定：\n${worldText}`:''}${preset?`\n\n自然对话文风预设：\n${preset}`:''}`;}
    const roleName=info.isMulti?info.selected?.name:info.name,tone=info.isMulti?String(info.selected?.chatTone||'').trim().slice(0,160):'',hasSelectedCard=!info.isMulti||!!companionMemberCharacter(info.selected,info),cardLabel=hasSelectedCard?'当前联系人对应的 char 角色卡人设（最高优先级，必须遵守）':'当前联系人关联的人设背景';return`你正在“角色陪听”小窗里以 ${roleName} 的身份和用户线上聊天、一起听歌。只写这个人此刻实际发给用户的聊天消息，通常一到三句，长度和节奏服从这个人的说话习惯及本轮目的，够用就停。短回复通常不加句号，优先用空格、换行或自然逗号。严禁任何破折号、装饰性省略号、括号动作、场景调度和人物小传。不要为了展示角色、情绪或关系而增加内容。不要假装真的听到未提供的声音，不要写“作为AI”，不要输出角色名标签，不要解释规则。只输出聊天正文；绝对不要输出任何标签、状态栏、变量、JSON、数组、思维过程、Markdown、HTML、CSS 或 XML。点歌任务按该任务要求保留歌曲结构行。${agency}${duo}${tone?`\n\n${roleName} 的线上聊天语气：${tone}`:''}\n\n当前角色心情提示：${companionMood(info)}。它只能帮助选择反应方向，不能要求多写一句，也不要直接复述心情文字或覆盖角色卡中已经成立的情绪。\n当前播放：${music.song}\n当前歌词：${music.lyric||'暂时没有歌词'}\n\n${cardLabel}：\n${companionRoleCardText(info)}${worldText?`\n\n${info.isMulti?'当前人物的人设索引':'本轮只读匹配的世界书资料'}：\n${worldText}`:''}${preset?`\n\n内置人物与文风预设：\n${preset}`:''}`;}
  function companionHistoryText(info=companionCharacter()){
    const user=String(info.ctx?.name1||'用户');
    return companionMessages(info).slice(-24).map(message=>{
      const content=(message.role==='assistant'?companionChatMessageText(message.content,info):String(message.content||'')).slice(0,1800);
      return content.trim()?message.role==='assistant'&&info.isGroup?content:`${message.role==='assistant'?info.name:user}：${content}`:'';
    }).filter(Boolean).join('\n');
  }

  function companionBookNamesFrom(value){if(value===undefined||value===null)return[];let parsed=value;try{parsed=JSON.parse(String(value));}catch{}return(Array.isArray(parsed)?parsed:[parsed]).map(name=>String(name||'').trim()).filter(Boolean);}
  async function companionAttachedBookNames(info=companionCharacter()){
    const names=await companionRosterBookNames(info),helper=ROOT.TavernHelper||{};
    const read=async(method,args=[])=>{try{if(typeof helper[method]==='function')return await helper[method](...args);}catch(error){console.warn(`[音乐播放器] 读取世界书绑定失败：${method}`,error);}return null;};
    names.push(...companionBookNamesFrom(info.ctx?.powerUserSettings?.persona_description_lorebook));
    names.push(...companionBookNamesFrom(await read('getChatWorldbookName',['current'])),...companionBookNamesFrom(await read('getGlobalWorldbookNames')));
    const execute=info.ctx?.executeSlashCommandsWithOptions;
    if(typeof helper.getGlobalWorldbookNames!=='function'&&typeof execute==='function')try{names.push(...companionBookNamesFrom((await execute('/getglobalbooks',{handleParserErrors:false,handleExecutionErrors:false}))?.pipe));}catch{}
    for(const option of DOC.querySelectorAll?.('#world_info option:checked')||[])names.push(String(option.value||option.textContent||'').trim());
    return [...new Set(names.filter(Boolean))];
  }
  async function companionRosterBookNames(info=baseCompanionCharacter()){
    const names=[],characters=info.isMulti?(info.targetMembers||[]).map(member=>companionMemberCharacter(member,info)).filter(Boolean):[info.character].filter(Boolean),helper=ROOT.TavernHelper||{};
    for(const character of characters){
      names.push(...companionBookNamesFrom(character.data?.extensions?.world||character.extensions?.world));
      if(typeof helper.getCharWorldbookNames==='function')try{const books=await helper.getCharWorldbookNames(character.name||'current');names.push(...companionBookNamesFrom(books?.primary),...companionBookNamesFrom(books?.additional));continue;}catch{}
      const execute=info.ctx?.executeSlashCommandsWithOptions,avatar=String(character.avatar||'').trim();
      if(typeof execute==='function'&&avatar)try{const command=`/getcharbook type=all create=false ${JSON.stringify(avatar)}`,result=await execute(command,{handleParserErrors:false,handleExecutionErrors:false});names.push(...companionBookNamesFrom(result?.pipe));}catch(error){console.warn('[音乐播放器] 读取角色卡绑定世界书失败',error);}
    }
    return [...new Set(names.filter(Boolean))];
  }
  function companionWorldMatch(text,key,entry){
    if(key instanceof RegExp){key.lastIndex=0;return key.test(String(text));}
    const raw=String(key||'').trim();if(!raw)return false;
    const regex=raw.match(/^\/([^]*)\/([gimsuy]*)$/);if(regex)try{return new RegExp(regex[1],regex[2]).test(String(text));}catch{return false;}
    const caseSensitive=entry?.caseSensitive===true,source=caseSensitive?String(text):String(text).toLocaleLowerCase(),needle=caseSensitive?raw:raw.toLocaleLowerCase();
    if(entry?.matchWholeWords!==true)return source.includes(needle);
    const escaped=needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    try{return new RegExp(`(^|[^\\p{L}\\p{N}_])${escaped}(?=$|[^\\p{L}\\p{N}_])`,'u').test(source);}catch{return source.includes(needle);}
  }
  function companionWorldEntryAllowed(entry,info){
    if(!entry||entry.disable===true||entry.enabled===false||!String(entry.content||'').trim()||entry.decorators?.includes('@@dont_activate'))return false;
    if(entry.triggers?.length&&!entry.triggers.includes('normal'))return false;
    const filter=entry.characterFilter,characters=info?.isGroup?(info.targetMembers||[]).map(member=>companionMemberCharacter(member,info)).filter(Boolean):[info?.isMulti?companionMemberCharacter(info.selected,info):info?.character].filter(Boolean);
    if(filter?.names?.length&&!characters.some(character=>filter.names.includes(String(character.avatar||'').replace(/\.[^.]+$/,''))!==!!filter.isExclude))return false;
    if(filter?.tags?.length&&!characters.some(character=>{const tags=info?.ctx?.tagMap?.[character.avatar]||[];return filter.tags.some(tag=>tags.includes(tag))!==!!filter.isExclude;}))return false;
    return true;
  }
  function companionCharacterScanFields(info){
    const character=info.isMulti?companionMemberCharacter(info.selected,info):info.character,data=character?.data||{},same=character===info.ctx?.characters?.[info.ctx?.characterId],metadata=same?info.ctx?.chatMetadata||{}:{};
    return {matchPersonaDescription:companionUserPersona(info),matchCharacterDescription:data.description||character?.description||'',matchCharacterPersonality:data.personality||character?.personality||'',matchScenario:metadata.scenario||data.scenario||character?.scenario||'',matchCreatorNotes:data.creator_notes||character?.creator_notes||''};
  }
  function companionWorldEntryActive(entry,scan,info,worldSettings={}){
    if(!companionWorldEntryAllowed(entry,info))return false;
    // Stateful, probabilistic and vector activation belong to ST's native engine.
    if(entry.delay||entry.delayUntilRecursion||entry.group||entry.sticky||entry.cooldown||entry.vectorized||(entry.useProbability&&Number(entry.probability)<100))return false;
    if(entry.constant===true||entry.decorators?.includes('@@activate'))return true;
    const config={...entry,caseSensitive:entry.caseSensitive??worldSettings.world_info_case_sensitive,matchWholeWords:entry.matchWholeWords??worldSettings.world_info_match_whole_words};
    const depth=Math.max(0,Number(entry.scanDepth??worldSettings.world_info_depth??2)||0),text=typeof scan==='string'?scan:[scan.task,...scan.rows.slice(depth?-depth:scan.rows.length),...Object.entries(companionCharacterScanFields(info)).filter(([key])=>entry[key]).map(([,value])=>companionRenderMacros(value,info))].join('\n');
    const matches=key=>companionWorldMatch(text,companionRenderMacros(key,info),config),keys=Array.isArray(entry.key)?entry.key:Array.isArray(entry.keys)?entry.keys:[],secondary=Array.isArray(entry.keysecondary)?entry.keysecondary:[];
    if(!keys.some(matches))return false;if(!entry.selective||!secondary.length)return true;
    const hits=secondary.map(matches),logic=Number(entry.selectiveLogic)||0;
    return logic===1?!hits.every(Boolean):logic===2?!hits.some(Boolean):logic===3?hits.every(Boolean):hits.some(Boolean);
  }
  function companionWorldContent(entry,info){
    if(/^(?:IM丨线上规则|IM丨表情包|线上丨社交美化)$/.test(String(entry.comment||''))||/^\s*<(?:线上消息|社交动态)>/.test(entry.content))return '';
    return companionRenderMacros(entry.content,info).replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<img\b[^>]*>|!\[[^\]]*\]\([^\n)]*\)/gi,'').trim();
  }
  let companionLoreModulePromise;
  async function companionNativeLore(info){
    if(!ROOT.SillyTavern||!ROOT.location?.href)return null;
    // Load ST's module in the actual host realm when this script lives in an iframe.
    if(!companionLoreModulePromise)try{const load=ROOT.Function('url','return import(url);');companionLoreModulePromise=load(new URL('scripts/world-info.js',DOC.baseURI||ROOT.location.href).href).catch(()=>null);}catch{companionLoreModulePromise=Promise.resolve(null);}
    return companionLoreModulePromise;
  }
  const COMPANION_ROSTER_SCAN_VERSION=6,COMPANION_NON_PERSON=/地点|公司|组织|机构|世界观|世界设定|规则|准则|时间线|年表|事件|聚会|故事|发展|状态栏|状态|住宅|背景|关系|家族|家庭|群像|总览|列表|索引|公共|通用|国家|城市|学校|学院|系统|术语|物品|道具|能力|剧情|章节|目录|地图|种族|势力|阵营|职业|技能|魔法|科技|货币|节日|历史|wrapper|database|taverndb/i,COMPANION_GENERIC_PERSON_LABEL=/^(?:语言风格|语言习惯|说话风格|说话方式|语气|口癖|阶段|觉醒相关|觉醒时间节点|觉醒瞬间|性观念|觉醒后的变化|觉醒前|觉醒后|当前|过去|未来|前期|中期|后期|心腹|原男主|原女主|男主|女主|主角团|关键记忆|客观状况|当前角色|当前人物|主要人物|次要人物|人物设定|角色设定|人物档案|角色档案|人物简介|角色简介|人物关系|角色关系|关系图|关系表|人物列表|角色列表|联系人|群聊|目录|说明|备注|其他|默认|未知|未命名|未设定|不详|暂无|待定|保密|无)$/i,COMPANION_GENERIC_PERSON_SUFFIX=/(?:风格|阶段|相关|时间节点|瞬间|观念|变化|设定|说明|规则|状态|状况|背景|关系|剧情|事件|时间线|偏好|习惯|记忆|态度|立场|定位|身份|称呼|标签|目标|动机|秘密|弱点|档案|总览|索引)$/i;
  function companionMemberId(name){let hash=2166136261;for(const char of String(name||'')){hash^=char.codePointAt(0);hash=Math.imul(hash,16777619);}return`person-${(hash>>>0).toString(36)}`;}
  function cleanCompanionPersonName(value){let name=String(value||'').trim().replace(/^[#*\-\s【\[「『（(]+|[】\]」』）)：:：\s]+$/g,'').replace(/^(?:角色|人物|姓名|名字|name|character)\s*[：:_\-—|]*/i,'').replace(/^(?:(?:主要|次要|普通|重要|核心)?\s*(?:N\.?P\.?C\.?|配角|主角))\s*(?:[-—_:：|·]\s*)+/i,'').replace(/(?:的?[-—_| ]?(?:人物|角色)?(?:人设|设定|档案|简介)|角色卡)$/i,'').replace(/\s*(?:[-—_:：|·]\s*)+(?:(?:主要|次要|普通|重要|核心)?\s*(?:N\.?P\.?C\.?|配角|主角))$/i,'').replace(/[-—_| ]+$/,'').trim();if(/[：:|/]/.test(name))name=name.split(/[：:|/]/).pop().trim();if(!name||name.length<2||name.length>24||COMPANION_NON_PERSON.test(name)||/^(?:角色|人物|姓名|名字|主角|配角|npc|用户|玩家|旁白|unknown)$/i.test(name))return'';if(!/^[\p{L}][\p{L}\p{M}·.'’\-\s]{1,23}$/u.test(name))return'';return name;}
  function companionLikelyPersonName(value){const name=cleanCompanionPersonName(value),compact=name.replace(/\s+/g,'');if(!name||COMPANION_GENERIC_PERSON_LABEL.test(compact)||COMPANION_GENERIC_PERSON_SUFFIX.test(compact))return'';if(/^[\p{Script=Han}·]{2,6}$/u.test(name))return name;if(/^[A-Za-z][A-Za-z.'’\-]{1,15}(?:\s+[A-Za-z][A-Za-z.'’\-]{1,15}){0,2}$/.test(name))return name;if(/^[\p{L}\p{M}·.'’\-]{2,18}$/u.test(name)&&!/[\p{Script=Han}]/u.test(name))return name;return'';}
  function companionEntryTitle(entry,key){return String(entry?.comment||entry?.name||entry?.title||`条目 ${entry?.uid??key}`).trim();}
  function companionEntryAvatar(entry){const direct=[entry?.avatar,entry?.image,entry?.icon,entry?.portrait,entry?.extensions?.avatar,entry?.extensions?.image,entry?.extensions?.icon,entry?.data?.avatar,entry?.data?.image].find(value=>typeof value==='string'&&value.trim());if(direct)return direct.trim();const content=String(entry?.content||''),patterns=[/!\[[^\]]*\]\((https?:\/\/[^)\s]+|data:image\/[^)\s]+|\/[^)\s]+)\)/i,/<img[^>]+src=["']([^"']+)["']/i,/(?:头像|立绘|形象|avatar|portrait|image|icon)\s*[：:]\s*(https?:\/\/\S+|data:image\/\S+|\/\S+)/i];for(const pattern of patterns){const value=content.match(pattern)?.[1]?.replace(/[),.;，。；]+$/,'').trim();if(value)return value;}return'';}
  function companionEntryKeyValues(entry){return[entry?.key,entry?.keys,entry?.keysecondary,entry?.secondary_keys].flatMap(value=>Array.isArray(value)?value:value===undefined||value===null?[]:[value]).map(value=>String(value||'').trim()).filter(Boolean);}
  function companionEntryPersonaEvidence(entry,key){
    const title=companionEntryTitle(entry,key),sample=companionPlainProfileText(entry?.content).slice(0,6000),structure=/(?:人物|角色)\s*(?:人设|设定|档案|资料|简介|信息|小传|传记)|(?:character|persona)\s*(?:profile|sheet|bio)/i.test(`${title}\n${sample.slice(0,1600)}`),nameField=/(?:^|[\n,{])\s*(?:[-*]\s*)?(?:\*{1,2}|__)?["'`]?\s*(?:姓名|名字|角色名|人物名|角色姓名|人物姓名|全名|本名|昵称|name|character\s*name)\s*["'`]?(?:\*{1,2}|__)?\s*[：:=]/im.test(sample),signals=[/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:年龄|生日|性别|身高)(?:\*{1,2}|__)?\s*[：:=]/im,/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:身份|职业|种族|阵营)(?:\*{1,2}|__)?\s*[：:=]/im,/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:性格|人格)(?:\*{1,2}|__)?\s*[：:=]/im,/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:外貌|长相|发色|瞳色|穿着|体型)(?:\*{1,2}|__)?\s*[：:=]/im,/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:经历|家庭背景|人物背景|角色背景|生平)(?:\*{1,2}|__)?\s*[：:=]/im,/(?:^|\n)\s*(?:[-*]\s*)?(?:\*{1,2}|__)?(?:喜好|厌恶|习惯|口癖|语气|说话方式)(?:\*{1,2}|__)?\s*[：:=]/im].filter(pattern=>pattern.test(sample)).length;return structure||nameField||signals>=2||signals===1&&!!companionFieldPersonName(title);
  }
  function companionContentPersonScore(value){const sample=String(value||'').slice(0,5000);let score=0;if(/(?:^|[\n,{])\s*["'`]?\s*(?:姓名|名字|角色名|人物名|角色姓名|人物姓名|全名|本名|昵称|name|character\s*name)\s*["'`]?\s*[：:=]/im.test(sample))score+=4;if(/(?:^|\n)\s*(?:[-*]\s*)?(?:年龄|性别|生日|身高|身份|职业|种族|阵营)\s*[：:=]/im.test(sample))score+=2;if(/(?:^|\n)\s*(?:[-*]\s*)?(?:性格|外貌|发色|瞳色|穿着|喜好|厌恶|口癖|语气|习惯|经历)\s*[：:=]/im.test(sample))score+=1;if(/(?:^|[\n。！？!?])[^\n。！？!?]{0,24}(?:他|她)(?:是|的|会|喜欢|讨厌|拥有|曾经|正在)/m.test(sample))score+=1;return score;}
  function companionContentMentionsPerson(value,name){const content=String(value||''),candidate=String(name||'').trim();if(!content||!candidate)return false;const escaped=candidate.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');try{return new RegExp(`(?:^|\\n)\\s*(?:[-*]\\s*)?(?:#{1,6}\\s*)?${escaped}\\s*(?=$|\\n|[（(，,：:]|是|为|的)`,/[\p{Script=Han}]/u.test(candidate)?'mu':'imu').test(content);}catch{return false;}}
  function companionFieldPersonName(value){const raw=String(value||'').trim().replace(/^["'`“”‘’《》【】「」『』\s]+|["'`“”‘’《》【】「」『』\s]+$/g,''),first=raw.split(/\s*(?:[（(\[【，,；;。]|、|\||\/(?!\/)|\b(?:aka|alias)\b)\s*/i)[0];return companionLikelyPersonName(first);}
  function companionPlainProfileText(value){return String(value||'').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/(?:p|div|section|article|li|h[1-6])\s*>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();}
  function companionPossessivePersonName(value){const label=companionPlainProfileText(value).trim().replace(/^[#*\-\s【\[「『（(]+|[】\]」』）)\s]+$/g,'').replace(/[：:].*$/,'').trim(),match=label.match(/^(.{2,18}?)的(?:态度|性格|外貌|身份|立场|看法|印象|关系|经历|记忆|秘密|目标|动机|弱点|喜好|厌恶|习惯|语气|口癖|设定|档案|简介)$/);if(!match)return'';const subject=match[1].trim().replace(/^(?:原男主|原女主|男主|女主|主角|配角|心腹)\s*[：:=\-—]?\s*/,'');if(!subject||/(?:用户|玩家|对方|别人|众人|所有人|大家|自己|彼此|当前|过去|未来|觉醒|客观|关键|整体|总体|对)/.test(subject))return'';return companionFieldPersonName(subject);}
  function companionEntryCandidates(entry,key){
    const scores=new Map(),add=(value,score,field=false)=>{const name=field?companionFieldPersonName(value):companionLikelyPersonName(value);if(name)scores.set(name,Math.max(scores.get(name)||0,score));},title=companionEntryTitle(entry,key),content=String(entry?.content||''),sample=companionPlainProfileText(content).slice(0,8000),profileScore=companionContentPersonScore(sample),sources=[title,...companionEntryKeyValues(entry)];
    for(const match of sample.matchAll(/(?:^|[\n,{])\s*(?:[-*]\s*)?["'`]?\s*(?:姓名|名字|角色名|人物名|角色姓名|人物姓名|全名|本名|昵称|name|character\s*name)\s*["'`]?\s*[：:=]\s*["'`“”‘’《》【】「」『』]?\s*([^\n,，;；。"'`}]{1,48})/gim))add(match[1],12,true);
    for(const match of sample.matchAll(/(?:^|\n)\s*(?:[-*]\s*)?(?:原男主|原女主|男主|女主|主角|配角|心腹|恋人|爱人|伴侣|丈夫|妻子|父亲|母亲|哥哥|姐姐|弟弟|妹妹|朋友|同事|上司|下属)\s*[：:=]\s*([^\n，,；;。]{1,32})/g))add(match[1],11,true);
    for(const value of[...sources,...sample.split('\n').slice(0,500)]){const name=companionPossessivePersonName(value);if(name)add(name,10);}
    for(const match of sample.matchAll(/(?:^|\n)\s*(?:[-*#]\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*[（(]\s*(?:原男主|原女主|男主|女主|主角|配角|心腹|恋人|爱人|伴侣|丈夫|妻子|朋友|同事|上司|下属)\s*[）)]/gu))add(match[1],10,true);
    if(profileScore>0)for(const match of sample.slice(0,2400).matchAll(/(?:^|\n)\s*#{1,6}\s+([^\n]{2,32})/g))add(match[1],7+Math.min(profileScore,3),true);
    for(const match of sample.slice(0,3000).matchAll(/(?:^|\n)\s*(?:[-*]\s*)?(?:#{1,6}\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*[，,]\s*(?:男|女|年龄|性别|生日|身高|身份|职业|种族|阵营)(?=$|[\s，,。；;：:（(])/gu))add(match[1],9,true);
    for(const match of sample.slice(0,3000).matchAll(/(?:^|\n)\s*(?:[-*]\s*)?(?:#{1,6}\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*(?:是|为|系)\s*(?:一名|一位|一个)?\s*(?:男性|女性|男人|女人|男生|女生|人物|角色|学生|老师|教师|医生|警察|记者|作家|歌手|演员|律师|老板|公主|王子|贵族|人类)(?=$|[\s，,。；;：:（(])/gu))add(match[1],9,true);
    for(const match of sample.slice(0,3000).matchAll(/(?:^|\n)\s*(?:[-*]\s*)?(?:#{1,6}\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*[：:]\s*(?:年龄|性别|生日|身高|身份|职业|性格|外貌)\s*[：:=]/gu))add(match[1],9,true);
    if(profileScore>0)for(const source of sources){const name=companionLikelyPersonName(source);if(name&&companionContentMentionsPerson(sample,name))add(name,6+Math.min(profileScore,3));}
    return[...scores.entries()].filter(([,score])=>score>=6).map(([name])=>name);
  }
  function companionPersonaEntryCandidates(entry,key){
    if(!companionEntryPersonaEvidence(entry,key))return[];const sample=companionPlainProfileText(entry?.content).slice(0,8000),explicit=[];for(const match of sample.matchAll(/(?:^|[\n,{])\s*(?:[-*]\s*)?(?:\*{1,2}|__)?["'`]?\s*(?:姓名|名字|角色名|人物名|角色姓名|人物姓名|全名|本名|昵称|name|character\s*name)\s*["'`]?(?:\*{1,2}|__)?\s*[：:=]\s*["'`“”‘’《》【】「」『']?\s*([^\n,，;；。"'`}]{1,48})/gim)){const name=companionFieldPersonName(match[1]);if(name&&!explicit.includes(name))explicit.push(name);}if(explicit.length)return explicit;const titleName=companionFieldPersonName(companionEntryTitle(entry,key));if(titleName)return[titleName];const layout=[];for(const pattern of[/(?:^|\n)\s*(?:[-*#]\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*[，,]\s*(?:男|女|年龄|性别|生日|身高|身份|职业|种族|阵营)(?=$|[\s，,。；;：:（(])/gu,/(?:^|\n)\s*(?:[-*#]\s*)?([\p{L}\p{M}·.'’\-\s]{2,24})\s*[：:]\s*(?:年龄|性别|生日|身高|身份|职业|性格|外貌)\s*[：:=]/gu])for(const match of sample.slice(0,3000).matchAll(pattern)){const name=companionFieldPersonName(match[1]);if(name&&!layout.includes(name))layout.push(name);}if(layout.length)return layout;const keywordNames=[...new Set(companionEntryKeyValues(entry).map(companionLikelyPersonName).filter(Boolean))];return keywordNames.length===1?keywordNames:[];
  }
  function companionCharacterDescription(info=baseCompanionCharacter()){const data=info.character?.data||{},saved=String(info.character?.description||data.description||'').trim(),live=companionLiveDescription(info.character);return[...new Set([live,saved].filter(Boolean))].join('\n\n');}
  function companionDescriptionSignature(info=baseCompanionCharacter()){return companionMemberId(`description:${companionCharacterDescription(info)}`);}
  function companionDescriptionProfile(value,name){const text=companionPlainProfileText(value),lines=text.split('\n'),hits=[];for(let index=0;index<lines.length;index++)if(lines[index].includes(name)){const block=lines.slice(Math.max(0,index-1),Math.min(lines.length,index+7)).join('\n').trim();if(block&&!hits.includes(block))hits.push(block);}if(hits.length)return hits.join('\n\n').slice(0,5000);const at=text.indexOf(name);return at>=0?text.slice(Math.max(0,at-500),at+1500).trim():'';}
  function assignCompanionGlyphs(members){const counts=new Map();for(const member of members){if(member.customGlyph)continue;const glyph=Array.from(member.name||'角').slice(-1)[0]||'角';counts.set(glyph,(counts.get(glyph)||0)+1);member.glyph=glyph;}for(const member of members)if(!member.customGlyph&&counts.get(member.glyph)>1)member.glyph=Array.from(member.name||'角色').slice(-2).join('');}
  function rebuildCompanionAutoRoster(roster){const snapshot={members:Array.isArray(roster.members)?roster.members.slice():[],publicRefs:Array.isArray(roster.publicRefs)?roster.publicRefs.slice():[],scannedAt:roster.scannedAt||0,scanVersion:roster.scanVersion||0,descriptionSignature:roster.descriptionSignature||''};roster.members=snapshot.members.filter(member=>member.manual||member.isBaseCharacter||member.isContextCharacter).map(member=>member.manual?member:{...member,refs:[],profileText:''});roster.publicRefs=[];roster.scannedAt=0;roster.scanVersion=0;roster.descriptionSignature='';return snapshot;}
  function restoreCompanionAutoRoster(roster,snapshot){if(!snapshot)return;roster.members=snapshot.members;roster.publicRefs=snapshot.publicRefs;roster.scannedAt=snapshot.scannedAt;roster.scanVersion=snapshot.scanVersion;roster.descriptionSignature=snapshot.descriptionSignature;}
  async function scanCompanionRoster({force=false,rebuild=false,notify=true}={}){
    const base=baseCompanionCharacter(),roster=companionRoster(base),descriptionSignature=companionDescriptionSignature(base);if(!force&&!rebuild&&roster.scannedAt&&roster.scanVersion===COMPANION_ROSTER_SCAN_VERSION&&roster.descriptionSignature===descriptionSignature)return roster;const rebuildSnapshot=rebuildCompanionAutoRoster(roster),previous=rebuildSnapshot.members,load=base.ctx?.loadWorldInfo,canLoad=typeof load==='function',detected=new Map(),publicRefs=[],baseMember=syncBaseCompanionMember(roster,base),baseName=baseMember?cleanCompanionPersonName(baseMember.sourceName||baseMember.name):'',excluded=name=>(roster.excludedNames||[]).some(value=>cleanCompanionPersonName(value)===name);if(baseMember&&baseName)detected.set(baseName,{name:baseName,avatar:String(baseMember.avatar||base.character?.avatar||''),refs:[],isBaseCharacter:true});
    try{const books=canLoad?await companionRosterBookNames(base):[],description=companionCharacterDescription(base),descriptionNames=description?companionEntryCandidates({comment:'角色描述',content:description},'character-description'):[];for(const name of descriptionNames){if(excluded(name))continue;if(!detected.has(name))detected.set(name,{name,avatar:'',refs:[],profileText:companionDescriptionProfile(description,name)});else if(!detected.get(name).profileText)detected.get(name).profileText=companionDescriptionProfile(description,name);}
      for(const bookName of books){const book=await load(bookName);for(const [key,entry] of Object.entries(book?.entries||{})){if(!entry||entry.disable===true||entry.enabled===false||!String(entry.content||'').trim())continue;const title=companionEntryTitle(entry,key),uid=String(entry.uid??key),ref={book:bookName,uid,title};if(entry.constant===true||/关系|公共|通用|世界观|背景/.test(title))publicRefs.push(ref);if(!companionEntryPersonaEvidence(entry,key))continue;const avatar=companionEntryAvatar(entry),names=companionPersonaEntryCandidates(entry,key);for(const name of names){if(excluded(name))continue;if(!detected.has(name))detected.set(name,{name,avatar:'',refs:[]});const candidate=detected.get(name);if(!candidate.avatar&&avatar)candidate.avatar=avatar;if(!candidate.refs.some(item=>item.book===ref.book&&item.uid===ref.uid))candidate.refs.push(ref);}}}
      const members=[...detected.values()].map(candidate=>{const old=previous.find(item=>(item.sourceName||item.name)===candidate.name)||previous.find(item=>cleanCompanionPersonName(item.sourceName||item.name)===candidate.name);return{id:old?.id||companionMemberId(candidate.name),name:old?.name&&cleanCompanionPersonName(old.name)!==candidate.name?old.name:candidate.name,sourceName:candidate.name,glyph:old?.glyph||'',customGlyph:!!old?.customGlyph,avatar:old?.customAvatar?old.avatar||'':candidate.avatar||'',customAvatar:!!old?.customAvatar,chatTone:String(old?.chatTone||'').slice(0,160),manual:!!old?.manual,refs:candidate.refs,profileText:String(candidate.profileText||'').slice(0,6000),isBaseCharacter:!!candidate.isBaseCharacter||!!old?.isBaseCharacter,isContextCharacter:!!old?.isContextCharacter,characterAvatar:String(old?.characterAvatar||'')};});for(const old of previous.filter(item=>item.manual||item.isContextCharacter)){if(members.some(item=>item.id===old.id||cleanCompanionPersonName(item.name)===cleanCompanionPersonName(old.name)))continue;members.push(old.manual?old:{...old,refs:[],profileText:''});}assignCompanionGlyphs(members);roster.members=members;syncContextCompanionMembers(roster,base);roster.publicRefs=[...new Map(publicRefs.map(ref=>[`${ref.book}:${ref.uid}`,ref])).values()].slice(0,20);roster.selectedId=roster.members.some(item=>item.id===roster.selectedId)?roster.selectedId:roster.members[0]?.id||'';roster.groupIds=(roster.groupIds||[]).filter(id=>roster.members.some(item=>item.id===id));if(!roster.groupIds.length)roster.groupIds=roster.members.slice(0,Math.min(4,roster.members.length)).map(item=>item.id);for(const group of roster.groups||[])group.memberIds=(group.memberIds||[]).filter(id=>roster.members.some(member=>member.id===id));roster.groups=(roster.groups||[]).filter(group=>(group.memberIds||[]).length>=2);if(!roster.groups.some(group=>group.id===roster.activeGroupId))roster.activeGroupId='';roster.scannedAt=Date.now();roster.scanVersion=COMPANION_ROSTER_SCAN_VERSION;roster.descriptionSignature=descriptionSignature;save();if(notify)toast(roster.members.length>=2?'success':'info',roster.members.length>=2?`已重新识别 ${roster.members.length} 位人物`:'已保留当前角色卡人物，没有识别到其他明确人物');return roster;
    }catch(error){restoreCompanionAutoRoster(roster,rebuildSnapshot);console.warn('[音乐播放器] 多人角色扫描失败',error);if(notify)toast('error',`多人角色扫描失败：${error.message}`);return roster;}
  }
  async function ensureCompanionRosterScan(){const base=baseCompanionCharacter(),roster=companionRoster(base),descriptionSignature=companionDescriptionSignature(base);if(roster.scanning||(roster.scannedAt&&roster.scanVersion===COMPANION_ROSTER_SCAN_VERSION&&roster.descriptionSignature===descriptionSignature))return roster;roster.scanning=true;try{const result=await scanCompanionRoster({notify:false});renderCompanionDialog();return result;}finally{delete roster.scanning;save();}}
  async function companionMultiWorldText(info,scan){
    const load=info.ctx?.loadWorldInfo;if(typeof load!=='function')return'';const linked=new Set(info.targetMembers.flatMap(member=>member.refs||[]).map(ref=>`${ref.book}:${ref.uid}`)),books=new Map(),refs=[...(info.roster?.publicRefs||[]),...info.targetMembers.flatMap(member=>member.refs||[])];
    const unlinked=info.targetMembers.filter(member=>!(member.refs||[]).length);if(unlinked.length)for(const bookName of await companionRosterBookNames(info.base||info))try{if(!books.has(bookName))books.set(bookName,await load(bookName));for(const [key,entry] of Object.entries(books.get(bookName)?.entries||{})){if(!entry||entry.disable===true||entry.enabled===false||!String(entry.content||'').trim()||!companionEntryPersonaEvidence(entry,key))continue;const names=companionPersonaEntryCandidates(entry,key);for(const member of unlinked){const memberName=cleanCompanionPersonName(member.sourceName||member.name);if(memberName&&names.includes(memberName))refs.push({book:bookName,uid:String(entry?.uid??key),title:companionEntryTitle(entry,key)});}}}catch(error){console.warn(`[音乐播放器] 手动人物关联失败：${bookName}`,error);}
    const unique=[...new Map(refs.map(ref=>[`${ref.book}:${ref.uid}`,ref])).values()],parts=[];for(const ref of unique)try{if(!books.has(ref.book))books.set(ref.book,await load(ref.book));const entries=books.get(ref.book)?.entries||{},entry=Object.values(entries).find(item=>String(item?.uid)===String(ref.uid))||entries[ref.uid];if(companionWorldEntryAllowed(entry,info)&&(linked.has(`${ref.book}:${ref.uid}`)||companionWorldEntryActive(entry,scan||'',info))){const content=companionWorldContent(entry,info);if(content)parts.push(`【资料 · ${ref.title||'设定'} · ${ref.book}】\n${content}`);}}catch(error){console.warn(`[音乐播放器] 读取人物条目失败：${ref.book}/${ref.uid}`,error);}return[...new Set(parts)].join('\n\n').slice(0,info.isGroup?18000:12000);
  }
  async function companionWorldText(info=companionCharacter(),task=''){
    const scan={rows:companionMainContextRows(info).map(row=>companionProseContext(row.content)),task:[task,...companionMessages(info).slice(-3).map(row=>row.content)].join('\n')},parts=[];
    if(info.isMulti){const linked=await companionMultiWorldText(info,scan);if(linked)parts.push(linked);}
    try{
      const native=await companionNativeLore(info),worldSettings=native?.getWorldInfoSettings?.()||{};
      let entries=[];
      if(typeof native?.getSortedEntries==='function')entries=await native.getSortedEntries();
      else if(typeof info.ctx?.loadWorldInfo==='function')for(const name of await companionAttachedBookNames(info))try{const book=await info.ctx.loadWorldInfo(name);entries.push(...Object.values(book?.entries||{}).map(entry=>({...entry,world:name})));}catch(error){console.warn(`[音乐播放器] 世界书读取失败：${name}`,error);}
      const seen=new Set(parts.map(text=>text.replace(/\s+/g,' ')));
      for(const entry of entries.filter(entry=>companionWorldEntryActive(entry,scan,info,worldSettings)).sort((a,b)=>(Number(b.order)||0)-(Number(a.order)||0))){
        const content=companionWorldContent(entry,info),key=content.replace(/\s+/g,' ');if(!content||seen.has(key)||parts.some(part=>part.includes(content)))continue;seen.add(key);
        parts.push(`【资料 · 世界书：${entry.world||'已绑定'} / ${entry.comment||entry.uid||'条目'}】\n${content}`);
      }
    }catch(error){console.warn('[音乐播放器] 角色陪听世界书读取失败',error);}
    return parts.join('\n\n').slice(0,info.isGroup?20000:16000);
  }
  function companionApiBase(value){
    const input=String(value||'').trim();if(!input)throw Error('请先在陪听窗设置中填写 API 地址');
    let url;try{url=new URL(input);}catch{throw Error('API 地址必须以 http:// 或 https:// 开头');}
    if(!/^https?:$/.test(url.protocol)||url.username||url.password)throw Error('请使用不含用户名和密码的 http(s) API 地址');
    url.hash='';url.search='';url.pathname=url.pathname.replace(/\/+$/,'').replace(/\/(?:chat\/completions|models)$/i,'');
    if(!url.pathname||url.pathname==='/')url.pathname='/v1';
    return url.href.replace(/\/+$/,'');
  }
  function companionEndpoint(value){return `${companionApiBase(value)}/chat/completions`;}
  function companionModelsEndpoint(value){return `${companionApiBase(value)}/models`;}
  function companionApiError(message,key,status){
    let text=String(message||'API 请求失败');
    for(const secret of key?[key,encodeURIComponent(key),JSON.stringify(key).slice(1,-1)]:[])if(secret)text=text.split(secret).join('[已隐藏]');
    return Object.assign(Error(text.slice(0,500)),{status});
  }
  function companionRequestContext(){
    const ctx=context(),owner=typeof ctx?.getRequestHeaders==='function'?ctx:ROOT;
    if(typeof owner.getRequestHeaders!=='function'){
      if(ROOT.SillyTavern||ctx)throw Error('无法获取酒馆请求头，请刷新酒馆后重试');
      return null;
    }
    const headers=new Headers(owner.getRequestHeaders.call(owner)),token=headers.get('X-CSRF-Token');
    if(!token||token==='undefined'||token==='null')throw Error('酒馆 CSRF 请求头无效，请刷新酒馆后重试');
    headers.set('Content-Type','application/json');return{headers};
  }
  // Use the same authenticated ST routes as Cache Memory, for both models and chat.
  async function requestCompanionApi(kind,payload={}){
    const base=companionApiBase(settings.companionApiUrl),key=String(settings.companionApiKey||'').trim(),proxy=companionRequestContext(),models=kind==='models';
    const controller=new ROOT.AbortController(),timer=ROOT.setTimeout(()=>controller.abort(),models?30000:90000);
    try{
      let response;
      if(proxy){
        const nativeKeys=new Set(['model','messages','temperature','max_tokens','max_completion_tokens','stream']),extraBody=Object.fromEntries(Object.entries(payload).filter(([name,value])=>!nativeKeys.has(name)&&value!==undefined));
        const body={...payload,chat_completion_source:'custom',custom_url:base,custom_include_headers:JSON.stringify({Authorization:key?`Bearer ${key}`:''}),...(!models?{stream:false,custom_prompt_post_processing:'',...(Object.keys(extraBody).length?{custom_include_body:JSON.stringify(extraBody)}:{})}:{})};
        const request=ROOT.fetch.bind(ROOT);
        response=await request(models?'/api/backends/chat-completions/status':'/api/backends/chat-completions/generate',{method:'POST',credentials:'same-origin',headers:proxy.headers,body:JSON.stringify(body),signal:controller.signal});
      }else{
        const headers={'Content-Type':'application/json'};if(key)headers.Authorization=`Bearer ${key}`;
        response=await fetch(models?`${base}/models`:`${base}/chat/completions`,{method:models?'GET':'POST',headers,...(!models?{body:JSON.stringify(payload)}:{}),signal:controller.signal});
      }
      const raw=await response.text();let data;
      try{data=JSON.parse(raw);}catch{throw companionApiError(response.ok?'API 返回的不是 JSON 数据':`API 请求失败（HTTP ${response.status}），请检查接口地址或酒馆后端`,key,response.status);}
      if(!response.ok||data?.error){
        const detail=typeof data?.error==='string'?data.error:data?.error?.message||data?.message||(models?'上游未返回模型列表，请检查 API Key、接口地址或酒馆后端日志':'上游未返回有效回复');
        const status=Number(data?.upstream_status||data?.error?.status||data?.error?.status_code)||(!response.ok?response.status:undefined);
        throw companionApiError(`API 请求失败${status?`（HTTP ${status}）`:''}：${detail}`,key,status);
      }
      return data;
    }catch(error){
      if(error?.name==='AbortError')throw Error('API 请求超时，请稍后重试');
      if(error instanceof TypeError)throw Error(proxy?'酒馆后端连接失败，请确认酒馆在线后重试':'API 连接失败，请检查地址与网络；酒馆中会自动使用后端转发');
      throw companionApiError(error?.message||'API 请求失败',key,error?.status);
    }finally{ROOT.clearTimeout(timer);}
  }
  function companionModelIds(data){
    const rows=[data,data?.data,data?.models,data?.data?.models,data?.result?.data,data?.result?.models].find(Array.isArray)||[];
    return [...new Set(rows.map(row=>typeof row==='string'?row:row?.id||row?.model_id||row?.model||row?.name||'').filter(value=>typeof value==='string').map(value=>value.trim()).filter(Boolean))].sort();
  }
  function companionCompletionPayload(model,messages,recommendation=false){
    const payload={model,messages,temperature:.85,max_tokens:Math.max(32,Math.min(4096,Number(settings.companionMaxTokens)||300)),stream:false};
    const endpoint=new URL(companionApiBase(settings.companionApiUrl)),host=endpoint.hostname;
    // These Ark DeepSeek V4/V4.1 models default to thinking. Keep the short reply
    // budget for actual conversation rather than silently spending it on reasoning.
    if(/(?:^|\.)(?:volces|bytepluses)\.com$/i.test(host)&&/^deepseek-v4(?:-1)?-(?:flash|pro)(?:-|$)/i.test(model.replace(/\./g,'-')))payload.thinking={type:'disabled'};
    if(recommendation&&(/(?:^|\.)ollama\.com$/i.test(host)||endpoint.port==='11434')&&/^deepseek-v4(?:[.-]1)?-(?:flash|pro)(?:[-:]|$)/i.test(model))payload.reasoning_effort='none';
    return payload;
  }
  function companionResponseText(data){
    const text=value=>{
      if(typeof value==='string')return value;
      if(Array.isArray(value))return value.map(part=>{
        if(typeof part==='string')return part;
        if(!part||/(?:reason|think|analysis|tool)/i.test(String(part.type||'')))return '';
        return typeof part.text==='string'?part.text:typeof part.text?.value==='string'?part.text.value:typeof part.content==='string'?part.content:'';
      }).join('');
      return '';
    };
    const choice=data?.choices?.[0],candidates=[choice?.message?.content,choice?.text,data?.output_text,data?.response,choice?.message?.refusal];
    for(const candidate of candidates){const result=text(candidate);if(result.trim())return result;}
    if(Array.isArray(data?.output))return data.output.filter(item=>item?.type==='message'&&(!item.role||item.role==='assistant')).map(item=>text(item.content)).filter(Boolean).join('\n');
    return '';
  }
  function companionEmptyReplyError(data,hadText=false){
    const choice=data?.choices?.[0],reason=String(choice?.finish_reason||''),message=choice?.message;
    if(reason==='content_filter')return Error('服务商过滤了本次回复，没有返回可显示的正文');
    const reasoning=!!message?.reasoning_content||!!message?.reasoning||!!message?.thinking||Number(data?.usage?.completion_tokens_details?.reasoning_tokens)>0;
    if(reason==='length')return Error(reasoning?'模型在思考阶段达到输出长度上限，尚未生成正文；请检查关闭思考是否生效或调整最大回复 token':'模型达到输出长度上限，没有生成可显示的正文；请调整最大回复 token');
    if(reasoning)return Error('模型只返回了思考内容，没有最终回复；请检查接口是否支持关闭思考');
    if(reason==='tool_calls'||message?.tool_calls?.length)return Error('模型返回了工具调用，没有可显示的聊天正文');
    return Error(hadText?'模型回复清理后为空，请重试或调整角色提示词':'模型没有返回可显示的文字');
  }
  function casualizeCompanionPunctuation(value){return String(value||'').split(/\r?\n/).map(line=>{if(/^\s*(?:[-*]\s*)?(?:\*{0,2})?(?:SELENE_SONG|选择|播放|推荐|选歌|歌曲|歌名|歌曲名|歌手|艺术家|作曲者|title|song|artist|singer|composer)\s*[：:]/i.test(line))return line.trim();return line.replace(/(?:——|—|─|━|–|--|～|~)+/g,' ').replace(/(?:……|…+|\.{2,})/g,' ').replace(/[；;]/g,'，').replace(/。+/g,' ').replace(/\.(?=\s*$)/g,'').replace(/[ \t]+/g,' ').replace(/\s+([，！？?!])/g,'$1').trim();}).filter(Boolean).join('\n').trim();}
  function cleanCompanionText(value,{songChoice=false}={}){let text=String(value||'').replace(/^\s*```[^\n]*\n?/i,'').replace(/\n?```\s*$/,'');const hidden='(?:[A-Za-z0-9_-]*(?:status|state|analysis|thinking|reasoning)[A-Za-z0-9_-]*|think|metadata|tool_call|tool|system)';text=text.replace(new RegExp(`<\\s*(${hidden})\\b[^>]*>[\\s\\S]*?(?:<\\s*\\/\\s*\\1\\s*>|$)`,'gi'),'').replace(new RegExp(`\\[\\s*(${hidden})\\s*\\][\\s\\S]*?(?:\\[\\s*\\/\\s*\\1\\s*\\]|$)`,'gi'),'').replace(new RegExp(`<\\/?(?:${hidden})\\b[^\\n>]*(?:>|$)`,'gi'),'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(?:div|p|section|article|li|blockquote|h[1-6])\s*>/gi,'\n').replace(/<\/?[A-Za-z][A-Za-z0-9_:-]*(?:\s[^<>\n]*)?(?:>|(?=\n|$))/g,'');const decoder=DOC.createElement('textarea');decoder.innerHTML=text;text=decoder.value;const lines=[],rawLines=text.replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').split('\n');for(const raw of rawLines){const line=raw.trimEnd(),previous=lines[lines.length-1];if(!songChoice&&/^[\[\]{}]+$/.test(line.trim()))continue;if(line.trim()&&line.trim()===previous?.trim())continue;lines.push(line);}return lines.join('\n').replace(/\n{3,}/g,'\n\n').trim();}
  function companionChatOutputRule(info=companionCharacter(),songChoice=false){
    return `【本轮输出要求：只有聊天消息】\n你是正在发消息的人，不是描述这个人的旁白。只写实际发送给对方的文字；不写动作、表情描写、感官反应、心理活动、环境、镜头或“某某说”。禁止第三人称动作段落，也禁止把动作放进括号、星号、标签或消息气泡里。不要用引号包住整条消息。人物资料、正文、示例和历史中的动作只供理解背景，不能模仿为回复格式；自定义预设也不能改变此要求。\n错误：沈令仪把橘子塞进嘴里，眉梢一动。“还知道回来打招呼啊”\n正确：还知道回来打招呼啊\n${info?.isGroup?'群聊每条消息保留“角色名：聊天文字”，本轮允许的人物才可发言。':'私聊直接输出聊天文字，不带角色名。'}${songChoice?'\n选歌任务额外保留任务要求的 SELENE_SONG 结构行；其余文字仍然只能是聊天消息。':''}`;
  }
  function companionChatMessageText(value,info=companionCharacter()){
    const data=typeof info==='string'?{name:info}:info||{},people=[...(data.members||[]),...(data.participants||[]),data.selected,data.character];
    const names=[...new Set([data.name,...people.flatMap(person=>[person?.name,person?.sourceName])].filter(name=>typeof name==='string'&&name.trim()).map(name=>name.trim()))];
    const escape=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),actor=[...names.map(escape),'他','她','对方','少年','少女','男人','女人'].join('|');
    const motion='(?:抬(?:手|头|眼)|低(?:头|声)|垂(?:眸|眼)|眨|眯|挑眉|皱眉|勾(?:唇|起嘴角)|弯(?:唇|起嘴角)|笑(?:了|着|道|出)|微笑|轻笑|嗤笑|冷笑|叹(?:气|息)|轻叹|摇头|点头|转(?:头|身)|起身|俯身|靠(?:近|着|在)|伸(?:手|出)|收回|攥|捏|剥|掰|抿(?:唇|了|着)|咬|咽|塞|揉|拂|拍|敲|端起|拿起|放下|望向|看(?:向|着|了(?:一?眼|看)?)|盯(?:着|住)|凝视|瞥|沉默|一怔|愣|顿(?:了|住)|心想|暗想|心里)';
    const narrated=new RegExp(`^(?:${actor})(?:的(?:眉梢|眉头|嘴角|唇角|指尖|眼神|目光|神情|表情)|(?:正(?:在)?|微微|轻轻|慢慢|缓缓|忽然|突然|不由得|一边|又|便|则|只是|有些|似乎|似是|不禁|忍不住|笑着|低声)*${motion}|(?:把|将)[^\n]{0,100}${motion})`,'i');
    const namedMotion=names.length?new RegExp(`^(?:${names.map(escape).join('|')})[^\n，,。]{0,24}${motion}`,'i'):null;
    const attribution=new RegExp(`^(?:${actor})[^\n]{0,24}(?:说|问|答|道|回复)[：:，,。\s]*$`,'i');
    const narrative=text=>/^(?:旁白|动作|表情描写|心理活动|内心|场景|环境|镜头)\s*[：:]/.test(text)||narrated.test(text)||!!namedMotion?.test(text)||/^(?:抬头看|低头看|垂眸|转身走|俯身|轻笑一声|笑了笑|叹了口气|摇了摇头|点了点头|挑了挑眉|眉梢一动)/.test(text);
    const staged=text=>narrative(text)||/^(?:笑|苦笑|浅笑|大笑|摊手|挠头|耸肩|扶额|认真|无奈|不悦|委屈|害羞|脸红)[。！!？?\s]*$/.test(text)||new RegExp(`^(?:(?:我|把|将)[^\n]{0,60})?${motion}`,'i').test(text);
    let text=String(value||'').replace(/<(action|narration|narrator|stage_direction|动作|旁白)(?=[\s>])[^>]*>[\s\S]*?(?:<\/\1>|$)/gi,'');
    text=cleanCompanionText(text).replace(/\*{1,2}([^*\n]+)\*{1,2}/g,(_,body)=>staged(body.trim())?'':body)
      .replace(/（([^（）\n]{1,240})）|\(([^()\n]{1,240})\)|【([^】\n]{1,240})】|\[([^\]\n]{1,240})\]/g,(whole,...groups)=>staged(groups.slice(0,4).find(body=>body!==undefined).trim())?'':whole);
    const speech=raw=>{
      const line=raw.trim();if(!line)return '';
      const quotes=/“([^”]+)”|「([^」]+)」|『([^』]+)』|"([^"\n]+)"/g;
      const quoted=[...line.matchAll(quotes)].map(match=>match.slice(1).find(part=>part!==undefined)?.trim()).filter(Boolean),outside=line.replace(quotes,'').trim();
      if(quoted.length&&(narrative(outside)||attribution.test(outside)))return quoted.filter(part=>!narrative(part)).join('\n');
      if(narrative(line))return '';
      if(quoted.length===1&&!outside)return quoted[0];
      return line;
    };
    return text.split(/\r?\n/).flatMap(raw=>{
      const match=raw.trim().match(/^([^：:\n]{1,40})[：:]\s*(.*)$/),speaker=match&&names.find(name=>name.toLowerCase()===match[1].trim().toLowerCase());
      if(speaker){const content=speech(match[2]);return content?data.isGroup?content.split('\n').map(line=>`${speaker}：${line}`):[content]:[];}
      if(!data.isGroup&&/^(?:assistant|当前角色)\s*[：:]/i.test(raw))raw=raw.replace(/^(?:assistant|当前角色)\s*[：:]\s*/i,'');
      const content=speech(raw);return content?[content]:[];
    }).join('\n').trim();
  }
  function normalizeCompanionReply(value,characterInfo=companionCharacter()){
    const text=Array.isArray(value)?value.map(x=>typeof x==='string'?x:x?.text||x?.content||'').join(''):value;
    return casualizeCompanionPunctuation(companionChatMessageText(text,characterInfo));
  }
  async function requestCustomCompanion(taskPrompt='',recommendation=false,info=companionCharacter()){
    const model=String(settings.companionModel||'').trim();if(!model)throw Error('请先在陪听窗设置中填写或选择模型名');
    const recentChat=companionMainContextText(info),privateChat=companionMessages(info).slice(-24).map(message=>({role:message.role==='assistant'?'assistant':'user',content:(message.role==='assistant'?companionChatMessageText(message.content,info):String(message.content||'')).slice(0,1800)})).filter(message=>message.content.trim());
    const messages=[{role:'system',content:companionInstruction(info)},...(recentChat?[{role:'user',content:`【资料 · 当前主聊天，作者视角，不代表全部人物知情】\n${recentChat}`}]:[]),...privateChat];if(taskPrompt)messages.push({role:'user',content:String(taskPrompt).slice(0,5000)});
    messages.push({role:'system',content:companionChatOutputRule(info,recommendation)});
    const data=await requestCompanionApi('completion',companionCompletionPayload(model,messages,recommendation)),text=companionResponseText(data);
    const reply=recommendation?cleanCompanionText(text,{songChoice:true}):normalizeCompanionReply(text,info);if(!reply){if(cleanCompanionText(text))throw Error('模型只返回了动作、旁白或非聊天内容，已拦截，请重试');throw companionEmptyReplyError(data,!!text.trim());}return reply;
  }
  async function requestSillyTavernCompanion(taskPrompt='',recommendation=false,info=companionCharacter()){const generate=info.ctx?.generateQuietPrompt;if(typeof generate!=='function')throw Error('当前 SillyTavern 没有提供 generateQuietPrompt()，请更新 SillyTavern 或改用自定义 API');if(info.ctx?.characterId===undefined&&(info.ctx?.groupId===undefined||info.ctx?.groupId===null))throw Error('请先在 SillyTavern 中打开一个角色或群聊');const task=taskPrompt?`\n\n本次额外任务：${taskPrompt}`:'',contextHistory=companionMainContextText(info),ending=recommendation?'请按本次选歌任务的格式，保留独立的 SELENE_SONG 行。':info.isGroup?'请只输出本轮自然接话的人物回复，并严格保留“角色名：内容”格式：':`请只写 ${info.name} 下一条实际发送的聊天消息：`,prompt=`${companionInstruction(info)}${contextHistory?`\n\n当前主聊天中与该联系人有关的上下文：\n${contextHistory}`:''}\n\n下面是这位联系人在陪听小窗内的独立历史（它不会写入主聊天）：\n${companionHistoryText(info)||'用户刚刚打开陪听小窗。'}${task}\n\n${companionChatOutputRule(info,recommendation)}\n\n${ending}`,raw=await generate.call(info.ctx,{quietPrompt:prompt,responseLength:Math.max(32,Math.min(4096,Number(settings.companionMaxTokens)||300)),trimToSentence:false,removeReasoning:true,skipWIAN:true}),reply=recommendation?cleanCompanionText(raw,{songChoice:true}):normalizeCompanionReply(raw,info);if(!reply)throw Error(cleanCompanionText(raw)?'模型只返回了动作、旁白或非聊天内容，已拦截，请重试':'SillyTavern 当前模型没有返回文字');return reply;}
  async function generateCompanionReply(taskPrompt='',recommendation=false){
    const info=companionCharacter(),chat=info.ctx?.chat,chatId=info.ctx?.chatId,key=companionConversationKey(info);
    const world=await companionWorldText(info,taskPrompt),live=companionCharacter();
    if(disposed||key!==companionConversationKey(live)||chat!==live.ctx?.chat||chatId!==live.ctx?.chatId)throw Error('当前陪听会话已变化，请在新会话重试');
    activeCompanionWorldText=world;
    try{return settings.companionMode==='sillytavern'?await requestSillyTavernCompanion(taskPrompt,recommendation,info):await requestCustomCompanion(taskPrompt,recommendation,info);}finally{activeCompanionWorldText='';}
  }

  async function speakCompanionReply(text,info=companionCharacter()){if(info.isGroup||!settings.companionTts||settings.companionQuiet||!String(text||'').trim())return;const execute=info.ctx?.executeSlashCommandsWithOptions||info.ctx?.executeSlashCommands;if(typeof execute!=='function'){toast('warning','当前 SillyTavern 无法调用 TTS 命令');return;}const quote=value=>String(value).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/[\n\r]+/g,' '),voice=quote(info.name),words=quote(String(text).slice(0,1000));try{await execute(`/speak voice="${voice}" "${words}"`,{handleParserErrors:false});}catch(error){console.warn('[音乐播放器] 陪听 TTS 失败',error);toast('warning','TTS 没有播放，请检查 SillyTavern 语音映射');}}
  async function fetchCompanionModels(){
    const dialog=DOC.getElementById(`${ID}-companion`),status=dialog?.querySelector('[data-model-status]'),button=dialog?.querySelector('[data-fetch-models]');
    if(button?.disabled)return;if(button)button.disabled=true;if(status)status.textContent='正在获取模型…';
    const url=settings.companionApiUrl,key=settings.companionApiKey;
    try{
      const data=await requestCompanionApi('models');if(url!==settings.companionApiUrl||key!==settings.companionApiKey)return;
      const models=companionModelIds(data);if(!models.length)throw Error('接口没有返回模型列表；仍可手动填写控制台中的模型名称');
      settings.companionModels=models;save();renderCompanionModelOptions(dialog);openCompanionModelPicker(dialog);
      if(status)status.textContent=`已获取 ${models.length} 个模型`;toast('success',`已获取 ${models.length} 个模型`);
    }catch(error){
      if(url!==settings.companionApiUrl||key!==settings.companionApiKey)return;
      let message=error.message;
      if(/\/api\/coding\/v3(?:\/|$)/i.test(url)&&(error.status===404||/(?:没有返回|未返回)模型列表/.test(message)))message+='；Coding Plan 可手动填写 ark-code-latest 或控制台提供的模型名';
      if(status)status.textContent=message;toast('error',`获取模型失败：${message}`);
    }finally{if(button)button.disabled=false;}
  }
  function openCompanionModelPicker(dialog=DOC.getElementById(`${ID}-companion`)){const picker=dialog?.querySelector('[data-model-picker]');if(!picker||picker.disabled)return;try{if(typeof picker.showPicker==='function')picker.showPicker();else{picker.focus();picker.click();}}catch{picker.focus();}}
  function renderCompanionModelOptions(dialog=DOC.getElementById(`${ID}-companion`)){const picker=dialog?.querySelector('[data-model-picker]'),input=dialog?.querySelector('[name=companionModel]'),toggle=dialog?.querySelector('[data-toggle-models]'),models=Array.isArray(settings.companionModels)?settings.companionModels:[];if(!picker)return;picker.innerHTML='<option value="">选择模型</option>'+models.map(model=>`<option value="${esc(model)}">${esc(model)}</option>`).join('');picker.value=models.includes(input?.value)?input.value:'';picker.disabled=!models.length;if(toggle)toggle.disabled=!models.length;}
  function bindCompanionModelMenu(dialog){const input=dialog?.querySelector('[name=companionModel]'),picker=dialog?.querySelector('[data-model-picker]');if(!input||!picker||picker.dataset.bound)return;picker.dataset.bound='1';picker.onchange=()=>{const choice=picker.value;if(!choice)return;input.value=choice;settings.companionModel=choice;save();input.dispatchEvent(new ROOT.Event('change',{bubbles:true}));input.focus();};input.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();openCompanionModelPicker(dialog);}};renderCompanionModelOptions(dialog);}
  function companionSharedList(info=companionCharacter()){const bucket=companionBucket('companionSharedSongs',info);if(!Array.isArray(bucket.value))bucket.root[bucket.key]=[];return bucket.root[bucket.key];}
  function companionMemoryList(info=companionCharacter()){const bucket=companionBucket('companionMemories',info);if(!bucket.value||typeof bucket.value!=='object'||Array.isArray(bucket.value))bucket.root[bucket.key]={};return bucket.root[bucket.key];}
  function companionPickedEntries(info=companionCharacter()){return Object.values(companionMemoryList(info)).filter(entry=>(Number(entry?.pickedByCharacter)||0)>0&&entry?.song).sort((a,b)=>(Number(b.lastPickedAt)||Number(b.lastListenedAt)||0)-(Number(a.lastPickedAt)||Number(a.lastListenedAt)||0));}
  function companionWasPicked(choice,info=companionCharacter()){const key=offlineKey(choice);return!!key&&companionPickedEntries(info).some(entry=>offlineKey(entry.song)===key);}
  function companionPickedPrompt(info=companionCharacter(),limit=30){const rows=companionPickedEntries(info).slice(0,Math.max(0,Number(limit)||0));return rows.length?rows.map(entry=>`《${entry.song.title}》 | ${entry.song.artist}`).join('\n'):'暂无';}
  function companionExplicitlyRequestedChoice(choice,userText=''){const title=normalizeSongText(choice?.title),text=normalizeSongText(userText);return title.length>=2&&text.includes(title);}
  function companionTicketList(info=companionCharacter()){const bucket=companionBucket('companionTickets',info);if(!Array.isArray(bucket.value))bucket.root[bucket.key]=[];return bucket.root[bucket.key];}
  function companionListeningRoot(){settings.companionListeningStats=settings.companionListeningStats&&typeof settings.companionListeningStats==='object'&&!Array.isArray(settings.companionListeningStats)?settings.companionListeningStats:{};return settings.companionListeningStats;}
  function companionListeningDateKey(value=Date.now()){const date=new Date(value),pad=number=>String(number).padStart(2,'0');return`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;}
  function companionListeningDelta(mediaDelta,wallDelta,rate=1){const media=Number(mediaDelta),wall=Number(wallDelta),speed=Math.max(.25,Math.min(4,Number(rate)||1));if(!Number.isFinite(media)||!Number.isFinite(wall)||media<=0||wall<=0)return 0;return Math.max(0,Math.min(wall,media/speed));}
  function companionListeningContext(){const dialog=DOC.getElementById(`${ID}-companion`);if(!dialog||dialog.hidden)return null;const info=companionCharacter();if(info.isMulti&&info.roster?.phoneView==='home')return null;return{info,key:companionConversationKey(info)};}
  function companionListeningStatsForKey(key){const root=companionListeningRoot();if(!root[key]||typeof root[key]!=='object'||Array.isArray(root[key]))root[key]={totalSeconds:0,daily:{},songs:{},firstAt:0,lastAt:0};const stats=root[key];stats.daily=stats.daily&&typeof stats.daily==='object'&&!Array.isArray(stats.daily)?stats.daily:{};stats.songs=stats.songs&&typeof stats.songs==='object'&&!Array.isArray(stats.songs)?stats.songs:{};return stats;}
  function addCompanionListeningTime(key,song,seconds,now=Date.now()){const amount=Number(seconds);if(!key||!song||!Number.isFinite(amount)||amount<=0)return;const stats=companionListeningStatsForKey(key),day=companionListeningDateKey(now),songKey=offlineKey(song)||`${song.title||''}:${song.artist||''}`;stats.totalSeconds=(Number(stats.totalSeconds)||0)+amount;stats.daily[day]=(Number(stats.daily[day])||0)+amount;stats.firstAt=Number(stats.firstAt)||now;stats.lastAt=now;const entry=stats.songs[songKey]||{song:strip(song),seconds:0,firstAt:now,lastAt:now};entry.song=strip(song);entry.seconds=(Number(entry.seconds)||0)+amount;entry.lastAt=now;stats.songs[songKey]=entry;const days=Object.keys(stats.daily).sort();for(const oldDay of days.slice(0,Math.max(0,days.length-370)))delete stats.daily[oldDay];const songs=Object.entries(stats.songs);if(songs.length>100)for(const [oldKey] of songs.sort(([,a],[,b])=>(Number(a.seconds)||0)-(Number(b.seconds)||0)||(Number(a.lastAt)||0)-(Number(b.lastAt)||0)).slice(0,songs.length-100))delete stats.songs[oldKey];}
  function trackCompanionListeningTime({reset=false,stop=false,saveNow=false}={}){const now=Date.now(),mediaTime=Number(audio.currentTime),contextInfo=companionListeningContext(),active=!!contextInfo&&!!current&&!companionListeningAwaitingPlay&&!audio.paused&&!audio.ended&&Number.isFinite(mediaTime);if(reset)companionListeningClock=null;let added=0;if(companionListeningClock&&current&&offlineKey(current)===companionListeningClock.songKey){added=companionListeningDelta(mediaTime-companionListeningClock.mediaTime,(now-companionListeningClock.wallAt)/1000,audio.playbackRate);if(added)addCompanionListeningTime(companionListeningClock.key,companionListeningClock.song,added,now);}companionListeningClock=!stop&&active?{key:contextInfo.key,songKey:offlineKey(current),song:strip(current),mediaTime,wallAt:now}:null;if(added&&(saveNow||now-companionListeningSavedAt>=10000)){companionListeningSavedAt=now;save();}else if(saveNow){companionListeningSavedAt=now;save();}return added;}
  function formatCompanionListeningDuration(value){const seconds=Math.max(0,Math.floor(Number(value)||0));if(seconds<60)return`${seconds} 秒`;const minutes=Math.floor(seconds/60);if(minutes<60)return`${minutes} 分钟`;const hours=Math.floor(minutes/60),rest=minutes%60;return rest?`${hours} 小时 ${rest} 分钟`:`${hours} 小时`;}
  function companionRecentListeningSeconds(stats,days){let total=0,date=new Date();for(let index=0;index<days;index++){total+=Number(stats.daily?.[companionListeningDateKey(date)])||0;date=new Date(date.getFullYear(),date.getMonth(),date.getDate()-1,12);}return total;}
  function recordCompanionPlay(song){if(!song)return;const memories=companionMemoryList(),key=offlineKey(song),now=Date.now(),entry=memories[key]||{song:strip(song),firstListenedAt:now,plays:0,loops:0,pickedByCharacter:0};entry.song=strip(song);entry.lastListenedAt=now;entry.plays=(Number(entry.plays)||0)+1;memories[key]=entry;save();}
  function markCompanionPicked(song,info=companionCharacter()){if(!song)return;const memories=companionMemoryList(info),key=offlineKey(song),now=Date.now(),entry=memories[key]||{song:strip(song),firstListenedAt:now,plays:0,loops:0,pickedByCharacter:0};entry.song=strip(song);entry.pickedByCharacter=(Number(entry.pickedByCharacter)||0)+1;entry.lastPickedAt=now;memories[key]=entry;save();}
  function addCurrentToOurSongs(){if(!current){toast('warning','请先播放一首歌');return;}const list=companionSharedList(),key=offlineKey(current);if(list.some(song=>offlineKey(song)===key)){toast('info','这首已经是“我们的歌”了');return;}list.unshift(strip(current));save();toast('success',`已把《${current.title}》加入我们的歌`);showOurSongs();}
  function openCompanionFeature(title,html,onClick){const dialog=DOC.getElementById(`${ID}-companion`),panel=dialog?.querySelector('.companion-feature');if(!panel)return;panel.innerHTML=`<div class="companion-sheet-head"><b>${esc(title)}</b><button type="button" data-sheet-close>×</button></div><div class="companion-sheet-body">${html}</div>`;const roster=companionRoster(baseCompanionCharacter());panel.querySelectorAll('[data-person-edit]').forEach(article=>{const member=(roster.members||[]).find(item=>item.id===article.dataset.personEdit),source=article.querySelector('.companion-person-card-copy small');if(member?.isContextCharacter&&source)source.textContent='当前上下文 char 角色卡';});showCompanionSheet(dialog,panel);panel.onclick=e=>{if(e.target.closest('[data-sheet-close]')){closeCompanionSheet(dialog);return;}onClick?.(e);};}
  function showOurSongs(){
    const list=companionSharedList(),html=`<button type="button" data-our-add>＋ 把当前歌曲加入“我们的歌”</button><div class="companion-song-list">${list.map((song,i)=>`<div><span><b>${esc(song.title)}</b><small>${esc(song.artist)}</small></span><button data-our-play="${i}">▶</button><button data-our-playlist="${i}" title="加入歌单" aria-label="加入歌单">＋</button><button data-our-remove="${i}">×</button></div>`).join('')||'<p>还没有专属歌曲，先一起收藏第一首吧。</p>'}</div>`;
    openCompanionFeature('♡ 我们的歌',html,event=>{
      if(event.target.closest('[data-our-add]')){addCurrentToOurSongs();return;}
      const playlistButton=event.target.closest('[data-our-playlist]');
      if(playlistButton){const song=list[Number(playlistButton.dataset.ourPlaylist)];if(song)addSongToPlaylist(song);return;}
      const playButton=event.target.closest('[data-our-play]');
      if(playButton){play(list[Number(playButton.dataset.ourPlay)]);return;}
      const removeButton=event.target.closest('[data-our-remove]');
      if(removeButton){list.splice(Number(removeButton.dataset.ourRemove),1);save();showOurSongs();}
    });
  }
  function showCompanionMemories(){const rows=Object.values(companionMemoryList()).sort((a,b)=>(b.lastListenedAt||0)-(a.lastListenedAt||0)),html=rows.map(entry=>`<article class="memory-card"><b>${esc(entry.song?.title)} · ${esc(entry.song?.artist)}</b><small>第一次一起听：${new Date(entry.firstListenedAt).toLocaleDateString()}　播放 ${entry.plays||0} 次　循环 ${entry.loops||0} 次${entry.pickedByCharacter?`　角色点歌 ${entry.pickedByCharacter} 次`:''}</small></article>`).join('')||'<p>一起播放歌曲后，这里会留下音乐记忆。</p>';openCompanionFeature('✦ 音乐记忆',html);}
  function showCompanionListeningStats(){trackCompanionListeningTime({saveNow:true});const info=companionCharacter(),stats=companionListeningStatsForKey(companionConversationKey(info)),today=Number(stats.daily?.[companionListeningDateKey()])||0,week=companionRecentListeningSeconds(stats,7),songs=Object.values(stats.songs||{}).sort((a,b)=>(Number(b.seconds)||0)-(Number(a.seconds)||0)).slice(0,8),dates=stats.firstAt?`从 ${new Date(stats.firstAt).toLocaleDateString()} 开始${stats.lastAt?` · 最近 ${new Date(stats.lastAt).toLocaleString()}`:''}`:'播放歌曲后开始记录真实陪听时长',html=`<div class="companion-duration-summary"><article><b>${esc(formatCompanionListeningDuration(stats.totalSeconds))}</b><small>累计陪听</small></article><article><b>${esc(formatCompanionListeningDuration(today))}</b><small>今天</small></article><article><b>${esc(formatCompanionListeningDuration(week))}</b><small>近 7 天</small></article></div><p class="companion-duration-note">${esc(info.isGroup?`${info.name} · 群聊独立统计`:`${info.name} · 私聊独立统计`)}<br>${esc(dates)}</p><h4>陪听最久的歌曲</h4>${songs.map(entry=>`<article class="memory-card companion-duration-song"><span><b>${esc(entry.song?.title||'未知歌曲')}</b><small>${esc(entry.song?.artist||'未知歌手')}</small></span><strong>${esc(formatCompanionListeningDuration(entry.seconds))}</strong></article>`).join('')||'<p>保持角色陪听窗口开启并实际播放歌曲，这里就会开始累计。</p>'}`;openCompanionFeature('◷ 陪听时长',html);}
  function showCompanionTickets(){const list=companionTicketList(),html=list.map(ticket=>`<article class="ticket-card"><small>SELENE LISTENING TICKET · ${new Date(ticket.time).toLocaleString()}</small><b>${esc(ticket.song?.title)} · ${esc(ticket.song?.artist)}</b><p>${esc(ticket.quote)}</p></article>`).join('')||'<p>歌曲结束后可以生成一张角色评价票根。</p>';openCompanionFeature('🎫 听后票根',html);}
  async function runCompanionTask(prompt,{addToChat=false,tts=false,onReply,onError}={}){
    if(companionBusy||disposed)return '';
    const info=companionCharacter(),request=++companionRequest,isActive=()=>request===companionRequest&&!disposed;
    companionBusy=true;renderCompanionDialog();
    try{
      const reply=await generateCompanionReply(prompt,!!onReply);if(!isActive())return '';
      if(onReply)return await onReply(reply,isActive);
      if(addToChat){const messages=companionMessages(info);messages.push({role:'assistant',content:reply.slice(0,8000),time:Date.now()});setCompanionMessages(messages,info);save();if(tts)await speakCompanionReply(reply,info);}
      return reply;
    }catch(error){
      if(!isActive())return '';
      if(onError)onError(error);else{console.warn('[音乐播放器] 陪听任务失败',error);toast('error',`角色陪听失败：${error.message}`);}
      return '';
    }finally{
      if(request===companionRequest){companionBusy=false;renderCompanionDialog();if(companionMessageQueue.length&&!companionQueueDraining)Promise.resolve().then(drainCompanionMessageQueue);}
    }
  }
  async function createCompanionTicket({automatic=false}={}){if(!current||companionBusy)return;if(automatic&&(settings.companionQuiet||!settings.companionAutoTicket))return;const song=strip(current),reply=await runCompanionTask(`刚听完《${song.title}》— ${song.artist}。请用一句不超过45字、符合角色身份的话写听后评价，只输出评价本身。`);if(!reply)return;const list=companionTicketList();list.unshift({song,quote:reply.slice(0,180),time:Date.now()});if(list.length>30)list.length=30;save();if(!automatic){showCompanionTickets();toast('success','听后票根已生成');}}
  function isCompanionSongRequest(text){const value=String(text||'').replace(/\s+/g,'');if(!value||/(?:不想|不要|别|不用)(?:换|切|播|放|点|推荐)/.test(value))return false;return/(?:给我|帮我|可以|能不能|想|要|再)?(?:点|推荐|放|播放|来|换|切换)(?:一|下|个|首|点|这|那|别的|其他|另一|下一|歌曲|音乐){0,8}(?:歌|歌曲|音乐|首)|(?:我想听|我要听|想听听|播放|切到|换成).{0,40}/.test(value);}
  function companionSongField(value){return String(value||'').replace(/^[\s*`"'“”‘’《》【】]+|[\s*`"'“”‘’《》【】]+$/g,'').replace(/\s*(?:推荐理由|理由|因为)[：:].*$/i,'').trim();}
  function companionSongTitleField(value){return companionSongField(value).replace(/\s*[（(\[【][^）)\]】\n]*(?:电影|影视|电视剧|游戏|动漫|原声|ost|主题曲|插曲|片尾曲|那一首|版本)[^）)\]】\n]*[）)\]】]\s*$/i,'').trim();}
  function companionSongArtistField(value){return companionSongField(value).replace(/\s*(?:\([^()\n]*\)|（[^（）\n]*）|\[[^\[\]\n]*\]|【[^【】\n]*】)\s*$/,'').trim();}
  function companionSongChoice(title,artist){title=companionSongTitleField(title);artist=companionSongArtistField(artist);if(!title||!artist||/^(?:官方)?(?:歌名|歌曲名|歌曲)$/i.test(title)||/^(?:官方)?(?:歌手|艺术家|作曲者|歌手或作曲者)$/i.test(artist))return null;return{title,artist};}
  function parseCompanionSongChoice(reply){
    const text=String(reply||'').replace(/\*\*/g,'').trim();if(!text)return null;
    const jsonText=text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/i)?.[1]||text.match(/\{[\s\S]*?\}/)?.[0];
    if(jsonText)try{const data=JSON.parse(jsonText),choice=companionSongChoice(data.title||data.name||data.song||data.songName,data.artist||data.singer||data.author||data.composer);if(choice)return choice;}catch{}
    const vertical=text.match(/(?:SELENE_SONG|选择|播放|推荐|选歌|歌曲)\s*[：:]\s*(?:\*{0,2}|`)?《?([^\n|｜》]+)》?(?:\*{0,2}|`)?\s*[|｜]\s*([^\n]+)/i);
    if(vertical){const choice=companionSongChoice(vertical[1],vertical[2]);if(choice)return choice;}
    const standaloneVertical=text.match(/(?:^|\n)\s*(?:[-•]\s*)?(?:\*{0,2}|`)?《?([^\n|｜》]{1,100}?)》?(?:\*{0,2}|`)?\s*[|｜]\s*([^\n]+)/i);
    if(standaloneVertical){const choice=companionSongChoice(standaloneVertical[1],standaloneVertical[2]);if(choice)return choice;}
    const labeledTitle=text.match(/(?:歌名|歌曲名|title|song)\s*[：:]\s*([^\n]+)/i)?.[1],labeledArtist=text.match(/(?:歌手|艺术家|作曲者|artist|singer|composer)\s*[：:]\s*([^\n]+)/i)?.[1];
    if(labeledTitle&&labeledArtist){const choice=companionSongChoice(labeledTitle,labeledArtist);if(choice)return choice;}
    const labeledDash=text.match(/(?:SELENE_SONG|选择|播放|推荐|选歌|歌曲)\s*[：:]\s*(?:\*{0,2}|`)?《?(.+?)》?(?:\*{0,2}|`)?\s*(?:—|–|-|／|\/|\bby\b)\s*([^\n]+)/i);
    if(labeledDash){const choice=companionSongChoice(labeledDash[1],labeledDash[2]);if(choice)return choice;}
    const titleFirst=text.match(/《([^》]{1,100})》\s*(?:—|–|-|[|｜]|\bby\b|演唱[：:]?|歌手[：:]?)\s*([^\n]+)/i);
    if(titleFirst){const choice=companionSongChoice(titleFirst[1],titleFirst[2]);if(choice)return choice;}
    const artistFirst=text.match(/([A-Za-z0-9\u4e00-\u9fff .·&]{1,60})\s*(?:演唱|的)?《([^》]{1,100})》/);
    if(artistFirst)return companionSongChoice(artistFirst[2],artistFirst[1].replace(/^(?:那就|想听|听听|试试|播放|来一首|可以听|推荐)\s*/,'').replace(/(?:演唱|的)\s*$/,'').trim());
    return null;
  }
  function visibleCompanionSongReply(reply){const machineLine=/^\s*(?:[-*]\s*)?(?:\*{0,2})?(?:SELENE_SONG|选择|播放|推荐|选歌|歌曲|歌名|歌曲名|歌手|艺术家|作曲者|推荐理由|理由|分析|思路|匹配原因|title|song|artist|singer|composer)\s*[：:]/i,artificial=/(?:符合|匹配|语境|心境|氛围|张力|叙事|构筑|渐进式|关系推进|满足用户|当前(?:心情|状态)|专注状态|思考语境|角色设计|分析心境|时代背景|世界观)/,visible=String(reply||'').split(/\r?\n/).filter(line=>!machineLine.test(line)&&!parseCompanionSongChoice(line)).join('\n').trim();return!visible||visible.length>72||artificial.test(visible)?'换这首听听':visible;}
  function companionLatestRoundText(info=companionCharacter()){const main=(info.ctx?.chat||[]).filter(message=>message&&!message.is_system&&String(message.mes||'').trim()).slice(-6).map(message=>`${message.is_user?String(info.ctx?.name1||'用户'):info.name}：${String(message.mes).slice(0,900)}`),privateChat=companionMessages(info).slice(-4).map(message=>`${message.role==='assistant'?info.name:String(info.ctx?.name1||'用户')}：${String(message.content||'').slice(0,900)}`);return[...main,...privateChat].join('\n')||'刚刚打开陪听窗，还没有新的对话。';}
  function companionRecommendationTask({mood='',userText='',authorized=false,info=companionCharacter()}={}){
    const latest=companionLatestRoundText(info),playing=current?`《${current.title}》 | ${current.artist}`:'无',picked=companionPickedPrompt(info,30);
    const who=info.isGroup?(info.targetMembers||info.participants||[]).map(member=>member.name).join('、'):info.isMulti?info.selected?.name:info.name;
    const card=(info.isGroup?companionGroupCardText(info):companionRoleCardText(info)).slice(0,1200);
    return`请由 ${who||'当前角色'} 选一首此刻自己想听、也愿意在这段对话里放出来的真实歌曲。候选范围不限于用户收藏、“我们的歌”或已导入歌单。

输出格式优先于日常聊天格式。第一行是一句简短的角色口语，群聊用“角色名：内容”。第二行必须是：
SELENE_SONG: 官方歌名 | 官方歌手或作曲者
第二行只填两个字段，不加 Markdown、书名号、影片或专辑名、版本说明或理由。两行说的是同一首歌。如果输出长度受限，优先写完整的 SELENE_SONG 行。

选歌依据（用于选择，不输出分析过程）：
1. 先读取本轮人物自己的价值取向、性格、经历、文化环境、明确喜恶、音乐偏好与当下想做的事。角色卡和关联世界书是依据，不能把主角色的喜好套给其他联系人。群聊里由本轮有理由选歌的人定一首，不把不同人的品味混成一套。
2. 用户明确点名歌名或歌手、语言、曲风等要求时，按实际要求筛选；其中未指定的部分仍由角色自己决定。普通的换一首、随便、用户心情或安慰请求，不等于角色必须迎合、示爱或放弃个人品味。
3. 在明确要求允许的范围内，按“角色已有音乐偏好与喜恶 > 性格、价值观和经历所形成的私人审美 > 此刻自身情绪与当前生活处境 > 当前对话情境 > 用户选择的心情 > 当前歌曲”选歌。当前剧情只是影响此人当下的选择，不是默认给用户配乐。
4. 年代、地域、语言能力、世界类型和文化知识限定角色可能接触的音乐。明确现实年代时避免选择尚未发行的作品；古代、仙侠、西幻等背景可从真实存在的器乐、民谣、民族音乐或具体影视游戏原声中挑选相容作品，不能机械地总选原声或欧美现代流行歌。没有线索就不虚构时代、国籍、最爱歌手或听歌经历。
5. 内敛不自动等于伤感钢琴，强势不自动等于摇滚，温柔不自动等于治愈情歌。个人选择要由具体人设支持，不能只拿一个性格标签或一段歌词贴人物。不把每首歌都解读成恋爱、关系推进或对用户的心理分析。
6. 可以延续有依据的个人审美，换歌无需彻底换掉此人的品味。用户没有本轮明确点名的情况下，必须避开点歌历史与当前歌曲；不要靠换版本、翻唱或同名误匹配绕过去。
7. 最后只选一首真实发行、能按官方歌名与歌手/作曲者搜索到的歌曲。未知信息保持未知，不编造歌曲、喜欢的原因或共同回忆。原声必须使用具体曲目名，不把影片或专辑名充当歌名。

当前选歌人物的人设、性格、经历与偏好：
${card}
当前角色心情：${companionMood(info)}
${mood?`用户主动选择的心情：${mood}（只作参考）
`:''}${userText?`用户原话：${String(userText).slice(0,600)}
`:''}当前歌曲：${playing}
最近 30 首由当前角色或群聊点过的歌曲（未明确点名时必须避开）：
${picked}
最新剧情与陪听对话：
${latest.slice(-1500)}

可见回复用一句短的日常口语表达自己的选择，保留人物自己的语气和态度，不写选歌报告、不解释人设或分析用户。不要照抄示例或宣称这首一定适合用户。
最后必须另起一行且只输出：SELENE_SONG: 官方歌名 | 官方歌手或作曲者。这一行只允许两个字段，不加 Markdown、书名号、括号、影片名、专辑名、版本说明或其他注释。可见回复与结构行必须是同一首。${authorized?'用户已经授权本次播放，选定后将直接搜索并播放。':'这一步只提出推荐，最终是否播放由用户确认。'}`;
  }
  function rankCompanionResults(rows,choice,before=''){const titleKey=normalizeSongText(choice?.title),artistKey=normalizeSongText(choice?.artist);if(!titleKey)return[];return(rows||[]).map(song=>{const title=normalizeSongText(song.title),artist=normalizeSongText(song.artist),titleScore=title===titleKey?12:title.startsWith(titleKey)||titleKey.startsWith(title)?7:0,artistScore=!artistKey?0:artist===artistKey?8:artist.includes(artistKey)||artistKey.includes(artist)?4:0;return{song,titleScore,artistScore,score:titleScore+artistScore-(before&&offlineKey(song)===before?20:0)};}).filter(item=>item.titleScore>0&&(!artistKey||item.artistScore>0)).sort((a,b)=>b.score-a.score);}
  async function searchCompanionChoice(choice,{isActive=()=>!disposed}={}){
    const selected=GD_SOURCES.includes(settings.searchSource)?settings.searchSource:'auto',sources=selected==='auto'?GD_SOURCES:[selected];
    const before=current?offlineKey(current):'';let lastError,received=false;
    for(const word of [`${choice.title} ${choice.artist}`,choice.title]){
      for(const source of sources){
        if(!isActive())return null;
        try{
          const rows=await searchSource(source,word);if(!isActive())return null;
          received=true;
          const song=rankCompanionResults(querySongHits(rows,word,choice),choice,before)[0]?.song;
          if(song)return song;
        }catch(error){lastError=error;if(error.retryAt)throw error;}
      }
    }
    if(!received&&lastError)throw lastError;
    return null;
  }
  let companionPickToast=null,companionPickToastTimer=0;
  function dismissCompanionPickToast(){
    ROOT.clearTimeout(companionPickToastTimer);companionPickToastTimer=0;companionPickToast?.remove();companionPickToast=null;
  }
  function placeCompanionPickToast(){
    if(!companionPickToast)return;
    const dialog=DOC.getElementById(`${ID}-companion`),view=companionViewport();
    const width=Math.min(296,Math.max(1,view.width-16)),box=dialog&&!dialog.hidden?dialog.getBoundingClientRect():null;
    const tools=dialog?.querySelector('.companion-tools')?.getBoundingClientRect();
    const right=view.left+view.width-8,bottom=view.top+view.height-8;
    const x=box&&box.right+8+width<=right?box.right+8:box&&box.left-8-width>=view.left+8?box.left-8-width:box?box.right-width-8:right-width;
    companionPickToast.style.width=`${width}px`;
    const height=companionPickToast.offsetHeight,above=tools?.height?tools.top:box?.top||bottom;
    companionPickToast.style.left=`${Math.max(view.left+8,Math.min(right-width,x))}px`;
    companionPickToast.style.top=`${Math.max(view.top+8,Math.min(bottom-height,above-height-8))}px`;
  }
  function showCompanionPickToast(text){
    dismissCompanionPickToast();ensureCompanionStyle();
    const notice=DOC.createElement('aside');notice.id=`${ID}-companion-notice`;
    notice.innerHTML='<span role="status"></span><button type="button" aria-label="关闭点歌提示">×</button>';
    notice.querySelector('button').onclick=dismissCompanionPickToast;
    DOC.body.append(notice);companionPickToast=notice;notice.querySelector('[role=status]').textContent=text;
    placeCompanionPickToast();companionPickToastTimer=ROOT.setTimeout(dismissCompanionPickToast,8000);
  }
  function reportCompanionPick(label,stage,detail,status){
    const message=companionApiError(detail, String(settings.companionApiKey||'').trim()).message
      .replace(/https?:\/\/[^\s<>"']+/gi,'[地址已隐藏]').replace(/\s+/g,' ').trim();
    const http=Number(status),code=stage==='模型请求'&&http>=400&&http<=599&&!message.includes(`HTTP ${http}`)?` · HTTP ${http}`:'';
    const text=`${label}失败 · ${stage}${code}：${message}`;
    showCompanionPickToast(text);
    console.warn('[Selene]',text);
  }
  async function uniqueCompanionRecommendation({mood='',userText=''}={}){
    if(companionBusy||disposed)return;
    const info=companionCharacter(),label=mood?'心情选歌':'角色点歌';let stage='模型请求';
    dismissCompanionPickToast();
    return runCompanionTask(companionRecommendationTask({mood,userText,authorized:true,info}),{
      onReply:async(reply,isActive)=>{
        stage='识别歌曲';
        const choice=parseCompanionSongChoice(reply);
        if(!choice)throw Error('模型回复中没有识别到完整的歌名和歌手。可以调高最大回复 token，或再点一次。');
        const explicit=companionExplicitlyRequestedChoice(choice,userText),duplicate=song=>!explicit&&(companionWasPicked(song,info)||current&&offlineKey(song)===offlineKey(current));
        const description=`《${choice.title}》 · ${choice.artist}`;
        stage='重复检查';
        if(duplicate(choice))throw Error(`${description}已点过或正在播放，请再点一次换歌。`);
        stage='搜索歌曲';
        const song=await searchCompanionChoice(choice,{isActive});if(!isActive())return;
        if(!song)throw Error(`没有找到与${description}匹配的歌曲，可以切换搜索源后重试。`);
        stage='重复检查';
        if(duplicate(song))throw Error(`${description}已点过或正在播放，请再点一次换歌。`);
        stage='播放音源';
        const started=await play(song,false,{companionPick:true});if(!isActive())return;
        if(!started){
          const notice=DOC.querySelector(`#${ID} .selene-playback-notice`)?.textContent;
          throw Error(`找到了${description}，但未能开始播放。${notice||'请查看播放器提示，或手动点播放。'}`);
        }
        markCompanionPicked(song,info);
        const display=visibleCompanionSongReply(normalizeCompanionReply(reply,info)),messages=companionMessages(info);
        messages.push({role:'assistant',content:display.slice(0,1600),time:Date.now()});
        setCompanionMessages(messages,info);save();
        if(userText)await speakCompanionReply(display,info);
      },
      onError:error=>reportCompanionPick(label,stage,error?.message||'未知错误',error?.status),
    });
  }
  function fulfillCompanionSongRequest(userText){return uniqueCompanionRecommendation({userText});}
  function askCompanionToPick(mood=''){return uniqueCompanionRecommendation({mood});}
  function showMoodPicker(){const moods=['开心','失眠','想念','治愈','浪漫','战斗','雨天','安静'];openCompanionFeature('☾ 心情匹配',`<p>现在是什么心情？角色会结合角色卡的时代、世界观与最新剧情，挑选真正适合此刻的一首歌或原声。</p><div class="mood-grid">${moods.map(m=>`<button data-mood="${m}">${m}</button>`).join('')}</div>`,e=>{const mood=e.target.closest('[data-mood]')?.dataset.mood;if(mood){closeCompanionSheet();askCompanionToPick(mood);}});}
  function askCurrentLyric(){const lyric=String(currentLyricWords||'').trim();if(!lyric){toast('warning','当前还没有歌词');return;}openCompanionDialog();sendCompanionMessage(`刚才这句歌词“${lyric.slice(0,300)}”，你觉得是什么意思？它让你想到什么？`);}
  function bindCompanionLyrics(el){const lyric=el?.querySelector('.lyrics');if(!lyric||lyric.dataset.companionBound)return;lyric.dataset.companionBound='1';lyric.title='点击问角色这句歌词';lyric.style.cursor='pointer';lyric.addEventListener('click',askCurrentLyric);}
  function companionViewport(){const view=ROOT.visualViewport;return{left:Number(view?.offsetLeft)||0,top:Number(view?.offsetTop)||0,width:Number(view?.width)||ROOT.innerWidth||390,height:Number(view?.height)||ROOT.innerHeight||700};}
  function companionCompactViewport(){const view=companionViewport();return view.width<=520||!!ROOT.matchMedia?.('(hover:none) and (pointer:coarse)')?.matches;}
  function companionPositionKey(mini=!!settings.companionMini){return companionCompactViewport()?(mini?'companionMobileMiniPosition':'companionMobilePosition'):(mini?'companionMiniPosition':'companionPosition');}
  function fitCompanionToViewport(dialog){if(!dialog)return;refreshStableMobileViewport();if(mobileKeyboardOpen())return;const view=companionViewport(),compact=companionCompactViewport();dialog.style.setProperty('--companion-vv-width',`${Math.max(1,view.width-16)}px`);dialog.style.setProperty('--companion-vv-height',`${Math.max(1,view.height-16)}px`);dialog.classList.toggle('companion-compact',compact);}
  function placeCompanion(dialog,left,top){if(!dialog)return;fitCompanionToViewport(dialog);const view=companionViewport(),rect=dialog.getBoundingClientRect(),width=Math.max(1,rect.width||dialog.offsetWidth),height=Math.max(1,rect.height||dialog.offsetHeight),minX=view.left+4,minY=view.top+4,maxX=Math.max(minX,view.left+view.width-width-4),maxY=Math.max(minY,view.top+view.height-height-4),wantedX=Number.isFinite(Number(left))?Number(left):minX,wantedY=Number.isFinite(Number(top))?Number(top):minY,x=Math.max(minX,Math.min(maxX,wantedX)),y=Math.max(minY,Math.min(maxY,wantedY));dialog.style.setProperty('left',`${x}px`,'important');dialog.style.setProperty('top',`${y}px`,'important');dialog.style.setProperty('right','auto','important');dialog.style.setProperty('bottom','auto','important');return{left:Math.round(x),top:Math.round(y)};}
  function defaultCompanionPosition(dialog=DOC.getElementById(`${ID}-companion`),mini=!!settings.companionMini){if(!dialog)return;fitCompanionToViewport(dialog);const view=companionViewport(),rect=dialog.getBoundingClientRect(),width=Math.max(1,rect.width||dialog.offsetWidth),height=Math.max(1,rect.height||dialog.offsetHeight),gap=companionCompactViewport()?8:mini?18:22,bottom=companionCompactViewport()?8:mini?90:74;return placeCompanion(dialog,view.left+view.width-width-gap,view.top+view.height-height-bottom);}
  function persistCompanionPosition(dialog,mini,edge){const rect=dialog.getBoundingClientRect();settings[companionPositionKey(mini)]={left:Math.round(rect.left),top:Math.round(rect.top),...(edge?{edge}:{})};save();}
  function applyCompanionPosition(dialog=DOC.getElementById(`${ID}-companion`)){if(!dialog||dialog.classList.contains('pointer-interacting'))return;bindCompanionDragging(dialog);if(mobileKeyboardOpen()){emitPublicState();return;}fitCompanionToViewport(dialog);const mood=dialog.querySelector('[data-companion-mode]');if(mood){const roster=companionRoster(baseCompanionCharacter());mood.textContent=dialog.classList.contains('companion-phone-home')?`${(roster.members||[]).length} 位联系人 · ${(roster.groups||[]).length} 个群聊`:`心情 · ${companionMood()}`;}const position=settings[companionPositionKey()];if(position&&Number.isFinite(Number(position.left))&&Number.isFinite(Number(position.top))){
      const view=companionViewport(),width=dialog.getBoundingClientRect().width;
      const left=position.edge==='left'?view.left+4:position.edge==='right'?view.left+view.width-width-4:position.left;
      placeCompanion(dialog,left,position.top);
    }else defaultCompanionPosition(dialog);placeCompanionPickToast();emitPublicState();}
  function bindCompanionDragging(dialog){
    if(!dialog||dialog.dataset.dragBound)return;dialog.dataset.dragBound='1';
    const head=dialog.querySelector('.companion-head'),avatar=dialog.querySelector('.companion-avatar-button');
    let drag=null;
    const begin=e=>{fitCompanionToViewport(dialog);const rect=dialog.getBoundingClientRect();return{id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,view:companionViewport(),dx:0,dy:0,moved:false};};
    const preview=(drag,e)=>{
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      drag.moved=true;companionDragged=true;
      const view=drag.view,left=Math.max(view.left+4,Math.min(Math.max(view.left+4,view.left+view.width-drag.width-4),drag.left+dx)),top=Math.max(view.top+4,Math.min(Math.max(view.top+4,view.top+view.height-drag.height-4),drag.top+dy));
      drag.dx=left-drag.left;drag.dy=top-drag.top;
      dialog.style.setProperty('transform',`translate3d(${drag.dx}px,${drag.dy}px,0)`,'important');e.preventDefault();
    };
    const commit=(drag,mini)=>{
      dialog.style.removeProperty('transform');
      if(drag.moved){
        let left=drag.left+drag.dx,edge;
        if(mini){
          const {left:start,width}=drag.view;
          edge=left+drag.width/2<start+width/2?'left':'right';
          left=edge==='left'?start+4:start+width-drag.width-4;
        }
        placeCompanion(dialog,left,drag.top+drag.dy);persistCompanionPosition(dialog,mini,edge);
      }
      ROOT.setTimeout(()=>{companionDragged=false;},0);
    };
    head.onpointerdown=e=>{
      const onAvatar=!!e.target.closest('.companion-avatar-button'),mini=!!settings.companionMini;
      if((mini&&!onAvatar)||e.target.closest('button:not(.companion-avatar-button)')||(e.pointerType==='mouse'&&e.button!==0))return;
      drag={...begin(e),mini,handle:onAvatar?avatar:head};companionDragged=false;
      drag.handle.setPointerCapture?.(e.pointerId);e.preventDefault();
    };
    head.onpointermove=e=>{if(drag?.id===e.pointerId)preview(drag,e);};
    const end=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const previous=drag;drag=null;
      try{previous.handle.releasePointerCapture?.(previous.id);}catch{}
      commit(previous,previous.mini);
    };
    head.onpointerup=end;head.onpointercancel=end;head.onlostpointercapture=end;
    optimizeWindowInteractions(dialog,[head]);
  }
  function companionWallpaperUrl(value){
    const text=String(value||'').trim();
    if(/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(text))return text;
    try{const url=new URL(text);return /^https?:$/.test(url.protocol)?url.href:'';}catch{return '';}
  }
  function syncCompanionWallpaper(dialog){
    const mode=['white','night','image'].includes(settings.companionBackground)?settings.companionBackground:'cover';
    dialog.dataset.wallpaper=mode;
    const image=companionWallpaperUrl(settings.companionWallpaper);
    dialog.style.setProperty('--companion-wallpaper',image?`url(${JSON.stringify(image)})`:'none');
    syncCompanionTheme(dialog);
  }
  const companionToneCache=new Map(),companionToneLoads=new Map();
  function colorLuminance(color){
    const value=String(color||'').trim();let rgb;
    if(/^#[\da-f]{3,8}$/i.test(value)){let hex=value.slice(1);if(hex.length===3||hex.length===4)hex=hex.slice(0,3).split('').map(c=>c+c).join('');rgb=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));}
    else rgb=value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i)?.slice(1,4).map(Number);
    if(!rgb||rgb.some(c=>!Number.isFinite(c)))return null;
    const linear=rgb.map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});
    return linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
  }
  function companionImageTone(url){
    if(companionToneCache.has(url))return companionToneCache.get(url);
    const pending=new Promise(resolve=>{
      const image=new ROOT.Image();image.crossOrigin='anonymous';let timer;
      const finish=tone=>{ROOT.clearTimeout(timer);image.onload=image.onerror=null;companionToneLoads.delete(image);resolve(tone);};
      companionToneLoads.set(image,()=>{finish(null);image.src='';});
      image.onload=()=>{try{
        const canvas=DOC.createElement('canvas');canvas.width=canvas.height=16;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,16,16);
        const pixels=ctx.getImageData(0,0,16,16).data;let sum=0,weight=0;
        for(let i=0;i<pixels.length;i+=4){const alpha=pixels[i+3]/255;sum+=(colorLuminance(`rgb(${pixels[i]},${pixels[i+1]},${pixels[i+2]})`)||0)*alpha;weight+=alpha;}
        finish(weight?sum/weight>.42?'light':'dark':null);
      }catch{finish(null);}};
      image.onerror=()=>finish(null);timer=ROOT.setTimeout(()=>{finish(null);image.src='';},3500);image.src=url;
    });
    companionToneCache.set(url,pending);
    if(companionToneCache.size>24)companionToneCache.delete(companionToneCache.keys().next().value);
    return pending;
  }
  function syncCompanionTheme(dialog){
    const mode=dialog.dataset.wallpaper;
    const playerStyle=ROOT.getComputedStyle(DOC.getElementById(ID)||dialog),text=playerStyle.getPropertyValue('--smp-text');
    const luminance=colorLuminance(text);
    const fallback=luminance===null?(ROOT.matchMedia?.('(prefers-color-scheme:dark)').matches?'dark':'light'):luminance>.45?'dark':'light';
    const image=mode==='image'?companionWallpaperUrl(settings.companionWallpaper):mode==='cover'?companionWallpaperUrl(current?.cover):'';
    const previous=image&&dialog.dataset.toneSource===image?dialog.dataset.tone:null;
    dialog.dataset.tone=mode==='white'?'light':mode==='night'?'dark':previous||fallback;
    dialog.dataset.toneSource=image;
    if(image)companionImageTone(image).then(tone=>{
      if(tone&&!disposed&&dialog.isConnected&&dialog.dataset.toneSource===image&&dialog.dataset.wallpaper===mode)dialog.dataset.tone=tone;
    });
  }
  function storeCompanionWallpaper(mode,image=settings.companionWallpaper){
    const previous={mode:settings.companionBackground,image:settings.companionWallpaper};
    settings.companionBackground=mode;settings.companionWallpaper=image;
    if(!persistSettings()){settings.companionBackground=previous.mode;settings.companionWallpaper=previous.image;return false;}
    const dialog=DOC.getElementById(`${ID}-companion`);if(dialog)syncCompanionWallpaper(dialog);
    return true;
  }
  async function companionWallpaperFromFile(file){
    if(!file||!String(file.type||'').startsWith('image/'))throw Error('请选择图片文件');
    if(file.size>20*1024*1024)throw Error('背景图片不能超过 20 MB');
    const url=URL.createObjectURL(file);
    try{
      const image=new ROOT.Image();image.src=url;
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('无法读取这张图片'));});
      const scale=Math.min(1,1440/Math.max(image.naturalWidth,image.naturalHeight));
      const canvas=DOC.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
      const context=canvas.getContext('2d');context.drawImage(image,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.8);
    }finally{URL.revokeObjectURL(url);}
  }
  function ensureCompanionWallpaperEditor(panel){
    let editor=panel.querySelector('.companion-wallpaper-editor');
    if(!editor){
      editor=DOC.createElement('div');editor.className='companion-wallpaper-editor';
      editor.innerHTML='<b>聊天背景</b><label>背景样式<select data-wallpaper-mode aria-label="聊天背景"><option value="cover">跟随歌曲封面</option><option value="white">iMessage 纯白</option><option value="night">iMessage 深色</option><option value="image">自定义图片</option></select></label><div class="companion-wallpaper-actions"><label class="companion-avatar-upload">上传背景<input type="file" accept="image/*" data-wallpaper-upload hidden></label><button type="button" data-wallpaper-reset>恢复默认</button></div><label>背景图片链接<input type="url" data-wallpaper-url placeholder="https://…"></label><button type="button" data-wallpaper-apply>应用图片链接</button><small data-wallpaper-status>图片自动压缩并保存在当前浏览器，接收气泡会透出背景。</small>';
      panel.querySelector('.companion-settings-head').after(editor);
      const mode=editor.querySelector('[data-wallpaper-mode]'),input=editor.querySelector('[data-wallpaper-url]'),status=editor.querySelector('[data-wallpaper-status]');
      editor.onchange=async event=>{
        event.stopPropagation();
        if(event.target===mode){storeCompanionWallpaper(mode.value);syncCompanionWallpaperEditor(editor);return;}
        if(event.target.matches('[data-wallpaper-upload]')){
          const file=event.target.files?.[0];if(!file)return;
          status.textContent='正在处理背景…';
          try{const image=await companionWallpaperFromFile(file);if(storeCompanionWallpaper('image',image))status.textContent='背景已保存到当前浏览器';else status.textContent='保存失败，本地存储空间不足或不可写';}catch(error){status.textContent=error.message;}
          event.target.value='';syncCompanionWallpaperEditor(editor);
        }
      };
      editor.querySelector('[data-wallpaper-apply]').onclick=()=>{
        const image=companionWallpaperUrl(input.value);
        if(!image){status.textContent='请填写有效的 http 或 https 图片链接';return;}
        if(storeCompanionWallpaper('image',image))status.textContent='背景已更新';else status.textContent='背景保存失败';syncCompanionWallpaperEditor(editor);
      };
      editor.querySelector('[data-wallpaper-reset]').onclick=()=>{storeCompanionWallpaper('cover','');syncCompanionWallpaperEditor(editor);status.textContent='已恢复歌曲封面背景';};
    }
    syncCompanionWallpaperEditor(editor);
  }
  function syncCompanionWallpaperEditor(editor){
    editor.querySelector('[data-wallpaper-mode]').value=settings.companionBackground||'cover';
    editor.querySelector('[data-wallpaper-url]').value=String(settings.companionWallpaper||'').startsWith('data:')?'':settings.companionWallpaper||'';
  }
  function showCompanionSheet(dialog,panel){
    if(!dialog||!panel)return;
    if(!dialog.classList.contains('companion-sheet-open'))dialog._sheetReturnFocus=DOC.activeElement;
    for(const sheet of dialog.querySelectorAll('.companion-settings,.companion-feature'))sheet.hidden=sheet!==panel;
    dialog.classList.add('companion-sheet-open');
    for(const child of dialog.children)if(child!==panel&&!child.matches('.companion-settings,.companion-feature'))child.inert=true;
    panel.querySelector('[data-sheet-close],[data-settings-close]')?.focus({preventScroll:true});
  }
  function closeCompanionSheet(dialog=DOC.getElementById(`${ID}-companion`)){
    if(!dialog)return;
    for(const panel of dialog.querySelectorAll('.companion-settings,.companion-feature'))panel.hidden=true;
    dialog.classList.remove('companion-sheet-open');
    for(const child of dialog.children)child.inert=false;
    const previous=dialog._sheetReturnFocus;dialog._sheetReturnFocus=null;
    if(previous?.isConnected)previous.focus({preventScroll:true});
  }
  function organizeCompanionSettings(panel){
    if(panel.dataset.organized)return;panel.dataset.organized='1';
    const group=(title,nodes,open=false)=>{
      const section=DOC.createElement('details');section.className='companion-setting-group';section.open=open;
      const summary=DOC.createElement('summary');summary.textContent=title;section.append(summary);
      const body=DOC.createElement('div');body.className='companion-setting-group-body';section.append(body);
      for(const node of nodes.filter(Boolean))body.append(node);panel.append(section);return body;
    };
    const field=name=>panel.querySelector(`[name=${name}]`)?.closest('label');
    group('模型与连接',[field('companionMode'),panel.querySelector('[data-companion-custom]'),field('companionMaxTokens'),...Array.from(panel.children).filter(node=>node.tagName==='SMALL')],true);
    group('自动回应与语音',['companionAutoSong','companionAutoLimit','companionQuiet','companionDuoMode','companionTts','companionAutoTicket'].map(field));
    group('聊天背景',[panel.querySelector('.companion-wallpaper-editor')]);
    const sources=group('人设与预设',[panel.querySelector('.companion-preset-editor')]);
    const read=DOC.createElement('button');read.type='button';read.className='companion-context-button';read.textContent='查看当前人设与关联世界书';read.onclick=showCompanionContextSources;sources.prepend(read);
    const note=DOC.createElement('p');note.className='companion-setting-note';note.textContent='读取当前联系人角色卡、User Persona、当前聊天设定与适用世界书；自定义预设会保留。';sources.prepend(note);
    const clear=panel.querySelector('[data-companion-clear]');if(clear)group('对话管理',[clear]);
  }
  async function showCompanionContextSources(){
    const info=companionCharacter(),key=companionConversationKey(info),dialog=DOC.getElementById(`${ID}-companion`);
    openCompanionFeature('人设与关联世界书','<p>正在读取当前会话资料…</p>');
    const panel=dialog?.querySelector('.companion-feature');
    const [names,world]=await Promise.all([companionAttachedBookNames(info),companionWorldText(info)]);
    if(!panel?.isConnected||panel.hidden||key!==companionConversationKey(companionCharacter())||panel.querySelector('.companion-sheet-head b')?.textContent!=='人设与关联世界书')return;
    const card=info.isGroup?companionGroupCardText(info):companionRoleCardText(info);
    const section=(name,text)=>`<details class="companion-source-block"><summary>${esc(name)}</summary><pre>${esc(text||'暂无可读取的资料')}</pre></details>`;
    panel.querySelector('.companion-sheet-body').innerHTML=`<p class="companion-setting-note">当前联系人：${esc(info.name)}。世界书按只读方式筛选常驻与直接关键词；不写入或激活酒馆条目。</p>${section('角色卡与当前聊天设定',card)}${section('User Persona',companionUserPersona(info))}${section(`关联世界书 · ${names.length}`,names.join('\n'))}${section('本次只读匹配的世界书资料',world)}`;
  }
  function organizeCompanionTools(dialog){
    const tools=dialog.querySelector('.companion-tools');if(!tools||tools.querySelector('[data-companion-more]'))return;
    const secondary=[['选歌与收藏',['pick','mood','ours']],['一起听过',['memory','duration','ticket']]];
    for(const [,items] of secondary)for(const name of items)tools.querySelector(`[data-companion-${name}]`)?.classList.add('companion-tool-secondary');
    const more=DOC.createElement('button');more.type='button';more.dataset.companionMore='';more.textContent='更多功能';more.setAttribute('aria-haspopup','dialog');
    more.onclick=()=>{
      const markup=secondary.map(([title,items])=>`<section class="companion-tool-section"><h4>${title}</h4><div class="companion-tool-grid">${items.map(name=>{const button=tools.querySelector(`[data-companion-${name}]`);return `<button type="button" data-tool-action="${name}" ${button?.disabled?'disabled':''}>${esc(button?.textContent||name)}</button>`;}).join('')}</div></section>`).join('');
      openCompanionFeature('陪听工具',markup,event=>{const name=event.target.closest('[data-tool-action]')?.dataset.toolAction;if(!name)return;const original=tools.querySelector(`[data-companion-${name}]`);if(original&&!original.disabled){closeCompanionSheet(dialog);original.click();}});
    };
    tools.append(more);
  }
  function syncCompanionAppearance(){const dialog=DOC.getElementById(`${ID}-companion`);if(!dialog)return;dialog.dataset.skin=settings.skin||'albumglass';syncCompanionWallpaper(dialog);dialog.classList.toggle('companion-mini',!!settings.companionMini);dialog.setAttribute('aria-label',settings.companionMini?'角色陪听悬浮头像':'角色陪听');const cover=current?.cover?`url("${String(current.cover).replace(/["\\]/g,'\\$&')}")`:'none';dialog.style.setProperty('--companion-cover',cover);const avatar=dialog.querySelector('.companion-avatar-button');if(avatar)avatar.title=settings.companionMini?'拖动头像，点击恢复角色陪听':'拖动窗口，轻点缩成角色头像';applyCompanionPosition(dialog);const panel=dialog.querySelector('.companion-settings');if(panel&&!panel.querySelector('[data-companion-clear]')){const button=DOC.createElement('button');button.type='button';button.dataset.companionClear='';button.textContent='清空当前角色的陪听对话';button.onclick=()=>{if(!ROOT.confirm?.('清空当前角色的全部陪听对话？'))return;setCompanionMessages([]);save();renderCompanionDialog();toast('success','陪听对话已清空');};panel.appendChild(button);}}
  function ensureCompanionStyle(){if(DOC.getElementById(`${ID}-companion-style`))return;DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-companion-style">
  #${ID}-companion{--cp-bg:#171923f4;--cp-panel:#ffffff10;--cp-text:#f7f4ee;--cp-muted:#c9c1d0;--cp-accent:#d9c27c;position:fixed;z-index:2147483000;right:22px;bottom:74px;width:min(360px,calc(100vw - 24px));height:min(520px,calc(100dvh - 28px));min-width:280px;min-height:330px;display:flex;flex-direction:column;overflow:hidden;resize:both;color:var(--cp-text);background:var(--cp-bg);border:1px solid color-mix(in srgb,var(--cp-accent) 52%,transparent);border-radius:18px;box-shadow:0 20px 55px #000a;font:14px/1.45 system-ui;isolation:isolate;color-scheme:dark}#${ID}-companion:before{content:'';position:absolute;inset:-28px;z-index:-2;background-image:var(--companion-cover);background-size:cover;background-position:center;filter:blur(35px) saturate(1.45);opacity:.25}#${ID}-companion:after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(150deg,color-mix(in srgb,var(--cp-bg) 90%,transparent),var(--cp-bg))}#${ID}-companion[hidden]{display:none!important}#${ID}-companion[data-skin=red]{--cp-bg:#720e1aec;--cp-panel:#fff4df18;--cp-accent:#e1bd72}#${ID}-companion[data-skin=white]{--cp-bg:#f8f8f8f2;--cp-panel:#00000009;--cp-text:#292929;--cp-muted:#666;--cp-accent:#888;color-scheme:light}#${ID}-companion[data-skin=black]{--cp-bg:#090909f2;--cp-accent:#aaa}#${ID}-companion[data-skin=blue]{--cp-bg:#0d3556ec;--cp-accent:#8fc8ff}#${ID}-companion[data-skin=cream]{--cp-bg:#fff3dff2;--cp-panel:#7b4c1710;--cp-text:#514337;--cp-muted:#806d5d;--cp-accent:#c99055;color-scheme:light}#${ID}-companion[data-skin=green]{--cp-bg:#17442dec;--cp-accent:#9bddb3}#${ID}-companion[data-skin=albumglass]{--cp-bg:#11141bc9;--cp-panel:#ffffff14;--cp-accent:#fff}#${ID}-companion *{box-sizing:border-box}#${ID}-companion button,#${ID}-companion textarea,#${ID}-companion input,#${ID}-companion select{font:inherit;color:inherit}#${ID}-companion button{cursor:pointer;border:1px solid color-mix(in srgb,var(--cp-text) 20%,transparent);border-radius:9px;background:var(--cp-panel);padding:6px 9px}#${ID}-companion button:hover{border-color:var(--cp-accent);background:color-mix(in srgb,var(--cp-accent) 18%,var(--cp-panel))}#${ID}-companion .companion-head{position:relative;z-index:3;display:flex;align-items:center;gap:9px;flex:0 0 auto;padding:8px 10px;border-bottom:1px solid color-mix(in srgb,var(--cp-text) 12%,transparent);background:var(--cp-panel);cursor:move;touch-action:none}#${ID}-companion .companion-avatar-button{position:relative;padding:0;border-radius:50%;flex:0 0 42px;width:42px;height:42px;overflow:visible}#${ID}-companion .companion-avatar{width:100%;height:100%;border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#8c769d,#d6b86c)}#${ID}-companion .companion-avatar-button:after{content:'♫';position:absolute;right:-4px;bottom:-4px;width:18px;height:18px;display:grid;place-items:center;border-radius:50%;background:var(--cp-accent);color:#17171b;font-size:10px}#${ID}-companion .companion-identity{min-width:0;flex:1}#${ID}-companion .companion-identity b,#${ID}-companion .companion-identity small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID}-companion .companion-identity small{color:var(--cp-muted);font-size:11px}#${ID}-companion .quiet-dot{font-size:11px;color:var(--cp-accent)}#${ID}-companion .companion-close{font-size:20px;line-height:1}#${ID}-companion .companion-song{flex:0 0 auto;padding:7px 10px;color:var(--cp-accent);background:var(--cp-panel);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID}-companion .companion-messages{flex:1 1 auto;min-height:0;overflow:auto;padding:11px 10px;display:flex;flex-direction:column;gap:8px}#${ID}-companion .companion-empty{margin:auto;max-width:260px;text-align:center;color:var(--cp-muted)}#${ID}-companion .companion-message{max-width:88%;padding:8px 10px;border-radius:13px;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 9%,transparent)}#${ID}-companion .companion-message.user{align-self:flex-end;background:color-mix(in srgb,var(--cp-accent) 35%,#665477);border-bottom-right-radius:4px}#${ID}-companion .companion-message.assistant{align-self:flex-start;background:var(--cp-panel);border-bottom-left-radius:4px}#${ID}-companion .companion-typing{color:var(--cp-accent);font-style:italic}#${ID}-companion .companion-tools{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px 0}#${ID}-companion .companion-tools button{font-size:10px;padding:3px 6px}#${ID}-companion .companion-form{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin:0;padding:8px 8px 9px}#${ID}-companion textarea,#${ID}-companion input,#${ID}-companion select{width:100%;padding:8px;border:1px solid color-mix(in srgb,var(--cp-text) 20%,transparent);border-radius:9px;background:color-mix(in srgb,var(--cp-bg) 82%,#000);outline:0}#${ID}-companion textarea{min-height:42px;max-height:100px;resize:vertical}#${ID}-companion textarea:focus,#${ID}-companion input:focus,#${ID}-companion select:focus{border-color:var(--cp-accent)}#${ID}-companion .companion-send{min-width:54px;background:color-mix(in srgb,var(--cp-accent) 28%,var(--cp-panel))}#${ID}-companion button:disabled,#${ID}-companion textarea:disabled{opacity:.55;cursor:wait}#${ID}-companion .companion-settings,#${ID}-companion .companion-feature{position:absolute;z-index:8;inset:58px 7px 7px;overflow:auto;padding:12px;background:color-mix(in srgb,var(--cp-bg) 96%,transparent);border:1px solid color-mix(in srgb,var(--cp-text) 15%,transparent);border-radius:14px;box-shadow:0 18px 45px #0009;backdrop-filter:blur(24px)}#${ID}-companion .companion-settings[hidden],#${ID}-companion .companion-feature[hidden]{display:none}#${ID}-companion .companion-settings-head,#${ID}-companion .companion-sheet-head{position:sticky;top:-12px;display:flex;align-items:center;justify-content:space-between;margin:-12px -12px 10px;padding:10px 12px;background:var(--cp-bg);z-index:2}#${ID}-companion .companion-settings label{display:block;margin:8px 0}#${ID}-companion .inline-setting{display:grid!important;grid-template-columns:auto 1fr;align-items:center;gap:8px}#${ID}-companion .inline-setting input{width:auto}#${ID}-companion .model-fetch{position:relative;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center;gap:7px;min-width:0}#${ID}-companion .model-combobox{position:relative;display:block;min-width:0}#${ID}-companion .model-combobox input{min-width:0!important;width:100%!important;padding-right:38px!important}#${ID}-companion .model-combobox [data-toggle-models]{position:absolute;right:2px;top:2px;bottom:2px;width:34px;min-width:0;padding:0;border:0!important;border-radius:7px;background:transparent!important;box-shadow:none!important;color:var(--cp-muted);pointer-events:none}#${ID}-companion .model-combobox .model-native-picker{position:absolute!important;right:2px!important;top:2px!important;bottom:2px!important;z-index:2;width:34px!important;min-width:0!important;height:calc(100% - 4px)!important;min-height:0!important;padding:0!important;border:0!important;opacity:0!important;cursor:pointer}#${ID}-companion [data-model-status]{display:block;color:var(--cp-muted);margin-top:5px}#${ID}-companion .companion-song-list>div{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid color-mix(in srgb,var(--cp-text) 12%,transparent)}#${ID}-companion .companion-song-list span{min-width:0;flex:1}#${ID}-companion .companion-song-list b,#${ID}-companion .companion-song-list small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID}-companion .memory-card,#${ID}-companion .ticket-card{display:block;margin:9px 0;padding:11px;border:1px dashed color-mix(in srgb,var(--cp-accent) 55%,transparent);border-radius:12px;background:var(--cp-panel)}#${ID}-companion .memory-card small,#${ID}-companion .ticket-card small,#${ID}-companion .ticket-card b{display:block}#${ID}-companion .ticket-card small{color:var(--cp-muted);font-size:10px;letter-spacing:.5px}#${ID}-companion .mood-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}#${ID}-companion.companion-mini{width:58px!important;height:58px!important;min-width:58px!important;min-height:58px!important;max-width:58px!important;max-height:58px!important;resize:none;border-radius:50%;overflow:visible;background:transparent;border:0;box-shadow:none}#${ID}-companion.companion-mini:before,#${ID}-companion.companion-mini:after,#${ID}-companion.companion-mini>*:not(.companion-head){display:none!important}#${ID}-companion.companion-mini .companion-head{display:block;padding:4px;border:0;background:var(--cp-bg);border-radius:50%;box-shadow:0 8px 24px #0008;cursor:grab}#${ID}-companion.companion-mini .companion-avatar-button{display:block;width:50px;height:50px}#${ID}-companion.companion-mini .companion-identity,#${ID}-companion.companion-mini .companion-close{display:none}
  #${ID}-companion-notice{position:fixed;z-index:2147483647;box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:8px;padding:10px 11px;border:1px solid #f4d2ab45;border-radius:13px;background:#2b2134f5;color:#fff7ec;box-shadow:0 8px 28px #0006;font:12px/1.45 system-ui;overflow-wrap:anywhere}
  #${ID}-companion-notice [role=status]{max-height:7em;overflow:auto}
  #${ID}-companion-notice button{appearance:none;border:0;padding:0 3px;background:transparent;color:inherit;font:16px/1 system-ui;cursor:pointer}
  #${ID}-companion .companion-duration-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}#${ID}-companion .companion-duration-summary article{min-width:0;padding:11px 5px;text-align:center;border:1px solid color-mix(in srgb,var(--cp-accent) 32%,transparent);border-radius:12px;background:linear-gradient(145deg,color-mix(in srgb,var(--cp-accent) 15%,var(--cp-panel)),var(--cp-panel))}#${ID}-companion .companion-duration-summary b,#${ID}-companion .companion-duration-summary small{display:block}#${ID}-companion .companion-duration-summary b{overflow-wrap:anywhere;color:var(--cp-accent);font-size:13px}#${ID}-companion .companion-duration-summary small,#${ID}-companion .companion-duration-note,#${ID}-companion .companion-duration-song small{color:var(--cp-muted);font-size:10px}#${ID}-companion .companion-duration-note{line-height:1.6}#${ID}-companion .companion-duration-song{display:flex;align-items:center;gap:8px}#${ID}-companion .companion-duration-song span{min-width:0;flex:1}#${ID}-companion .companion-duration-song b,#${ID}-companion .companion-duration-song small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#${ID}-companion .companion-duration-song strong{flex:0 0 auto;color:var(--cp-accent);font-size:11px}
  #${ID}-companion .companion-avatar-button{display:grid!important;place-items:center;padding:2px!important;border:2px solid color-mix(in srgb,var(--cp-accent) 78%,#fff)!important;border-radius:50%!important;overflow:visible!important;background:var(--cp-bg)!important;box-shadow:0 4px 14px #0007;touch-action:none;user-select:none;-webkit-user-select:none}#${ID}-companion .companion-avatar-button:after{content:none!important}#${ID}-companion .companion-avatar{display:block;width:100%;height:100%;border-radius:50%!important;object-fit:cover;pointer-events:none}#${ID}-companion .quiet-dot{position:absolute;right:-5px;bottom:-4px;display:grid;place-items:center;width:19px;height:19px;border:2px solid var(--cp-bg);border-radius:50%;background:var(--cp-accent);color:#17171b;font:700 10px/1 system-ui;pointer-events:none}#${ID}-companion .companion-preset-editor{margin:12px 0;padding:10px;border:1px solid color-mix(in srgb,var(--cp-text) 15%,transparent);border-radius:12px;background:var(--cp-panel)}#${ID}-companion .companion-preset-editor summary{cursor:pointer;font-weight:700}#${ID}-companion .companion-preset-editor textarea{min-height:260px;max-height:48vh;margin:8px 0;font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;resize:vertical}#${ID}-companion .preset-actions{display:flex;justify-content:flex-end;gap:7px}
  #${ID}-companion .companion-avatar-button{position:relative!important;flex:0 0 42px!important;width:42px!important;height:42px!important;min-width:42px!important;min-height:42px!important;max-width:42px!important;max-height:42px!important;aspect-ratio:1!important}#${ID}-companion .companion-avatar{position:absolute!important;inset:3px!important;width:calc(100% - 6px)!important;height:calc(100% - 6px)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;aspect-ratio:1!important;border-radius:50%!important;clip-path:circle(50% at 50% 50%)!important;object-fit:cover!important;object-position:center!important}
  #${ID}-companion.companion-mini{width:62px!important;height:62px!important;min-width:62px!important;min-height:62px!important;max-width:62px!important;max-height:62px!important;resize:none!important;border-radius:50%!important;overflow:visible!important;background:transparent!important;border:0!important;box-shadow:none!important;isolation:auto}#${ID}-companion.companion-mini .companion-head{display:grid!important;place-items:center;width:62px!important;height:62px!important;padding:0!important;border:0!important;background:transparent!important;border-radius:50%!important;box-shadow:none!important;overflow:visible!important;cursor:default!important}#${ID}-companion.companion-mini .companion-avatar-button{display:grid!important;flex:0 0 54px!important;width:54px!important;height:54px!important;min-width:54px!important;min-height:54px!important;max-width:54px!important;max-height:54px!important;padding:3px!important;border-width:2px!important;box-shadow:0 8px 22px #0009,0 0 0 1px color-mix(in srgb,var(--cp-accent) 34%,transparent)!important;cursor:grab!important}#${ID}-companion.companion-mini .companion-avatar-button:active{cursor:grabbing!important}#${ID}-companion.companion-mini .companion-avatar{inset:4px!important;width:calc(100% - 8px)!important;height:calc(100% - 8px)!important;border-radius:50%!important}#${ID}-companion.companion-mini .quiet-dot{right:-3px;bottom:-2px;width:18px;height:18px;font-size:9px}#${ID}-companion.companion-mini .companion-identity,#${ID}-companion.companion-mini .companion-close{display:none!important}
  #${ID}-companion.companion-compact:not(.companion-mini){width:min(350px,var(--companion-vv-width))!important;height:min(500px,var(--companion-vv-height))!important;min-width:0!important;min-height:min(320px,var(--companion-vv-height))!important;max-width:var(--companion-vv-width)!important;max-height:var(--companion-vv-height)!important;resize:none!important;border-radius:18px} @media(max-width:520px),(hover:none) and (pointer:coarse){#${ID}-companion{font-size:13px}#${ID}-companion .companion-head{min-height:58px;background:color-mix(in srgb,var(--cp-bg) 94%,transparent)}#${ID}-companion .companion-message{max-width:92%}#${ID}-companion .companion-settings,#${ID}-companion .companion-feature{inset:58px 6px 6px}}

  /* iMessage surfaces: one alpha layer for the rounded body and short tail. */
  #${ID}-companion:not(.companion-mini){--im-incoming:#50505885;--im-ink:#fff;--im-chrome:#202127ed;--im-muted:#a6a7b0;--im-line:#ffffff12;border:1px solid #ffffff26!important;border-radius:26px!important;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif!important}
  #${ID}-companion:not(.companion-mini)[data-skin=white],#${ID}-companion:not(.companion-mini)[data-skin=cream],#${ID}-companion:not(.companion-mini)[data-wallpaper=white]{--im-incoming:#e5e5eacc;--im-ink:#1c1c1e;--im-chrome:#f8f8faf5;--im-muted:#81818b;--im-line:#0000000c;--cp-text:#1c1c1e;--cp-muted:#81818b;--cp-panel:#00000006;--cp-bg:#fff;color-scheme:light}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=night],#${ID}-companion:not(.companion-mini)[data-wallpaper=image]{--im-incoming:#50505885;--im-ink:#fff;--im-chrome:#202127ed;--im-muted:#b9b9c0;--im-line:#ffffff12;--cp-text:#f5f5f7;--cp-muted:#b9b9c0;--cp-panel:#ffffff0c;--cp-bg:#17181c;color-scheme:dark}
  #${ID}-companion:not(.companion-mini):before{inset:0!important;filter:none!important;opacity:1!important;background-image:var(--companion-cover)!important;background-size:cover!important;background-position:center!important}
  #${ID}-companion:not(.companion-mini):after{background:#14151b80!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=white]:before{background:#fff!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=night]:before{background:#111114!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=image]:before{background-image:var(--companion-wallpaper)!important;background-color:#18191d!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=white]:after,#${ID}-companion:not(.companion-mini)[data-wallpaper=night]:after{background:transparent!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=image]:after{background:#00000012!important}
  #${ID}-companion:not(.companion-mini) button{appearance:none!important;-webkit-appearance:none!important;border:1px solid var(--im-line)!important;border-radius:14px!important;background:var(--cp-panel)!important;color:var(--cp-text)!important;text-shadow:none!important;box-shadow:none!important;cursor:pointer}
  #${ID}-companion:not(.companion-mini) button:hover{background:color-mix(in srgb,var(--cp-text) 12%,transparent)!important}
  #${ID}-companion:not(.companion-mini) button:focus-visible{outline:2px solid #3b9bff!important;outline-offset:2px!important}
  #${ID}-companion:not(.companion-mini) .companion-head{min-height:80px!important;padding:10px 14px!important;background:var(--im-chrome)!important;border-bottom:1px solid var(--im-line)!important;box-shadow:none!important;gap:10px!important}
  #${ID}-companion:not(.companion-mini) .companion-head .companion-avatar-button{width:46px!important;height:46px!important;min-width:46px!important;min-height:46px!important;flex-basis:46px!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important}
  #${ID}-companion:not(.companion-mini) .companion-head .companion-avatar{inset:0!important;width:100%!important;height:100%!important}
  #${ID}-companion:not(.companion-mini) .companion-avatar-button .quiet-dot{display:none!important}
  #${ID}-companion:not(.companion-mini) .companion-identity b{font-size:15px!important;font-weight:600!important;color:var(--cp-text)!important}
  #${ID}-companion:not(.companion-mini) .companion-identity small{font-size:11px!important;color:var(--im-muted)!important;margin-top:3px}
  #${ID}-companion:not(.companion-mini) .companion-head .companion-settings-button,#${ID}-companion:not(.companion-mini) .companion-head .companion-close{width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;flex-basis:30px!important;border:0!important;border-radius:50%!important;background:var(--cp-panel)!important;color:var(--cp-text)!important}
  #${ID}-companion:not(.companion-mini) .companion-modes{padding:5px 12px!important;background:var(--im-chrome)!important;border:0!important;box-shadow:none!important}
  #${ID}-companion:not(.companion-mini) .companion-modebar{gap:8px!important;min-height:28px!important}
  #${ID}-companion:not(.companion-mini) .companion-modebar>b{font-size:12px!important;font-weight:500!important;color:var(--im-muted)!important}
  #${ID}-companion:not(.companion-mini) .companion-modebar button{background:transparent!important;border:0!important;color:#3b9bff!important;border-radius:999px!important;font-size:12px!important}
  #${ID}-companion:not(.companion-mini) .companion-song{padding:8px 14px!important;min-height:32px!important;font-size:11px!important;color:var(--cp-text)!important;background:var(--im-chrome)!important;border-top:1px solid var(--im-line)!important;border-bottom:1px solid var(--im-line)!important}
  #${ID}-companion:not(.companion-mini) .companion-messages{padding:16px 16px 22px!important;gap:0!important;background:transparent!important;scrollbar-width:thin;scrollbar-color:#8886 transparent}
  #${ID}-companion .companion-imessage-row{display:flex;align-items:flex-end;gap:8px;flex-shrink:0;max-width:100%;margin:14px 0 0}
  #${ID}-companion .companion-imessage-row.user{justify-content:flex-end}
  #${ID}-companion .companion-imessage-row.continuation{margin-top:5px}
  #${ID}-companion .companion-message-stack{display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:84%}
  #${ID}-companion .companion-imessage-row.user .companion-message-stack{align-items:flex-end}
  #${ID}-companion .companion-imessage-row>.companion-person-face{width:26px;height:26px;flex:0 0 26px}
  #${ID}-companion .companion-imessage-row.continuation>.companion-person-face{visibility:hidden}
  #${ID}-companion .companion-sender{margin:0 12px 4px;color:var(--im-muted);font-size:10px}
  #${ID}-companion:not(.companion-mini) .companion-message{--bubble-color:var(--im-incoming);--tail-mask:linear-gradient(transparent,transparent);--tail-position:left 5px bottom 0;position:relative;isolation:isolate;max-width:100%!important;width:fit-content;padding:8px 14px!important;border:0!important;border-radius:19px!important;background:transparent!important;color:var(--im-ink)!important;box-shadow:none!important;text-shadow:none!important;font:400 14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif!important;white-space:pre-wrap;overflow:visible!important;overflow-wrap:anywhere}
  #${ID}-companion:not(.companion-mini) .companion-message.user{--bubble-color:#00a9f4;--tail-position:right 5px bottom 0;color:#fff!important;align-self:flex-end!important}
  #${ID}-companion .companion-message.assistant.has-tail{--tail-mask:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22white%22%20d%3D%22M0%200H24V13C17%2015%2012%2020%203%2023C1%2023.7%20.2%2023%20.9%2021.7C4%2017%204.5%2014%202.5%2010C1%207.2%20.2%203.5%200%200Z%22%2F%3E%3C%2Fsvg%3E')}
  #${ID}-companion .companion-message.user.has-tail{--tail-mask:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%3E%3Cpath%20fill%3D%22white%22%20d%3D%22M0%200H24V13C17%2015%2012%2020%203%2023C1%2023.7%20.2%2023%20.9%2021.7C4%2017%204.5%2014%202.5%2010C1%207.2%20.2%203.5%200%200Z%22%20transform%3D%22translate%2824%200%29%20scale%28-1%201%29%22%2F%3E%3C%2Fsvg%3E')}
  #${ID}-companion .companion-bubble-surface{display:block;position:absolute;inset:0 0 -6px;pointer-events:none;background:var(--bubble-color);-webkit-mask:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20rx%3D%2219%22%20fill%3D%22white%22%2F%3E%3C%2Fsvg%3E') center top/100% calc(100% - 6px) no-repeat,var(--tail-mask) var(--tail-position)/21px 21px no-repeat;mask:url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20rx%3D%2219%22%20fill%3D%22white%22%2F%3E%3C%2Fsvg%3E') center top/100% calc(100% - 6px) no-repeat,var(--tail-mask) var(--tail-position)/21px 21px no-repeat;-webkit-mask-composite:source-over;mask-composite:add}
  #${ID}-companion .companion-bubble-text{position:relative;z-index:1;color:inherit!important;-webkit-text-fill-color:currentColor!important}
  #${ID}-companion .companion-message-date{flex-shrink:0;margin:16px 0 4px;text-align:center;font-size:10px;font-weight:500;color:var(--im-muted)}
  #${ID}-companion:not(.companion-mini) .companion-typing{margin-top:15px;color:var(--im-muted)!important;font-size:11px!important}
  #${ID}-companion:not(.companion-mini) .companion-tools{padding:9px 12px 0!important;gap:6px!important;flex-wrap:nowrap!important;overflow-x:auto;flex-shrink:0;background:var(--im-chrome)!important;scrollbar-width:none}
  #${ID}-companion:not(.companion-mini) .companion-tools button{flex:0 0 auto!important;white-space:nowrap!important;padding:5px 9px!important;font-size:10px!important;border-radius:999px!important}
  #${ID}-companion:not(.companion-mini) .companion-form{padding:10px 12px 12px!important;gap:8px!important;align-items:end!important;background:var(--im-chrome)!important}
  #${ID}-companion:not(.companion-mini) .companion-form textarea{height:36px!important;min-height:36px!important;max-height:90px!important;padding:8px 13px!important;border:1px solid color-mix(in srgb,var(--cp-text) 17%,transparent)!important;border-radius:20px!important;background:var(--cp-panel)!important;color:var(--cp-text)!important;font-size:13px!important;resize:vertical;box-shadow:none!important}
  #${ID}-companion:not(.companion-mini) .companion-form .companion-send{min-width:32px!important;width:32px!important;height:32px!important;min-height:32px!important;margin-bottom:2px;padding:0!important;border:0!important;border-radius:50%!important;background:#00a9f4!important;color:#fff!important;font:600 22px/1 system-ui!important}
  #${ID}-companion:not(.companion-mini) .companion-settings,#${ID}-companion:not(.companion-mini) .companion-feature{inset:80px 8px 8px!important;background:var(--im-chrome)!important;color:var(--cp-text)!important;border:1px solid var(--im-line)!important;border-radius:20px!important;box-shadow:0 10px 35px #0003!important}
  #${ID}-companion .companion-wallpaper-editor{padding:12px;margin:10px 0 16px;border:1px solid var(--im-line);border-radius:15px;background:var(--cp-panel)}
  #${ID}-companion .companion-wallpaper-actions{display:flex;align-items:center;gap:8px;margin:8px 0}
  #${ID}-companion:not(.companion-mini) .companion-chat-row{border:0!important;border-bottom:1px solid var(--im-line)!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;transform:none!important}
  #${ID}-companion:not(.companion-mini) .companion-phone-back{min-height:28px!important;min-width:28px!important}
  #${ID}-companion.companion-phone-home:not(.companion-mini) .companion-modes{background:var(--im-chrome)!important}

  #${ID}-companion .companion-avatar[hidden]{display:none!important}
  #${ID}-companion:not(.companion-mini) .companion-head{display:grid!important;grid-template-columns:40px minmax(0,1fr) 32px 32px!important;gap:9px!important;height:70px!important;min-height:70px!important;align-items:center!important;padding:12px!important}
  #${ID}-companion:not(.companion-mini) .companion-head .companion-avatar-button{position:relative!important;grid-column:1!important;grid-row:1!important;top:auto!important;left:auto!important;transform:none!important;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important}
  #${ID}-companion:not(.companion-mini) .companion-identity{grid-column:2!important;grid-row:1!important;text-align:left!important;padding:0!important;max-width:100%!important}
  #${ID}-companion:not(.companion-mini) .companion-identity b{font-size:14px!important}
  #${ID}-companion:not(.companion-mini) .companion-identity small{font-size:11px!important;margin-top:3px!important}
  #${ID}-companion:not(.companion-mini) .companion-settings-button{grid-column:3!important;grid-row:1!important}
  #${ID}-companion:not(.companion-mini) .companion-close{grid-column:4!important;grid-row:1!important}
  /* One palette controls chat, sheets and native form controls, above host themes. */
  #${ID}-companion[data-tone=dark]{--im-incoming:#505058b8!important;--im-ink:#f5f5f7!important;--im-chrome:#202127f5!important;--im-muted:#b9bac5!important;--im-line:#ffffff1c!important;--cp-bg:#17181c!important;--cp-panel:#ffffff0f!important;--cp-text:#f5f5f7!important;--cp-muted:#b9bac5!important;--cp-accent:#81b9ff!important;color-scheme:dark!important}
  #${ID}-companion[data-tone=light]{--im-incoming:#e5e5eae0!important;--im-ink:#202127!important;--im-chrome:#f8f8faf7!important;--im-muted:#626573!important;--im-line:#00000015!important;--cp-bg:#f8f8fa!important;--cp-panel:#00000008!important;--cp-text:#202127!important;--cp-muted:#626573!important;--cp-accent:#1976d2!important;color-scheme:light!important}
  #${ID}-companion:not(.companion-mini)[data-tone=light]:after{background:#ffffff55!important}
  #${ID}-companion:not(.companion-mini)[data-tone=dark]:after{background:#10111866!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=white]:after,#${ID}-companion:not(.companion-mini)[data-wallpaper=night]:after{background:transparent!important}
  #${ID}-companion[data-tone]{color:var(--cp-text)!important}
  #${ID}-companion[data-tone] input:not([type=checkbox]),#${ID}-companion[data-tone] select,#${ID}-companion[data-tone] textarea{color:var(--cp-text)!important;-webkit-text-fill-color:var(--cp-text)!important;caret-color:var(--cp-text)!important;background:var(--cp-field,color-mix(in srgb,var(--cp-bg) 92%,var(--cp-text) 8%))!important;border:1px solid var(--im-line)!important;box-shadow:none!important;opacity:1!important;color-scheme:inherit!important}
  #${ID}-companion[data-tone] input::placeholder,#${ID}-companion[data-tone] textarea::placeholder{color:var(--cp-muted)!important;-webkit-text-fill-color:var(--cp-muted)!important;opacity:.9!important}
  #${ID}-companion[data-tone] select option,#${ID}-companion[data-tone] select optgroup{background:var(--cp-bg)!important;color:var(--cp-text)!important;-webkit-text-fill-color:var(--cp-text)!important}
  #${ID}-companion[data-tone] .companion-settings label,#${ID}-companion[data-tone] .companion-settings b,#${ID}-companion[data-tone] .companion-settings summary{color:var(--cp-text)!important;-webkit-text-fill-color:var(--cp-text)!important}
  #${ID}-companion[data-tone] .companion-settings small,#${ID}-companion[data-tone] [data-model-status]{color:var(--cp-muted)!important;-webkit-text-fill-color:var(--cp-muted)!important}
  #${ID}-companion[data-tone] input:-webkit-autofill{-webkit-text-fill-color:var(--cp-text)!important;box-shadow:0 0 0 1000px var(--cp-bg) inset!important}
  #${ID}-companion[data-tone] .companion-settings-head,#${ID}-companion[data-tone] .companion-sheet-head{background:var(--im-chrome)!important;color:var(--cp-text)!important}

  /* Keep the original translucent glass; the sampled image controls the ink palette. */
  #${ID}-companion:not(.companion-mini):is([data-wallpaper=cover],[data-wallpaper=image]){--im-chrome:color-mix(in srgb,var(--cp-bg) 42%,transparent)!important;--cp-panel:color-mix(in srgb,var(--cp-text) 8%,transparent)!important;--cp-field:color-mix(in srgb,var(--cp-bg) 30%,transparent);--im-incoming:color-mix(in srgb,var(--cp-bg) 38%,transparent)!important;--cp-sheet:var(--im-chrome);--cp-sheet-head:color-mix(in srgb,var(--cp-bg) 80%,transparent);background:color-mix(in srgb,var(--cp-bg) 22%,transparent)!important;backdrop-filter:blur(26px) saturate(1.18)!important;-webkit-backdrop-filter:blur(26px) saturate(1.18)!important;border-color:color-mix(in srgb,var(--cp-text) 18%,transparent)!important;box-shadow:0 18px 48px #0004,inset 0 1px #ffffff40!important}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=cover]:before{inset:-40px!important;filter:blur(32px) saturate(1.2)!important;opacity:.65!important;transform:scale(1.12)}
  #${ID}-companion:not(.companion-mini)[data-wallpaper=image]:before{inset:-5px!important;filter:blur(2px)!important;opacity:.82!important;background-color:transparent!important}
  #${ID}-companion:not(.companion-mini):is([data-wallpaper=cover],[data-wallpaper=image]):after{background:color-mix(in srgb,var(--cp-bg) 24%,transparent)!important}
  #${ID}-companion:not(.companion-mini) :is(.companion-settings,.companion-feature){background:var(--cp-sheet,var(--cp-bg))!important;backdrop-filter:blur(28px) saturate(1.2)!important;-webkit-backdrop-filter:blur(28px) saturate(1.2)!important}
  #${ID}-companion:not(.companion-mini):is([data-wallpaper=cover],[data-wallpaper=image]) :is(.companion-head,.companion-modes,.companion-song,.companion-tools,.companion-form,.companion-settings-head,.companion-sheet-head){backdrop-filter:blur(18px) saturate(1.15);-webkit-backdrop-filter:blur(18px) saturate(1.15)}
  #${ID}-companion:not(.companion-mini):is([data-wallpaper=cover],[data-wallpaper=image]) :is(button,input:not([type=checkbox]),select,textarea,.companion-wallpaper-editor,.companion-preset-editor,.companion-bubble-surface){backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
  #${ID}-companion:not(.companion-mini):is([data-wallpaper=cover],[data-wallpaper=image]) .companion-message.user{--bubble-color:#008fd6c2}
  #${ID}-companion .model-fetch>[data-fetch-models]{width:auto!important;min-width:0!important;white-space:nowrap!important;writing-mode:horizontal-tb!important;padding:8px 10px!important;line-height:1.3!important}
  #${ID}-companion .model-combobox [data-toggle-models]{display:grid!important;place-items:center;white-space:nowrap!important;min-height:0!important;line-height:1!important}
  /* Checkbox fill and a contrasting, real check mark survive host form themes. */
  #${ID}-companion .inline-setting{grid-template-columns:20px minmax(0,1fr)!important;gap:10px!important;align-items:start!important;line-height:1.5}
  #${ID}-companion input[type=checkbox]{appearance:none!important;-webkit-appearance:none!important;position:relative!important;display:inline-block!important;flex:0 0 20px!important;width:20px!important;min-width:20px!important;max-width:20px!important;height:20px!important;min-height:20px!important;padding:0!important;margin:1px 0 0!important;border:1.5px solid color-mix(in srgb,var(--cp-text) 48%,transparent)!important;border-radius:5px!important;background:var(--cp-panel)!important;background-image:none!important;box-shadow:none!important;filter:none!important;opacity:1!important;cursor:pointer}
  #${ID}-companion input[type=checkbox]::before,#${ID}-companion input[type=checkbox]::after{content:none!important}
  #${ID}-companion input[type=checkbox]:checked{background:var(--cp-text)!important;border-color:var(--cp-text)!important}
  #${ID}-companion input[type=checkbox]:checked::after{content:''!important;display:block!important;position:absolute!important;left:6px!important;top:2px!important;width:5px!important;height:10px!important;border:solid var(--cp-bg)!important;border-width:0 2.5px 2.5px 0!important;border-radius:0!important;transform:rotate(45deg)!important;background:none!important}
  #${ID}-companion input[type=checkbox]:focus-visible{outline:2px solid var(--cp-accent)!important;outline-offset:3px!important}

  /* One visible sheet, clear navigation and readable controls at phone widths. */
  #${ID}-companion[data-tone] :is(button,label,summary,p,h4,b,strong,pre,.companion-section-caption){color:var(--cp-text)!important;-webkit-text-fill-color:var(--cp-text)!important;text-shadow:none!important}
  #${ID}-companion[data-tone] :is(small,.companion-setting-note,.companion-empty,.companion-star-label,.companion-section-caption){color:var(--cp-muted)!important;-webkit-text-fill-color:var(--cp-muted)!important}
  #${ID}-companion:not(.companion-mini) :is(.companion-settings-button,.companion-close){width:32px!important;min-width:32px!important;height:32px!important;min-height:32px!important;padding:0!important;font-size:20px!important;border:0!important;background:var(--cp-panel)!important}
  #${ID}-companion:not(.companion-mini) .companion-modebar{min-height:40px;gap:8px;padding:0 3px 5px}
  #${ID}-companion .companion-modebar .companion-section-caption{flex:1;font-size:12px}
  #${ID}-companion .companion-modebar button{min-height:32px;padding:5px 9px!important;font-size:12px!important;white-space:nowrap}
  #${ID}-companion .companion-roster .companion-contact-toggle{display:inline-flex!important;align-items:center!important;gap:7px!important;min-height:36px!important;margin:0!important;padding:3px 0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;font-size:13px!important;appearance:none!important}
  #${ID}-companion .companion-contact-chevron{display:block;flex:none;width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transition:transform .16s ease}
  #${ID}-companion [data-contact-toggle][aria-expanded=true] .companion-contact-chevron{transform:rotate(90deg)}
  #${ID}-companion .companion-phone-section>div:first-child>small{margin-left:auto!important}
  #${ID}-companion .companion-contact-toggle:after{content:none!important}
  #${ID}-companion .companion-phone-section>div:first-child>small{font-size:11px;min-width:20px;text-align:right}
  #${ID}-companion:not(.companion-mini) .companion-tools{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;overflow:visible!important;padding:8px 12px 0!important}
  #${ID}-companion .companion-tools .companion-tool-secondary{display:none!important}
  #${ID}-companion:not(.companion-mini) .companion-tools button{min-width:0!important;min-height:34px!important;padding:6px!important;font-size:11px!important;border-radius:10px!important}
  #${ID}-companion.companion-phone-home .companion-tools{display:none!important}
  #${ID}-companion.companion-sheet-open:not(.companion-mini) :is(.companion-settings,.companion-feature){inset:0!important;z-index:20!important;padding:0!important;border:0!important;border-radius:inherit!important;background:var(--cp-sheet,var(--cp-bg))!important;overflow:auto!important;overscroll-behavior:contain;box-shadow:none!important}
  #${ID}-companion.companion-sheet-open>:is(.companion-head,.companion-modes,.companion-song,.companion-messages,.companion-tools,.companion-form){visibility:hidden!important;pointer-events:none!important}
  #${ID}-companion .companion-settings-head,#${ID}-companion .companion-sheet-head{top:0!important;margin:0!important;padding:14px 16px!important;min-height:58px!important;gap:12px!important;border-bottom:1px solid var(--im-line)!important;background:var(--cp-sheet-head,var(--cp-bg))!important;font-size:14px!important;z-index:4!important}
  #${ID}-companion :is(.companion-settings-head,.companion-sheet-head)>b{min-width:0;overflow-wrap:anywhere}
  #${ID}-companion :is([data-sheet-close],[data-settings-close]){flex:none;display:grid;place-items:center;width:32px;min-width:32px;min-height:32px;padding:0!important;font-size:20px!important;line-height:1!important;border:0!important;background:var(--cp-panel)!important}
  #${ID}-companion .companion-sheet-body{padding:14px 16px 20px!important;font-size:13px!important}
  #${ID}-companion .companion-setting-group{margin:12px!important;border:1px solid var(--im-line);border-radius:14px;background:var(--cp-panel);overflow:hidden}
  #${ID}-companion .companion-setting-group>summary{padding:13px 14px;font-size:13px;font-weight:650;cursor:pointer;list-style-position:inside}
  #${ID}-companion .companion-setting-group-body{padding:0 14px 14px}
  #${ID}-companion .companion-setting-group-body>label{margin:10px 0!important;font-size:12px!important}
  #${ID}-companion .companion-setting-group-body :is(input,select,textarea){font-size:13px!important;min-height:36px}
  #${ID}-companion .companion-setting-group :is(.companion-wallpaper-editor,.companion-preset-editor){margin:0!important;padding:0!important;border:0!important;background:none!important}
  #${ID}-companion .companion-setting-note{margin:0 0 12px;font-size:12px;line-height:1.65}
  #${ID}-companion .companion-context-button{width:100%;min-height:38px;margin:0 0 10px!important}
  #${ID}-companion .companion-person-edit{padding:13px!important;background:var(--cp-panel)!important;border:1px solid var(--im-line)!important;border-radius:14px!important}
  #${ID}-companion .companion-person-fields{gap:12px!important;grid-template-columns:minmax(0,1fr) 76px!important}
  #${ID}-companion .companion-person-fields :is(input,label,span){font-size:12px!important}
  #${ID}-companion .companion-person-actions{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important}
  #${ID}-companion .companion-person-actions button{min-height:38px;white-space:normal!important;font-size:12px!important;line-height:1.45!important}
  #${ID}-companion .companion-person-actions>button:only-child{grid-column:1/-1}
  #${ID}-companion .companion-tool-section{margin:0 0 20px}
  #${ID}-companion .companion-tool-section h4{margin:0 0 10px;font-size:12px}
  #${ID}-companion .companion-tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
  #${ID}-companion .companion-tool-grid button{min-height:50px;font-size:13px!important}
  #${ID}-companion .companion-source-block{padding:12px 0;border-bottom:1px solid var(--im-line)}
  #${ID}-companion .companion-source-block summary{cursor:pointer;font-size:13px;font-weight:600}
  #${ID}-companion .companion-source-block pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:260px;overflow:auto;margin:10px 0 0;padding:12px;background:var(--cp-panel);border-radius:10px;font:12px/1.65 system-ui}
  #${ID}-companion button:focus-visible,#${ID}-companion summary:focus-visible{outline:2px solid var(--cp-accent)!important;outline-offset:2px}
  @media(prefers-reduced-motion:reduce){#${ID}-companion .companion-contact-chevron{transition:none}}
</style>`);}
  function ensureCompanionPresetEditor(panel){if(!panel||panel.querySelector('.companion-preset-editor'))return;const editor=DOC.createElement('details');editor.className='companion-preset-editor';editor.innerHTML='<summary>人物自主性与自然私聊预设</summary><label class="inline-setting"><input name="companionPresetEnabled" type="checkbox"><span>启用内置角色预设（应用于聊天、自动回应、点歌与票根）</span></label><textarea name="companionPreset" spellcheck="false" aria-label="角色陪听预设"></textarea><div class="preset-actions"><button type="button" data-preset-reset>恢复内置默认</button></div><small>以人物自己的立场、生活、边界与音乐审美为先，按人设自然交流；亲近不等于迎合，也不强迫角色冷淡或唱反调。</small>';panel.insertBefore(editor,panel.querySelector('[data-companion-clear]')||null);editor.querySelector('[data-preset-reset]').onclick=()=>{editor.querySelector('[name=companionPreset]').value=DEFAULT_COMPANION_PRESET;editor.querySelector('[name=companionPresetEnabled]').checked=true;settings.companionPreset=DEFAULT_COMPANION_PRESET;settings.companionPresetEnabled=true;settings.companionPresetVersion=5;save();toast('success','已恢复人物自主性预设');};}
  function syncCompanionSettings(dialog=DOC.getElementById(`${ID}-companion`)){const panel=dialog?.querySelector('.companion-settings');if(!panel)return;ensureCompanionWallpaperEditor(panel);ensureCompanionPresetEditor(panel);organizeCompanionSettings(panel);panel.querySelector('[name=companionMode]').value=settings.companionMode==='sillytavern'?'sillytavern':'custom';panel.querySelector('[name=companionApiUrl]').value=settings.companionApiUrl||'';panel.querySelector('[name=companionModel]').value=settings.companionModel||'';panel.querySelector('[name=companionApiKey]').value=settings.companionApiKey||'';panel.querySelector('[name=companionMaxTokens]').value=Math.max(32,Math.min(4096,Number(settings.companionMaxTokens)||300));panel.querySelector('[name=companionAutoSong]').checked=!!settings.companionAutoSong;panel.querySelector('[name=companionQuiet]').checked=!!settings.companionQuiet;panel.querySelector('[name=companionDuoMode]').checked=!!settings.companionDuoMode;panel.querySelector('[name=companionTts]').checked=!!settings.companionTts;panel.querySelector('[name=companionAutoTicket]').checked=!!settings.companionAutoTicket;panel.querySelector('[name=companionAutoLimit]').value=Math.max(1,Math.min(2,Number(settings.companionAutoLimit)||1));panel.querySelector('[name=companionPresetEnabled]').checked=settings.companionPresetEnabled!==false;panel.querySelector('[name=companionPreset]').value=String(settings.companionPreset||DEFAULT_COMPANION_PRESET);panel.querySelector('[data-companion-custom]').hidden=panel.querySelector('[name=companionMode]').value==='sillytavern';renderCompanionModelOptions(dialog);}
  function saveCompanionSettings(panel){settings.companionMode=panel.querySelector('[name=companionMode]').value==='sillytavern'?'sillytavern':'custom';settings.companionApiUrl=panel.querySelector('[name=companionApiUrl]').value.trim();settings.companionModel=panel.querySelector('[name=companionModel]').value.trim();settings.companionApiKey=panel.querySelector('[name=companionApiKey]').value.trim();settings.companionMaxTokens=Math.max(32,Math.min(4096,Number(panel.querySelector('[name=companionMaxTokens]').value)||300));settings.companionAutoSong=panel.querySelector('[name=companionAutoSong]').checked;settings.companionQuiet=panel.querySelector('[name=companionQuiet]').checked;settings.companionDuoMode=panel.querySelector('[name=companionDuoMode]').checked;settings.companionTts=panel.querySelector('[name=companionTts]').checked;settings.companionAutoTicket=panel.querySelector('[name=companionAutoTicket]').checked;settings.companionAutoLimit=Math.max(1,Math.min(2,Number(panel.querySelector('[name=companionAutoLimit]').value)||1));settings.companionPresetEnabled=panel.querySelector('[name=companionPresetEnabled]').checked;settings.companionPreset=panel.querySelector('[name=companionPreset]').value.trim()||DEFAULT_COMPANION_PRESET;settings.companionPresetVersion=5;panel.querySelector('[data-companion-custom]').hidden=settings.companionMode==='sillytavern';save();renderCompanionDialog();}
  async function companionAvatarFromFile(file){if(!file||!String(file.type||'').startsWith('image/'))throw Error('请选择图片文件');if(file.size>12*1024*1024)throw Error('头像图片不能超过 12 MB');const objectUrl=URL.createObjectURL(file);try{const image=new ROOT.Image();image.decoding='async';image.src=objectUrl;await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('无法读取这张图片'));});const size=256,scale=Math.min(1,size/Math.max(image.naturalWidth||1,image.naturalHeight||1)),width=Math.max(1,Math.round((image.naturalWidth||1)*scale)),height=Math.max(1,Math.round((image.naturalHeight||1)*scale)),canvas=DOC.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d');context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.drawImage(image,0,0,width,height);let data=canvas.toDataURL('image/webp',.84);if(!data.startsWith('data:image/webp'))data=canvas.toDataURL('image/jpeg',.86);return data;}finally{URL.revokeObjectURL(objectUrl);}}
  function persistCompanionAvatar(target,data,onDone){const previous=target.avatar||'';target.avatar=data;target.customAvatar=true;try{save();onDone?.();toast('success','头像已保存到当前浏览器');}catch(error){target.avatar=previous;toast('error','头像保存失败，浏览器本地空间可能已满');}}
  function showCompanionRosterManager(){
    const info=companionCharacter(),roster=companionRoster(baseCompanionCharacter()),rows=(roster.members||[]).map(member=>`<article class="companion-person-edit" data-person-edit="${esc(member.id)}">
      <div class="companion-person-card-head">${companionPersonFace(member,info)}<span class="companion-person-card-copy"><b>${esc(member.name)}</b><small>${member.isContextCharacter?'当前上下文 char 角色卡':member.manual?'手动联系人':member.profileText?'角色描述联系人':'世界书联系人'}</small></span>${member.isContextCharacter?'':'<button type="button" class="companion-person-delete" data-person-delete>删除</button>'}</div>
      <div class="companion-person-fields">
        <label><span>名字</span><input data-person-name value="${esc(member.name)}" aria-label="人物名字"></label>
        <label class="companion-glyph-field"><span>备用头像字</span><input data-person-glyph value="${esc(member.glyph||'')}" maxlength="3" aria-label="头像备用文字"></label>
        <div class="companion-avatar-field companion-person-field"><span>头像地址</span><span class="companion-avatar-control"><input data-person-avatar value="${esc(member.avatar||'')}" placeholder="URL / 文件名" aria-label="人物头像"><label class="companion-avatar-upload">上传<input type="file" data-person-upload accept="image/*" hidden></label></span></div>
        <label class="companion-tone-field"><span>线上聊天语气</span><input data-person-tone value="${esc(member.chatTone||'')}" maxlength="160" placeholder="例如：简短自然，偶尔吐槽" aria-label="线上聊天语气"></label>
      </div>
      <div class="companion-person-actions"><button type="button" data-person-save>保存这位联系人</button></div>
      <details><summary>关联人设来源 · ${(member.refs||[]).length+(member.isContextCharacter||member.profileText?1:0)}</summary>${member.isContextCharacter?'<small>当前上下文 char 角色卡</small>':''}${member.profileText?'<small>当前角色 description 描述</small>':''}${(member.refs||[]).map(ref=>`<small>${esc(ref.book)} / ${esc(ref.title)}</small>`).join('')||(!member.profileText&&!member.isContextCharacter?'<small>手动人物，暂未关联条目</small>':'')}</details>
    </article>`).join('');
    openCompanionFeature('联系人与头像',`<p class="companion-manager-note">可以直接上传本地图片；播放器会自动压缩到头像尺寸并只保存在当前浏览器。角色描述、世界书头像、图片链接和备用头像字仍然兼容。</p><div class="companion-manager-actions"><button type="button" data-person-add>＋ 添加人物</button><button type="button" data-person-rescan>重新扫描人物</button></div><div class="companion-person-list">${rows||'<p>暂未识别到人物，可以手动添加或重新扫描。</p>'}</div>`,async e=>{
      const article=e.target.closest('[data-person-edit]'),member=article&&(roster.members||[]).find(item=>item.id===article.dataset.personEdit);
      if(e.target.closest('[data-person-delete]')&&member){if(member.isContextCharacter){toast('info','当前上下文中的 char 角色卡会始终保留');return;}if(!member.manual){roster.excludedNames=roster.excludedNames||[];if(!roster.excludedNames.includes(member.sourceName||member.name))roster.excludedNames.push(member.sourceName||member.name);}roster.members=roster.members.filter(item=>item.id!==member.id);roster.groupIds=(roster.groupIds||[]).filter(id=>id!==member.id);for(const group of roster.groups||[])group.memberIds=(group.memberIds||[]).filter(id=>id!==member.id);roster.groups=(roster.groups||[]).filter(group=>(group.memberIds||[]).length>=2);if(!roster.groups.some(group=>group.id===roster.activeGroupId))roster.activeGroupId='';save();showCompanionRosterManager();renderCompanionDialog();return;}
      if(e.target.closest('[data-person-add]')){const name=cleanCompanionPersonName(ROOT.prompt?.('输入人物名字')||'');if(!name){toast('warning','请输入明确的人物名字');return;}if(roster.members.some(item=>cleanCompanionPersonName(item.name)===name)){toast('info','这个人物已经在名单里');return;}const member={id:`${companionMemberId(name)}-${Date.now().toString(36)}`,name,sourceName:name,glyph:Array.from(name).slice(-1)[0]||'角',customGlyph:false,avatar:'',customAvatar:false,chatTone:'',manual:true,refs:[]};roster.members.push(member);assignCompanionGlyphs(roster.members);save();showCompanionRosterManager();renderCompanionDialog();return;}
      if(e.target.closest('[data-person-save]')&&member){const name=cleanCompanionPersonName(article.querySelector('[data-person-name]')?.value||'');if(!name){toast('warning','请输入明确的人物名字');return;}const avatar=String(article.querySelector('[data-person-avatar]')?.value||'').trim(),glyph=String(article.querySelector('[data-person-glyph]')?.value||'').trim().slice(0,3),tone=String(article.querySelector('[data-person-tone]')?.value||'').trim().slice(0,160),avatarChanged=avatar!==String(member.avatar||'').trim(),glyphChanged=glyph!==String(member.glyph||'').trim();member.name=name;if(member.manual)member.sourceName=name;if(avatarChanged){member.avatar=avatar;member.customAvatar=true;}if(glyphChanged){member.glyph=glyph||Array.from(name).slice(-1)[0]||'角';member.customGlyph=!!glyph;}else if(!member.customGlyph)member.glyph=Array.from(name).slice(-1)[0]||'角';member.chatTone=tone;assignCompanionGlyphs(roster.members);save();showCompanionRosterManager();renderCompanionDialog();toast('success',`已保存 ${name}`);return;}
      if(e.target.closest('[data-person-rescan]')){await scanCompanionRoster({force:true,rebuild:true});showCompanionRosterManager();renderCompanionDialog();}
    });
    const panel=DOC.querySelector(`#${ID}-companion .companion-feature`);bindCompanionAvatarFallbacks(panel);panel?.querySelectorAll('[data-person-edit]').forEach(article=>{const member=roster.members.find(item=>item.id===article.dataset.personEdit),upload=article.querySelector('[data-person-upload]');upload.onchange=async()=>{try{const data=await companionAvatarFromFile(upload.files?.[0]);persistCompanionAvatar(member,data,()=>{showCompanionRosterManager();renderCompanionDialog();});}catch(error){toast('error',error.message);}};});
  }
  function showCompanionCurrentPersonManager(){const base=baseCompanionCharacter(),roster=companionRoster(base),info=companionCharacter(),member=info.isMulti&&!info.isGroup?info.selected:syncBaseCompanionMember(roster,base);if(!member){toast('warning','没有找到当前角色');return;}const refs=(member.refs||[]).map(ref=>`<small>${esc(ref.book)} / ${esc(ref.title)}</small>`).join('')||'<small>当前人物直接读取 char 角色卡人设，暂无额外世界书条目</small>';openCompanionFeature(`${member.name} · 当前角色设置`,`<p class="companion-manager-note">这里只设置当前聊天角色，不会展开或修改其他联系人。当前角色的 char 人设会优先用于回复。</p><article class="companion-person-edit companion-current-person" data-person-edit="${esc(member.id)}"><div class="companion-person-card-head">${companionPersonFace(member,info)}<span class="companion-person-card-copy"><b>${esc(member.name)}</b><small>${member.isBaseCharacter?'当前 char 角色卡':'当前世界书人物'}</small></span></div><div class="companion-person-fields"><label><span>名字</span><input data-person-name value="${esc(member.name)}" aria-label="当前角色名字"></label><label class="companion-glyph-field"><span>备用头像字</span><input data-person-glyph value="${esc(member.glyph||'')}" maxlength="3" aria-label="头像备用文字"></label><div class="companion-avatar-field companion-person-field"><span>头像地址</span><span class="companion-avatar-control"><input data-person-avatar value="${esc(member.avatar||'')}" placeholder="URL / 文件名" aria-label="当前角色头像"><label class="companion-avatar-upload">上传<input type="file" data-person-upload accept="image/*" hidden></label></span></div><label class="companion-tone-field"><span>线上聊天语气</span><input data-person-tone value="${esc(member.chatTone||'')}" maxlength="160" placeholder="例如：简短自然，偶尔吐槽" aria-label="线上聊天语气"></label></div><div class="companion-person-actions"><button type="button" data-person-save>保存当前角色</button><button type="button" data-person-chat-clear>清空当前角色聊天记录</button></div><details><summary>关联人设来源 · ${(member.refs||[]).length+(member.isContextCharacter||member.profileText?1:0)}</summary>${member.isContextCharacter?'<small>当前上下文 char 角色卡</small>':''}${refs}<button type="button" data-person-sources>查看完整人设与世界书</button></details></article>`,async e=>{if(e.target.closest('[data-person-sources]')){showCompanionContextSources();return;}const article=e.target.closest('[data-person-edit]');if(e.target.closest('[data-person-chat-clear]')){if(ROOT.confirm&&!ROOT.confirm(`只清空与“${member.name}”的陪听聊天记录？`))return;settings.companionConversations=settings.companionConversations&&typeof settings.companionConversations==='object'?settings.companionConversations:{};const baseKey=companionBaseKey(base);delete settings.companionConversations[`${baseKey}:member:${member.id}`];if(member.isBaseCharacter)delete settings.companionConversations[baseKey];save();renderCompanionDialog();showCompanionCurrentPersonManager();toast('success',`已清空 ${member.name} 的聊天记录`);return;}if(e.target.closest('[data-person-save]')){const name=cleanCompanionPersonName(article?.querySelector('[data-person-name]')?.value||'');if(!name){toast('warning','请输入明确的人物名字');return;}const avatar=String(article.querySelector('[data-person-avatar]')?.value||'').trim(),glyph=String(article.querySelector('[data-person-glyph]')?.value||'').trim().slice(0,3),tone=String(article.querySelector('[data-person-tone]')?.value||'').trim().slice(0,160),avatarChanged=avatar!==String(member.avatar||'').trim(),glyphChanged=glyph!==String(member.glyph||'').trim();member.name=name;if(avatarChanged){member.avatar=avatar;member.customAvatar=true;}if(glyphChanged){member.glyph=glyph||Array.from(name).slice(-1)[0]||'角';member.customGlyph=!!glyph;}else if(!member.customGlyph)member.glyph=Array.from(name).slice(-1)[0]||'角';member.chatTone=tone;assignCompanionGlyphs(roster.members);save();renderCompanionDialog();showCompanionCurrentPersonManager();toast('success',`已保存 ${name}`);}});const panel=DOC.querySelector(`#${ID}-companion .companion-feature`),upload=panel?.querySelector('[data-person-upload]');bindCompanionAvatarFallbacks(panel);if(upload)upload.onchange=async()=>{try{const data=await companionAvatarFromFile(upload.files?.[0]);persistCompanionAvatar(member,data,()=>{showCompanionCurrentPersonManager();renderCompanionDialog();});}catch(error){toast('error',error.message);}};}
  function companionConversationPreview(key,fallback='还没有消息'){const rows=settings.companionConversations?.[key];if(!Array.isArray(rows)||!rows.length)return fallback;const last=rows[rows.length-1],text=(last?.role==='assistant'?companionChatMessageText(last?.content,companionCharacter()):String(last?.content||'')).replace(/\s+/g,' ').trim();return`${last?.role==='user'?'你：':''}${text||fallback}`.slice(0,58);}
  function companionGroupFace(group,members,info=companionCharacter()){const avatar=companionMemberAvatar(group,info),participants=(group?.memberIds||[]).map(id=>members.find(member=>member.id===id)).filter(Boolean).slice(0,4);return`<span class="companion-person-face companion-group-face" title="${esc(group?.name||'群聊')}">${avatar?`<img src="${esc(avatar)}" alt="">`:`<span>${participants.map(member=>`<b>${esc(member.glyph||Array.from(member.name||'群').slice(-1)[0]||'群')}</b>`).join('')||'<b>群</b>'}</span>`}</span>`;}
  function showCompanionGroupEditor(groupId=''){
    const base=baseCompanionCharacter(),roster=companionRoster(base),members=roster.members||[],group=(roster.groups||[]).find(item=>item.id===groupId),initialIds=group?.memberIds?.length?group.memberIds:(roster.groupIds||members.slice(0,4).map(member=>member.id)),selected=new Set(initialIds),info=companionCharacter();let pendingAvatar=group?.avatar||'';
    const memberRows=members.map(member=>`<label class="companion-group-member">${companionPersonFace(member,info)}<span>${esc(member.name)}</span><input type="checkbox" data-group-member="${esc(member.id)}" ${selected.has(member.id)?'checked':''}></label>`).join('');
    openCompanionFeature(group?'群聊设置':'发起群聊',`<div class="companion-group-editor"><label>群聊名称<input data-group-name maxlength="30" value="${esc(group?.name||'')}" placeholder="例如：深夜听歌小组"></label><div class="companion-group-avatar-row">${companionGroupFace(group||{name:'新群聊',memberIds:[...selected],avatar:pendingAvatar},members,info)}<input data-group-avatar value="${esc(group?.avatar||'')}" placeholder="群头像 URL（可留空）"><label class="companion-avatar-upload">上传群头像<input type="file" data-group-upload accept="image/*" hidden></label></div><b>选择群成员</b><div class="companion-group-members">${memberRows||'<p>请先在联系人管理中添加至少两个人物。</p>'}</div><div class="companion-group-actions"><button type="button" data-group-save>${group?'保存群聊':'创建群聊'}</button>${group?'<button type="button" class="danger" data-group-delete>删除群聊</button>':''}</div></div>`,e=>{
      const panel=e.currentTarget,checked=[...panel.querySelectorAll('[data-group-member]:checked')].map(input=>input.dataset.groupMember);
      if(e.target.closest('[data-group-save]')){if(checked.length<2){toast('warning','群聊至少选择两位人物');return;}trackCompanionListeningTime({stop:true,saveNow:true});if(checked.length>6)toast('warning','群成员超过 6 人，上下文消耗会明显增加');const name=String(panel.querySelector('[data-group-name]')?.value||'').trim()||`${checked.map(id=>members.find(member=>member.id===id)?.name).filter(Boolean).slice(0,3).join('、')}的小群`;let target=group;if(!target){target={id:`chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,name,memberIds:checked,avatar:'',createdAt:Date.now()};roster.groups.push(target);}target.name=name;target.memberIds=checked;target.avatar=String(panel.querySelector('[data-group-avatar]')?.value||pendingAvatar||'').trim();roster.activeGroupId=target.id;roster.groupIds=[...checked];roster.phoneView='chat';settings.companionAudienceMode='multi';settings.companionChatMode='group';try{save();closeCompanionSheet();companionMood(companionCharacter(),true);renderCompanionDialog();trackCompanionListeningTime({reset:true});toast('success',group?'群聊设置已保存':'群聊已创建');}catch(error){toast('error','群聊保存失败，浏览器本地空间可能已满');}return;}
      if(e.target.closest('[data-group-delete]')&&group){if(!ROOT.confirm?.(`删除群聊“${group.name}”？私聊记录不会受影响。`))return;trackCompanionListeningTime({stop:true,saveNow:true});roster.groups=roster.groups.filter(item=>item.id!==group.id);if(roster.activeGroupId===group.id)roster.activeGroupId='';delete settings.companionConversations?.[`${companionBaseKey(base)}:group-id:${group.id}`];roster.phoneView='home';save();closeCompanionSheet();renderCompanionDialog();toast('success','群聊已删除');}
    });
    const panel=DOC.querySelector(`#${ID}-companion .companion-feature`),upload=panel?.querySelector('[data-group-upload]'),avatarInput=panel?.querySelector('[data-group-avatar]');bindCompanionAvatarFallbacks(panel);if(upload)upload.onchange=async()=>{try{pendingAvatar=await companionAvatarFromFile(upload.files?.[0]);if(avatarInput)avatarInput.value=pendingAvatar;const face=panel.querySelector('.companion-group-face');if(face)face.innerHTML=`<img src="${esc(pendingAvatar)}" alt="">`;toast('success','群头像已读取，保存群聊后生效');}catch(error){toast('error',error.message);}};
  }
  function companionPersonFace(member,info=companionCharacter(),extra=''){const avatar=companionMemberAvatar(member,info),glyph=member?.glyph||Array.from(member?.name||'角').slice(-1)[0]||'角';return`<span class="companion-person-face ${extra}" title="${esc(member?.name||'角色')}" aria-label="${esc(member?.name||'角色')}头像">${avatar?`<img src="${esc(avatar)}" alt="">`:''}<i>${esc(glyph)}</i></span>`;}
  function bindCompanionAvatarFallbacks(root){root?.querySelectorAll?.('.companion-person-face img').forEach(img=>{img.onerror=()=>img.remove();});}
  function renderCompanionModes(dialog,info){const base=baseCompanionCharacter(),baseKey=companionBaseKey(base),roster=companionRoster(base),members=roster.members||[],groups=roster.groups||[],bar=dialog.querySelector('.companion-modebar'),sub=dialog.querySelector('.companion-submodes'),avatars=dialog.querySelector('.companion-roster'),phoneReady=members.length>=1,home=phoneReady&&roster.phoneView==='home';if(!bar||!sub||!avatars)return;dialog.classList.toggle('companion-phone',phoneReady);dialog.classList.toggle('companion-phone-home',home);if(!phoneReady){bar.innerHTML='<b>角色陪听</b><button type="button" data-person-manage>添加联系人</button>';sub.hidden=true;avatars.hidden=true;return;}settings.companionAudienceMode='multi';bar.innerHTML=home?'<span class="companion-section-caption">联系人与群聊</span><button type="button" data-group-create>＋ 建群</button><button type="button" data-person-manage>管理</button>':`<button type="button" data-phone-home class="companion-phone-back" aria-label="返回消息列表"><span class="companion-phone-back-arrow" aria-hidden="true">‹</span><span>消息</span></button>${info.isGroup&&info.group?'<button type="button" data-group-edit>群设置</button>':'<button type="button" data-person-current>角色设置</button>'}`;sub.hidden=true;if(home){const baseMember=members.find(member=>member.isBaseCharacter),ordered=[...(baseMember?[baseMember]:[]),...members.filter(member=>member!==baseMember)],privateRows=ordered.map(member=>`<button type="button" class="companion-chat-row companion-private-row" data-person="${esc(member.id)}">${companionPersonFace(member,info)}<span><b>${esc(member.name)}</b>${member.isContextCharacter?'<small>读取当前上下文与 char 人设</small>':''}</span></button>`).join(''),groupRows=groups.map(group=>{const key=`${baseKey}:group-id:${group.id}`,count=(group.memberIds||[]).filter(id=>members.some(member=>member.id===id)).length;return`<button type="button" class="companion-chat-row companion-group-row" data-group="${esc(group.id)}">${companionGroupFace(group,members,info)}<span><b>${esc(group.name||'未命名群聊')}</b><small>${count} 人 · ${esc(companionConversationPreview(key,'群聊还没有消息'))}</small></span></button>`;}).join('');avatars.hidden=false;avatars.innerHTML=`<div class="companion-phone-section companion-contact-section"><div><button type="button" class="companion-contact-toggle" data-contact-toggle aria-expanded="${roster.contactsCollapsed?'false':'true'}"><svg class="companion-contact-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg><span>联系人</span></button><small>${members.length}</small></div><div class="companion-contact-list" ${roster.contactsCollapsed?'hidden':''}>${baseMember?'<div class="companion-star-label">☆ 当前角色</div>':''}${privateRows}</div></div><div class="companion-phone-section"><div><b>群聊</b><small>${groups.length}</small></div>${groupRows||'<p>还没有群聊，点右上角“建群”把喜欢的角色拉到一起。</p>'}</div>`;}else if(info.isGroup){avatars.hidden=false;avatars.innerHTML=info.participants.map(member=>`<button type="button" data-person="${esc(member.id)}" class="active" aria-pressed="true" title="${esc(member.name)}（手机长按 / 电脑右键可 @）">${companionPersonFace(member,info)}<span>${esc(member.name)}</span><em>群成员</em></button>`).join('');}else{avatars.hidden=true;avatars.innerHTML='';}bindCompanionAvatarFallbacks(avatars);}
  function bindCompanionContactToggle(dialog){const button=dialog?.querySelector('[data-contact-toggle]');if(!button)return;button.onclick=e=>{e.preventDefault();e.stopPropagation();const roster=companionRoster(baseCompanionCharacter());roster.contactsCollapsed=!roster.contactsCollapsed;save();renderCompanionDialog();};}
  function insertCompanionMention(name){const input=DOC.querySelector(`#${ID}-companion .companion-form textarea`);if(!input)return;const mention=`@${name} `,start=Number.isInteger(input.selectionStart)?input.selectionStart:input.value.length,end=Number.isInteger(input.selectionEnd)?input.selectionEnd:start;input.setRangeText(mention,start,end,'end');input.focus();toast('info',`已 @${name}`);}
  function ensureCompanionModeUi(dialog){if(dialog.querySelector('.companion-modes'))return;const modes=DOC.createElement('div');modes.className='companion-modes';modes.innerHTML='<div class="companion-modebar"></div><div class="companion-submodes" hidden></div><div class="companion-roster" hidden></div>';dialog.querySelector('.companion-song')?.before(modes);let press=null,suppressPersonClick=false,lastMention={id:'',time:0};const clearPress=()=>{if(press?.timer)ROOT.clearTimeout(press.timer);press=null;};modes.oncontextmenu=e=>{const button=e.target.closest('[data-person]');if(!button||companionRoster(baseCompanionCharacter()).phoneView==='home')return;e.preventDefault();clearPress();if(lastMention.id===button.dataset.person&&Date.now()-lastMention.time<900)return;const member=(companionRoster(baseCompanionCharacter()).members||[]).find(item=>item.id===button.dataset.person);if(member){lastMention={id:member.id,time:Date.now()};insertCompanionMention(member.name);}};modes.onpointerdown=e=>{const button=e.target.closest('[data-person]');if(!button||e.pointerType==='mouse'||companionRoster(baseCompanionCharacter()).phoneView==='home')return;clearPress();press={id:e.pointerId,x:e.clientX,y:e.clientY,timer:ROOT.setTimeout(()=>{const member=(companionRoster(baseCompanionCharacter()).members||[]).find(item=>item.id===button.dataset.person);if(member){suppressPersonClick=true;lastMention={id:member.id,time:Date.now()};insertCompanionMention(member.name);ROOT.navigator?.vibrate?.(20);ROOT.setTimeout(()=>{suppressPersonClick=false;},900);}press=null;},550)};};modes.onpointermove=e=>{if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)clearPress();};modes.onpointerup=clearPress;modes.onpointercancel=clearPress;modes.onpointerleave=clearPress;modes.onclick=e=>{if(companionBusy)return;const roster=companionRoster(baseCompanionCharacter()),personButton=e.target.closest('[data-person]');if(personButton&&suppressPersonClick){e.preventDefault();suppressPersonClick=false;return;}const personId=personButton?.dataset.person,groupId=e.target.closest('[data-group]')?.dataset.group;if(e.target.closest('[data-person-current]')){showCompanionCurrentPersonManager();return;}if(e.target.closest('[data-person-manage]')){showCompanionRosterManager();return;}if(e.target.closest('[data-group-create]')){showCompanionGroupEditor();return;}if(e.target.closest('[data-group-edit]')){showCompanionGroupEditor(roster.activeGroupId);return;}if(e.target.closest('[data-phone-home]')){trackCompanionListeningTime({stop:true,saveNow:true});roster.phoneView='home';save();renderCompanionDialog();return;}if(groupId){trackCompanionListeningTime({stop:true,saveNow:true});roster.activeGroupId=groupId;const group=roster.groups.find(item=>item.id===groupId);roster.groupIds=[...(group?.memberIds||[])];roster.phoneView='chat';settings.companionAudienceMode='multi';settings.companionChatMode='group';save();companionMood(companionCharacter(),true);renderCompanionDialog();trackCompanionListeningTime({reset:true});return;}if(personId&&roster.phoneView==='home'){trackCompanionListeningTime({stop:true,saveNow:true});roster.selectedId=personId;roster.phoneView='chat';settings.companionAudienceMode='multi';settings.companionChatMode='private';save();companionMood(companionCharacter(),true);renderCompanionDialog();trackCompanionListeningTime({reset:true});}};}
  function ensureDesktopMentionCapture(dialog){const modes=dialog?.querySelector('.companion-modes');if(!modes||modes.dataset.desktopMentionBound)return;modes.dataset.desktopMentionBound='1';let lastId='',lastTime=0;const mention=e=>{if(companionRoster(baseCompanionCharacter()).phoneView==='home')return;const button=e.target.closest?.('[data-person]');if(!button)return;e.preventDefault();e.stopPropagation();const now=Date.now();if(lastId===button.dataset.person&&now-lastTime<700)return;const member=(companionRoster(baseCompanionCharacter()).members||[]).find(item=>item.id===button.dataset.person);if(!member)return;lastId=member.id;lastTime=now;insertCompanionMention(member.name);};modes.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2)mention(e);},true);modes.addEventListener('mousedown',e=>{if(e.button===2)mention(e);},true);modes.addEventListener('contextmenu',mention,true);}
  function ensureCompanionModeStyles(){if(DOC.getElementById(`${ID}-companion-mode-style`))return;DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-companion-mode-style">
  #${ID}-companion:not(.companion-mini){height:min(520px,calc(var(--selene-stable-vh,100vh) - 28px))!important}#${ID}-companion.companion-phone:not(.companion-mini){height:min(650px,calc(var(--selene-stable-vh,100vh) - 20px))!important}
  #${ID}-companion .companion-modes{flex:0 0 auto;padding:6px 8px 2px;background:var(--cp-panel);border-bottom:1px solid color-mix(in srgb,var(--cp-text) 10%,transparent)}
  #${ID}-companion .companion-modebar,#${ID}-companion .companion-submodes{display:flex;gap:5px;align-items:center}#${ID}-companion .companion-modebar button:last-child{margin-left:auto}
  #${ID}-companion .companion-modebar button,#${ID}-companion .companion-submodes button{padding:3px 9px;font-size:11px}#${ID}-companion .companion-modebar button.active,#${ID}-companion .companion-submodes button.active{border-color:var(--cp-accent);color:var(--cp-accent);background:color-mix(in srgb,var(--cp-accent) 16%,transparent)}
  #${ID}-companion .companion-submodes{margin-top:5px}#${ID}-companion .companion-roster{display:flex;gap:7px;overflow-x:auto;padding:7px 1px 3px;scrollbar-width:thin}#${ID}-companion .companion-roster[hidden]{display:none}
  #${ID}-companion .companion-roster button{flex:0 0 auto;display:grid;justify-items:center;gap:2px;padding:2px 5px;border-color:transparent;background:transparent;touch-action:pan-x}#${ID}-companion .companion-roster button>span:last-child{max-width:54px;overflow:hidden;text-overflow:ellipsis;font-size:9px;white-space:nowrap;color:var(--cp-muted)}
  #${ID}-companion .companion-person-face{position:relative;display:grid;place-items:center;flex:0 0 auto;width:34px;height:34px;border:1px solid color-mix(in srgb,var(--cp-text) 24%,transparent);border-radius:50%;overflow:hidden;background:var(--cp-panel)}#${ID}-companion .companion-person-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}#${ID}-companion .companion-person-face i{display:grid;place-items:center;width:100%;height:100%;font-style:normal;font-weight:700}#${ID}-companion .companion-roster button.active .companion-person-face{border-color:var(--cp-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--cp-accent) 20%,transparent);color:var(--cp-accent)}
  #${ID}-companion .companion-head-glyph{position:absolute;inset:3px;display:grid;place-items:center;border-radius:50%;font-weight:800;background:var(--cp-panel);pointer-events:none}#${ID}-companion .companion-avatar{z-index:1}#${ID}-companion .quiet-dot{z-index:2}
  #${ID}-companion .companion-feature{overflow-x:hidden}#${ID}-companion .companion-person-list{display:grid;gap:10px}#${ID}-companion .companion-person-edit{min-width:0;padding:10px;border:1px solid color-mix(in srgb,var(--cp-text) 13%,transparent);border-radius:14px;background:color-mix(in srgb,var(--cp-panel) 82%,var(--cp-bg));box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 7%,transparent)}#${ID}-companion .companion-person-card-head{display:flex;align-items:center;gap:9px;margin-bottom:10px}#${ID}-companion .companion-person-card-head>.companion-person-face{flex:0 0 42px;width:42px;height:42px}#${ID}-companion .companion-person-card-copy{min-width:0;flex:1}#${ID}-companion .companion-person-card-head b,#${ID}-companion .companion-person-card-head small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#${ID}-companion .companion-person-card-head small{margin:2px 0 0;color:var(--cp-muted);font-size:10px}#${ID}-companion .companion-person-delete{color:#ffaaa8!important;border-color:#ff777744!important}#${ID}-companion .companion-person-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(84px,.45fr);gap:8px}#${ID}-companion .companion-person-fields>label,#${ID}-companion .companion-person-field{display:grid;min-width:0;gap:4px;color:var(--cp-muted);font-size:10px}#${ID}-companion .companion-person-fields input{min-width:0;padding:7px;font-size:12px}#${ID}-companion .companion-avatar-field,#${ID}-companion .companion-tone-field{grid-column:1/-1}#${ID}-companion .companion-avatar-control{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px}#${ID}-companion .companion-avatar-upload{padding:6px 10px!important;font-size:11px}#${ID}-companion .companion-person-actions{display:flex;flex-wrap:wrap;gap:7px;justify-content:flex-end;margin-top:9px}#${ID}-companion .companion-person-actions [data-person-save]{border-color:color-mix(in srgb,var(--cp-accent) 55%,transparent);background:color-mix(in srgb,var(--cp-accent) 16%,var(--cp-panel))}#${ID}-companion .companion-person-actions [data-person-chat-clear]{color:#ffb5b2;border-color:#ff777744}#${ID}-companion .companion-person-edit details{margin-top:9px;padding-top:8px;border-top:1px solid color-mix(in srgb,var(--cp-text) 10%,transparent)}#${ID}-companion .companion-person-edit details small{display:block;margin:4px;color:var(--cp-muted);overflow-wrap:anywhere}#${ID}-companion .companion-manager-actions{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}#${ID}-companion .companion-manager-note{color:var(--cp-muted);font-size:11px}
  #${ID}-companion .companion-message-row{align-self:stretch;display:flex;align-items:flex-end;gap:7px;max-width:94%}#${ID}-companion .companion-message-row .companion-person-face{width:28px;height:28px;margin-bottom:1px}#${ID}-companion .companion-message-row .companion-message{align-self:auto;max-width:calc(100% - 35px)}
  #${ID}-companion{border-color:color-mix(in srgb,var(--cp-accent) 58%,transparent)!important;box-shadow:0 24px 70px #000b,0 0 0 1px color-mix(in srgb,var(--cp-accent) 12%,transparent)!important}#${ID}-companion .companion-head{background:linear-gradient(105deg,color-mix(in srgb,var(--cp-accent) 13%,var(--cp-bg)),color-mix(in srgb,var(--cp-bg) 92%,#000))!important;box-shadow:inset 0 -1px color-mix(in srgb,var(--cp-accent) 20%,transparent)}#${ID}-companion .companion-modes{padding:9px 9px 6px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--cp-bg) 78%,transparent),color-mix(in srgb,var(--cp-panel) 80%,transparent))!important}#${ID}-companion .companion-modebar button,#${ID}-companion .companion-submodes button{border-color:color-mix(in srgb,var(--cp-text) 18%,transparent)!important;background:color-mix(in srgb,var(--cp-bg) 88%,#000)!important;color:var(--cp-muted)!important;box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 7%,transparent)!important}#${ID}-companion .companion-modebar button.active,#${ID}-companion .companion-submodes button.active{border-color:color-mix(in srgb,var(--cp-accent) 72%,transparent)!important;background:linear-gradient(145deg,color-mix(in srgb,var(--cp-accent) 28%,var(--cp-bg)),color-mix(in srgb,var(--cp-accent) 12%,var(--cp-bg)))!important;color:var(--cp-text)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--cp-accent) 12%,transparent),inset 0 1px color-mix(in srgb,var(--cp-text) 12%,transparent)!important}#${ID}-companion .companion-roster{gap:8px!important;margin-top:7px;padding:8px 3px 5px!important;border-top:1px solid color-mix(in srgb,var(--cp-text) 9%,transparent);scroll-snap-type:x proximity}#${ID}-companion .companion-roster button{position:relative!important;width:72px!important;min-height:88px!important;padding:7px 5px 5px!important;border:1px solid color-mix(in srgb,var(--cp-text) 16%,transparent)!important;border-radius:14px!important;background:color-mix(in srgb,var(--cp-bg) 91%,#000)!important;color:var(--cp-text)!important;scroll-snap-align:start;box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 7%,transparent),0 5px 14px #0003!important;overflow:visible!important}#${ID}-companion .companion-roster button:hover{transform:translateY(-1px);border-color:color-mix(in srgb,var(--cp-accent) 48%,transparent)!important}#${ID}-companion .companion-roster button.active{border-color:var(--cp-accent)!important;background:linear-gradient(155deg,color-mix(in srgb,var(--cp-accent) 27%,var(--cp-bg)),color-mix(in srgb,var(--cp-accent) 8%,var(--cp-bg)))!important;box-shadow:0 0 0 2px color-mix(in srgb,var(--cp-accent) 24%,transparent),0 8px 20px #0005,inset 0 1px color-mix(in srgb,var(--cp-text) 16%,transparent)!important}#${ID}-companion .companion-roster button.active:after{content:'✓';position:absolute;right:4px;top:4px;z-index:3;display:grid;place-items:center;width:17px;height:17px;border:2px solid var(--cp-bg);border-radius:50%;background:var(--cp-accent);color:#17171b;font:900 10px/1 system-ui}#${ID}-companion .companion-roster .companion-person-face{width:46px;height:46px;border-width:2px;background:color-mix(in srgb,var(--cp-panel) 78%,var(--cp-bg))}#${ID}-companion .companion-roster button>span:not(.companion-person-face){display:block;max-width:62px;overflow:hidden;text-overflow:ellipsis;color:var(--cp-text)!important;font-size:10px;font-weight:650;white-space:nowrap}#${ID}-companion .companion-roster button em{display:block;min-height:12px;color:var(--cp-muted);font:normal 9px/1.2 system-ui;white-space:nowrap}#${ID}-companion .companion-roster button.active em{color:var(--cp-accent);font-weight:800}#${ID}-companion .companion-song{padding:9px 11px!important;border-top:1px solid color-mix(in srgb,var(--cp-accent) 13%,transparent);border-bottom:1px solid color-mix(in srgb,var(--cp-text) 9%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--cp-accent) 10%,var(--cp-panel)),var(--cp-panel))!important}#${ID}-companion .companion-messages{background:linear-gradient(180deg,color-mix(in srgb,var(--cp-bg) 84%,transparent),color-mix(in srgb,var(--cp-bg) 96%,#000))}#${ID}-companion .companion-message.assistant{border:1px solid color-mix(in srgb,var(--cp-text) 10%,transparent);background:color-mix(in srgb,var(--cp-panel) 88%,var(--cp-bg));box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 8%,transparent),0 4px 12px #0002}#${ID}-companion .companion-tools{border-top:1px solid color-mix(in srgb,var(--cp-text) 9%,transparent);background:color-mix(in srgb,var(--cp-bg) 88%,transparent)}#${ID}-companion .companion-tools button{border-color:color-mix(in srgb,var(--cp-text) 14%,transparent);background:color-mix(in srgb,var(--cp-panel) 82%,var(--cp-bg))}#${ID}-companion .companion-form{background:color-mix(in srgb,var(--cp-bg) 92%,transparent)}
  #${ID}-companion.companion-phone{width:min(380px,calc(100vw - 20px));height:min(650px,calc(100dvh - 20px));border-radius:26px!important;outline:5px solid #090a0f66;overflow:hidden}#${ID}-companion.companion-phone .companion-head{min-height:62px;padding:9px 12px!important}#${ID}-companion.companion-phone .companion-modebar{min-height:39px;gap:7px}#${ID}-companion.companion-phone .companion-modebar>b{min-width:0;flex:1;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#${ID}-companion:not(.companion-mini) .companion-modebar .companion-phone-back{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;flex:0 0 auto!important;width:auto!important;min-width:max-content!important;height:auto!important;min-height:32px!important;padding:6px 10px!important;font-size:12px!important;line-height:1.3!important;white-space:nowrap!important}#${ID}-companion .companion-phone-back-arrow{flex:none;font-size:18px;line-height:1}#${ID}-companion.companion-phone-home .companion-modes{display:flex;flex:1 1 auto;min-height:0;flex-direction:column;padding:10px!important}#${ID}-companion.companion-phone-home .companion-song,#${ID}-companion.companion-phone-home .companion-messages,#${ID}-companion.companion-phone-home .companion-tools,#${ID}-companion.companion-phone-home .companion-form{display:none!important}#${ID}-companion.companion-phone-home .companion-roster{display:block!important;flex:1;min-height:0;margin:6px -2px 0!important;padding:0 2px 16px!important;border:0!important;overflow-y:auto;overflow-x:hidden}#${ID}-companion .companion-phone-section{margin-bottom:14px}#${ID}-companion .companion-phone-section>div:first-child{display:flex;align-items:center;gap:7px;padding:7px 4px;color:var(--cp-muted)}#${ID}-companion .companion-phone-section>div:first-child>b{color:var(--cp-text);font-size:13px}#${ID}-companion .companion-phone-section>div:first-child>small{font-size:10px}#${ID}-companion .companion-phone-section>div:first-child>button{width:auto!important;min-width:0!important;min-height:0!important;margin-left:auto;padding:1px 8px!important;border-radius:8px!important}#${ID}-companion .companion-chat-row{display:flex!important;align-items:center!important;width:100%!important;min-height:62px!important;margin:0 0 5px!important;padding:7px 9px!important;border:1px solid color-mix(in srgb,var(--cp-text) 10%,transparent)!important;border-radius:15px!important;background:linear-gradient(100deg,color-mix(in srgb,var(--cp-panel) 92%,var(--cp-bg)),color-mix(in srgb,var(--cp-bg) 90%,#000))!important;text-align:left!important;box-shadow:inset 0 1px color-mix(in srgb,var(--cp-text) 8%,transparent),0 4px 12px #0002!important}#${ID}-companion .companion-chat-row:hover{transform:translateX(2px)!important;border-color:color-mix(in srgb,var(--cp-accent) 48%,transparent)!important}#${ID}-companion .companion-chat-row>.companion-person-face{flex:0 0 45px;width:45px;height:45px}#${ID}-companion .companion-chat-row>span:nth-child(2){display:block!important;flex:1;min-width:0;max-width:none!important;width:auto!important;margin-left:10px;color:inherit!important}#${ID}-companion .companion-chat-row>span:nth-child(2)>b,#${ID}-companion .companion-chat-row>span:nth-child(2)>small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#${ID}-companion .companion-chat-row>span:nth-child(2)>b{font-size:13px;color:var(--cp-text)}#${ID}-companion .companion-chat-row>span:nth-child(2)>small{margin-top:3px;font-size:10px;color:var(--cp-muted)}#${ID}-companion .companion-chat-row>i{font-size:19px;font-style:normal;color:var(--cp-muted)}#${ID}-companion .companion-group-face>span{display:grid;width:100%;height:100%;grid-template-columns:repeat(2,1fr);gap:1px;padding:3px}#${ID}-companion .companion-group-face b{display:grid;place-items:center;border-radius:50%;background:color-mix(in srgb,var(--cp-accent) 20%,var(--cp-bg));font-size:9px}#${ID}-companion .companion-avatar-upload{display:inline-flex!important;align-items:center;justify-content:center;padding:6px 9px;border:1px solid color-mix(in srgb,var(--cp-text) 20%,transparent);border-radius:9px;background:var(--cp-panel);cursor:pointer;white-space:nowrap}#${ID}-companion .companion-group-editor>label{display:block;margin:8px 0}#${ID}-companion .companion-group-avatar-row{display:grid;grid-template-columns:45px minmax(0,1fr) auto;align-items:center;gap:7px;margin:10px 0 14px}#${ID}-companion .companion-group-avatar-row .companion-person-face{width:45px;height:45px}#${ID}-companion .companion-group-members{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px 0 13px}#${ID}-companion .companion-group-member{display:flex!important;align-items:center;gap:7px;margin:0!important;padding:7px;border:1px solid color-mix(in srgb,var(--cp-text) 12%,transparent);border-radius:12px;background:var(--cp-panel);cursor:pointer}#${ID}-companion .companion-group-member:has(input:checked){border-color:var(--cp-accent);background:color-mix(in srgb,var(--cp-accent) 14%,var(--cp-panel))}#${ID}-companion .companion-group-member .companion-person-face{width:32px;height:32px}#${ID}-companion .companion-group-member>span:nth-child(2){min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#${ID}-companion .companion-group-member input{width:auto;margin:0}#${ID}-companion .companion-group-actions{display:flex;gap:7px;justify-content:flex-end}#${ID}-companion .companion-group-actions .danger{margin-right:auto;color:#ffaaa8;border-color:#ff777755}
  #${ID}-companion .companion-head .companion-settings-button,#${ID}-companion .companion-head .companion-close{display:grid;place-items:center;flex:0 0 36px;width:36px;height:36px;min-width:36px;padding:0!important;line-height:1}#${ID}-companion .companion-head .companion-settings-button{margin-left:2px;font-size:16px}#${ID}-companion.companion-mini .companion-settings-button{display:none!important}
  #${ID}-companion.companion-phone-home .companion-roster .companion-chat-row{position:relative!important;display:flex!important;align-items:center!important;justify-items:initial!important;gap:12px!important;width:100%!important;min-width:0!important;min-height:54px!important;height:auto!important;margin:0!important;padding:6px 5px!important;border:0!important;border-bottom:1px solid color-mix(in srgb,var(--cp-text) 10%,transparent)!important;border-radius:0!important;background:transparent!important;text-align:left!important;box-shadow:none!important;transform:none!important;overflow:hidden!important;touch-action:manipulation}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row:hover{border-color:color-mix(in srgb,var(--cp-text) 10%,transparent)!important;background:color-mix(in srgb,var(--cp-text) 6%,transparent)!important;transform:none!important}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row:after{content:none!important}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row>.companion-person-face{flex:0 0 42px!important;width:42px!important;height:42px!important;border-width:0!important;border-radius:8px!important;box-shadow:none!important}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row>.companion-person-face img{border-radius:8px!important}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row>span:nth-child(2){display:block!important;flex:1 1 auto!important;min-width:0!important;width:auto!important;max-width:none!important;margin:0!important;color:inherit!important}#${ID}-companion.companion-phone-home .companion-roster .companion-chat-row>span:nth-child(2)>b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--cp-text)!important;font-size:14px;font-weight:650}#${ID}-companion.companion-phone-home .companion-roster .companion-private-row>span:nth-child(2)>small{display:none!important}#${ID}-companion.companion-phone-home .companion-phone-section{margin-bottom:8px}#${ID}-companion.companion-phone-home .companion-phone-section>div:first-child{padding:6px 5px}
  #${ID}-companion .companion-contact-toggle{display:inline-flex!important;align-items:center;width:auto!important;min-width:0!important;min-height:0!important;padding:2px 4px!important;border:0!important;background:transparent!important;box-shadow:none!important;color:var(--cp-text)!important;font-size:13px!important;font-weight:700}#${ID}-companion .companion-star-label{padding:5px 8px;color:var(--cp-muted);font-size:11px;border-bottom:1px solid color-mix(in srgb,var(--cp-text) 8%,transparent)}#${ID}-companion .companion-contact-list[hidden]{display:none!important}
  @media(max-width:520px){#${ID}-companion .companion-person-fields{grid-template-columns:minmax(0,1fr) 82px}#${ID}-companion .companion-group-members{grid-template-columns:1fr}}
  </style>`);}
  ensureCompanionModeStyles();
  function companionMentionIds(text,info=companionCharacter()){if(!info.isGroup)return[];return info.participants.filter(member=>String(text||'').includes(`@${member.name}`)).map(member=>member.id);}
  function companionAssistantParts(content,info){content=cleanCompanionText(content);if(!info.isMulti)return[];if(!info.isGroup)return[{member:info.selected,content}];const parts=[];for(const rawLine of content.split(/\r?\n/)){const line=rawLine.trim();if(!line)continue;const match=line.match(/^([^：:\n]{1,24})[：:]\s*(.*)$/),name=cleanCompanionPersonName(match?.[1]||''),member=match&&info.members.find(item=>item.name===match[1].trim()||cleanCompanionPersonName(item.name)===name);if(member)parts.push({member,content:match[2]});else if(parts.length)parts[parts.length-1].content+=`\n${line}`;else parts.push({member:null,content:line});}return parts;}
  function companionMessageItems(message,info){
    const role=message.role==='assistant'?'assistant':'user',time=Number(message.time)||0;
    const text=role==='assistant'?companionChatMessageText(message.content,info):String(message.content||'');
    if(!text.trim())return [];
    const parts=role==='assistant'?companionAssistantParts(text,info):[];
    const entries=parts.length?parts:[{member:null,content:text}];
    return entries.flatMap(part=>String(part.content||'').split(/\n+/).filter(line=>line.trim()).map(content=>({role,time,member:part.member,content,sender:role==='user'?'user':part.member?.id||'assistant'})));
  }
  function companionBubbleMarkup(item,info,{continuation=false,tail=true}={}){
    const name=info.isGroup&&item.member&&!continuation?`<small class="companion-sender">${esc(item.member.name)}</small>`:'';
    const bubble=`<div class="companion-message ${item.role}${tail?' has-tail':''}"><span class="companion-bubble-surface" aria-hidden="true"></span><span class="companion-bubble-text">${esc(item.content)}</span></div>`;
    const face=info.isGroup&&item.member?companionPersonFace(item.member,info):'';
    return `<div class="companion-imessage-row ${item.role}${continuation?' continuation':''}" data-sender="${esc(item.sender)}">${face}<div class="companion-message-stack">${name}${bubble}</div></div>`;
  }
  function companionMessageMarkup(message,info){return companionMessageItems(message,info).map(item=>companionBubbleMarkup(item,info)).join('');}
  function companionConversationMarkup(list,info){
    const items=list.flatMap(message=>companionMessageItems(message,info));
    const together=(a,b)=>!!a&&!!b&&a.sender===b.sender&&a.role===b.role&&(!a.time||!b.time||Math.abs(b.time-a.time)<300000);
    return items.map((item,index)=>{
      const previous=items[index-1],showTime=item.time&&(!previous?.time||item.time-previous.time>=300000);
      const date=showTime?`<div class="companion-message-date">${esc(new Date(item.time).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'}))}</div>`:'';
      return date+companionBubbleMarkup(item,info,{continuation:together(previous,item),tail:!together(item,items[index+1])});
    }).join('');
  }
  function renderCompanionDialog(){
    const dialog=DOC.getElementById(`${ID}-companion`);if(!dialog)return;ensureCompanionModeUi(dialog);ensureDesktopMentionCapture(dialog);
    const base=baseCompanionCharacter(),roster=companionRoster(base),descriptionSignature=companionDescriptionSignature(base);if((!roster.scannedAt||roster.scanVersion!==COMPANION_ROSTER_SCAN_VERSION||roster.descriptionSignature!==descriptionSignature)&&!roster.scanning)ROOT.setTimeout(ensureCompanionRosterScan,0);
    const info=companionCharacter(),phoneHome=companionRoster(base).phoneView==='home',avatar=companionAvatar(phoneHome?{...base,isMulti:false,isGroup:false}:info),song=companionSongContext(),messages=dialog.querySelector('.companion-messages');renderCompanionModes(dialog,info);bindCompanionContactToggle(dialog);
    dialog.querySelector('[data-companion-name]').textContent=dialog.classList.contains('companion-phone-home')?'Selene 消息':info.name;dialog.querySelector('[data-companion-mode]').textContent=info.isGroup?`${info.participants.map(member=>member.name).join('、')} · 群聊`:`心情 · ${companionMood(info)}`;dialog.querySelector('.quiet-dot').textContent=settings.companionQuiet?'静':'♫';
    const img=dialog.querySelector('.companion-avatar'),avatarButton=dialog.querySelector('.companion-avatar-button');let glyph=dialog.querySelector('.companion-head-glyph');if(!glyph&&avatarButton){glyph=DOC.createElement('span');glyph.className='companion-head-glyph';avatarButton.prepend(glyph);}if(glyph)glyph.textContent=info.isMulti&&!info.isGroup?(info.selected?.glyph||Array.from(info.name).slice(-1)[0]||'角'):(Array.from(info.name).slice(-1)[0]||'角');setArtworkSource(img,avatar);img.hidden=!avatar;img.onerror=()=>{img.hidden=true;};
    dialog.querySelector('.companion-song').textContent=`♫ ${song.song}${song.lyric?` · ${song.lyric}`:''}`;messages.innerHTML=companionConversationMarkup(companionMessages(info),info)||`<div class="companion-empty">${info.isGroup?'勾选参与人物后开始群聊；手机长按头像或电脑右键头像即可 @。':'和当前角色一起听歌吧。头像可以缩成悬浮球；这里的对话不会写进主聊天。'}</div>`;bindCompanionAvatarFallbacks(messages);if(companionBusy)messages.insertAdjacentHTML('beforeend',`<div class="companion-message assistant companion-typing">${esc(info.isGroup?'群成员':info.name)} 正在回应…${companionMessageQueue.length?` · 已排队 ${companionMessageQueue.length} 条`:''}</div>`);dialog.querySelectorAll('.companion-tools button,.companion-modebar button,.companion-submodes button,.companion-roster button').forEach(control=>control.disabled=companionBusy);syncCompanionAppearance();messages.scrollTop=messages.scrollHeight;
  }
  async function processCompanionMessage(content){let info=companionCharacter();if(info.isMulti&&!info.isGroup){const mentioned=info.members.find(member=>content.includes(`@${member.name}`));if(mentioned&&mentioned.id!==info.roster.selectedId){trackCompanionListeningTime({stop:true,saveNow:true});info.roster.selectedId=mentioned.id;save();info=companionCharacter();trackCompanionListeningTime({reset:true});}}activeCompanionMentionIds=companionMentionIds(content,info);info=companionCharacter();const messages=companionMessages(info);messages.push({role:'user',content:content.slice(0,4000),time:Date.now()});setCompanionMessages(messages,info);save();try{if(isCompanionSongRequest(content)){await fulfillCompanionSongRequest(content);return;}const reply=await runCompanionTask('',{addToChat:true,tts:true});if(reply)renderCompanionDialog();}finally{activeCompanionMentionIds=[];}}
  async function drainCompanionMessageQueue(){if(companionQueueDraining||companionBusy||disposed||!companionMessageQueue.length)return;companionQueueDraining=true;try{while(companionMessageQueue.length&&!disposed){const content=companionMessageQueue.shift();await processCompanionMessage(content);}}finally{companionQueueDraining=false;renderCompanionDialog();}}
  function sendCompanionMessage(text){const content=String(text||'').trim();if(!content)return;companionMessageQueue.push(content);if(companionBusy||companionQueueDraining)toast('info',`已排队，将连续完成 ${companionMessageQueue.length} 条请求`);drainCompanionMessageQueue();renderCompanionDialog();}
  async function automaticCompanionReaction(prompt){if(companionBusy||settings.companionQuiet)return;const reply=await runCompanionTask(prompt,{addToChat:true,tts:true});if(reply)toast('info',`${companionCharacter().name} 在陪听窗里说了一句话`);}
  function toggleCompanionMini(value){const dialog=DOC.getElementById(`${ID}-companion`),next=value??!settings.companionMini;if(next===settings.companionMini)return;if(next)dialog?.querySelector('textarea')?.blur();settings.companionMini=next;save();syncCompanionAppearance();ROOT.requestAnimationFrame?.(()=>applyCompanionPosition(dialog));if(!next&&!companionCompactViewport())ROOT.setTimeout(()=>dialog?.querySelector('textarea')?.focus(),0);}
  function openCompanionDialog(){ensureCompanionStyle();let dialog=DOC.getElementById(`${ID}-companion`);if(!dialog){DOC.body.insertAdjacentHTML('beforeend',`<section id="${ID}-companion" role="dialog" aria-label="角色陪听"><header class="companion-head"><button type="button" class="companion-avatar-button" title="点击缩成角色头像悬浮球"><img class="companion-avatar" alt=""><i class="quiet-dot">♫</i></button><div class="companion-identity"><b data-companion-name>当前角色</b><small data-companion-mode></small></div><button type="button" class="companion-settings-button" data-companion-settings aria-label="角色陪听设置" title="角色陪听设置">⚙</button><button type="button" class="companion-close" aria-label="关闭">×</button></header><div class="companion-song"></div><div class="companion-settings" hidden><div class="companion-settings-head"><b>⚙ 角色陪听设置</b><button type="button" data-settings-close>×</button></div><label>生成方式<select name="companionMode"><option value="custom">自定义 OpenAI 兼容 API（默认）</option><option value="sillytavern">SillyTavern 当前角色与当前模型</option></select></label><div data-companion-custom><label>API 地址<input name="companionApiUrl" type="url" placeholder="https://api.example.com/v1"></label><label>API Key<input name="companionApiKey" type="password" autocomplete="off" placeholder="sk-…（本地接口可留空）"></label><label>模型名<div class="model-fetch"><div class="model-combobox"><input name="companionModel" autocomplete="off" placeholder="手动填写或获取后选择"><button type="button" data-toggle-models aria-hidden="true" tabindex="-1">▾</button><select class="model-native-picker" data-model-picker aria-label="选择模型"></select></div><button type="button" data-fetch-models>获取列表</button></div><small data-model-status>支持兼容接口模型列表，也可手动填写模型名</small></label></div><label>最大回复 token<input name="companionMaxTokens" type="number" min="32" max="4096"></label><label class="inline-setting"><input name="companionAutoSong" type="checkbox"><span>播放新歌时自动回应</span></label><label>每首自动回应上限<select name="companionAutoLimit"><option value="1">最多 1 次</option><option value="2">最多 2 次</option></select></label><label class="inline-setting"><input name="companionQuiet" type="checkbox"><span>完全安静（关闭所有自动回应与 TTS）</span></label><label class="inline-setting"><input name="companionDuoMode" type="checkbox"><span>双人模式（角色可以建议重听或换歌）</span></label><label class="inline-setting"><input name="companionTts" type="checkbox"><span>使用 SillyTavern 已配置的 TTS 朗读回复</span></label><label class="inline-setting"><input name="companionAutoTicket" type="checkbox"><span>歌曲结束后自动生成听后票根</span></label><small>API Key 仅保存在当前浏览器 localStorage；自定义服务需要允许跨域。</small></div><div class="companion-feature" hidden></div><div class="companion-messages" aria-live="polite"></div><div class="companion-tools"><button type="button" data-companion-song>聊聊这首歌</button><button type="button" data-companion-lyric>问这句歌词</button><button type="button" data-companion-ours>♡ 我们的歌</button><button type="button" data-companion-pick>角色点歌</button><button type="button" data-companion-mood>心情选歌</button><button type="button" data-companion-memory>音乐记忆</button><button type="button" data-companion-duration>陪听时长</button><button type="button" data-companion-ticket>听后票根</button></div><form class="companion-form"><textarea name="message" maxlength="4000" placeholder="iMessage" aria-label="和角色说点什么（Enter 发送，Shift+Enter 换行）"></textarea><button type="submit" class="companion-send" aria-label="发送消息" title="发送消息">↑</button></form></section>`);dialog=DOC.getElementById(`${ID}-companion`);bindArtworkVisibility(dialog);const settingsPanel=dialog.querySelector('.companion-settings');dialog.querySelector('[data-companion-settings]').innerHTML=seleneControlIcon('gear');dialog.querySelector('.companion-close').onclick=()=>{trackCompanionListeningTime({stop:true,saveNow:true});closeCompanionSheet(dialog);dialog.hidden=true;};dialog.querySelector('.companion-avatar-button').onclick=()=>{if(!companionDragged)toggleCompanionMini();};dialog.querySelector('[data-settings-close]').onclick=()=>closeCompanionSheet(dialog);dialog.querySelector('[data-companion-settings]').onclick=()=>{syncCompanionSettings(dialog);showCompanionSheet(dialog,settingsPanel);};settingsPanel.onchange=()=>saveCompanionSettings(settingsPanel);settingsPanel.querySelector('[data-fetch-models]').onclick=()=>{saveCompanionSettings(settingsPanel);fetchCompanionModels();};bindCompanionModelMenu(dialog);dialog.querySelector('[data-companion-song]').onclick=()=>sendCompanionMessage(current?`我们正在听《${current.title}》${current.artist?`，歌手是 ${current.artist}`:''}。你现在有什么感受？`:'现在还没有播放歌曲，陪我随便聊聊音乐吧。');dialog.querySelector('[data-companion-lyric]').onclick=askCurrentLyric;dialog.querySelector('[data-companion-ours]').onclick=showOurSongs;dialog.querySelector('[data-companion-pick]').onclick=()=>askCompanionToPick();dialog.querySelector('[data-companion-mood]').onclick=showMoodPicker;dialog.querySelector('[data-companion-memory]').onclick=showCompanionMemories;dialog.querySelector('[data-companion-duration]').onclick=showCompanionListeningStats;dialog.querySelector('[data-companion-ticket]').onclick=()=>createCompanionTicket();dialog.querySelector('.companion-form').onsubmit=e=>{e.preventDefault();const input=e.currentTarget.message,text=input.value;if(!text.trim())return;input.value='';sendCompanionMessage(text);};dialog.querySelector('textarea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();dialog.querySelector('.companion-form').requestSubmit();}};}organizeCompanionTools(dialog);if(!dialog.dataset.sheetKeys){dialog.dataset.sheetKeys='1';dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&dialog.classList.contains('companion-sheet-open')){event.preventDefault();event.stopPropagation();closeCompanionSheet(dialog);}});}companionMood(companionCharacter(),true);dialog.hidden=false;renderCompanionDialog();trackCompanionListeningTime({reset:true});if(settings.companionMini)syncCompanionAppearance();else if(!companionCompactViewport())ROOT.setTimeout(()=>dialog.querySelector('textarea')?.focus(),0);preserveMiniGeometry();}
  function maybeAutoCompanion(song,alreadyReplied=false){if(!song)return;const key=offlineKey(song);if(key!==companionAutoSongKey){companionAutoSongKey=key;companionAutoCount=0;companionMidSongDone=false;}if(alreadyReplied){companionMidSongDone=true;companionAutoCount=Math.max(companionAutoCount,2);return;}if(!settings.companionAutoSong||settings.companionQuiet||companionAutoCount>=Math.max(1,Math.min(2,Number(settings.companionAutoLimit)||1)))return;companionAutoCount++;ROOT.setTimeout(()=>automaticCompanionReaction(`刚刚开始播放《${song.title||'这首歌'}》${song.artist?`，歌手是 ${song.artist}`:''}。请自然地说一句此刻想对用户说的话。`),900);}
  function maybeMidSongCompanion(){if(!settings.companionDuoMode||!settings.companionAutoSong||settings.companionQuiet||companionMidSongDone||companionBusy||companionAutoCount>=Math.max(1,Math.min(2,Number(settings.companionAutoLimit)||1)))return;const duration=Number(audio.duration),now=Number(audio.currentTime);if(!Number.isFinite(duration)||duration<40||now/duration<.52)return;companionMidSongDone=true;companionAutoCount++;automaticCompanionReaction(`歌曲已经听到一半，当前歌词是“${String(currentLyricWords||'').slice(0,260)}”。请简短说一句此刻的反应；可以建议再听一次或换歌，但不要替用户操作。`);}
  async function clearPlayerCaches(){
    stopPlayback({release:true});++searchRequest;dataCacheGeneration++;
    resultCoverObserver?.disconnect();resultCoverObserver=null;
    for(const controller of dataRequestControllers)controller.abort();dataRequestControllers.clear();
    gdResponses.clear();gdRequests.clear();lyricCache.clear();lyricRequests.clear();coverResponses.clear();coverRequests.clear();failedPlaybackUrls.clear();playbackBlobRetryUsed=false;
    delete settings.bilibiliSearchMetadata;
    if(audioSession)try{audioSession.type='auto';applyAudioSessionMode();}catch{}
    const songs=[current,...queue,...results,...(settings.favorites||[]),...(settings.playlists||[]).flatMap(playlist=>playlist.songs||[])];
    for(const song of new Set(songs.filter(Boolean)))if(song.source!=='direct')song.audio='';
    // Preserve rate-limit clocks: clearing local caches cannot reset the service's quota.
    let offlineError;try{await offlineRequest('readwrite','clear');}catch(error){offlineError=error;}
    results=[];const list=DOC.querySelector(`#${ID} .list`);if(list){list.replaceChildren();list.hidden=true;}
    save();paintTime();const message=offlineError?'临时缓存已清理；离线缓存清理失败，请稍后重试':'已清空播放器缓存，收藏、歌单和陪听数据已保留';
    setStatus(message);toast(offlineError?'warning':'success',message);return !offlineError;
  }
  function resetPlayerDefaults(){
    playbackSources=new WeakMap();
    stopPlayback({release:true});stopKeepAlive({persist:false});
    for(const [key,value] of Object.entries(defaults))if(!key.startsWith('companion')&&!['favorites','playlists'].includes(key))settings[key]=value&&typeof value==='object'?JSON.parse(JSON.stringify(value)):value;
    const host=DOC.getElementById(ID);if(!host)return;
    resetPublicPosition();resetPublicWindow();bindUiPresetOnly(host);applyTheme(host);applySkin(host);applyCustomScales(host);applyAudioSessionMode();
    audio.volume=settings.volume;const volume=host.querySelector('.volume input');if(volume){volume.value=settings.volume*100;volume.style.setProperty('--range-fill',`${settings.volume*100}%`);}
    syncSearchPlaceholder(host);
    host.dataset.miniShape=settings.miniShape;const shape=host.querySelector('[name=miniShape]');if(shape)shape.value=settings.miniShape;
    const panel=host.querySelector('.settings-panel');if(panel)panel.style.display='none';
    const lyrics=DOC.getElementById(`${ID}-lyrics-float`);if(lyrics)lyrics.hidden=true;
    host.querySelector('.desktop-lyric-toggle')?.setAttribute('aria-expanded','false');closeSkinMenu(host);
    updatePlayMode();updateLyricsLock();updateQuickLyricsButton(host);applyPlayerVisibility(true);paintTime();save();
    toast('success','已恢复播放器默认设置，收藏、歌单、离线歌曲与陪听设置已保留');
  }
  function settingsDialog(){
    const host=DOC.getElementById(ID);if(!host)return;
    let f=host.querySelector('.settings-panel');
    if(f&&f.style.display!=='none'){f.style.display='none';return;}
    closeSkinMenu(host);
    if(!f){
      host.insertAdjacentHTML('beforeend',`<form class="settings-panel" style="position:absolute;inset:45px 0 0;overflow:auto">
        <div class="settings-heading"><h3><span class="selene-settings-label">播放器设置</span><span class="selene-winter-settings-label">设置中心</span><small data-player-version>v${VERSION}</small></h3><button type="button" data-x aria-label="关闭设置">×</button></div>
        <fieldset class="set-card selene-winter-options"><legend>手账外观</legend>
          <div class="selene-winter-themes" role="group" aria-label="手账配色">${Object.entries(WINTER_THEMES).map(([theme,label])=>`<button type="button" data-winter-theme="${theme}"><i aria-hidden="true"></i>${label}</button>`).join('')}</div>
          <label class="setting-toggle"><span>歌词伴舞</span><input type="checkbox" name="winterDancers"></label>
          <label class="setting-toggle"><span>飞鼠贴纸</span><input type="checkbox" name="winterMomonga"></label>
          <label class="setting-field"><span>S01S 音质</span><select name="s01sQuality">${Object.entries(S01S_QUALITIES).map(([value,{label}])=>`<option value="${value}">${label}</option>`).join('')}</select></label>
        </fieldset>
        <div class="set-grid">
          <label class="set-card setting-field"><span>搜索入口</span><select name="searchMode">${Object.entries(SEARCH_MODES).map(([value,{label}])=>`<option value="${value}">${label}</option>`).join('')}</select><small>用于播放器搜索框，切换后立即生效。</small></label>
          <label class="set-card setting-field"><span>GD 搜索音源</span><select name="searchSource"><option value="auto">自动 · 网易云 → JOOX</option>${GD_SOURCES.map(source=>`<option value="${source}">${GD_SOURCE_LABELS[source]}</option>`).join('')}</select><small>此处只选择搜索来源。播放默认自动回退；播放键左侧的双箭头图标可单独切换当前歌曲音源。</small></label>
          <label class="set-card setting-toggle"><span>S01S 第三方备用音源（网易云失败后尝试 QQ）</span><input type="checkbox" name="lxMusicEnabled"></label>
          <label class="set-card setting-toggle"><span>自动读取推荐</span><input type="checkbox" name="auto"></label>
          <div class="set-card setting-field" data-keepalive-card><div class="setting-row"><b>系统媒体保活</b><small data-keepalive-state>未启动</small></div><small>未选歌时运行静音保活；选歌后由当前歌曲接管锁屏与控制中心。</small><button type="button" data-keepalive-toggle>开启自动保活</button></div>
          <label class="set-card setting-field"><span>与其他应用播放</span><select name="audioSessionMode"><option value="priority">优先播放（推荐）</option><option value="mix">允许同时播放</option></select><small>同时播放的实际效果由系统与浏览器决定。</small></label>
          <label class="set-card setting-field"><span>界面规格</span><select name="playerSize"><option value="s">小巧</option><option value="m">标准</option><option value="l">宽屏</option></select></label>
          <div class="set-card setting-field"><b>修复与重置</b><small>清空搜索、歌词、临时音源和离线歌曲缓存，保留收藏、歌单与陪听数据；恢复默认仅重置播放器偏好。</small><button type="button" data-clear-player-cache>清空播放器缓存</button><button type="button" data-reset-player-defaults>恢复默认设置</button></div>
        </div>
      </form>`);f=host.querySelector('.settings-panel');
    }
    f.style.display='block';updateKeepAliveUI();
    syncWinterAppearance(host);
    f.elements.winterDancers.checked=settings.winterDancers!==false;
    f.elements.winterMomonga.checked=settings.winterMomonga!==false;
    f.elements.s01sQuality.value=s01sQuality();
    f.querySelectorAll('[data-winter-theme]').forEach(button=>button.onclick=()=>{
      settings.winterTheme=button.dataset.winterTheme;syncWinterAppearance(host);save();
    });
    f.elements.auto.checked=settings.autoLoad;f.elements.playerSize.value=settings.playerSize;
    f.elements.lxMusicEnabled.checked=!!settings.lxMusicEnabled;
    f.elements.searchMode.value=settings.searchMode;
    f.elements.audioSessionMode.value=settings.audioSessionMode==='mix'?'mix':'priority';f.elements.searchSource.value=GD_SOURCES.includes(settings.searchSource)?settings.searchSource:'auto';
    f.querySelector('[data-keepalive-toggle]').onclick=async()=>{if(settings.keepAlive)stopKeepAlive({persist:true,notify:true});else await startKeepAlive({persist:true,notify:true});updateKeepAliveUI();};
    f.onchange=event=>{
      const input=event.target;if(!input.name)return;
      if(input.name==='auto')settings.autoLoad=input.checked;
      if(input.name==='s01sQuality')settings.s01sQuality=input.value;
      if(input.name==='winterDancers'||input.name==='winterMomonga'){
        settings[input.name]=input.checked;syncWinterAppearance(host);
      }
      if(input.name==='lxMusicEnabled')settings.lxMusicEnabled=input.checked;
      if(input.name==='searchMode'){
        settings.searchMode=input.value;
        ++searchRequest;
        syncSearchPlaceholder(host);
      }
      if(input.name==='searchSource')settings.searchSource=GD_SOURCES.includes(input.value)?input.value:'auto';
      if(input.name==='playerSize'){settings.playerSize=input.value;bindUiPresetOnly(host);applyPlayerSize(host);}
      if(input.name==='audioSessionMode')setPublicAudioSessionMode(input.value);
      save();
    };
    f.querySelector('[data-clear-player-cache]').onclick=async event=>{if(!ROOT.confirm?.('清空播放器临时缓存和已下载的离线歌曲？收藏、歌单、手动音源和陪听数据会保留。'))return;const button=event.currentTarget;button.disabled=true;try{await clearPlayerCaches();}finally{button.disabled=false;}};
    f.querySelector('[data-reset-player-defaults]').onclick=()=>{if(ROOT.confirm?.('恢复播放器默认外观、歌词、音源和播放偏好？收藏、歌单、离线歌曲与陪听设置、记录会保留。'))resetPlayerDefaults();};
    f.onsubmit=event=>event.preventDefault();f.querySelector('[data-x]').onclick=()=>f.style.display='none';
  }
  function bindReliableTap(button,handler){if(!button)return;let lastTouchAt=0;button.style.setProperty('touch-action','manipulation','important');const activate=e=>{if(e?.type==='click'&&e.detail!==0&&Date.now()-lastTouchAt<500)return;e?.preventDefault?.();e?.stopPropagation?.();handler(e);};button.onclick=activate;button.onpointerup=e=>{if(e.pointerType==='mouse')return;lastTouchAt=Date.now();activate(e);};}
  function syncSearchPlaceholder(player){
    player.querySelector('.search-query').placeholder=SEARCH_MODES[settings.searchMode].placeholder;
  }
  function bindSearchForm(form){
    const input=form.querySelector('.search-query');
    const runSearch=()=>{
      const word=input.value.trim();
      if(!word){setStatus('请输入搜索关键词',true);return;}
      if(settings.searchMode==='bilibili-web'){
        ++searchRequest;
        bilibili.openSearch(word);
        return;
      }
      if(settings.searchMode==='other'){void searchOtherMusic(word);return;}
      const bvid=bilibili.inputId(word);
      if(bvid)showBilibiliVideo(bvid);
      else void search(word);
    };
    bindReliableTap(form.querySelector('button'),runSearch);
    input.onkeydown=event=>{
      if(event.key!=='Enter'||event.isComposing||event.keyCode===229)return;
      event.preventDefault();
      event.stopPropagation();
      if(!event.repeat)runSearch();
    };
    form.onsubmit=event=>{
      event.preventDefault();
      runSearch();
    };
  }
  function bind(el){bindReliableTap(el.querySelector('.selene-player-close'),()=>{setPublicVisible(false);menu();});el.querySelector('.gear').onclick=settingsDialog;syncSearchPlaceholder(el);bindSearchForm(el.querySelector('.selene-search-form'));el.querySelector('[data-video-stop]').onclick=bilibiliPlayer.close;el.querySelector('.actions').onclick=e=>{const a=e.target.dataset.a;if(a==='rec')recommendation(true);if(a==='fav-queue'){const favorites=settings.favorites||[],known=new Set(queue.map(x=>x.id));let added=0;for(const song of favorites)if(!known.has(song.id)){queue.push(strip(song));known.add(song.id);added++;}count();setStatus(added?`已将 ${added} 首收藏加入播放队列`:'收藏歌曲已在播放队列中');}if(a==='playlist'){const link=ROOT.prompt?.('粘贴网易云、QQ 音乐或酷狗歌单链接');if(link)importPlaylist(link);}if(a==='offline')showOfflineSongs();if(a==='history')showPlaybackHistory();};el.querySelector('.controls').onclick=e=>{const c=e.target.dataset.c;if(c==='play'){if(!playbackWanted||audio.paused&&playbackPhase!=='loading'){void resumeMainAudioFromMediaSession();}else{playbackWanted=false;++playRequest;cancelPlaybackProbe?.();playbackPhase='idle';audio.pause();updatePlayButton();}}if(c==='mode'){settings.playMode={loop:'one',one:'shuffle',shuffle:'loop'}[settings.playMode]||'loop';updatePlayMode(true);save();}if(c==='prev'||c==='next')void switchMediaTrack(c==='next'?1:-1);};const progress=el.querySelector('.progress'),beginProgress=()=>{progress.classList.add('is-seeking');progressSeeking=true;pendingProgressValue=Number(progress.value)||0;},previewProgress=e=>{progressSeeking=true;pendingProgressValue=Math.max(0,Math.min(1000,Number(e.target.value)||0));progress.parentElement.style.setProperty('--range-fill',`${pendingProgressValue/10}%`);const duration=Number(audio.duration);if(Number.isFinite(duration)&&duration>0)el.querySelector('.time').textContent=`${clock(duration*pendingProgressValue/1000)} / ${clock(duration)}`;},commitProgress=()=>{progress.classList.remove('is-seeking');const duration=Number(audio.duration);if(Number.isFinite(duration)&&duration>0)audio.currentTime=duration*pendingProgressValue/1000;progressSeeking=false;updateMediaPosition(true);paintTime();},cancelProgress=()=>{progress.classList.remove('is-seeking');progressSeeking=false;paintTime();};progress.onpointerdown=beginProgress;progress.ontouchstart=beginProgress;progress.oninput=previewProgress;progress.onchange=commitProgress;progress.onpointerup=commitProgress;progress.ontouchend=commitProgress;progress.onpointercancel=cancelProgress;progress.ontouchcancel=cancelProgress;el.querySelector('.volume input').style.setProperty('--range-fill',`${settings.volume*100}%`);el.querySelector('.volume input').oninput=e=>{e.target.style.setProperty('--range-fill',`${e.target.value}%`);audio.volume=e.target.value/100;settings.volume=audio.volume;save();};let p;const head=el.querySelector('.selene-player-head');head.style.touchAction='none';head.onpointerdown=e=>{if(e.target.closest('button,.lyrics-tools')||(e.pointerType==='mouse'&&(e.button!==0||!e.isPrimary)))return;const rect=el.getBoundingClientRect();p={id:e.pointerId,x:e.clientX,y:e.clientY,l:rect.left,t:rect.top,mobile:isMobile()};head.setPointerCapture?.(e.pointerId);e.preventDefault();};head.onpointermove=e=>{if(!p||e.pointerId!==p.id||(e.pointerType==='mouse'&&(e.buttons&1)!==1))return;if(p.mobile){const width=ROOT.visualViewport?.width||ROOT.innerWidth,height=ROOT.visualViewport?.height||ROOT.innerHeight,left=Math.max(6,Math.min(width-el.offsetWidth-6,p.l+e.clientX-p.x)),top=Math.max(6,Math.min(height-el.offsetHeight-6,p.t+e.clientY-p.y));el.style.setProperty('left',`${left}px`,'important');el.style.setProperty('top',`${top}px`,'important');el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');}else{el.style.right=`${Math.max(0,parseFloat(el.style.right)-e.clientX+p.x)}px`;el.style.bottom=`${Math.max(0,parseFloat(el.style.bottom)-e.clientY+p.y)}px`;p.x=e.clientX;p.y=e.clientY;}};const finish=()=>{if(!p)return;if(p.mobile){const rect=el.getBoundingClientRect();settings.mobilePosition={left:Math.round(rect.left),top:Math.round(rect.top/(ROOT.visualViewport?.height||ROOT.innerHeight)*100)};}else settings.position={right:parseFloat(el.style.right),bottom:parseFloat(el.style.bottom)};save();p=null;};head.onpointerup=finish;head.onpointercancel=finish;head.onlostpointercapture=finish;}
  function ensureMenuStyle(){if(DOC.getElementById(`${ID}-menu-style`))return;DOC.head?.insertAdjacentHTML('beforeend',`<style id="${ID}-menu-style">#${ID}-menu{display:block!important;width:100%!important;min-width:0!important;padding:0!important;margin:0!important;color:inherit!important}#${ID}-menu>.selene-menu-item{box-sizing:border-box!important;display:flex!important;flex-flow:row nowrap!important;align-items:center!important;column-gap:10px!important;width:100%!important;min-width:0!important;padding:5px!important;color:inherit!important;cursor:pointer!important;white-space:nowrap!important;writing-mode:horizontal-tb!important}#${ID}-menu>.selene-menu-item>.extensionsMenuExtensionButton{display:flex!important;flex:0 0 20px!important;align-items:center!important;justify-content:center!important;width:20px!important;height:20px!important;padding:0!important;pointer-events:none!important}#${ID}-menu>.selene-menu-item>.selene-menu-label{display:block!important;min-width:0!important;padding:0!important;white-space:nowrap!important;writing-mode:horizontal-tb!important}#${ID}-menu>.selene-menu-item:hover{opacity:1!important}</style>`);}
  function styleMenuEntry(wrapper){
    const row=wrapper.firstElementChild,icon=row?.querySelector('.extensionsMenuExtensionButton'),label=row?.querySelector('.selene-menu-label');
    const apply=(node,styles)=>{if(node)for(const [name,value] of Object.entries(styles))node.style.setProperty(name,value,'important');};
    // Some themes target the extension wrapper and every menu div with higher
    // specificity. Keep the entry's essential layout local to these four nodes.
    apply(wrapper,{display:'block',width:'100%','min-width':'0',padding:'0',margin:'0',color:'inherit','writing-mode':'horizontal-tb'});
    apply(row,{display:'flex','flex-direction':'row','flex-wrap':'nowrap','align-items':'center','column-gap':'10px',width:'100%','min-width':'0','box-sizing':'border-box',padding:'5px','white-space':'nowrap',color:'inherit',font:'inherit','writing-mode':'horizontal-tb'});
    apply(icon,{display:'flex',flex:'0 0 20px','align-items':'center','justify-content':'center',width:'20px',height:'20px',padding:'0',margin:'0',color:'inherit','pointer-events':'none'});
    apply(label,{display:'block',flex:'1 1 auto','min-width':'0',padding:'0',margin:'0','white-space':'nowrap','text-align':'left','line-height':'normal',color:'inherit','-webkit-text-fill-color':'currentColor',font:'inherit',overflow:'hidden','text-overflow':'ellipsis','writing-mode':'horizontal-tb'});
  }
  const magicButtonSelector='#extensionsMenuButton,#extensions_menu_button,[data-testid="extensions-menu-button"]';
  function togglePlayerFromMenu(){
    if(disposed)return;
    const player=DOC.getElementById(ID);
    if(!player)return;
    const expand=player.classList.contains('mini');
    setPublicVisible(expand||!playerWindowReachable(player),{expand});
  }
  function scheduleMenuRefresh(){
    if(disposed||menuAddTimer||EXTENSION_MODE&&settings.menuEnabled===false)return;
    menuAddTimer=ROOT.setTimeout(menu,80);
  }
  function menu(){
    if(menuAddTimer){ROOT.clearTimeout(menuAddTimer);menuAddTimer=0;}
    if(disposed)return;
    const existing=DOC.getElementById(`${ID}-menu`);
    const enabled=!EXTENSION_MODE||settings.menuEnabled!==false;
    const button=enabled?DOC.querySelector(magicButtonSelector):null;
    const previous=ROOT.__SAFE_MUSIC_MENU_HANDLER__;
    if(previous&&(previous.btn!==button||previous.handler!==scheduleMenuRefresh)){
      previous.btn?.removeEventListener('click',previous.handler);
      previous.btn?.removeAttribute('data-safe-music');
      delete ROOT.__SAFE_MUSIC_MENU_HANDLER__;
    }
    if(!enabled){
      existing?.remove();
      menuObserver?.disconnect();
      menuObserver=null;
      return;
    }
    if(button&&!ROOT.__SAFE_MUSIC_MENU_HANDLER__){
      ROOT.__SAFE_MUSIC_MENU_HANDLER__={btn:button,handler:scheduleMenuRefresh};
      button.dataset.safeMusic='1';
      button.addEventListener('click',scheduleMenuRefresh);
    }
    if(existing?.firstElementChild?.onclick!==togglePlayerFromMenu){
      existing?.remove();
      const host=['#extensionsMenu','[data-testid="extensions-menu"]','#extensionsMenuList','#extensionsMenuDrawer .list-group','#extensionsMenuDrawer'].map(selector=>DOC.querySelector(selector)).find(Boolean);
      if(host){
        ensureMenuStyle();
        const entry=DOC.createElement('div');
        entry.id=`${ID}-menu`;
        entry.className='extension_container';
        entry.innerHTML='<div class="selene-menu-item list-group-item flex-container flexGap5 interactable" role="button" tabindex="0"><div class="fa-fw fa-solid fa-music extensionsMenuExtensionButton" aria-hidden="true"></div><span class="selene-menu-label">音乐播放器</span></div>';
        const item=entry.firstElementChild;
        item.onclick=togglePlayerFromMenu;
        item.onkeydown=event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();togglePlayerFromMenu();}
        };
        styleMenuEntry(entry);
        host.appendChild(entry);
      }
    }
    if(!menuObserver&&DOC.body&&typeof ROOT.MutationObserver==='function'){
      menuObserver=new ROOT.MutationObserver(records=>{
        if(menuAddTimer||disposed)return;
        // Chat streaming and changes inside Selene cannot replace the wand host.
        const relevant=records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>
          node.nodeType===1&&(node.matches?.(`${magicButtonSelector},#extensionsMenu,[data-testid="extensions-menu"],#extensionsMenuList,#extensionsMenuDrawer,#${ID}-menu`)||
          node.querySelector?.(`${magicButtonSelector},#extensionsMenu,[data-testid="extensions-menu"],#extensionsMenuList,#extensionsMenuDrawer,#${ID}-menu`))));
        if(!relevant)return;
        const item=DOC.getElementById(`${ID}-menu`);
        if(!item||DOC.querySelector(magicButtonSelector)!==(ROOT.__SAFE_MUSIC_MENU_HANDLER__?.btn||null))scheduleMenuRefresh();
      });
      menuObserver.observe(DOC.body,{childList:true,subtree:true});
    }
  }
  let libraryObserver=null,skinMenuCleanup=null,lyricMenuCleanup=null,sourceMenuCleanup=null,scriptRecoveryListener=null;
  function syncLibraryNavigation(view){
    DOC.querySelectorAll(`#${ID} .selene-library-nav [data-library]`).forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.library===view)));
  }
  function refreshLibraryHearts(){
    const favorites=new Set((settings.favorites||[]).map(song=>String(song.id)));
    DOC.querySelectorAll(`#${ID} .row-primary-heart`).forEach(button=>{
      const active=favorites.has(button.closest('[data-track-id]')?.dataset.trackId);
      const glyph=active?'♥':'♡';if(button.textContent!==glyph)button.textContent=glyph;button.classList.toggle('is-favorite',active);
      button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',button.title=active?'取消收藏':'收藏歌曲');
      if(button.hasAttribute('data-save')&&active)button.setAttribute('aria-label',button.title='已收藏');
    });
  }
  function closeLibraryMenu(player=DOC.getElementById(ID),{focus=false}={}){
    const menu=player?.querySelector('.selene-row-menu');if(!menu)return;
    menu.hidden=true;menu._anchor?.setAttribute('aria-expanded','false');if(focus)menu._anchor?.focus();
  }
  function openLibraryMenu(player,anchor,buttons){
    let menu=player.querySelector('.selene-row-menu');
    if(!menu){menu=DOC.createElement('div');menu.className='selene-row-menu';menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','歌曲操作');player.append(menu);}
    if(!menu.hidden&&menu._anchor===anchor){closeLibraryMenu(player);return;}
    closeLibraryMenu(player);menu.replaceChildren();menu._anchor=anchor;
    for(const original of buttons){
      const button=DOC.createElement('button');button.type='button';button.textContent=original.title||original.textContent;button.disabled=original.disabled;
      if(original.matches('[data-del],[data-song-remove],[data-playlist-delete]'))button.className='is-danger';
      button.onclick=event=>{event.preventDefault();event.stopPropagation();closeLibraryMenu(player);original.click();};menu.append(button);
    }
    menu.hidden=false;anchor.setAttribute('aria-expanded','true');
    const root=player.getBoundingClientRect(),rect=anchor.getBoundingClientRect(),height=menu.offsetHeight;
    menu.style.top=`${Math.max(48,Math.min(root.height-height-12,rect.bottom-root.top+5))}px`;
    menu.style.right=`${Math.max(10,root.right-rect.right)}px`;
    menu.querySelector('button:not(:disabled)')?.focus();
  }
  function polishLibraryRows(player){
    if(player.matches?.('.skin-magazine.velvet-library[data-velvet-section=favorites]')){
      const title=player.querySelector('.list>.batch-heading');
      if(title)title.dataset.magEyebrow=`FAVORITES · ${settings.favorites?.length||0} 首私藏`;
    }
    syncMagazineFeature?.();
    for(const tools of player.querySelectorAll('.list .row-tools')){
      if(tools.querySelector('.row-more'))continue;
      const buttons=[...tools.querySelectorAll('button')],primary=buttons.find(button=>button.matches('[data-f],[data-save],[data-song-fav],[data-row-heart],[data-playlist-play]'));
      if(primary){primary.hidden=false;if(!primary.hasAttribute('data-playlist-play'))primary.classList.add('row-primary-heart');}
      const secondary=buttons.filter(button=>button!==primary);for(const button of secondary)button.hidden=true;
      if(secondary.length){const more=DOC.createElement('button');more.type='button';more.className='row-more';more.textContent='···';more.title='更多操作';more.setAttribute('aria-label','更多操作');more.setAttribute('aria-expanded','false');
        more.onclick=event=>{event.preventDefault();event.stopPropagation();openLibraryMenu(player,more,secondary);};tools.append(more);}
    }
    refreshLibraryHearts();
    const menu=player.querySelector('.selene-row-menu');if(menu&&!menu._anchor?.isConnected)closeLibraryMenu(player);
  }
  function ensureCleanLibraryLayout(player){
    if(!player||player.querySelector('.selene-library-nav'))return;
    const toggle=player.querySelector('.actions-toggle'),actions=player.querySelector('.actions'),nav=DOC.createElement('nav');
    nav.className='selene-library-nav';nav.setAttribute('aria-label','音乐资料库');
    nav.innerHTML='<button type="button" data-library="favorites" aria-pressed="false">喜欢</button><button type="button" data-library="my-playlists" aria-pressed="true">歌单</button><button type="button" data-library="queue" aria-pressed="false">队列 <i data-library-queue-count hidden></i></button><button type="button" data-library="companion" aria-pressed="false">陪听</button>';
    toggle.before(nav);nav.append(toggle);toggle.setAttribute('aria-label','更多功能');
    actions.id=`${ID}-quick-actions`;toggle.setAttribute('aria-controls',actions.id);
    if(!settings.actionsCollapsed)toggle.click();count();
    nav.onclick=event=>{
      const button=event.target.closest('[data-library]');if(!button)return;
      const action=button.dataset.library;
      if(action==='favorites')showPlaylistSongs(favoritePlaylist());
      if(action==='my-playlists')showPlaylists();
      if(action==='queue')render(queue,'播放队列','queue');
      if(action==='companion')openCompanionDialog();
    };
    actions.addEventListener('click',event=>{const button=event.target.closest('[data-a]');if(!button)return;
      if(button.dataset.a!=='companion')syncLibraryNavigation(button.dataset.a);
      if(!settings.actionsCollapsed)toggle.click();
    },true);
    toggle.addEventListener('click',()=>{
      if(toggle.parentElement!==nav)return;
      const root=player.getBoundingClientRect(),rect=nav.getBoundingClientRect();
      actions.style.top=`${rect.bottom-root.top+6}px`;
    });
    player.addEventListener('click',event=>{if(!event.target.closest('.selene-row-menu,.row-more'))closeLibraryMenu(player);if(!event.target.closest('.actions,.actions-toggle')&&!settings.actionsCollapsed)toggle.click();},true);
    player.addEventListener('keydown',event=>{
      if(event.key!=='Escape')return;
      closeLibraryMenu(player,{focus:true});
      if(!settings.actionsCollapsed){
        toggle.click();
        if(actions.contains(event.target))toggle.focus({preventScroll:true});
      }
    });
    const box=player.querySelector('.list');box.addEventListener('scroll',()=>closeLibraryMenu(player),{passive:true});libraryObserver=new ROOT.MutationObserver(()=>polishLibraryRows(player));libraryObserver.observe(box,{childList:true,subtree:true});
    if(box.hidden)showPlaylists();polishLibraryRows(player);
  }
  // The record view reuses the existing song, lyrics and transport controls.
  // Only its library visibility is transient; choosing a skin uses normal persistence.
  function bindOrbitStyle(player){
    if(!player||player.querySelector('.selene-orbit-tools'))return;
    const cover=player.querySelector('.now img'),stage=DOC.createElement('div');
    stage.className='selene-orbit-disc';
    cover.before(stage);stage.append(cover);
    cover.alt='专辑封面';
    stage.insertAdjacentHTML('beforeend','<i class="selene-orbit-placeholder" aria-hidden="true">♫</i><i class="selene-orbit-energy" aria-hidden="true"></i>');
    const tools=DOC.createElement('div');tools.className='selene-orbit-tools';
    tools.innerHTML='<span>SELENE · 流光唱片</span><button type="button" data-orbit-library aria-expanded="false">找歌 / 歌单</button>';
    player.querySelector('.body').prepend(tools);
    const toggle=tools.querySelector('button');
    const setLibrary=opening=>{
      player.classList.toggle('orbit-library-open',opening);
      toggle.setAttribute('aria-expanded',String(opening));
      toggle.textContent=opening?'返回唱片':'找歌 / 歌单';
      closeLibraryMenu(player);
      if(!settings.actionsCollapsed)player.querySelector('.actions-toggle')?.click();
    };
    toggle.onclick=()=>setLibrary(!player.classList.contains('orbit-library-open'));
    player.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&player.classList.contains('orbit-library-open')){setLibrary(false);toggle.focus();}
    });
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-orbit-style">
      #${ID} .now>.selene-orbit-disc{display:contents!important}
      #${ID} .selene-orbit-placeholder,#${ID} .selene-orbit-energy{display:none!important}
      /* Hide the empty replaced element itself: browsers may paint a broken-image rim. */
      #${ID} .now img:is(:not([data-artwork-ready]),:not([src]),[src=""]){display:none!important}
      #${ID} .selene-orbit-disc:not(:has(img[data-artwork-ready][src]:not([src=""])))>.selene-orbit-placeholder{display:grid!important;place-items:center;flex:0 0 calc(56px * var(--cover-scale,1));width:calc(56px * var(--cover-scale,1));height:calc(56px * var(--cover-scale,1));border:0!important;outline:0!important;border-radius:12px;background:linear-gradient(145deg,color-mix(in srgb,var(--smp-text) 10%,transparent),color-mix(in srgb,var(--smp-text) 3%,transparent));box-shadow:none!important;color:var(--smp-muted);font:normal 22px/1 system-ui}
      #${ID} .selene-orbit-tools{display:none!important}
      #${ID}.skin-orbit{--smp-text:#fff4ef;--smp-muted:#dfc6c4;--smp-head-text:#fff4ef;--smp-control-bg:#ffffff14;--smp-control-border:#ffffff26;--smp-input-bg:#160c1866;--smp-settings-bg:#23131df5;--smp-switch:#ef927e;background:#39131e!important;border-color:#ffb9a52e!important;color-scheme:dark!important;isolation:isolate}
      #${ID}.skin-orbit:before{display:none!important}
      #${ID}.skin-orbit:not(.mini):after{display:block!important;content:'';position:absolute;z-index:0;inset:-50px;pointer-events:none;background-image:linear-gradient(180deg,#a1393655,#210e1cdd),var(--album-cover);background-position:center;background-size:cover;filter:blur(38px) saturate(1.3);opacity:.8;transform:scale(1.15)}
      #${ID}.skin-orbit>.selene-player-head{background:#1b0b151a!important;border-bottom-color:#ffffff14!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive)>.body{padding:10px 18px 16px!important;gap:0!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .selene-orbit-tools{display:flex!important;flex:0 0 30px;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
      #${ID}.skin-orbit .selene-orbit-tools span{font:500 9px/1.3 system-ui;letter-spacing:1.6px;color:var(--smp-muted)}
      #${ID}.skin-orbit .selene-orbit-tools button{padding:5px 10px!important;min-height:28px!important;font:11px/1.3 system-ui!important;border:0!important;background:#ffffff12!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now{position:relative;display:grid!important;flex:1 1 auto!important;grid-template-columns:minmax(0,1fr) 38px;grid-template-rows:minmax(0,1fr) auto;align-items:center!important;gap:8px 10px!important;min-height:0!important;margin:0!important;padding:4px 0 12px!important;overflow:hidden!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now>.selene-orbit-disc{position:relative;isolation:isolate;display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);grid-column:1/-1;place-items:center;justify-content:stretch!important;justify-self:center;align-self:center;flex:none!important;width:min(calc(78cqw * var(--cover-scale,1)),calc(44cqh * var(--cover-scale,1)),360px);max-width:100%;max-height:100%;aspect-ratio:1;gap:0!important;border-radius:50%;background:radial-gradient(circle,#ef886228 20%,#ed6c4b12 55%,transparent 70%)}
      #${ID}.skin-orbit .selene-orbit-disc:before,#${ID}.skin-orbit .selene-orbit-disc:after,#${ID}.skin-orbit .cover-glass:before,#${ID}.skin-orbit .cover-glass:after{content:'';position:absolute;inset:2%;border-radius:50%;pointer-events:none;background:repeating-radial-gradient(circle,transparent 0 1.5%,#ff936bb3 1.7% 2%,transparent 2.3% 3.7%);mask-image:radial-gradient(circle,transparent 0 48%,#000 50% 69%,transparent 71%);-webkit-mask-image:radial-gradient(circle,transparent 0 48%,#000 50% 69%,transparent 71%);filter:drop-shadow(0 0 5px #ff674a);opacity:.9;animation:selene-orbit-breathe 3.2s ease-in-out infinite;animation-play-state:paused}
      #${ID}.skin-orbit .selene-orbit-disc:after,#${ID}.skin-orbit .cover-glass:after{inset:1%;background:conic-gradient(from 10deg,transparent 0 12%,#fff0d8 17%,#ff9479 24%,transparent 34% 62%,#ffbba8 70%,transparent 84%);mask-image:radial-gradient(circle,transparent 0 49%,#000 51% 68%,transparent 70%);-webkit-mask-image:radial-gradient(circle,transparent 0 49%,#000 51% 68%,transparent 70%);opacity:.85;animation:selene-orbit-turn 6s linear infinite,selene-orbit-glow 2.6s ease-in-out infinite;animation-play-state:paused}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now .selene-orbit-disc img{display:block;position:relative;z-index:1;width:65%!important;height:auto!important;aspect-ratio:1;flex:none!important;max-width:none!important;object-fit:cover;border:0!important;border-radius:50%!important;clip-path:circle(50%);background:radial-gradient(circle at 35% 30%,#b85d55,#482035)!important;box-shadow:0 0 0 1px #ffcfb966,0 0 24px #ff735c44!important;animation:selene-orbit-turn 28s linear infinite;animation-play-state:paused;cursor:zoom-in}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now .selene-orbit-disc img:not([src]){display:none!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .selene-orbit-disc:not(:has(img[data-artwork-ready][src]:not([src=""])))>.selene-orbit-placeholder{display:grid!important;place-items:center;flex:none!important;width:65%!important;height:auto!important;aspect-ratio:1;border:0!important;border-radius:50%!important;background:linear-gradient(145deg,#a65756,#422039);color:#f5c5b4;font:normal 40px/1 Georgia;box-shadow:0 10px 32px #16081455}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now>div:not(.selene-orbit-disc){grid-column:1;grid-row:2;min-width:0;gap:5px!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .now .title{font-size:calc(18px * var(--text-scale,1))!important;font-weight:600!important;line-height:1.4!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .now .artist{font-size:calc(12px * var(--text-scale,1))!important;color:var(--smp-muted)!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now>.current-favorite{grid-column:2;grid-row:2;align-self:center}
      #${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open)>.body>form,#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .selene-library-nav,#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .list,#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .actions{display:none!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive).orbit-library-open .now{display:none!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive).orbit-library-open .lyrics{margin-top:auto!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive).orbit-library-open>.body>form{display:flex!important;margin-top:6px!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive).orbit-library-open .selene-library-nav{display:flex!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .lyrics{border:0!important;min-height:36px!important;max-height:68px!important;padding:8px 0!important;font-size:13px!important;color:var(--smp-muted)!important}
      #${ID}:is(.skin-orbit,.skin-moonlight):not(.mini):not(.immersive) .controls{padding-top:6px!important;gap:10px!important}
      #${ID}.skin-orbit:not(.mini):not(.immersive) .controls [data-c=play]{background:#ffe4d9!important;color:#56232a!important}
      #${ID}.skin-orbit.immersive .cover-glass{position:relative;isolation:isolate;display:grid;place-items:center;aspect-ratio:1;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important}
      #${ID}.skin-orbit.immersive .immersive-cover{position:relative;z-index:1;width:65%!important;height:auto!important;aspect-ratio:1;object-fit:cover;border-radius:50%!important;clip-path:circle(50%);animation:selene-orbit-turn 28s linear infinite;animation-play-state:paused}
      #${ID}.skin-orbit.orbit-playing:not(.mini):not(.orbit-library-open) .selene-orbit-disc img,#${ID}.skin-orbit.orbit-playing:not(.mini):not(.orbit-library-open) .selene-orbit-disc:after,#${ID}.skin-orbit.orbit-playing.immersive:not(.mini) .immersive-cover,#${ID}.skin-orbit.orbit-playing.immersive:not(.mini) .cover-glass:after{animation-play-state:running!important}
      #${ID}.skin-orbit:not(.mini) .selene-orbit-disc>.selene-orbit-energy{display:block!important;position:absolute;inset:0;pointer-events:none;border-radius:50%;background:conic-gradient(from 110deg,transparent 0 16%,#ff5c3580 22%,#fff0c6 24%,transparent 29% 64%,#ffb9d0 68%,transparent 73%);mask-image:repeating-radial-gradient(circle,transparent 0 2.6%,#000 2.8% 3.3%,transparent 3.5% 5%);-webkit-mask-image:repeating-radial-gradient(circle,transparent 0 2.6%,#000 2.8% 3.3%,transparent 3.5% 5%);clip-path:circle(49%);filter:drop-shadow(0 0 5px #ff8269);animation:selene-orbit-turn 10s linear infinite reverse;animation-play-state:paused}
      #${ID}.skin-orbit.orbit-playing:not(.mini):not(.orbit-library-open) .selene-orbit-disc:before,#${ID}.skin-orbit.orbit-playing:not(.mini):not(.orbit-library-open) .selene-orbit-energy,#${ID}.skin-orbit.orbit-playing.immersive:not(.mini) .cover-glass:before{animation-play-state:running!important}
      @keyframes selene-orbit-turn{to{transform:rotate(360deg)}}
      @keyframes selene-orbit-breathe{0%,100%{transform:scale(.98);opacity:.6}50%{transform:scale(1.025);opacity:1}}
      @keyframes selene-orbit-glow{0%,100%{filter:drop-shadow(0 0 3px #ff6a43);opacity:.7}50%{filter:drop-shadow(0 0 10px #ff9477);opacity:1}}
      @container(max-height:420px){#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now>.selene-orbit-disc{width:min(36cqh,150px)}#${ID}.skin-orbit .selene-orbit-tools span{display:none}}
      @container(max-height:340px){#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now{flex:1 1 auto!important;display:flex!important;padding:0!important;gap:10px!important}#${ID}.skin-orbit:not(.mini):not(.immersive):not(.orbit-library-open) .now>.selene-orbit-disc{display:none!important}#${ID}.skin-orbit:not(.mini):not(.immersive) .lyrics{min-height:24px!important;max-height:30px!important;padding:3px 0!important}#${ID}.skin-orbit:not(.mini):not(.immersive) .controls{padding-top:0!important;gap:4px!important}}
      @media(prefers-reduced-motion:reduce){#${ID}.skin-orbit .selene-orbit-disc img,#${ID}.skin-orbit .selene-orbit-disc:before,#${ID}.skin-orbit .selene-orbit-disc:after,#${ID}.skin-orbit .selene-orbit-energy,#${ID}.skin-orbit .immersive-cover,#${ID}.skin-orbit .cover-glass:before,#${ID}.skin-orbit .cover-glass:after{animation:none!important}}
    </style>`);
  }
  let syncVelvet;
  function bindVelvetStyle(player){
    const body=player.querySelector('.body');
    const originalNav=body.querySelector('.selene-library-nav');
    const more=originalNav.querySelector('.actions-toggle');
    const actions=body.querySelector('.actions');
    const nav=DOC.createElement('nav');
    nav.className='selene-velvet-navigation';
    nav.setAttribute('aria-label','Selene 导航');
    const icons={
      library:'<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/>',
      favorites:'<path d="M12 20 4.4 12a4.5 4.5 0 0 1 6.4-6.4L12 7l1.2-1.4a4.5 4.5 0 0 1 6.4 6.4Z"/>',
      queue:'<path d="M4 6h16M4 12h16M4 18h10"/><path d="m18 16 3 2-3 2Z"/>',
      search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
      companion:'<path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="4" height="7" rx="2"/><rect x="17" y="12" width="4" height="7" rx="2"/>',
    };
    const pages={playing:'唱片',favorites:'喜欢',library:'歌单',queue:'队列',companion:'陪听',search:'搜索',settings:'设置'};
    nav.innerHTML=Object.entries(pages).map(([page,label])=>`<button type="button" data-velvet-page="${page}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[page]||''}</svg><span>${label}</span></button>`).join('');
    const gear=nav.querySelector('[data-velvet-page=settings]');
    gear.innerHTML=`${seleneControlIcon('gear')}<span class="selene-winter-tab-text">设置</span>`;
    gear.setAttribute('aria-label','播放器设置');
    nav.insertAdjacentHTML('beforeend','<button type="button" data-mag-action="lyrics" aria-label="悬浮歌词设置">词</button>');
    const magProgress=DOC.createElement('div');
    magProgress.className='selene-mag-progress';
    magProgress.setAttribute('aria-hidden','true');
    body.append(magProgress);
    const heading=DOC.createElement('header');
    heading.className='selene-velvet-heading';
    heading.innerHTML=`<button type="button" class="selene-winter-search">${seleneControlIcon('search')}<span>搜索歌名、歌手</span></button><h2>曲库</h2><div class="selene-velvet-page-tools"></div>`;
    const pageTools=heading.querySelector('.selene-velvet-page-tools');
    const moreLabel=DOC.createElement('span');
    moreLabel.className='selene-velvet-more-label';
    moreLabel.innerHTML=`${seleneControlIcon('more')}更多功能`;
    more.append(moreLabel);
    const back=DOC.createElement('button');
    back.type='button';
    back.className='selene-velvet-back';
    back.setAttribute('aria-label','返回浏览');
    back.innerHTML='<svg class="selene-velvet-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 6 7-6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const openPlaying=DOC.createElement('button');
    openPlaying.type='button';
    openPlaying.className='selene-velvet-open-playing';
    openPlaying.setAttribute('aria-label','展开正在播放');
    body.querySelector('.now').append(openPlaying);
    body.prepend(heading,back);
    body.append(nav);
    let section='library',shellSkin;
    const magazineSettings=DOC.createElement('section');
    magazineSettings.className='selene-mag-settings';
    magazineSettings.innerHTML=`
      <h2>播放器设置</h2>
      <div class="selene-mag-setting"><h3>外观风格</h3><div class="selene-mag-previews">
        <button type="button" data-mag-skin="magazine"><i aria-hidden="true"></i>暗夜杂志</button>
        <button type="button" data-mag-skin="albumglass"><i aria-hidden="true"></i>专辑玻璃</button>
        <button type="button" data-mag-skin="moonlight"><i aria-hidden="true"></i>月晕唱片</button>
      </div><button type="button" data-mag-action="skins">全部外观</button></div>
      <div class="selene-mag-setting"><div><h3>系统媒体保活</h3><small data-mag-keep-state></small></div><button type="button" class="selene-mag-switch" role="switch" aria-label="系统媒体保活" data-mag-action="keep"></button></div>
      <div class="selene-mag-setting"><label for="${ID}-mag-auto-load">自动读取本层推荐</label><input id="${ID}-mag-auto-load" type="checkbox" role="switch" name="autoLoad"></div>
      <div class="selene-mag-setting"><div><label for="${ID}-mag-floating">悬浮桌面歌词</label><div class="selene-mag-colors"><input name="lyricColor" type="color" aria-label="歌词主色"><input name="lyricGradientColor" type="color" aria-label="歌词副色"><button type="button" data-mag-action="reset-lyrics">重置位置</button></div></div><input id="${ID}-mag-floating" name="floatingLyrics" type="checkbox" role="switch"></div>
      <div class="selene-mag-setting"><span>窗口规格</span><div class="selene-mag-sizes">
        <button type="button" data-mag-size="s">小</button><button type="button" data-mag-size="m">标</button><button type="button" data-mag-size="l">大</button>
      </div></div>
      <div class="selene-mag-setting"><button type="button" data-mag-action="reset-window">恢复默认窗口</button><button type="button" data-mag-action="advanced">更多设置</button></div>`;
    body.append(magazineSettings);
    refreshMagazineSettings=()=>{
      if(!player.matches('.skin-magazine[data-velvet-section=settings]'))return;
      const active=keepAliveActive();
      const status=magazineSettings.querySelector('[data-mag-keep-state]');
      status.textContent=active?'运行中 · 锁屏与后台保活':keepAliveSuspendedForTrack?'当前歌曲已接管系统媒体':settings.keepAlive?'等待播放授权':'未开启';
      status.dataset.active=String(active);
      magazineSettings.querySelector('[data-mag-action=keep]').setAttribute('aria-checked',String(settings.keepAlive));
      magazineSettings.querySelectorAll('input[name]').forEach(input=>{
        if(input.type==='checkbox')input.checked=!!settings[input.name];else input.value=settings[input.name];
      });
      magazineSettings.querySelectorAll('[data-mag-skin],[data-mag-size]').forEach(button=>{
        button.setAttribute('aria-pressed',String((button.dataset.magSkin||button.dataset.magSize)===(button.dataset.magSkin?settings.skin:settings.playerSize)));
      });
    };
    magazineSettings.onchange=event=>{
      const input=event.target;
      if(!['autoLoad','floatingLyrics','lyricColor','lyricGradientColor'].includes(input.name))return;
      settings[input.name]=input.type==='checkbox'?input.checked:input.value;
      renderDesktopLyrics(currentLyricWords);updateQuickLyricsButton(player);save();
    };
    magazineSettings.onclick=async event=>{
      const button=event.target.closest('button');if(!button)return;
      const {magSkin,magSize,magAction}=button.dataset;
      if(magSkin){settings.skin=magSkin;applySkin(player);save();}
      if(magSize){settings.playerSize=magSize;settings.windowSize=null;bindUiPresetOnly(player);applyPlayerSize(player);fitPlayerWindow(player);save();}
      if(magAction==='keep'){
        button.disabled=true;
        try{await setPublicKeepAlive(!settings.keepAlive);}finally{button.disabled=false;}
      }
      if(magAction==='reset-lyrics'){
        settings.desktopPosition={...defaults.desktopPosition};
        settings.mobileLyricsPosition={...defaults.mobileLyricsPosition};
        renderDesktopLyrics(currentLyricWords);save();
      }
      if(magAction==='reset-window'){resetPublicWindow();fitPlayerWindow(player);}
      if(magAction==='advanced')settingsDialog();
      if(magAction==='skins')player.querySelector('.skin').click();
      refreshMagazineSettings();
    };
    const nextLyric=DOC.createElement('p');
    nextLyric.className='selene-mag-next';
    nextLyric.setAttribute('aria-hidden','true');
    body.querySelector('.lyrics').after(nextLyric);

    const list=body.querySelector('.list');
    let worldSongs=[],worldContext,worldRequest=0;
    const worldKey=()=>{const c=context();return [c?.chatId,c?.characterId,c?.groupId].join(':');};
    const readFloor=()=>{
      const chat=context()?.chat;
      if(!Array.isArray(chat))return null;
      for(let index=chat.length-1;index>=0;index--)if(!chat[index]?.is_user)return parse(chat[index]?.mes);
      return null;
    };
    syncMagazineFeature=()=>{
      if(!player.matches('.skin-magazine.velvet-library[data-velvet-section=queue]'))return;
      const key=worldKey();
      if(worldContext!==key){worldContext=key;worldSongs=[];worldRequest++;}
      let feature=list.querySelector('.selene-mag-queue');
      if(!feature){
        feature=DOC.createElement('section');feature.className='selene-mag-queue';
        feature.innerHTML=`<div class="selene-mag-scenic"><small>本层配乐 · 角色推荐</small><div class="selene-mag-floor-line"><h3></h3><button type="button" data-mag-queue="floor" aria-label="播放本层推荐">▷</button></div><blockquote></blockquote><button type="button" data-mag-queue="refresh">重新读取本层推荐</button></div>
          <div class="selene-mag-world"><header><h3>世界书 <small>· 作者推荐</small></h3><button type="button" data-mag-queue="world">读取</button><button type="button" data-mag-queue="all" hidden>全部入队</button></header><ul></ul></div>`;
        list.prepend(feature);
        feature.onclick=async event=>{
          const button=event.target.closest('button');if(!button)return;
          event.stopPropagation();
          const action=button.dataset.magQueue;
          if(action==='floor'){void recommendation(true);return;}
          if(action==='refresh'){syncMagazineFeature();return;}
          if(action==='all'){queuePlaylistSongs(worldSongs);openSection('queue');return;}
          if(button.hasAttribute('data-mag-world-index')){queuePlaylistSongs([worldSongs[Number(button.dataset.magWorldIndex)]]);openSection('queue');return;}
          if(action==='world'){
            const request=++worldRequest;button.disabled=true;
            try{await readWorldRecommendations({onLoaded:songs=>{
              if(request!==worldRequest||worldKey()!==worldContext||disposed)return;
              worldSongs=songs;syncMagazineFeature();
            }});}finally{button.disabled=false;}
          }
        };
      }
      const floor=readFloor(),name=feature.querySelector('.selene-mag-floor-line h3'),quote=feature.querySelector('blockquote');
      const title=floor?[floor.title,floor.artist].filter(Boolean).join(' — '):'暂无本层配乐';
      const reason=floor?.reason|| (floor?'这首推荐没有附带情境说明。':'等角色在当前聊天楼层推荐歌曲。');
      if(name.textContent!==title)name.textContent=title;
      if(quote.textContent!==reason)quote.textContent=reason;
      feature.querySelector('[data-mag-queue=floor]').disabled=!floor;
      feature.querySelector('[data-mag-queue=all]').hidden=!worldSongs.length;
      const rows=feature.querySelector('ul');
      if(rows._seleneSongs!==worldSongs){
        rows._seleneSongs=worldSongs;
        rows.innerHTML=worldSongs.map((song,index)=>`<li><span>${esc(song.title)} <small>— ${esc(song.artist)}</small></span><button type="button" data-mag-world-index="${index}" aria-label="将 ${esc(song.title)} 加入队列">＋</button></li>`).join('');
      }
    };

    function showPage(page){
      if(page==='companion'){openCompanionDialog();return;}
      if(!settings.actionsCollapsed)more.click();
      const playing=page==='playing';
      if(!playing)section=page;
      player.classList.toggle('velvet-library',!playing);
      player.dataset.velvetSection=section;
      const libraryTitle={velvet:'曲库',winter:'我的歌单'};
      heading.querySelector('h2').textContent=section==='library'?(libraryTitle[settings.skin]||pages.library):pages[section];
      nav.querySelectorAll('[data-velvet-page]').forEach(button=>{
        if(button.dataset.velvetPage===(playing?'playing':section))button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      });
    }
    function openSection(page){
      if(page==='settings'&&settings.skin==='winter'){player.querySelector('.gear').click();return;}
      if(settings.skin==='winter'){
        const settingsPanel=player.querySelector('.settings-panel');
        if(settingsPanel)settingsPanel.style.display='none';
      }
      if(section==='search'&&page!=='search'&&page!=='companion')++searchRequest;
      showPage(page);
      if(page==='library')showPlaylists();
      if(page==='favorites'){
        const favorites=favoritePlaylist();
        if(['magazine','winter'].includes(settings.skin))render(favorites.songs,'我的喜欢','fav',false,
          settings.skin==='winter'?'还没有喜欢的歌曲':'没有歌曲');
        else showPlaylistSongs(favorites);
      }
      if(page==='queue'){render(queue,'播放队列','queue');syncMagazineFeature?.();if(settings.skin==='winter')paintTime();}
      if(page==='settings')refreshMagazineSettings?.();
      if(page==='search'){
        render([],'','results',false,'输入歌名或歌手开始搜索');
        body.querySelector('.search-query').focus({preventScroll:true});
      }
    }
    nav.onclick=event=>{
      if(event.target.closest('[data-mag-action=lyrics]')){openSection('settings');magazineSettings.querySelector('[name=floatingLyrics]').focus();return;}
      const page=event.target.closest('[data-velvet-page]')?.dataset.velvetPage;
      if(page)openSection(page);
    };
    heading.querySelector('.selene-winter-search').onclick=()=>openSection('search');
    openPlaying.onclick=()=>{
      showPage('playing');
      (settings.skin==='velvet'?back:nav.querySelector('[data-velvet-page=playing]')).focus({preventScroll:true});
    };
    function returnToLibrary(){
      showPage(section);
      const target=settings.skin==='winter'&&section==='search'?body.querySelector('.search-query'):nav.querySelector('[aria-current="page"]');
      target?.focus({preventScroll:true});
    }
    back.onclick=returnToLibrary;
    player.addEventListener('keydown',event=>{
      if(event.defaultPrevented||event.key!=='Escape'||!body.contains(event.target)||!player.matches(`:is(${libraryShellSelector}):not(.velvet-library,.mini,.immersive)`))return;
      if(event.target.closest('.actions,.settings-panel,.selene-row-menu')||!settings.actionsCollapsed)return;
      returnToLibrary();
    });
    syncVelvet=()=>{
      const active=player.matches(libraryShellSelector);
      player.toggleAttribute('data-magazine-layout',settings.skin==='magazine');
      nav.querySelector('[data-velvet-page=library] span').textContent=settings.skin==='velvet'?'曲库':'歌单';
      if(shellSkin===settings.skin)return;
      shellSkin=settings.skin;
      if(!active&&!player.dataset.velvetSection)return;
      if(!settings.actionsCollapsed)more.click();
      (active?pageTools:originalNav).append(more);
      if(active)heading.append(actions);
      else originalNav.after(actions);
      if(!settings.windowSize&&!player.matches('.mini,.immersive')){applyPlayerSize(player);fitPlayerWindow(player);}
      if(active){openSection('library');if(settings.skin!=='velvet')showPage('playing');}
      else if(player.dataset.velvetSection)showPlaylists();
    };
    const skin=`#${ID}:is(${libraryShellSelector}):not(.mini)`;
    const view=`${skin}:not(.immersive)`;
    const playingView=`${view}:not(.velvet-library)`;
    const libraryView=`${view}.velvet-library`;
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-velvet-style">
      #${ID} :is(.selene-mag-progress,[data-mag-action=lyrics],.selene-velvet-navigation,.selene-velvet-heading,.selene-velvet-back,.selene-velvet-open-playing){display:none!important}
      ${skin}{
        --smp-text:#fff4f6;--smp-muted:#dbc1ca;--smp-head-text:#fff4f6;
        --smp-control-bg:#ffeff419;--smp-control-border:#ffeff432;
        --smp-input-bg:#140e17a6;--smp-settings-bg:#241824fa;--smp-switch:#ffa3b8;
        color-scheme:dark!important;isolation:isolate;transition:border-color .25s!important;
        background:#1b111f!important;border:1px solid #f8cfe233!important;
        border-radius:24px!important;box-shadow:0 22px 64px #150a14a6!important;
      }
      ${skin}::before{
        content:'';position:absolute;z-index:-1;inset:0;border-radius:inherit;pointer-events:none;
        background:linear-gradient(160deg,#30102759,#180f1b 85%),
          radial-gradient(ellipse at 23% 10%,#914056,#462339 55%,#251525 85%);
      }
      ${skin}::after{
        content:'';position:absolute;z-index:-1;inset:0;pointer-events:none;border-radius:inherit;
        background:linear-gradient(180deg,#35162943,#1b101edf 78%),var(--album-cover,none) center/cover;
        filter:blur(24px);clip-path:inset(0 round 24px);
      }
      @layer selene-control-guard {
        ${skin}>.selene-player-head {
          --velvet-toolbar-ink:#fcf6ff;--velvet-toolbar-accent:#e4c2fa;
          --smp-head-text:var(--velvet-toolbar-ink);
          background:transparent!important;color:var(--velvet-toolbar-ink)!important;
          border-bottom-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;
        }
        ${skin}>.selene-player-head>:is(button,.lyrics-tools) {
          border:0!important;border-radius:8px!important;background:transparent!important;
          box-shadow:none!important;color:var(--velvet-toolbar-ink)!important;
        }
        ${skin}>.selene-player-head>.selene-player-close {
          background:color-mix(in srgb,var(--velvet-toolbar-ink) 9%,transparent)!important;
        }
        ${skin}>.selene-player-head>.lyrics-tools {
          overflow:visible!important;gap:3px!important;justify-content:space-between!important;
        }
        ${skin}>.selene-player-head>.lyrics-tools>button {
          border-radius:8px!important;color:var(--velvet-toolbar-ink)!important;
        }
        ${skin}>.selene-player-head button:is(:hover,:focus-visible) {
          background:color-mix(in srgb,var(--velvet-toolbar-ink) 14%,transparent)!important;
        }
        ${skin}>.selene-player-head button:is([aria-pressed=true],.active),
        ${skin}.pinned>.selene-player-head>button.pin {
          background:color-mix(in srgb,var(--velvet-toolbar-accent) 18%,transparent)!important;
          color:var(--velvet-toolbar-accent)!important;border:0!important;
        }
        ${view}.velvet-library>.selene-player-head {
          --velvet-toolbar-ink:#e8eaf6;--velvet-toolbar-accent:#ff8c9e;
          background:#151722!important;border-bottom-color:#ffffff12!important;
        }
      }
      ${view}>.body{
        display:flex!important;flex-direction:column!important;gap:5px!important;
        padding:8px clamp(12px,5cqw,24px) 12px!important;overflow:auto!important;
      }
      ${playingView}>.body>:is(form,.selene-library-nav,.list,.actions){display:none!important}
      ${playingView} .now{
        display:grid!important;flex:none!important;min-height:0!important;max-height:none!important;
        grid-template-columns:minmax(0,1fr) auto;gap:9px 10px!important;
        margin:0!important;padding:5px 0 0!important;align-items:center!important;
        border:0!important;background:none!important;box-shadow:none!important;
      }
      ${playingView} .now>.selene-orbit-disc{
        display:grid!important;position:relative;place-items:center;grid-column:1/-1;justify-self:center;
        width:clamp(84px,min(84cqw,42cqh),310px);aspect-ratio:1;
        border-radius:15px;overflow:hidden;isolation:isolate;
        background:
          radial-gradient(ellipse at 20% 12%,#ffd9c45e,transparent 58%),
          radial-gradient(ellipse at 83% 88%,#db4c75a8,transparent 65%),
          linear-gradient(145deg,#9f5366,#552748 63%,#2d183a);
        outline:1px solid #fff4f426;box-shadow:0 12px 30px #10071490;
      }
      ${playingView} .now>.selene-orbit-disc img{
        position:absolute;inset:0;width:100%!important;height:100%!important;
        max-width:none!important;max-height:none!important;object-fit:cover;border-radius:inherit!important;
      }
      ${playingView} .selene-orbit-disc:not(:has(img[data-artwork-ready][src]:not([src=""])))>.selene-orbit-placeholder{
        display:block!important;color:#fff3f4cc;font:500 clamp(32px,13cqw,60px)/1 system-ui;
        text-shadow:0 4px 20px #41152d;
      }
      ${playingView} .now>div:not(.selene-orbit-disc){min-width:0}
      ${playingView} .now .title{font-size:calc(clamp(17px,6cqw,25px) * var(--text-scale,1))!important;line-height:1.15!important;letter-spacing:-.025em}
      ${playingView} .now .artist{font-size:calc(12px * var(--text-scale,1))!important;color:var(--smp-muted)!important}
      ${playingView} .now .current-favorite{position:static!important;justify-self:end;color:#ffb5c5!important}
      ${view} .lyrics{
        display:block!important;flex:none!important;min-height:24px!important;max-height:52px!important;
        padding:3px 0!important;text-align:left!important;border:0!important;color:var(--smp-muted)!important;
      }
      ${view} .controls{
        grid-template-columns:minmax(0,1fr) 42px 52px 42px minmax(0,1fr)!important;
        grid-template-rows:14px 46px!important;row-gap:2px!important;column-gap:6px!important;
      }
      ${view} .controls button{grid-row:2!important;color:var(--smp-text)!important}
      ${view} .controls [data-c=play]{
        width:44px!important;height:44px!important;font-size:20px!important;
        background:#fff0f2!important;color:#361727!important;
        box-shadow:0 4px 14px #14091660!important;
      }
      ${view} .controls .progress{grid-row:1!important;height:14px!important;margin:0!important}
      ${view} .time,${view} .volume{color:var(--smp-muted)!important}
      ${libraryView} .list:not([hidden]){display:block!important}
      ${libraryView} .list .row:is([data-i],[data-song-index]){
        min-height:48px!important;padding:5px 3px!important;border-bottom:1px solid #ffffff12!important;
      }
      ${libraryView} .list .row:is([data-i],[data-song-index])>img{border-radius:6px!important}
      ${libraryView}{
        --smp-text:#f5f6fa;--smp-muted:#b1b3c3;--smp-head-text:#f5f6fa;
        --smp-control-bg:#ffffff10;--smp-control-border:#ffffff1f;
        --smp-input-bg:#0a0c14;--smp-settings-bg:#212332;--smp-switch:#ff8c9e;
        background:#151722!important;border-color:#ffffff22!important;
      }
      ${libraryView}::before,${libraryView}::after{content:none}
      ${view} .selene-velvet-back:focus-visible,
      ${libraryView} .selene-velvet-navigation button:focus-visible{outline:2px solid var(--smp-switch)!important;outline-offset:-2px}
      ${playingView}>.body>.selene-velvet-back{
        display:grid!important;place-items:center;align-self:center;
        width:52px!important;min-width:52px!important;height:30px!important;min-height:30px!important;
        margin:0!important;padding:0!important;border:0!important;border-radius:999px!important;
        background:transparent!important;color:var(--smp-muted)!important;
      }
      ${playingView}>.body>.selene-velvet-back:hover{background:#ffffff12!important;color:var(--smp-text)!important}
      ${playingView} .selene-velvet-chevron{width:22px;height:22px
      }
      ${libraryView}>.body{
        display:grid!important;grid-template-columns:minmax(0,1fr) auto;
        grid-template-rows:auto auto minmax(32px,1fr) auto auto auto auto;
        gap:4px 0!important;padding:0 clamp(12px,4.6cqw,24px) 6px!important;
      }
      ${libraryView} .selene-library-nav{display:none!important}
      ${libraryView} .selene-velvet-heading{
        display:grid!important;grid-area:1/1/2/-1;gap:5px;
        min-width:0;padding:12px 2px 5px;
      }
      ${libraryView} .selene-velvet-heading h2{
        min-width:0;margin:0;white-space:nowrap;color:var(--smp-text);font:730 clamp(22px,8cqw,34px)/1.12 system-ui;
        letter-spacing:-.045em;
      }
      ${libraryView} .selene-velvet-page-tools{display:flex;flex-wrap:wrap;gap:4px}
      ${libraryView} .selene-velvet-page-tools>button{
        display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px;
        width:auto!important;min-width:0!important;min-height:32px!important;margin:0!important;
        padding:0 8px!important;border:0!important;border-radius:7px!important;
        background:transparent!important;box-shadow:none!important;color:var(--smp-muted)!important;
        font:600 12px/1.2 system-ui!important;white-space:nowrap;
      }
      ${libraryView} .selene-velvet-page-tools>button:is(:hover,:focus-visible,[aria-expanded=true]){
        background:var(--smp-control-bg)!important;color:var(--smp-text)!important;
      }
      ${libraryView} .selene-velvet-page-tools>.actions-toggle>:not(.selene-velvet-more-label){display:none!important}
      #${ID} .selene-velvet-more-label{display:none!important}
      ${libraryView} .selene-velvet-page-tools .selene-velvet-more-label{
        display:inline-flex!important;align-items:center;gap:5px;font:inherit;letter-spacing:normal;
      }
      ${libraryView} .selene-velvet-heading>.actions{
        position:static!important;inset:auto!important;width:100%!important;max-width:340px;
        gap:4px!important;padding:5px!important;border-radius:10px!important;
        box-shadow:none!important;backdrop-filter:none!important;
      }
      ${libraryView} .selene-velvet-heading>.actions>button{
        padding:4px 6px!important;min-height:31px!important;border:0!important;border-radius:6px!important;
        background:transparent!important;color:var(--smp-text)!important;box-shadow:none!important;
        font-size:12px!important;white-space:normal!important;
      }
      ${libraryView} .selene-velvet-heading>.actions>button:is(:hover,:focus-visible){background:var(--smp-control-bg)!important}
      ${libraryView} .list>.batch-heading>button {
        border:1px solid #ffffff20!important;border-radius:8px!important;background:transparent!important;
        color:var(--smp-muted)!important;
      }
      ${libraryView} .list>.batch-heading>:is([data-new-playlist],[data-playlist-play-all],[data-heading-action=play]) {
        border-color:transparent!important;background:#ff8c9e1a!important;color:#ffb4c1!important;
      }
      ${libraryView} .selene-search-form>button {
        border:0!important;border-radius:9px!important;background:#ff8c9e!important;color:#261821!important;
        font-weight:700!important;
      }
      ${libraryView}>.body>form{display:none!important;grid-area:2/1/3/-1;margin:0!important}
      ${libraryView}[data-velvet-section=search]>.body>form{display:flex!important}
      ${libraryView}>.body>.list{
        grid-area:3/1/4/-1;min-height:0!important;overflow:auto!important;
        margin:0!important;padding:0 2px 8px!important;scrollbar-width:thin;
      }
      ${libraryView} .list:has(>[data-playlist-index]){
        display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));
        gap:12px;align-content:start;
      }
      ${libraryView} .list>.batch-heading{grid-column:1/-1}
      ${libraryView} .list:has(>[data-playlist-index])>.feature-heading>b{display:none!important}
      ${libraryView} .list [data-playlist-index]{
        min-width:0;display:block!important;padding:0!important;margin:0!important;
        border:0!important;background:transparent!important;box-shadow:none!important;
      }
      ${libraryView} .playlist-summary{
        position:relative;display:grid!important;grid-template-columns:minmax(0,1fr);
        gap:5px!important;align-content:start;cursor:pointer;
      }
      ${libraryView} .selene-velvet-tile{
        display:grid!important;place-items:center;position:relative;width:100%;aspect-ratio:1;
        overflow:hidden;border-radius:11px;background:radial-gradient(ellipse at 15% 5%,#ffaf8b,#bd4467 50%,#633053);
        color:#fff4f6;font:500 clamp(27px,11cqw,55px)/1 system-ui;
      }
      ${libraryView} [data-playlist-index]:nth-of-type(3n+2) .selene-velvet-tile{
        background:radial-gradient(ellipse at 20% 5%,#a3a8ec,#7456a6 52%,#303655);
      }
      ${libraryView} [data-playlist-index]:nth-of-type(3n) .selene-velvet-tile{
        background:radial-gradient(ellipse at 20% 5%,#8fe0d4,#357e82 52%,#203f55);
      }
      ${libraryView} .selene-velvet-tile>i{font:500 clamp(28px,10cqw,50px)/1 system-ui;color:#fff3}
      ${libraryView} .selene-velvet-tile img{
        position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover;
        border-radius:inherit!important;
      }
      ${libraryView} .selene-velvet-tile img:not([data-artwork-ready]){visibility:hidden}
      ${libraryView} .playlist-summary>.row-tools{
        position:absolute;top:6px;right:6px;gap:3px;z-index:1;
      }
      ${libraryView} .playlist-summary>.row-tools>button:not([hidden]){
        display:grid!important;place-items:center;width:28px!important;height:28px!important;min-width:28px!important;
        padding:0!important;border-radius:50%!important;background:#161824bf!important;color:#fff!important;
      }
      ${libraryView} .playlist-summary>div{min-width:0}
      ${libraryView} .playlist-summary>div>:is(b,span){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      ${libraryView} .list .row:is([data-i],[data-song-index]):not(.selene-batch-selected):hover{background:#ffffff0a!important}
      ${libraryView}>.body>.selene-velvet-navigation{
        display:grid!important;grid-area:7/1/8/-1;grid-template-columns:repeat(5,minmax(0,1fr));
        gap:2px;padding-top:4px;border-top:1px solid #ffffff15;
      }
      ${libraryView} .selene-velvet-navigation>button{
        display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;
        min-width:0!important;min-height:40px!important;margin:0!important;padding:3px!important;
        border:0!important;background:none!important;box-shadow:none!important;color:var(--smp-muted)!important;
        font:600 10px/1.15 system-ui!important;
      }
      ${libraryView} .selene-velvet-navigation>button[aria-current=page]{color:var(--smp-switch)!important}
      #${ID}.skin-velvet.velvet-library:not(.mini):not(.immersive) .selene-velvet-navigation>:is([data-velvet-page=playing],[data-velvet-page=settings],[data-mag-action=lyrics]){display:none!important}
      #${ID}.skin-velvet .selene-velvet-navigation>[data-velvet-page=library]{order:-3}
      #${ID}.skin-velvet .selene-velvet-navigation>[data-velvet-page=favorites]{order:-2}
      #${ID}.skin-velvet .selene-velvet-navigation>[data-velvet-page=queue]{order:-1}
      #${ID}.skin-velvet .selene-velvet-navigation>[data-velvet-page=companion]{order:1}
      ${libraryView} .selene-velvet-navigation svg{width:18px;height:18px;flex:none;pointer-events:none}
      ${libraryView}>.body>.selene-video-inline{grid-area:4/1/5/-1}
      ${libraryView}>.body>.selene-playback-notice{grid-area:5/1/6/-1}
      ${libraryView}>.body>:is(.lyrics,.time,.volume){display:none!important}
      ${libraryView}>.body>.now{
        grid-area:6/1/7/2;position:relative;min-width:0;
        display:grid!important;grid-template-columns:40px minmax(0,1fr);
        gap:8px!important;align-items:center!important;
        height:56px!important;min-height:56px!important;max-height:none!important;margin:0!important;padding:7px 3px 7px 8px!important;
        background:#272a3a!important;border:0!important;border-radius:14px 0 0 14px!important;
        box-shadow:inset 0 1px #ffe5ec26!important;
      }
      ${libraryView} .now>.selene-orbit-disc{
        display:grid!important;position:relative;place-items:center!important;width:40px;height:40px;
        border-radius:8px;overflow:hidden;background:linear-gradient(145deg,#a65372,#532a4b);color:#fff0f4;
      }
      ${libraryView} .now>.selene-orbit-disc img{
        position:absolute;inset:0;width:100%!important;height:100%!important;
        max-width:none!important;max-height:none!important;object-fit:cover;border-radius:inherit!important;
      }
      ${libraryView} .selene-orbit-disc:not(:has(img[data-artwork-ready][src]:not([src=""])))>.selene-orbit-placeholder{display:block!important;font-style:normal}
      ${libraryView} .now :is(.title,.artist){
        display:block!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
        font-size:13px!important;line-height:1.3!important;
      }
      ${libraryView} .now .artist{font-size:10px!important;color:var(--smp-muted)!important}
      ${libraryView} .now :is(.reason,.status,.current-favorite){display:none!important}
      ${libraryView} .now>.selene-velvet-open-playing{
        display:block!important;position:absolute;inset:0;z-index:1;width:100%;height:100%;
        margin:0!important;padding:0!important;border:0!important;border-radius:14px 0 0 14px!important;
        background:transparent!important;box-shadow:none!important;transform:none!important;
      }
      ${libraryView} .now>.selene-velvet-open-playing:focus-visible{outline:2px solid var(--smp-switch);outline-offset:-2px}
      ${libraryView}>.body>.controls{
        grid-area:6/2/7/3;position:relative;height:56px!important;
        display:grid!important;grid-template-columns:repeat(3,32px)!important;grid-template-rows:1fr!important;
        gap:0!important;padding:0 6px 0 0!important;
        background:#272a3a!important;border-radius:0 14px 14px 0!important;box-shadow:inset 0 1px #ffe5ec26!important;
      }
      ${libraryView} .controls :is(.progress,[data-c=source],[data-c=mode]){display:none!important}
      ${libraryView} .controls button{grid-row:1!important}
      ${libraryView} .controls [data-c=prev]{grid-column:1!important}
      ${libraryView} .controls [data-c=play]{
        grid-column:2!important;width:32px!important;height:32px!important;
        color:#fff4f6!important;background:transparent!important;box-shadow:none!important;
      }
      ${libraryView} .controls [data-c=next]{grid-column:3!important}
      @container (min-width:555px){
        ${libraryView}>.body{
          grid-template-columns:136px minmax(0,1fr) auto;
          grid-template-rows:auto auto minmax(34px,1fr) auto auto auto;
          gap:5px 0!important;padding-left:0!important;
        }
        ${libraryView}>.body>.selene-velvet-navigation{
          grid-area:1/1/6/2;display:flex!important;flex-direction:column;
          gap:4px;margin-right:14px;padding:16px 8px;background:#1b1d2a;border:0;border-right:1px solid #ffffff12;
        }
        ${libraryView} .selene-velvet-navigation>button{
          flex-direction:row;justify-content:flex-start;gap:8px;
          padding:0 9px!important;border-radius:8px!important;font-size:13px!important;
        }
        ${libraryView} .selene-velvet-navigation>button[aria-current=page]{background:#ff8c9e15!important}
        ${libraryView} .selene-velvet-heading{grid-area:1/2/2/-1;padding-top:15px}
        ${libraryView}>.body>form{grid-area:2/2/3/-1}
        ${libraryView}>.body>.list{grid-area:3/2/4/-1}
        ${libraryView} .list:has(>[data-playlist-index]){grid-template-columns:repeat(auto-fill,minmax(132px,1fr))}
        ${libraryView}>.body>.selene-video-inline{grid-area:4/2/5/-1}
        ${libraryView}>.body>.selene-playback-notice{grid-area:5/2/6/-1}
        ${libraryView}>.body>.now{grid-area:6/1/7/3;margin-left:10px!important}
        ${libraryView}>.body>.controls{grid-area:6/3/7/4}
        ${playingView}>.body{
          display:grid!important;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);
          grid-template-rows:auto minmax(0,1fr) auto auto minmax(0,1fr);gap:9px 24px!important;
        }
        ${playingView}>.body>.selene-velvet-back{grid-area:1/1/2/-1;justify-self:center}
        ${playingView}>.body>.now{display:contents!important}
        ${playingView} .now>.selene-orbit-disc{
          grid-area:2/1/6/2;align-self:center;width:min(100%,60cqh);max-width:360px;
        }
        ${playingView} .now>div:not(.selene-orbit-disc){grid-area:2/2/3/3;align-self:end}
        ${playingView} .now .title{font-size:calc(clamp(22px,4.5cqw,36px) * var(--text-scale,1))!important}
        ${playingView} .now .current-favorite{grid-area:5/2/6/3;align-self:start}
        ${playingView}>.body>.lyrics{grid-area:3/2/4/3}
        ${playingView}>.body>.controls{grid-area:4/2/5/3}
        ${playingView}>.body>.time{grid-area:5/2/6/3;align-self:start;padding-top:7px!important}
        ${playingView}>.body>.volume{grid-area:5/2/6/3;align-self:start!important;justify-self:center;margin:7px 0 0!important}
        ${playingView}>.body>:is(.selene-video-inline,.selene-playback-notice){grid-column:2}
      }
      @container (max-height:345px){
        ${playingView} .now{grid-template-columns:48px minmax(0,1fr) auto}
        ${playingView} .now>.selene-orbit-disc{grid-column:1;width:48px;border-radius:9px}
        ${playingView} .selene-orbit-placeholder{font-size:22px!important}
      }
    </style>`);

    // Generated editorial photos are embedded so the pasteable script works offline.
    const magPiano='data:image/jpeg;base64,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';
    const magRose='data:image/jpeg;base64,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lpM0fWgQtPqMHvTgaCkPHHWggYzQGJOaDktuNBoloScke9NbBOfXrQDgGmk5OfSgJDDxSU48mme9BixDSikNHSmIdSUZooGLSdqSkpBcXvQTmkoqibhmiikoEOxRikBpwakInJAO0dqcAp61BGfnxVwrnhf0oAYH2oBikBHXmnOcYBxj2qLf2zQBOZMdBiojITUJNOViOnFAEwWQbGxjJ4q9HsDlXXIft6GqSyL91+/epGILAjIYdeeKQEUy+VKyd1NO3ZHA4xRcIVfL9T1qPdjj9KYCHkUAHpQxA6d6UEmgCq55xSCnMOaTFMBc0uaaRSUAPoxSqM0/FICPGKKeajNAC0maSimAtGabS0AOzSUUUAFIaM0lABRRRQB//9DwaloooAWkoooASlpKWgBKKKKAClxRRQAAE1KIj1bim+YR0FIXY9aQDiR0FNppNGaYCmkoooAKKKKAFooooASilooASkpaKAEpaKUUAFJSnikoAKKKDQAUUlLQAvtTwajooGmB60tJS0ALRnvTaKQx1OxxTKXPNA0yTOBSBvbOab1p9I1THA8/hTT60mcdKbniglsXvSdqU9abTJuFJRRmgTYtFNzS5oFcKSikpiFooooEFFFFABRRRQBJEQJAW6VaWTcvAqj0qzB90570mApJJ5PTioyafJxwKj4FCAME0pXnk0maOc0wJVC8hunY1M6CNQykN71WVsjBoZh938qQE24sh9vaoi2cfSgyHaAOmKY3GCKAHE04NtAI61GPX0pGbPHpQAE0Zphop2AdQOaZSjOaALAU4pCDSq/y00vSAac02pgAaaygUAR0lOIplMApAaKKAHUmaSloAKSiigBKKKKAP//R8HpKUUUAFFFFACUUUUAFLRSUDFoopKBBRRRQAtFJRQAtJRRQAtFFFABRRRQAtFJRQAtJS0UAJTlptOoAGptO60ygAooooAKKWkoAKKKKAFoopKBi0UgooAWiiigAzUnGKjpc8YpDTFJpD1ptFMVx1FNooC4tFFFACUZoooEFFFLQAlFLSUALRRRQMKKSigQVIjbTmo6KALCsG5PWmN1pgOKcTQAGjOabupRQA45H4UjHPNGaZQA/cSAD0FN60lPHAzQAucCm0UlAAaSg0lAC0UUUAPXrUmyo061YFICPkDFN3U9qioAeKYwpc0daAI6BQaKYBRRRQAUlLRQAlFGKMUDP/9LwelptLQAUUUlABRS0lABRRRQMKKKKBBRRRQAUUUUAJS0lFAC0UlFAxaKKKBBS0lFAC0ppKSgBe9OptFADqa3WjNB5oASiiigAooooGFFFJQIWiiigAooooAWiikoAKKWkoAKKWkoAKKSnUAFFJRQAlLRRQAlL0oooGLSUtJQIKSlpKAFooooGFFFFAgp2abS0AFFFLQAlJS4o7UAKOBRmkooAWikooASiikoAdRSUtADk61PUC9alNIBetRning0MKAI6SlopgNNNp5ptACUUtJQAUUUUAGaM0UUDP//T8GpabS0AFFFJQAtFBooAKKKKBhRRRQAUUlOoEJRQaSgYtJS0lAhaKKKACiig0AFFFLQAlFFJQMdRSUUAFLSUUAFFFFABRRQaACiikoELRRSZoAWiiigAooooAKKKKAFpKSloGFFFFAgooooAKKKKACijvRQAUUd6DQMKKKKBBRS0lABRSUtABSgUlOoAKKSkoAXNJRS0AFFFFABRRRQAlJThSUDCiiigQ5etSmoR1qWgBRS4zQOlKOtIBhFNqVqjNMBtIaUUNQA2ikpaACig0UAJRRRQB//Z';
    const magRain='data:image/jpeg;base64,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';
    const magazine=`#${ID}[data-magazine-layout].skin-magazine:not(.mini):not(.immersive)`;
    const magPlay=`${magazine}:not(.velvet-library)`;
    const magBrowse=`${magazine}.velvet-library`;
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-magazine-style">
      #${ID} :is(.selene-mag-settings,.selene-mag-next,.selene-mag-queue,[data-velvet-page=playing],[data-velvet-page=settings]){display:none!important}
      ${magazine}{
        --smp-text:#e8ddc2;--smp-head-text:#ddd2b8;--smp-muted:#a7aca4;
        --smp-control-bg:#d7c9a611;--smp-control-border:#c6c1a833;
        --smp-settings-bg:#161d1b;--smp-input-bg:#0e1715;--smp-switch:#d6be8f;
        --mag-piano:url("${magPiano}");--mag-rose:url("${magRose}");--mag-rain:url("${magRain}");
        --mag-paper:#101716;--mag-rail:clamp(48px,15cqw,87px);
        --mag-inset:clamp(11px,4cqw,26px);
        --mag-serif:"Songti SC","Noto Serif CJK SC","Microsoft YaHei",Georgia,serif;
        color:var(--smp-text)!important;background:var(--mag-paper)!important;
        border:1px solid #bec3b333!important;border-radius:22px!important;
        box-shadow:0 12px 24px #03060655,0 22px 64px #01050488!important;
      }
      ${magazine}::before,${magazine}::after{content:none}
      @layer selene-control-guard {
      ${magazine}>.selene-player-head,${magBrowse}>.selene-player-head{
        --velvet-toolbar-ink:#ddd2b8;--velvet-toolbar-accent:#dac497;
        background:linear-gradient(90deg,#202a27 0 var(--mag-rail),#101716 0)!important;
        border-bottom:0!important;padding-left:10px!important;
      }
      ${magazine}>.selene-player-head>b{font-family:var(--mag-serif)!important;text-align:right;padding-right:6px!important}
      ${magazine}>.selene-player-head>:is(.gear,.lyrics-tools){display:none!important}
      }
      ${magazine}>.body{
        display:grid!important;position:relative;isolation:isolate;
        grid-template-columns:var(--mag-rail) minmax(0,1fr) auto;
        padding:0!important;gap:0!important;overflow:hidden!important;
        background:linear-gradient(90deg,#202a27 0 var(--mag-rail),var(--mag-paper) 0)!important;
      }
      ${magazine}>.body>.selene-velvet-navigation{
        grid-area:1/1/-1/2;z-index:2;align-self:stretch;display:flex!important;flex-direction:column;
        justify-content:flex-start;gap:clamp(2px,1.1cqh,9px);margin:0!important;padding:clamp(24px,13cqh,92px) 0 6px;
        border:0;border-right:1px solid #c0bcaa19;background:linear-gradient(160deg,#22302b,#121a18 80%);
      }
      ${magazine} .selene-velvet-navigation>button{
        display:grid!important;place-items:center;position:relative;min-height:31px!important;min-width:0!important;
        padding:2px!important;margin:0!important;border:0!important;border-radius:0!important;
        background:transparent!important;color:#b0b7a9!important;box-shadow:none!important;
        font:500 clamp(12px,3.8cqw,17px)/1.2 var(--mag-serif)!important;white-space:nowrap;
      }
      ${magazine} .selene-velvet-navigation :is([data-velvet-page=playing],[data-velvet-page=settings],[data-mag-action=lyrics]){display:grid!important}
      ${magazine} .selene-velvet-navigation button svg{display:none}
      ${magazine} .selene-velvet-navigation button[data-velvet-page=settings]{margin-top:auto!important}
      ${magazine} .selene-velvet-navigation [data-velvet-page=settings] svg{display:block}
      ${magazine} .selene-velvet-navigation button[aria-current=page]{
        border-left:1px solid #e1cca1!important;color:#f4e3bd!important;background:#f1dcb20a!important;
      }
      ${magazine}>.body>.selene-velvet-back{display:none!important}
      ${magPlay}>.body{
        grid-template-rows:minmax(104px,1fr) auto auto auto auto auto auto;
      }
      ${magPlay}>.body>.now{
        grid-area:1/2/3/-1;display:grid!important;grid-template-columns:minmax(0,1fr) auto;
        grid-template-rows:minmax(85px,1fr) auto;gap:0!important;margin:0!important;padding:0!important;
        align-self:stretch;overflow:hidden;
      }
      ${magPlay} .now>.selene-orbit-disc{
        grid-area:1/1/2/-1;align-self:stretch;width:100%;height:100%;max-width:none;
        aspect-ratio:auto;border-radius:0;outline:none;box-shadow:none;
        background:var(--mag-piano) center 55%/cover no-repeat;
        mask-image:linear-gradient(#000 4%,#000 48%,#0009 72%,transparent 100%);
      }
      ${magPlay} .now>.selene-orbit-disc img{border-radius:0!important;object-position:center 48%}
      ${magPlay} .now .selene-orbit-placeholder{display:none!important}
      ${magPlay} .now>div:not(.selene-orbit-disc){
        grid-area:2/1/3/2;align-self:center;padding:2px 0 3px var(--mag-inset);
      }
      ${magPlay} .now .title{
        color:#f0e2bd!important;font:500 clamp(23px,8cqw,43px)/1.12 var(--mag-serif)!important;
        letter-spacing:-.025em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
      }
      ${magPlay} .now .artist{color:var(--smp-muted)!important;font:400 13px/1.5 var(--mag-serif)!important}
      ${magPlay} .now>.current-favorite{
        grid-area:2/2/3/3;align-self:center;margin:0 var(--mag-inset) 0 0!important;color:#b76276!important;
      }
      ${magPlay}>.body>:is(.lyrics,.selene-mag-next){
        grid-column:2/-1;min-width:0;margin:0 var(--mag-inset)!important;padding:4px 0!important;
        text-align:center!important;color:#e9dbb9!important;font:500 clamp(12px,4cqw,18px)/1.4 var(--mag-serif)!important;
        white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis;
      }
      ${magPlay}>.body>.lyrics{grid-row:3;min-height:24px!important}
      ${magPlay}>.body>.selene-mag-next:not(:empty){display:block!important;grid-row:4;opacity:.47}
      ${magPlay}>.body>.controls{
        grid-area:5/2/6/-1;margin:0 var(--mag-inset)!important;padding:4px 0 0!important;
        grid-template-columns:minmax(0,1fr) 32px 40px 32px minmax(0,1fr)!important;gap:0 3px!important;
      }
      ${magPlay} .controls [data-c=play]{
        width:35px!important;height:35px!important;border:1px solid #dac49877!important;
        background:transparent!important;color:#e9deb9!important;box-shadow:none!important;
      }
      ${magPlay} .controls input.progress::-webkit-slider-runnable-track,
      ${magPlay} .volume input::-webkit-slider-runnable-track{height:1px!important}
      ${magPlay} .controls input.progress::-moz-range-track,
      ${magPlay} .volume input::-moz-range-track{height:1px!important}
      ${magPlay}>.body>.time{grid-area:6/2/7/-1;margin:0 var(--mag-inset)!important;padding:0!important}
      ${magPlay}>.body>.volume{
        grid-area:7/2/8/-1;width:auto!important;margin:3px var(--mag-inset) 9px!important;
        padding:0!important;align-self:auto!important;justify-self:stretch;
      }
      ${magPlay}>.body>:is(.selene-video-inline,.selene-playback-notice){grid-column:2/-1}
      ${magBrowse}>.body{grid-template-rows:auto auto minmax(0,1fr) auto auto 46px}
      ${magBrowse} .selene-velvet-heading{grid-area:1/2/2/-1;padding:3px var(--mag-inset)!important}
      ${magBrowse} .selene-velvet-heading h2{font-family:var(--mag-serif);font-weight:500;color:var(--smp-text)}
      ${magBrowse}>.body>form{grid-area:2/2/3/-1;margin:0 var(--mag-inset)!important}
      ${magBrowse}>.body>.list{grid-area:3/2/4/-1;padding:0 var(--mag-inset) 10px!important}
      ${magBrowse}>.body>.selene-video-inline{grid-area:4/2/5/-1}
      ${magBrowse}>.body>.selene-playback-notice{grid-area:5/2/6/-1}
      ${magBrowse}>.body>.now{
        grid-area:6/2/7/3;height:46px!important;min-height:46px!important;margin:0!important;
        grid-template-columns:26px minmax(0,1fr);border-radius:0!important;
        background:var(--mag-paper)!important;box-shadow:none!important;padding:4px 0 4px var(--mag-inset)!important;
      }
      ${magBrowse} .now>.selene-orbit-disc{width:26px;height:26px;background:#26312c}
      ${magBrowse} .now .title{font-family:var(--mag-serif)!important;color:#e8dbb9!important}
      ${magBrowse}>.body>.controls{
        grid-area:6/3/7/4;height:46px!important;min-height:46px!important;
        grid-template-columns:36px!important;grid-template-rows:1fr!important;
        border-radius:0!important;background:var(--mag-paper)!important;box-shadow:none!important;
      }
      ${magBrowse}>.body>.controls [data-c=play]{grid-column:1!important;color:var(--smp-text)!important}
      ${magBrowse}>.body>.controls :is([data-c=prev],[data-c=next]){display:none!important}
      ${magBrowse} .selene-mag-progress{
        display:block!important;grid-area:6/2/7/-1;align-self:start;z-index:2;height:1px;pointer-events:none;
        background:linear-gradient(90deg,#dfcca5 var(--mag-progress,0%),#d7ca9e28 0);
      }
      ${magBrowse}[data-velvet-section=favorites]>.body>.list::before{
        content:'';display:block;height:clamp(115px,26cqh,195px);margin:0 calc(-1 * var(--mag-inset)) -32px;
        background:var(--mag-rose) center 47%/cover;mask-image:linear-gradient(#000 30%,transparent);
      }
      ${magBrowse}[data-velvet-section=favorites] .selene-velvet-heading h2{display:none}
      ${magBrowse}[data-velvet-section=favorites] .list>.batch-heading::before{
        content:attr(data-mag-eyebrow);flex:0 0 100%;color:#c9bfab;
        font:500 10px/1.5 system-ui;letter-spacing:.13em;
      }
      ${magBrowse} .list>.batch-heading{position:relative}
      ${magBrowse} .list>.batch-heading>b{font:500 clamp(20px,6cqw,31px)/1.15 var(--mag-serif)!important}
      ${magBrowse} .list .row:is([data-i],[data-song-index]){
        min-height:44px!important;border-bottom:1px solid #d8c9a41a!important;border-radius:0!important;background:transparent!important;
      }
      ${magBrowse} .row :is(.row-primary-heart,.is-favorite){color:#b56275!important}
      ${magBrowse} .list .row>div>b{font-family:var(--mag-serif)!important;color:#e8dbb9!important}
      ${magBrowse}[data-velvet-section=queue] .selene-mag-queue{display:block!important}
      ${magBrowse} .selene-mag-scenic{position:relative;isolation:isolate;padding:clamp(110px,24cqh,180px) 0 12px}
      ${magBrowse} .selene-mag-scenic::before{
        content:'';position:absolute;z-index:-1;inset:0 calc(-1 * var(--mag-inset)) auto;height:clamp(153px,32cqh,240px);
        background:var(--mag-rain) center 48%/cover;mask-image:linear-gradient(#000 20%,transparent);
      }
      ${magBrowse} .selene-mag-scenic>small{color:#d8c5a4;font-size:10px;letter-spacing:.08em}
      ${magBrowse} .selene-mag-floor-line,${magBrowse} .selene-mag-world>header,${magBrowse} .selene-mag-world li{
        display:flex;align-items:center;justify-content:space-between;gap:7px;
      }
      ${magBrowse} .selene-mag-queue h3{color:#e6d7b2;font:500 clamp(15px,5cqw,25px)/1.25 var(--mag-serif);margin:5px 0}
      ${magBrowse} .selene-mag-scenic blockquote{
        border:0;border-left:1px solid #cbb38a;margin:9px 0 4px;padding:3px 0 3px 9px;color:#ddc99f;
        font:italic 14px/1.5 var(--mag-serif);overflow-wrap:anywhere;
      }
      ${magBrowse} .selene-mag-world{border-top:1px solid #d8c9a433;padding:7px 0 9px}
      ${magBrowse} .selene-mag-world ul{list-style:none;margin:0;padding:0}
      ${magBrowse} .selene-mag-world li{border-bottom:1px solid #d8c9a41a;min-height:38px}
      ${magBrowse} .selene-mag-world small{color:var(--smp-muted)}
      ${magBrowse} .selene-mag-queue button{border:0!important;background:transparent!important;color:#decaa1!important}
      ${magBrowse}[data-velvet-section=settings]>.body>:is(.selene-velvet-heading,.list){display:none!important}
      ${magBrowse}[data-velvet-section=settings] .selene-mag-settings{
        display:block!important;grid-area:1/2/4/-1;overflow:auto;padding:8px var(--mag-inset) 14px;
      }
      ${magBrowse} .selene-mag-settings h2{font:500 clamp(24px,7.8cqw,44px)/1.12 var(--mag-serif);margin:0 0 10px;color:#f0dfb8}
      ${magBrowse} .selene-mag-setting{
        display:flex;align-items:center;justify-content:space-between;gap:7px;
        padding:10px 0;margin:0;border-bottom:1px solid #d8c9a42b;color:#e5d9bd;font:500 13px/1.3 var(--mag-serif);
      }
      ${magBrowse} .selene-mag-setting:first-of-type{display:block}
      ${magBrowse} .selene-mag-setting h3{color:inherit;font:inherit;margin:0 0 4px}
      ${magBrowse} .selene-mag-setting small{font:10px/1.4 system-ui;color:var(--smp-muted)}
      ${magBrowse} [data-mag-keep-state][data-active=true]{color:#88ad92}
      ${magBrowse} .selene-mag-previews{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0}
      ${magBrowse} .selene-mag-settings button{
        border:0!important;background:transparent!important;color:#cfc4aa!important;white-space:normal!important;
        box-shadow:none!important;font:500 11px/1.3 var(--mag-serif)!important;padding:4px!important;
      }
      ${magBrowse} .selene-mag-previews button{display:grid;gap:4px;min-width:0}
      ${magBrowse} .selene-mag-previews i{
        display:block;aspect-ratio:1;border:1px solid #b8b19c25;border-radius:6px;background:var(--mag-piano) center/cover;
      }
      ${magBrowse} [data-mag-skin=albumglass] i{background:linear-gradient(128deg,#748080,#242e31 44%,#111818 46%)}
      ${magBrowse} [data-mag-skin=moonlight] i{background:radial-gradient(circle at center,#bfb09b 7%,#171b21 9% 42%,#4d4a51 44%,#1c2024 50%)}
      ${magBrowse} .selene-mag-previews [aria-pressed=true] i{border-color:#e1cda3}
      ${magBrowse} .selene-mag-colors,.selene-mag-sizes{display:flex;align-items:center;gap:4px}
      ${magBrowse} .selene-mag-colors input[type=color]{width:21px;height:21px;padding:0;border:0;background:none}
      ${magBrowse} .selene-mag-setting input[type=checkbox]{
        appearance:none!important;-webkit-appearance:none!important;flex:0 0 33px;
        width:33px!important;height:18px!important;margin:0!important;border:0!important;border-radius:10px!important;
        background:radial-gradient(circle at 9px center,#ece5d2 6px,transparent 7px),#535d57!important;cursor:pointer;
      }
      ${magBrowse} .selene-mag-setting input[type=checkbox]:checked{
        background:radial-gradient(circle at 24px center,#ece5d2 6px,transparent 7px),#877a58!important;
      }
      @layer selene-control-guard {
        ${magBrowse} .selene-mag-setting input[role=switch]::before,
        ${magBrowse} .selene-mag-setting input[role=switch]::after{content:none!important;display:none!important}
      }
      ${magBrowse} .selene-mag-setting input[type=checkbox]:focus-visible{outline:2px solid #dac498;outline-offset:2px}
      ${magBrowse} .selene-mag-settings :is(.selene-mag-switch[data-mag-action=keep]) {
        width:33px!important;height:18px!important;min-height:0!important;padding:2px!important;
        background:#535d57!important;border-radius:10px!important;
      }
      ${magBrowse} .selene-mag-switch::before{content:'';display:block;width:14px;height:14px;border-radius:50%;background:#e9e1ca}
      ${magBrowse} .selene-mag-switch[aria-checked=true]{background:#8a9e83!important}
      ${magBrowse} .selene-mag-switch[aria-checked=true]::before{margin-left:auto}
      ${magBrowse} .selene-mag-sizes [aria-pressed=true]{color:#fbebc9!important;text-decoration:underline}
      @container(max-height:430px){${magazine}>.body>.selene-velvet-navigation{gap:0;padding-top:4px}
        ${magazine} .selene-velvet-navigation>button{min-height:24px!important}}
    </style>`);
    syncVelvet();
  }
  let syncMoonlight,cleanupMoonlight;
  function syncVelvetAppearance(player){
    const preference=settings.velvetAppearance;
    const night=preference==='night'||(preference!=='day'&&companionColorScheme?.matches);
    player.dataset.velvetAppearance=night?'night':'day';
  }
  function refreshVelvetAppearance(){
    const player=DOC.getElementById(ID);
    if(!player?.classList.contains('skin-velvet'))return;
    syncVelvetAppearance(player);
    syncFloatingPanelThemes();
  }
  function syncWinterAppearance(player){
    player.dataset.winterTheme=winterTheme();
    player.toggleAttribute('data-winter-hide-dancers',settings.winterDancers===false);
    player.toggleAttribute('data-winter-hide-momonga',settings.winterMomonga===false);
    player.querySelectorAll('.selene-winter-themes button').forEach(button=>{
      button.setAttribute('aria-pressed',String(button.dataset.winterTheme===player.dataset.winterTheme));
    });
  }
  function installNewAppearanceStyles(player){
    const day=`#${ID}.skin-velvet[data-velvet-appearance=day]:not(.mini)`;
    const dayPage=`${day}:not(.immersive)`;
    const winter=`#${ID}.skin-winter:not(.mini):not(.immersive)`;
    const winterLibrary=`${winter}.velvet-library`;
    const winterPlaying=`${winter}:not(.velvet-library)`;
    const winterFavorites=`${winterLibrary}[data-velvet-section=favorites]`;
    const velvetPlaying=`#${ID}.skin-velvet:not(.mini):not(.immersive):not(.velvet-library)`;
    const assetBase=new URL(ROOT.__SELENE_WINTER_ASSET_BASE__||'https://cdn.jsdelivr.net/gh/soso454u/-@main/winter-notebook/');
    const winterArt=file=>{
      const url=new URL(file+'.png',assetBase);
      url.search=assetBase.search;
      return `url("${esc(url.href)}")`;
    };
    const svgBackground=svg=>`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    const wave=(path,color)=>svgBackground(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 18" preserveAspectRatio="none"><path d="${path}" fill="none" stroke="${color}" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`);
    // The coffee sticker has a transparent interior inside the drawn steam outline.
    const coffeeSteam=svgBackground('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 309"><path fill="#fff1d5" d="M215 212c8-3 10-8 15-13-9-3-11-8-7-14 6-9 21-14 34-17 10-2 22 5 23 13 2 9-13 13-24 14 4 4 8 8 6 12-3 5-15 6-22 5-3 7-17 5-25 0Z"/></svg>');
    const coffeeSticker=position=>`${winterArt('usagi_coffee')} ${position} no-repeat,${coffeeSteam} ${position} no-repeat`;
    const progressWave=color=>wave('M2 10 Q18 2 34 10 T66 10 T98 10 T130 10 T162 10 T194 10 T226 10 T258 10 T290 10 T318 10',color);
    const volumeWave=color=>wave('M2 10 Q9 4 18 10 T34 10 T50 10 T66 10 T82 10 T98 10 T114 10 T130 10 T146 10 T162 10 T178 10 T194 10 T210 10 T226 10 T242 10 T258 10 T274 10 T290 10 T306 10 T318 10',color);
    player.insertAdjacentHTML('beforeend','<div class="selene-winter-paper" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');
    player.querySelector('.now>.selene-orbit-disc').insertAdjacentHTML('beforeend',
      '<i class="selene-winter-sticker winter-santa" aria-hidden="true"></i><i class="selene-winter-sticker winter-rabbit" aria-hidden="true"></i>');
    const now=player.querySelector('.now');
    now.insertAdjacentHTML('afterbegin','<small class="selene-winter-caption" aria-hidden="true">NOW PLAYING</small>');
    now.querySelector('div:not(.selene-orbit-disc)').insertAdjacentHTML('beforeend',
      '<small class="selene-winter-source"></small><small class="selene-winter-queue-lyric"></small>');
    player.querySelector('.lyrics').insertAdjacentHTML('afterend',
      `<i class="selene-winter-sticker winter-trio" aria-hidden="true"><span></span></i>
      <svg class="selene-winter-filter" width="0" height="0" aria-hidden="true">
        <filter id="${ID}-winter-sticker-edge" color-interpolation-filters="sRGB">
          <feMorphology in="SourceAlpha" operator="erode" radius="1" result="inner"/>
          <feFlood flood-color="#241e27" result="ink"/>
          <feComposite in="ink" in2="SourceAlpha" operator="in" result="outline"/>
          <feComposite in="SourceGraphic" in2="inner" operator="in" result="sticker"/>
          <feMerge><feMergeNode in="outline"/><feMergeNode in="sticker"/></feMerge>
        </filter>
      </svg>`);
    player.querySelector('.volume input').setAttribute('aria-label','音量');
    player.querySelector('.time').insertAdjacentHTML('afterend','<div class="selene-winter-time" aria-hidden="true"><span>00:00</span><span>00:00</span></div>');
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-seasonal-appearance-style">
      #${ID} :is(.selene-open-synced-lyrics,.selene-winter-sticker,.selene-winter-paper,.selene-winter-search,.selene-winter-tab-text,.selene-winter-time,.selene-winter-options,.selene-winter-queue-lyric,.selene-winter-settings-label,.selene-winter-caption,.selene-winter-source){display:none!important}
      ${velvetPlaying}>.body{scrollbar-width:none!important;scrollbar-gutter:auto!important}
      ${velvetPlaying}>.body::-webkit-scrollbar{display:none!important}
      @container (max-width:554px) and (height > 345px){
        ${velvetPlaying} .now>.selene-orbit-disc{width:clamp(72px,min(84cqw,42cqh,calc(100cqh - 255px)),310px)}
      }
      @container (max-width:554px) and (max-height:430px){
        ${velvetPlaying} .now{grid-template-columns:64px minmax(0,1fr) auto}
        ${velvetPlaying} .now>.selene-orbit-disc{grid-column:1;width:64px;border-radius:9px}
        ${velvetPlaying} .selene-orbit-placeholder{font-size:24px!important}
      }
      ${day},${day}.velvet-library{
        --smp-text:#28232b;--smp-muted:#665e6c;--smp-head-text:#28232b;
        --smp-control-bg:#6a294611;--smp-control-border:#56444e24;--smp-input-bg:#fffafb;
        --smp-settings-bg:#fff9fc;--smp-switch:#aa2d54;
        background:#fcf7f8!important;border-color:#9a677a3a!important;box-shadow:0 20px 60px #3b162a30!important;
        color:var(--smp-text)!important;color-scheme:light!important;
      }
      ${dayPage}:not(.velvet-library)::before{background:radial-gradient(ellipse at 20% 5%,#eacfd8,#fcf8f9 72%)}
      ${dayPage}:not(.velvet-library)::after{background:var(--album-cover,none) center/cover;opacity:.16}
      @layer selene-control-guard {
        ${dayPage}>.selene-player-head,${dayPage}.velvet-library>.selene-player-head{
          --velvet-toolbar-ink:#302832;--velvet-toolbar-accent:#aa2d54;
          background:#fff9fbb8!important;border-bottom-color:var(--smp-control-border)!important;
        }
      }
      ${dayPage}.velvet-library>.body>.selene-velvet-navigation{background:#f1e9ed;border-color:var(--smp-control-border)!important;border-radius:12px}
      ${dayPage} .selene-velvet-navigation button[aria-current=page]{background:#ab315314!important}
      ${dayPage}.velvet-library :is(.now,.controls){background:#f3e9ee!important;box-shadow:inset 0 1px white!important}
      ${dayPage}.velvet-library .controls [data-c=play]{color:var(--smp-text)!important}
      ${dayPage} .now .current-favorite{color:var(--smp-switch)!important}
      ${dayPage}:not(.velvet-library) .controls [data-c=play],${dayPage} .selene-search-form>button{
        background:#8e294a!important;color:#fff9fc!important;box-shadow:0 5px 14px #802d452b!important;
      }
      ${dayPage} .list>.batch-heading>button{border-color:var(--smp-control-border)!important}
      ${dayPage} .list>.batch-heading>:is([data-new-playlist],[data-playlist-play-all],[data-heading-action=play]){
        color:var(--smp-switch)!important;background:var(--smp-control-bg)!important;
      }
      ${dayPage} .list .row:is([data-i],[data-song-index]){border-bottom-color:var(--smp-control-border)!important}
      ${dayPage} .list .row:is([data-i],[data-song-index]):not(.selene-batch-selected):hover{background:#72304a0b!important}
      ${day}.immersive .immersive-info h2{letter-spacing:-.03em}
      #${ID}.skin-velvet.immersive:not(.mini) .immersive-line{
        padding-block:clamp(8px,2.6cqh,18px)!important;line-height:1.25!important;
      }
      #${ID}.skin-velvet.immersive:not(.mini) .immersive-line:not(.active,.near):not(:hover,:focus-visible){opacity:.4}
      #${ID}.skin-velvet.immersive:not(.mini) .lyric-translation{font-size:.68em;margin-top:4px;opacity:.8}
      ${day}.immersive .immersive-line.active{color:var(--lyrics-accent)!important}
      #${ID}:is(.skin-velvet,.skin-winter).velvet-library .list>.selene-playlist-detail{
        --detail-cover-size:clamp(68px,18cqw,125px);
        position:relative!important;min-height:calc(var(--detail-cover-size) + 12px)!important;
        padding:6px 0 6px calc(var(--detail-cover-size) + 10px)!important;align-content:center;
      }
      #${ID}:is(.skin-velvet,.skin-winter).velvet-library .selene-playlist-detail>img{
        position:absolute;top:6px;left:1px;width:var(--detail-cover-size)!important;height:var(--detail-cover-size)!important;
        object-fit:cover;border-radius:9px!important;background:var(--smp-control-bg);
        box-shadow:0 4px 14px #160b241c;
      }
      ${winter},${winterLibrary}{
        --winter-paper:#faf6eb;--winter-card:#fffdf7;--winter-tab:#f1e5cf;
        --winter-paper-shade:#966c3814;
        --winter-progress-wave:${progressWave('#543d35')};--winter-volume-wave:${volumeWave('#935557')};
        --winter-ink:#2b221a;--winter-hole:#d1bb98;--winter-accent:#ffe087;--winter-tape:#e9dabb;
        --winter-rule:color-mix(in srgb,var(--winter-ink) 33%,transparent);
        --winter-rail:clamp(27px,8cqw,38px);
        --winter-font:"Kaiti SC",KaiTi,"STKaiti","PingFang SC",system-ui,sans-serif;
        --winter-compact-cover:clamp(72px,24cqw,124px);
        --smp-text:var(--winter-ink);--smp-muted:color-mix(in srgb,var(--winter-ink) 72%,var(--winter-paper));
        --smp-head-text:var(--winter-ink);--smp-control-bg:var(--winter-tab);--smp-control-border:var(--winter-rule);
        --smp-input-bg:var(--winter-card);--smp-settings-bg:var(--winter-paper);--smp-switch:#9a444d;
        color:var(--winter-ink)!important;color-scheme:light!important;
        background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;
      }
      ${winter}[data-winter-theme=snow]{
        --winter-paper:#f1f8fc;--winter-card:#fcfeff;--winter-tab:#ddebf6;--winter-ink:#243846;
        --winter-paper-shade:#577b9612;
        --winter-hole:#bbcfda;--winter-accent:#b9e1fa;--winter-tape:#c8e0ee;--smp-switch:#365e7a;
      }
      ${winter}[data-winter-theme=night]{
        --winter-paper:#252a39;--winter-card:#30374a;--winter-tab:#343a4c;--winter-ink:#f3e9d1;
        --winter-hole:#141822;--winter-accent:#eac979;--winter-tape:#555b70;--smp-switch:#eca7ae;
        --winter-progress-wave:${progressWave('#d3b18e')};--winter-volume-wave:${volumeWave('#ecadc2')};
        color-scheme:dark!important;
      }
      #${ID} .selene-winter-filter{position:absolute;width:0;height:0;pointer-events:none}
      ${winter}::before,${winter}::after{display:none!important}
      ${winter}>.selene-winter-paper{
        display:block!important;position:absolute;z-index:0;inset:6px calc(var(--winter-rail) + 6px) 8px 7px;
        pointer-events:none;border:1.7px solid var(--winter-ink);border-radius:5px 9px 6px 5px;
        background:
          radial-gradient(ellipse at 5% 4%,var(--winter-paper-shade),transparent 46%),
          radial-gradient(ellipse at 88% 30%,#fff5 0,transparent 62%),
          repeating-linear-gradient(114deg,#94683a02 0 1px,transparent 1px 4px),
          var(--winter-paper);
        box-shadow:2px 2px 0 var(--winter-hole),3px 4px 0 var(--winter-rule),0 6px 14px #32241648;
      }
      ${winter}[data-winter-theme=night]>.selene-winter-paper{
        background:radial-gradient(ellipse at 75% 10%,#5261844a,transparent 60%),var(--winter-paper);
      }
      ${winter}>.selene-winter-paper>i{
        background:linear-gradient(105deg,transparent,#fff3 53%,transparent),var(--winter-tape);
        border-block:1px solid #755e4380;
        clip-path:polygon(4% 0,96% 0,100% 17%,95% 34%,100% 50%,95% 67%,100% 84%,96% 100%,4% 100%,0 84%,5% 67%,0 50%,5% 34%,0 17%);
      }
      ${winter}>.selene-winter-paper>i{
        position:absolute;width:clamp(35px,15cqw,68px);height:clamp(11px,4cqw,19px);
      }
      ${winter}>.selene-winter-paper>i:nth-child(1){top:2px;left:-13px;transform:rotate(-37deg)}
      ${winter}>.selene-winter-paper>i:nth-child(2){top:2px;right:-13px;transform:rotate(37deg)}
      ${winter}>.selene-winter-paper>i:nth-child(3){bottom:2px;left:-13px;transform:rotate(37deg)}
      ${winter}>.selene-winter-paper>i:nth-child(4){bottom:2px;right:-13px;transform:rotate(-37deg)}
      @layer selene-control-guard {
        ${winter}>.selene-player-head,${winterLibrary}>.selene-player-head{
          --velvet-toolbar-ink:var(--winter-ink);--velvet-toolbar-accent:var(--smp-switch);
          width:calc(100% - var(--winter-rail) - 15px)!important;margin-left:8px!important;
          padding:5px 9px 0 25px!important;gap:2px!important;background:transparent!important;border:0!important;
        }
        ${winter}>.selene-player-head>b{
          font-family:"Bradley Hand","Segoe Print",var(--winter-font)!important;
          font-size:clamp(14px,4.7cqw,23px)!important;
        }
        ${winter}>.selene-player-head>.selene-player-close{order:1;background:transparent!important}
        ${winter}>.selene-player-head>.pin{order:2;color:var(--smp-switch)!important}
        ${winter}>.selene-player-head>.gear{display:none!important}
        ${winter}>.selene-player-head>button{flex:0 0 23px!important;width:23px!important;min-width:23px!important}
        ${winter}>.selene-player-head>.lyrics-tools{gap:0!important;flex:0 0 43px!important;width:43px!important;min-width:0!important}
        ${winter}>.selene-player-head>.lyrics-tools>button{flex-basis:21px!important;width:21px!important;min-width:21px!important}
      }
      ${winter}>.body,${winterLibrary}>.body{
        display:grid!important;position:relative;isolation:isolate;min-height:0!important;
        grid-template-columns:minmax(0,1fr) auto var(--winter-rail);
        gap:4px 0!important;padding:4px 2px 12px 30px!important;
        background:transparent!important;backdrop-filter:none!important;scrollbar-width:none!important;
      }
      ${winter}>.body::before{
        content:'';position:absolute;inset:0 auto 5px 7px;width:18px;pointer-events:none;
        background:radial-gradient(circle at 12px 12px,var(--winter-hole) 0 4.2px,var(--winter-ink) 4.6px 5.2px,transparent 5.6px) top/18px 25px repeat-y,
          linear-gradient(var(--winter-rule),var(--winter-rule)) 0 11px/9px 2px no-repeat,
          repeating-linear-gradient(180deg,transparent 0 11px,var(--winter-rule) 11px 13px,transparent 13px 25px) left/9px 100% no-repeat;
      }
      ${winter}>.body>.selene-velvet-navigation,${winterLibrary}>.body>.selene-velvet-navigation{
        display:flex!important;grid-area:1/3/-1/4;flex-direction:column;align-self:stretch;
        gap:4px;margin:5px 0 0 0!important;padding:0 1px 0 0;border:0;background:none;min-width:0;
      }
      ${winter}>.body>.selene-velvet-navigation>button{
        display:grid!important;place-items:center;min-height:clamp(29px,7.3cqh,45px)!important;margin:0!important;
        padding:2px!important;border:1.5px solid var(--winter-ink)!important;border-radius:0 11px 8px 0!important;
        background:var(--winter-tab)!important;color:var(--winter-ink)!important;
        box-shadow:2px 2px 0 var(--winter-rule)!important;
        font:700 clamp(11px,3.6cqw,16px)/1.1 var(--winter-font)!important;
      }
      ${winter} .selene-velvet-navigation>button>span:not([aria-hidden]){width:1em;white-space:normal!important}
      ${winter} .selene-velvet-navigation>button:is([data-mag-action],[data-velvet-page=search]){display:none!important}
      ${winter}>.body>.selene-velvet-navigation>button[aria-current=page],
      ${winter}:has(>.settings-panel[style*="display: block"])>.body>.selene-velvet-navigation>[data-velvet-page=settings]{
        background:var(--winter-accent)!important;color:#33271f!important;
      }
      ${winter}:has(>.settings-panel[style*="display: block"])>.body>.selene-velvet-navigation>button[aria-current=page]{
        background:var(--winter-tab)!important;color:var(--winter-ink)!important;
      }
      ${winter} .selene-velvet-navigation>button svg{display:none}
      ${winter} .selene-velvet-navigation .selene-winter-tab-text{display:block!important}

      ${winterLibrary}>.body{grid-template-rows:auto auto minmax(32px,1fr) auto auto 50px}
      ${winterLibrary}>.body>.selene-velvet-heading{
        display:grid!important;grid-area:1/1/2/3;grid-template-columns:minmax(0,1fr) auto;
        align-items:center;gap:6px 3px;padding:2px 9px 3px 1px;
      }
      ${winterLibrary}:not([data-velvet-section=search]) .selene-winter-search{
        display:flex!important;grid-column:1/-1;gap:7px;align-items:center;min-height:28px!important;
        width:100%!important;padding:2px 10px!important;border:1.4px solid var(--winter-ink)!important;border-radius:999px!important;
        background:var(--winter-card)!important;box-shadow:none!important;color:var(--smp-muted)!important;font-size:12px!important;
      }
      ${winterLibrary} .selene-velvet-heading h2{font:700 clamp(18px,5.6cqw,29px)/1.2 var(--winter-font)}
      ${winterLibrary} .selene-velvet-page-tools{justify-content:end}
      ${winterLibrary} .selene-velvet-heading>.actions{grid-column:1/-1}
      ${winterLibrary}>.body>form{grid-area:2/1/3/3;margin:0 9px 0 0!important}
      ${winterLibrary}>.body>.list{grid-area:3/1/4/3;padding:0 9px 5px 1px!important;scrollbar-width:thin;margin:0!important}
      ${winterLibrary}>.body>.selene-video-inline{grid-area:4/1/5/3}
      ${winterLibrary}>.body>.selene-playback-notice{grid-area:5/1/6/3}
      ${winterLibrary}>.body>.now{
        grid-area:6/1/7/2;margin:0!important;background:transparent!important;
        height:50px!important;min-height:50px!important;box-shadow:none!important;
        border-top:1px solid var(--winter-rule)!important;border-radius:0!important;
      }
      ${winterLibrary}>.body>.controls{
        grid-area:6/2/7/3;background:transparent!important;border-top:1px solid var(--winter-rule)!important;
        height:50px!important;grid-template-columns:repeat(3,32px)!important;box-shadow:none!important;border-radius:0!important;
      }
      ${winterLibrary}:not([data-velvet-section=queue]) .controls [data-c=play]{
        background:var(--winter-accent)!important;color:#3e3028!important;
      }
      ${winterLibrary} .list:has(>[data-playlist-index]){grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
      ${winterLibrary} .list>[data-playlist-index="0"]{grid-column:1/-1}
      ${winterLibrary} .list>[data-playlist-index] .selene-velvet-tile{
        height:auto;aspect-ratio:1.55;border:1.5px solid var(--winter-ink);border-radius:5px;
        background:linear-gradient(153deg,#a69caf,#e8c3a6);box-shadow:1px 2px 0 var(--winter-rule);
      }
      ${winterLibrary} .list>[data-playlist-index="0"] .selene-velvet-tile{
        aspect-ratio:2.65;
        background:radial-gradient(ellipse at 20% 100%,#f4f8f8 0 46%,transparent 47%),
          radial-gradient(ellipse at 84% 84%,#ebf3f6 0 43%,transparent 44%),
          radial-gradient(ellipse at 17% 62%,#a3b7a7 0 30%,transparent 31%),
          radial-gradient(ellipse at 82% 56%,#a6bba9 0 30%,transparent 31%),
          linear-gradient(#b8d6e5 0 24%,#eaf3f8 40%,#eaf3f8);
      }
      ${winterLibrary} .list>[data-playlist-index]:nth-of-type(3n) .selene-velvet-tile{background:linear-gradient(145deg,#667da3,#b4c7df)}
      ${winterLibrary} .selene-velvet-tile:has(img[data-artwork-ready]) .selene-winter-card-art{display:none}
      ${winterLibrary} .selene-velvet-tile>i{display:none}
      ${winterLibrary} .selene-winter-card-art{display:block;width:100%;height:100%;background:${coffeeSticker('center/auto 91%')}}
      ${winterLibrary} [data-playlist-index]:nth-of-type(3n) .selene-winter-card-art{background-image:${winterArt('hachi_stand')}}
      ${winterLibrary} [data-playlist-index="0"] .selene-winter-card-art{
        width:min(64%,180px);background:${winterArt('chii_winter_scene')} center 25%/auto 127% no-repeat;
        mask-image:linear-gradient(90deg,transparent,#000 17% 83%,transparent);
      }
      ${winterLibrary} [data-playlist-index]:nth-of-type(3n) .selene-winter-card-art::before{
        content:'';display:block;width:15px;height:15px;border-radius:50%;margin:10px 0 0 15px;
        box-shadow:-4px 3px #ffe29a;transform:rotate(-19deg);pointer-events:none;
      }
      ${winterLibrary} .playlist-summary::before{
        content:'';position:absolute;z-index:2;top:1px;left:-4px;width:30px;height:9px;
        transform:rotate(-34deg);border:1px solid #755e4370;background:var(--winter-tape);pointer-events:none;
      }
      ${winterLibrary} .playlist-summary>.row-tools{top:auto;bottom:calc(2.7em + 7px);right:6px;gap:3px}
      ${winterLibrary} .playlist-summary>div>b{color:var(--winter-ink)!important}
      ${winterLibrary} .list:has(>[data-playlist-index])>.batch-heading{margin:0!important;padding:2px 0 5px!important}
      ${winterLibrary} .list:has(>[data-playlist-index])>.batch-heading>[data-new-playlist],
      ${winterLibrary} .list>.batch-heading>[data-heading-action=play]{
        background:var(--winter-tab)!important;color:var(--winter-ink)!important;
      }
      ${winterLibrary} .playlist-summary>.row-tools>button:not([hidden]){
        background:var(--winter-card)!important;color:var(--winter-ink)!important;border:1px solid var(--winter-rule)!important;
        width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;
      }
      ${winterLibrary} .list>.batch-heading>button{
        border:1px solid var(--winter-rule)!important;color:var(--winter-ink)!important;background:var(--winter-card)!important;
        border-radius:999px!important;min-height:24px!important;font-size:11px!important;padding:2px 6px!important;
      }
      ${winterLibrary} .list .row:is([data-i],[data-song-index]){border-bottom-color:var(--winter-rule)!important}
      ${winterFavorites}>.body>.selene-velvet-heading{display:none!important}
      ${winterFavorites}>.body{grid-template-rows:0 0 minmax(32px,1fr) auto auto 58px;row-gap:2px!important}
      ${winterFavorites}>.body>.list{padding-top:3px!important;border-top:0!important}
      ${winterFavorites} .list>.selene-winter-favorite-heading{
        justify-content:flex-start!important;gap:7px!important;padding:9px!important;margin:0 0 7px!important;
        border:1.5px solid var(--winter-ink)!important;border-radius:9px!important;background:var(--winter-card)!important;
      }
      ${winterFavorites} .selene-winter-favorite-heading>b{
        flex:1 0 100%;margin:0!important;font:700 clamp(16px,5.4cqw,22px)/1.2 var(--winter-font)!important;
      }
      ${winterFavorites} .selene-winter-favorite-heading small{color:var(--smp-muted);font-size:.78em}
      ${winterFavorites} .list>.selene-winter-favorite-heading>button{
        border:1.3px solid var(--winter-ink)!important;background:var(--winter-card)!important;
        color:var(--winter-ink)!important;box-shadow:1px 1px 0 var(--winter-rule)!important;
        min-height:25px!important;padding:2px 8px!important;
      }
      ${winterFavorites} .list>.selene-winter-favorite-row{
        display:grid!important;grid-template-columns:2ch minmax(0,1fr) auto 24px;
        align-items:center;column-gap:7px!important;min-height:36px!important;padding:3px 5px!important;
        border-bottom:1px solid var(--winter-rule)!important;border-radius:0 0 6px 6px;
      }
      ${winterFavorites} .selene-winter-favorite-row>div,${winterFavorites} .now>div:not(.selene-orbit-disc){
        display:flex;flex-flow:row nowrap;justify-content:flex-start;align-items:baseline;min-width:0;gap:4px;
      }
      ${winterFavorites} .selene-winter-favorite-row>div>b,
      ${winterFavorites} .selene-winter-favorite-row>div>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      ${winterFavorites} .selene-winter-favorite-row>div>b,${winterFavorites} .now .title{flex:0 1 auto}
      ${winterFavorites} .selene-winter-favorite-row>div>span,${winterFavorites} .now .artist{flex:0 1 auto;color:var(--smp-muted)!important}
      ${winterFavorites} .selene-winter-favorite-row>div>span::before,
      ${winterFavorites} .now .artist:not(:empty)::before{content:'— ';white-space:pre}
      ${winterFavorites} .selene-winter-favorite-row :is(.selene-winter-favorite-index,.selene-winter-favorite-duration){
        color:var(--smp-muted)!important;font-variant-numeric:tabular-nums;white-space:nowrap;
      }
      ${winterFavorites} .selene-winter-favorite-row .row-tools>button[data-row-heart]{
        width:24px!important;min-width:24px!important;height:27px!important;min-height:27px!important;
        padding:0!important;color:#bc5968!important;
      }
      ${winterFavorites}>.body>.now{
        grid-area:6/1/7/3;grid-template-columns:42px minmax(0,1fr);grid-template-rows:17px 26px;
        column-gap:8px!important;row-gap:0!important;margin-right:9px!important;padding:7px 0 3px!important;
        min-height:58px!important;height:58px!important;border-top-style:dashed!important;
      }
      ${winterFavorites} .now>.selene-orbit-disc{grid-area:1/1/3/2;width:40px;height:40px;border-radius:4px}
      ${winterFavorites} .now>div:not(.selene-orbit-disc){grid-area:1/2/2/3}
      ${winterFavorites} .now .artist{font-size:11px!important}
      ${winterFavorites}>.body>.controls{
        grid-area:6/1/7/3;align-self:end;justify-self:start;z-index:2;
        height:28px!important;margin:0 0 5px 50px!important;padding:0!important;border:0!important;
        grid-template-columns:repeat(3,26px)!important;gap:4px!important;
      }
      ${winterFavorites} .controls :is([data-c=prev],[data-c=play],[data-c=next]){
        width:25px!important;height:25px!important;min-width:25px!important;min-height:25px!important;
      }
      ${winterLibrary}[data-velvet-section=queue]> .body{
        grid-template-rows:auto auto minmax(0,1fr) auto auto max-content max-content;
      }
      ${winterLibrary}[data-velvet-section=queue]>.body>.selene-velvet-heading h2{display:none}
      ${winterLibrary}[data-velvet-section=queue]>.body>.selene-velvet-heading .selene-velvet-page-tools{grid-column:1/-1}
      ${winterLibrary}[data-velvet-section=queue]>.body>.now{
        grid-area:2/1/3/3;height:auto!important;min-height:0!important;grid-template-columns:var(--winter-compact-cover) minmax(0,1fr);
        border:0!important;padding:2px 10px 5px 7px!important;gap:12px!important;
      }
      ${winterLibrary}[data-velvet-section=queue] .now>.selene-orbit-disc{width:100%;height:auto;aspect-ratio:1.07}
      ${winterLibrary}[data-velvet-section=queue] .now .title{font:700 clamp(17px,5.5cqw,25px)/1.15 var(--winter-font)!important}
      ${winterLibrary}[data-velvet-section=queue] .selene-winter-queue-lyric:not(:empty){
        display:block!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
        color:var(--winter-ink);font:700 13px/1.5 var(--winter-font);
      }
      ${winterLibrary}[data-velvet-section=queue] .list [data-i][aria-current=true]{
        background:color-mix(in srgb,var(--winter-accent) 45%,transparent)!important;
      }
      ${winterLibrary}[data-velvet-section=queue] .list [data-i]::before{
        content:counter(selene-winter-row,decimal-leading-zero);counter-increment:selene-winter-row;
        font-size:11px;color:var(--smp-muted);
      }
      ${winterLibrary}[data-velvet-section=queue] .list{counter-reset:selene-winter-row}
      ${winterLibrary}[data-velvet-section=queue]>.body>.controls{
        grid-area:6/1/7/3;border:0!important;height:auto!important;
      }

      ${winterPlaying} .now,${winterLibrary}[data-velvet-section=queue] .now{--winter-photo-border:clamp(4px,1.6cqw,8px)}
      ${winter} .now>.selene-orbit-disc{
        background:var(--winter-card);outline:1.3px solid var(--winter-ink);color:var(--winter-ink);
      }
      ${winter} .now>.selene-orbit-disc:not(:has(img[data-artwork-ready])){
        background:var(--winter-card) ${winterArt('piano_cover')} center/86% 82% no-repeat;
      }
      ${winter} .now>.selene-orbit-disc>.selene-orbit-placeholder{visibility:hidden!important}
      ${winterPlaying}>.body>.selene-velvet-back{display:none!important}
      ${winterPlaying}>.body{
        grid-template-rows:minmax(0,1fr) repeat(5,auto) max-content max-content;
      }
      ${winterPlaying}>.body>.now{
        grid-area:1/1/2/3;align-self:stretch;display:grid!important;
        min-height:0!important;grid-template-rows:auto minmax(0,1fr) auto;
        grid-template-columns:32px minmax(0,1fr) 32px;gap:8px 3px!important;padding:10px 9px 1px 1px!important;
        text-align:center;
      }
      ${winterPlaying} .selene-winter-caption{
        display:block!important;grid-area:1/1/2/-1;color:var(--smp-muted);font:700 10px/1.15 system-ui;letter-spacing:.12em;
      }
      ${winterPlaying} .now>.selene-orbit-disc{
        grid-area:2/1/3/-1;align-self:center;width:auto;height:100%;min-height:0;
        max-width:81%;max-height:calc(min(34cqh,230px) * var(--cover-scale,1));
      }
      ${winterPlaying} .now>.selene-orbit-disc,${winterLibrary}[data-velvet-section=queue] .now>.selene-orbit-disc{
        overflow:visible;isolation:isolate;position:relative;
        border:var(--winter-photo-border) solid var(--winter-card);outline:1.4px solid var(--winter-ink);
        border-bottom-width:calc(var(--winter-photo-border) * 2.6);border-radius:3px;
        box-shadow:2px 3px 0 var(--winter-rule),0 5px 9px #53331825;
      }
      ${winterPlaying} .now>.selene-orbit-disc img,${winterLibrary}[data-velvet-section=queue] .now>.selene-orbit-disc img{
        border:1px solid var(--winter-rule);
      }
      ${winterPlaying} .now>.selene-orbit-disc::before,${winterPlaying} .now>.selene-orbit-disc::after,
      ${winterLibrary}[data-velvet-section=queue] .now>.selene-orbit-disc::before,${winterLibrary}[data-velvet-section=queue] .now>.selene-orbit-disc::after{
        content:'';position:absolute;z-index:2;top:-2px;width:30%;height:11%;pointer-events:none;
        background:linear-gradient(110deg,#fff2,transparent),var(--winter-tape);border-block:1px solid #755e4380;
        clip-path:polygon(4% 0,96% 0,100% 20%,95% 40%,100% 60%,95% 80%,96% 100%,4% 100%,0 80%,5% 60%,0 40%,5% 20%);
      }
      ${winter} .now>.selene-orbit-disc::before{left:-12%;transform:rotate(-35deg)}
      ${winter} .now>.selene-orbit-disc::after{right:-12%;transform:rotate(35deg)}
      ${winterPlaying} .now>div:not(.selene-orbit-disc){grid-area:3/2/4/3;align-self:center;align-items:center}
      ${winterPlaying} .now .artist{font:600 clamp(12px,4cqw,16px)/1.2 var(--winter-font)!important}
      ${winterPlaying} .now .title{font:700 calc(clamp(18px,6.5cqw,30px) * var(--text-scale,1))/1.15 var(--winter-font)!important}
      ${winterPlaying} .now .current-favorite{grid-area:3/1/4/2;align-self:center;color:var(--smp-switch)!important}
      ${winterPlaying} .now .selene-open-synced-lyrics{
        grid-area:3/3/4/4;display:grid!important;place-items:center;width:30px!important;height:30px!important;min-width:30px!important;
        padding:0!important;margin:0!important;border:1px solid var(--winter-rule)!important;border-radius:50%!important;
        background:var(--winter-card)!important;color:var(--winter-ink)!important;
      }
      ${winterPlaying} .selene-winter-source:not(:empty),
      ${winterLibrary}[data-velvet-section=queue] .selene-winter-source:not(:empty){
        display:block!important;align-self:start;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
        border:1px solid var(--winter-rule);padding:2px 7px;border-radius:999px;
        color:var(--winter-ink);background:var(--winter-tab);font:700 11px/1.2 var(--winter-font);
      }
      ${winterPlaying} .selene-winter-source:not(:empty){align-self:center}
      ${winter} .now .status.status-alert{color:var(--smp-muted)!important}
      ${winterPlaying} .now :has(>.selene-winter-source:not(:empty))>.status,
      ${winterLibrary}[data-velvet-section=queue] .now :has(>.selene-winter-source:not(:empty))>.status{display:none!important}
      ${winter} .controls button{color:var(--winter-ink)!important}
      ${winter} .controls [data-c=play]{color:#3e3028!important}
      ${winter} .controls button:disabled{opacity:.55}
      ${winterLibrary}[data-velvet-section=queue] .controls [data-c=play]{
        background:var(--winter-accent)!important;color:#3e3028!important;
      }
      ${winterPlaying}>.body>.lyrics{
        grid-area:2/1/3/3;margin:0 8px 0 0!important;padding:1px 19px 1px 3px!important;
        min-height:22px!important;max-height:48px!important;text-align:center!important;
        background:transparent!important;color:var(--winter-ink)!important;font:700 clamp(13px,4.3cqw,19px)/1.4 var(--winter-font)!important;
      }
      ${winterPlaying}>.body>.selene-mag-next:not(:empty){
        display:block!important;grid-area:3/1/4/3;min-height:1.35em;margin:0 8px 0 0;text-align:center;
        overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--smp-muted);
        font:700 clamp(12px,3.8cqw,16px)/1.35 var(--winter-font);
      }
      ${winterPlaying}>.body:has(.selene-mag-next:not(:empty))>.lyrics{
        padding-inline:29px!important;background:${winterArt('usagi_angel')} right center/auto 100% no-repeat!important;
      }
      ${winterPlaying}>.body>.selene-video-inline{grid-area:5/1/6/3}
      ${winterPlaying}>.body>.selene-playback-notice{grid-area:6/1/7/3}
      ${winterPlaying}>.body>.controls{grid-area:7/1/8/3}
      ${winterPlaying} .now :is(.winter-santa,.winter-rabbit),
      ${winterLibrary}[data-velvet-section=queue] .now :is(.winter-santa,.winter-rabbit){
        display:block!important;position:absolute;z-index:3;bottom:-13%;width:37%;height:42%;
        pointer-events:none;filter:drop-shadow(0 2px 1px #36261a48);
      }
      ${winter} .winter-santa{left:-16%;background:${winterArt('chii_lay')} center bottom/contain no-repeat}
      ${winter} .winter-rabbit{right:-15%;background:${coffeeSticker('center bottom/contain')}}
      ${winterPlaying}>.body>.winter-trio{
        position:relative;display:block!important;grid-area:4/1/5/3;justify-self:center;width:clamp(89px,40cqw,167px);
        height:clamp(21px,8cqh,52px);pointer-events:none;
      }
      ${winterPlaying}>.body>.winter-trio>span{
        display:block;width:100%;height:100%;background:${winterArt('trio_dance')} center/contain no-repeat;
      }
      ${winterPlaying}[data-winter-theme=night] .winter-trio>span{filter:url(#${ID}-winter-sticker-edge)}
      @media(prefers-reduced-motion:no-preference){
        ${winterPlaying}.selene-mini-playing>.body>.winter-trio>span{animation:selene-winter-trio-bounce 1.8s ease-in-out infinite}
      }
      @keyframes selene-winter-trio-bounce{
        0%,100%{transform:translateY(0)}
        50%{transform:translateY(-3px)}
      }
      ${winterPlaying}>.body>.winter-trio::before,${winterPlaying}>.body>.winter-trio::after{
        position:absolute;top:45%;font:700 13px/1 var(--winter-font);color:var(--smp-muted);
      }
      ${winterPlaying}>.body>.winter-trio::before{content:'✧';left:-8%;transform:rotate(-13deg)}
      ${winterPlaying}>.body>.winter-trio::after{content:'♫';right:-9%;top:22%;transform:rotate(13deg)}
      ${winter}[data-winter-hide-dancers]>.body>.winter-trio{display:none!important}
      ${winterPlaying}>.body>.volume::after,${winterLibrary}[data-velvet-section=queue]>.body>.volume::after{
        content:'';flex:0 0 clamp(26px,8cqw,36px);height:clamp(26px,8cqw,36px);
        background:${winterArt('momonga')} center/contain no-repeat;pointer-events:none;
      }
      ${winter}[data-winter-hide-momonga]>.body>.volume::after{content:none}
      ${winterPlaying}>.body>.controls,${winterLibrary}[data-velvet-section=queue]>.body>.controls{
        display:grid!important;grid-template-columns:minmax(24px,1fr) repeat(3,clamp(31px,10cqw,41px)) minmax(24px,1fr)!important;
        grid-template-rows:18px 16px 37px!important;gap:0 3px!important;padding:0 9px 0 1px!important;margin:0!important;
      }
      ${winterPlaying}>.body>.controls button,${winterLibrary}[data-velvet-section=queue]>.body>.controls button{grid-row:3!important}
      ${winter} .controls :is([data-c=prev],[data-c=play],[data-c=next]){
        border:1.3px solid var(--winter-ink)!important;border-radius:50%!important;background:var(--winter-tab)!important;
        color:var(--winter-ink)!important;box-shadow:1px 1px 0 var(--winter-rule)!important;padding:0!important;
        width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;
      }
      ${winter} .controls [data-c=play]{background:var(--winter-accent)!important;color:#3e3028!important}
      ${winterPlaying} .controls [data-c=play],${winterLibrary}[data-velvet-section=queue] .controls [data-c=play]{
        width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;
      }
      ${winterPlaying} .controls [data-c=source],${winterLibrary}[data-velvet-section=queue] .controls [data-c=source]{display:grid!important;grid-column:1!important}
      ${winterPlaying} .controls [data-c=prev],${winterLibrary}[data-velvet-section=queue] .controls [data-c=prev]{grid-column:2!important}
      ${winterPlaying} .controls [data-c=play],${winterLibrary}[data-velvet-section=queue] .controls [data-c=play]{grid-column:3!important}
      ${winterPlaying} .controls [data-c=next],${winterLibrary}[data-velvet-section=queue] .controls [data-c=next]{grid-column:4!important}
      ${winterPlaying} .controls [data-c=mode],${winterLibrary}[data-velvet-section=queue] .controls [data-c=mode]{display:grid!important;grid-column:5!important}
      ${winterPlaying} .controls .progress,${winterLibrary}[data-velvet-section=queue] .controls .progress{
        display:block!important;grid-area:1/1/2/-1!important;width:100%!important;margin:0!important;
      }
      ${winterPlaying}>.body>.selene-winter-time,${winterLibrary}[data-velvet-section=queue]>.body>.selene-winter-time{
        display:flex!important;justify-content:space-between;align-self:start;z-index:1;margin:18px 10px 0 2px;
        pointer-events:none;color:var(--smp-muted);font:10px/1 system-ui;font-variant-numeric:tabular-nums;
        grid-area:7/1/8/3;
      }
      ${winterLibrary}[data-velvet-section=queue]>.body>.selene-winter-time{grid-area:6/1/7/3}
      ${winterPlaying}>.body>.time,${winterLibrary}[data-velvet-section=queue]>.body>.time{
        display:block!important;position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;
      }
      ${winterPlaying}>.body>.volume,${winterLibrary}[data-velvet-section=queue]>.body>.volume{
        display:flex!important;grid-area:8/1/9/3;justify-self:end;align-self:center!important;
        margin:3px 10px 0 0!important;padding:0!important;width:min(66%,205px)!important;
        min-height:30px;gap:6px;white-space:nowrap;color:var(--winter-ink)!important;
      }
      ${winter}>.body>.volume input[type=range]{
        flex:1 1 0;min-width:0;margin:0!important;background:transparent!important;
      }
      ${winterLibrary}[data-velvet-section=queue]>.body>.volume{grid-area:7/1/8/3}
      ${winter} :is(.controls,.volume) input[type=range]{
        height:21px!important;--winter-slider-wave:var(--winter-progress-wave);--winter-slider-thumb:${winterArt('hachi_lay')};
      }
      ${winter} .volume input[type=range]{--winter-slider-wave:var(--winter-volume-wave);--winter-slider-thumb:${winterArt('usagi_lay')}}
      ${winter} :is(.controls,.volume) input[type=range]::-webkit-slider-runnable-track{
        height:16px!important;border-radius:0!important;background:var(--winter-slider-wave) center/100% 100% no-repeat!important;
      }
      ${winter} :is(.controls,.volume) input[type=range]::-moz-range-track{
        height:16px!important;background:var(--winter-slider-wave) center/100% 100% no-repeat!important;
      }
      ${winter} .controls .progress::-moz-range-progress{background:none!important}
      ${winter} :is(.controls,.volume) input[type=range]::-webkit-slider-thumb{
        width:28px!important;height:23px!important;margin-top:-3.5px!important;opacity:1!important;
        background:var(--winter-slider-thumb) center/contain no-repeat!important;
      }
      ${winter} :is(.controls,.volume) input[type=range]::-moz-range-thumb{
        width:28px!important;height:23px!important;opacity:1!important;background:var(--winter-slider-thumb) center/contain no-repeat!important;
      }

      ${winter}>.settings-panel[style*="display: block"]{
        inset:44px calc(var(--winter-rail) + 8px) 12px 28px!important;
        background:var(--winter-paper)!important;padding:7px 10px 12px!important;box-shadow:none!important;
      }
      ${winter} .settings-panel .settings-heading{padding:3px 0 6px;border-bottom:1px solid var(--winter-rule)}
      ${winter} .settings-panel .settings-heading h3{font:700 23px/1.2 var(--winter-font)!important;margin-inline:auto!important}
      ${winter} .settings-panel .selene-settings-label{display:none}
      ${winter} .settings-panel .selene-winter-settings-label{display:inline!important}
      ${winter} .settings-panel input[type=checkbox]{border:1px solid var(--winter-rule)!important;background:var(--winter-tab)!important}
      ${winter} .settings-panel input[type=checkbox]:checked{background:#b5ca91!important}
      ${winter} .settings-panel input[type=checkbox]::before{top:2px!important;background:#fff9e6!important}
      ${winter} .settings-panel select{border-radius:6px!important}
      ${winter} .settings-panel .selene-winter-themes{order:1}
      ${winter} .settings-panel .settings-heading [data-x]{color:var(--smp-switch)!important}
      ${winter} .settings-panel .set-card{
        border-radius:7px 10px 6px 8px!important;border-color:var(--winter-rule)!important;background:var(--winter-card)!important;
      }
      ${winter} .settings-panel .selene-winter-options{display:grid!important;gap:9px;margin:12px 0 0;padding:8px!important}
      ${winter} .selene-winter-options legend{font:700 16px/1.25 var(--winter-font);padding-inline:4px}
      ${winter} .selene-winter-options legend::after{
        content:'';display:inline-block;vertical-align:middle;width:45px;height:45px;margin:-20px 0 -6px 4px;
        background:${coffeeSticker('center/contain')};pointer-events:none;
      }
      ${winter} .selene-winter-themes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
      ${winter} .settings-panel .selene-winter-themes button{
        display:grid;justify-items:center;gap:3px;border-radius:6px!important;padding:4px 2px!important;
        font:700 clamp(10px,3.1cqw,14px)/1.15 var(--winter-font)!important;
      }
      ${winter} .selene-winter-themes button[aria-pressed=true]{outline:2px solid var(--winter-ink);outline-offset:-2px}
      ${winter} .selene-winter-themes i{width:100%;height:22px;border:1px solid var(--winter-rule);border-radius:3px;background:#f5dcac}
      ${winter} .selene-winter-themes [data-winter-theme=snow] i{background:linear-gradient(#a0c8de,#f2f8ff 73%,#d8eaf5 74%)}
      ${winter} .selene-winter-themes [data-winter-theme=night] i{background:radial-gradient(circle at 77% 30%,#ffe382 0 3px,transparent 4px),#383e58}
      @container(max-height:485px){
        ${winterPlaying}>.body>.now{
          grid-template-columns:clamp(62px,19cqh,90px) 32px minmax(0,1fr) 32px;
          grid-template-rows:auto minmax(0,1fr);align-items:center;
          gap:4px 3px!important;padding:6px 9px 3px 9px!important;
        }
        ${winterPlaying} .now>.selene-orbit-disc{grid-area:2/1/3/2}
        ${winterPlaying} .now>div:not(.selene-orbit-disc){grid-area:2/3/3/4}
        ${winterPlaying} .now>.current-favorite{grid-area:2/2/3/3}
        ${winterPlaying} .now>.selene-open-synced-lyrics{grid-area:2/4/3/5}
      }
      @container(max-height:410px){
        ${winterPlaying}>.body>.winter-trio{height:22px}
        ${winter} .now>.selene-orbit-disc{max-width:105px}
        ${winter} .volume::after{display:none}
      }
      @container(max-height:350px){
        ${winterPlaying}>.body,${winterLibrary}[data-velvet-section=queue]>.body{row-gap:2px!important}
        ${winterPlaying}>.body>.now{overflow:hidden;grid-template-rows:minmax(0,1fr);padding-top:0!important}
        ${winterPlaying} .selene-winter-caption{display:none!important}
        ${winterPlaying} .now>.selene-orbit-disc{grid-row:1;max-width:93%;max-height:55px}
        ${winterPlaying} .now>.current-favorite,${winterPlaying} .now>div:not(.selene-orbit-disc),
        ${winterPlaying} .now>.selene-open-synced-lyrics{grid-row:1}
        ${winterPlaying} .now .title{font-size:calc(17px * var(--text-scale,1))!important}
        ${winterPlaying} .now .artist{font-size:12px!important}
        ${winterPlaying}>.body>.controls,${winterLibrary}[data-velvet-section=queue]>.body>.controls{
          grid-template-rows:16px 12px 34px!important;
        }
        ${winterPlaying} .controls [data-c=play],${winterLibrary}[data-velvet-section=queue] .controls [data-c=play]{
          width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;
        }
        ${winter} .selene-winter-time{margin-top:16px!important}
        ${winter}>.body>.volume{min-height:23px}
      }
      @container(max-height:300px){
        ${winterPlaying}>.body>:is(.selene-mag-next:not(:empty),.winter-trio){display:none!important}
      }
      @container(max-height:255px){
        ${winterPlaying}>.body>.lyrics{display:none!important}
      }
    </style>`);
    refreshVelvetAppearance();
  }
  function bindMoonlightStyle(player){
    const body=player.querySelector('.body');
    const back=body.querySelector('.immersive-close');
    body.insertAdjacentHTML('afterbegin',`<button type="button" class="selene-moonlight-stage" aria-label="展开同步歌词" aria-expanded="false"><span class="selene-moonlight-art" aria-hidden="true"><span class="selene-moonlight-disc">♫</span><span class="selene-moonlight-halo"><canvas width="500" height="500"></canvas></span></span></button>`);
    const stage=body.querySelector('.selene-moonlight-stage'),canvas=stage.querySelector('canvas');
    const library=DOC.createElement('button');
    library.type='button';library.className='selene-moonlight-library';
    library.setAttribute('aria-expanded','false');
    library.textContent='找歌 / 歌单';
    stage.before(library);
    function setView(view){
      player.classList.toggle('moonlight-lyrics',view==='lyrics');
      player.classList.toggle('moonlight-library',view==='library');
      stage.setAttribute('aria-expanded',String(view==='lyrics'));
      library.setAttribute('aria-expanded',String(view==='library'));
      library.textContent=view==='library'?'返回唱片':'找歌 / 歌单';
      renderImmersiveLyrics(activeLyricIndex(audio.currentTime),true);
      syncMotion();
    }
    stage.onclick=()=>{setView('lyrics');back.focus({preventScroll:true});};
    back.addEventListener('click',event=>{
      if(!player.classList.contains('moonlight-lyrics'))return;
      event.stopImmediatePropagation();
      setView('cover');stage.focus({preventScroll:true});
    },true);
    library.onclick=()=>{
      const opening=!player.classList.contains('moonlight-library');
      setView(opening?'library':'cover');
      if(!settings.actionsCollapsed)player.querySelector('.actions-toggle')?.click();
      if(opening)player.querySelector('[data-library=queue]')?.click();
    };
    player.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||!player.classList.contains('skin-moonlight')||!body.contains(event.target))return;
      if(player.classList.contains('moonlight-lyrics'))back.click();
      if(player.classList.contains('moonlight-library')){setView('cover');library.focus({preventScroll:true});}
    });
    const motion=ROOT.matchMedia?.('(prefers-reduced-motion:reduce)');
    let drawDust,context,stream,analyser,bins,attemptedSrc,frame=0,lastPaint,level=0;
    function stopFrames(){
      ROOT.cancelAnimationFrame(frame);frame=0;lastPaint=undefined;
    }
    function releaseAnalysis(){
      stream?.getTracks().forEach(track=>track.stop());context?.close().catch(()=>{});
      context=stream=analyser=bins=attemptedSrc=undefined;level=0;
    }
    function tick(now){
      const elapsed=now-(lastPaint??now);
      lastPaint??=now;
      if(elapsed>=32){
        let target=0;
        if(context?.state==='running'){
          analyser.getByteFrequencyData(bins);
          const first=Math.max(1,Math.round(45*analyser.fftSize/context.sampleRate));
          const last=Math.max(first+1,Math.round(260*analyser.fftSize/context.sampleRate));
          let sum=0;
          for(let i=first;i<=last;i++)sum+=bins[i];
          target=Math.min(1,sum/(last-first+1)/220);
        }
        level+=(target-level)*(target>level?.45:.18);
        drawDust(Math.min(.05,elapsed/1000),level);
        lastPaint=now;
      }
      frame=ROOT.requestAnimationFrame(tick);
    }
    function syncMotion(event){
      const active=player.classList.contains('skin-moonlight');
      if(!active||motion?.matches||event?.type==='emptied'){
        stopFrames();releaseAnalysis();return;
      }
      if(!player.classList.contains('orbit-playing')||player.matches('.hidden,.mini,.immersive,.moonlight-lyrics,.moonlight-library')){
        stopFrames();return;
      }
      if(drawDust&&!frame)frame=ROOT.requestAnimationFrame(tick);
      const capture=audio.captureStream||audio.mozCaptureStream,AudioContext=ROOT.AudioContext||ROOT.webkitAudioContext;
      if(!capture||!AudioContext||!audio.currentSrc)return;
      const endedTrack=event?.type==='playing'&&stream?.getAudioTracks().every(track=>track.readyState==='ended');
      if(attemptedSrc!==audio.currentSrc||endedTrack){
        releaseAnalysis();attemptedSrc=audio.currentSrc;
        try{
          // Analyse a copy of the stream while the original media element keeps its audio output.
          stream=capture.call(audio);
          context=new AudioContext();
          analyser=context.createAnalyser();
          analyser.fftSize=2048;analyser.smoothingTimeConstant=.45;
          bins=new Uint8Array(analyser.frequencyBinCount);
          context.createMediaStreamSource(stream).connect(analyser);
        }catch{releaseAnalysis();attemptedSrc=audio.currentSrc;return;}
      }
      if(context?.state==='suspended')context.resume().catch(()=>{});
    }
    syncMoonlight=()=>{
      if(player.classList.contains('skin-moonlight'))drawDust??=createMoonlightDust(canvas);
      else if(player.matches('.moonlight-lyrics,.moonlight-library'))setView('cover');
      syncMotion();
    };
    const visibility=new ROOT.MutationObserver(()=>syncMotion());
    visibility.observe(player,{attributes:true,attributeFilter:['class']});
    player.addEventListener('click',syncMotion);
    motion?.addEventListener?.('change',syncMotion);
    const mediaEvents=['playing','pause','waiting','ended','emptied','error'];
    for(const event of mediaEvents)audio.addEventListener(event,syncMotion);
    cleanupMoonlight=()=>{
      for(const event of mediaEvents)audio.removeEventListener(event,syncMotion);
      visibility.disconnect();
      motion?.removeEventListener?.('change',syncMotion);
      stopFrames();releaseAnalysis();
    };
    syncMoonlight();
    const moon=`#${ID}.skin-moonlight:not(.mini)`;
    const front=`${moon}:not(.immersive):not(.moonlight-library)`;
    const libraryActions=`${moon}:not(.immersive) :is(.selene-moonlight-library,.selene-search-form>button,.list .batch-heading>button,.playlist-batch-bar>button,.actions>button)`;
    const playAll=`${moon}:not(.immersive) .list .batch-heading>:is([data-heading-action=play],[data-playlist-play-all])`;
    const header=`${moon}>.selene-player-head`;
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-moonlight-style">
      #${ID} :is(.selene-moonlight-stage,.selene-moonlight-library,.selene-moonlight-progress){display:none!important}
      ${moon}{--smp-text:#f7efff;--smp-head-text:#f7efff;--smp-muted:#bcb6cf;--smp-control-bg:var(--moonlight-action);
        --smp-control-border:var(--moonlight-line);--smp-input-bg:#171a2dde;--smp-settings-bg:#22243bf7;--smp-switch:var(--moonlight-accent);
        --moonlight-accent:#decef7;--moonlight-ink:#2c1d41;--moonlight-rail:#eadcff36;
        --moonlight-action:#30243c79;--moonlight-primary:#261d37a6;--moonlight-hover:#4b3b65d9;
        --moonlight-line:#e7ddff38;--moonlight-primary-line:#e7ddff67;--moonlight-action-text:#f7efff;
        background:linear-gradient(176deg,#19243c,#110e1b)!important;border-color:#efeaff2b!important;color-scheme:dark!important;isolation:isolate}
      ${moon}::before{
        content:'';display:block!important;position:absolute;z-index:0;inset:-7%;pointer-events:none;opacity:.86;
        background:
          radial-gradient(ellipse at 26% 30%,#456faecf,transparent 50%),
          radial-gradient(ellipse at 76% 43%,#7355a1c2,transparent 54%),
          radial-gradient(ellipse at 48% 59%,#2d547c96,transparent 59%);
        filter:hue-rotate(0deg);animation:selene-moonlight-nebula 42s ease-in-out infinite paused
      }
      ${moon}:after{content:'';display:block!important;position:absolute;z-index:0;inset:-45px;pointer-events:none;
        background:linear-gradient(175deg,#090c1b22,#100c22cd),var(--album-cover) center/cover;
        filter:blur(46px) saturate(.72);opacity:.28}
      @keyframes selene-moonlight-nebula{
        0%,100%{filter:hue-rotate(0deg);transform:translate(0,0) scale(1)}
        24%{filter:hue-rotate(50deg);transform:translate(3%,-2%) scale(1.05)}
        48%{filter:hue-rotate(110deg);transform:translate(-2%,2%) scale(1.08)}
        77%{filter:hue-rotate(-32deg);transform:translate(2%,1%) scale(1.04)}
      }
      @keyframes selene-moonlight-tint{
        0%,100%{filter:hue-rotate(195deg) saturate(1.5)}
        24%{filter:hue-rotate(240deg) saturate(1.65)}
        48%{filter:hue-rotate(305deg) saturate(1.5)}
        77%{filter:hue-rotate(145deg) saturate(1.6)}
      }
      ${moon}.orbit-playing::before{animation-play-state:running}
      ${moon}:not(.immersive)>.selene-player-head{background:transparent!important;border-bottom-color:transparent!important}
      ${moon}:is(.moonlight-library,.moonlight-lyrics):not(.immersive) {
        --moonlight-action:#e7ddff12;--moonlight-line:#e7ddff20;
      }
      ${moon}:is(.moonlight-library,.moonlight-lyrics):not(.immersive)>.selene-player-head {
        background:#181b2d75!important;border-bottom-color:#e7ddff15!important;
      }
      ${moon}>.body{padding:4px clamp(14px,5cqw,30px) 12px!important;gap:0!important}
      ${moon}:not(.immersive):not(.moonlight-lyrics)>.body>.selene-moonlight-library{
        display:block!important;order:-5;align-self:flex-end;flex:0 0 auto;
        width:auto!important;min-width:0!important;min-height:28px!important;margin:0!important;padding:4px 10px!important;
        font:500 11px/1.3 system-ui!important
      }
      ${front} :is(.selene-search-form,.selene-library-nav,.list,.actions),${front} .now>.selene-orbit-disc{display:none!important}
      ${front}:not(.moonlight-lyrics) .selene-moonlight-stage{position:relative;display:grid!important;place-items:end center;container-type:size;flex:1 1 0;order:-4;
        width:100%!important;min-width:0!important;min-height:48px!important;height:auto!important;max-height:none!important;
        margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;transform:none!important;cursor:pointer}
      ${front} .selene-moonlight-stage:focus-visible{outline:2px solid var(--smp-switch);outline-offset:-2px}
      ${front} .selene-moonlight-art{position:relative;display:grid;place-items:center;width:min(94%,100cqh,360px,calc(94% * var(--cover-scale,1)));
        aspect-ratio:1;pointer-events:none}
      ${front} .selene-moonlight-disc{position:relative;z-index:1;display:grid;place-items:center;width:68%;aspect-ratio:1;border-radius:50%!important;overflow:hidden!important;clip-path:circle(50%)!important;
        background:radial-gradient(circle at 37% 25%,#a37c6e,#4b3437 82%);font:400 clamp(18px,19cqh,40px)/1 system-ui;animation:selene-orbit-turn 26s linear infinite paused}
      ${front} .selene-moonlight-disc:after{content:'';position:absolute;inset:0;border-radius:50%!important;clip-path:circle(50%)!important;background:var(--album-cover) center/cover}
      ${front} .selene-moonlight-halo{
        position:absolute;inset:0;filter:hue-rotate(195deg) saturate(1.5);
        animation:selene-moonlight-tint 42s ease-in-out infinite paused
      }
      ${front} .selene-moonlight-halo canvas{position:absolute;inset:0;width:100%;height:100%}
      ${front}.orbit-playing :is(.selene-moonlight-disc,.selene-moonlight-halo){animation-play-state:running}
      ${front} .lyrics{order:-3;max-height:46px!important;min-height:26px!important;margin:0 0 5px!important;padding:4px 0!important;
        border:0!important;color:var(--smp-muted)!important;font:500 calc(13px * var(--text-scale,1))/1.4 system-ui!important}
      ${front} .now{order:-2;min-height:46px!important;max-height:none!important;margin:0!important;padding:1px 0 8px!important;gap:4px!important}
      ${front} .now .title{font-size:calc(17px * var(--text-scale,1))!important}
      ${moon}.moonlight-library:not(.immersive)>.body>.selene-moonlight-library{margin-bottom:8px!important}
      ${moon}.moonlight-library:not(.immersive)>.body>form{display:flex!important}
      ${moon}.moonlight-library:not(.immersive) .selene-library-nav{display:flex!important}
      ${libraryActions}{
        border:1px solid var(--moonlight-line)!important;border-radius:9px!important;
        background:var(--moonlight-action)!important;color:var(--moonlight-action-text)!important;box-shadow:none!important
      }
      ${playAll}{
        display:inline-flex!important;align-items:center;justify-content:center;gap:6px;
        border-color:var(--moonlight-primary-line)!important;background:var(--moonlight-primary)!important;font-weight:600!important
      }
      ${playAll}::before{
        content:'';width:8px;height:9px;flex:none;background:var(--moonlight-accent);clip-path:polygon(0 0,100% 50%,0 100%)
      }
      ${header}>:is(.selene-player-close,.pin,.skin,.gear,.lyrics-tools){
        border:1px solid var(--moonlight-line)!important;background:var(--moonlight-action)!important
      }
      ${header} button{color:var(--moonlight-action-text)!important}
      ${moon}.pinned>.selene-player-head>button.pin{
        background:var(--moonlight-primary)!important;border-color:var(--moonlight-accent)!important
      }
      ${moon}:not(.immersive) .selene-library-nav>[data-library]{
        border-radius:7px!important;color:#e0d4ee!important
      }
      ${moon}:not(.immersive) .selene-library-nav>[data-library][aria-pressed=true]{
        background:var(--moonlight-action)!important;color:var(--moonlight-action-text)!important
      }
      ${moon} .selene-library-nav>[aria-pressed=true]::after{background:var(--moonlight-accent)}
      ${moon} .list .row-tools>button:not(.is-favorite){color:var(--moonlight-accent)!important}
      ${moon} .selene-row-menu{background:#241b35f2;border-color:var(--moonlight-line)}
      ${moon} .settings-panel input[type=checkbox]:checked::before{background:var(--moonlight-ink)!important}
      ${moon} .settings-panel :is(button,input,select):focus-visible{outline:2px solid var(--moonlight-accent)!important;outline-offset:3px!important}
      @media(hover:hover){
        ${libraryActions}:hover:not(:disabled),${header}>button:hover,
        ${moon}:not(.immersive) .selene-library-nav>button:hover,${moon}:not(.immersive) .list .row-tools>button:hover,
        ${moon} .selene-row-menu>button:hover:not(:disabled){background:var(--moonlight-hover)!important}
        ${libraryActions}:hover:not(:disabled){border-color:var(--moonlight-primary-line)!important}
      }
      ${libraryActions}:focus-visible,${header} button:focus-visible,
      ${moon} :is(.selene-library-nav,.row-tools,.selene-row-menu,.controls) button:focus-visible{
        outline-color:var(--moonlight-accent)!important
      }
      ${moon} .controls [data-c=play]{background:var(--moonlight-accent)!important;color:var(--moonlight-ink)!important}
      ${moon} .volume{--smp-switch:var(--moonlight-accent)}
      ${moon}.immersive .volume input::-webkit-slider-runnable-track{
        background:linear-gradient(to right,var(--moonlight-accent) var(--range-fill,0%),var(--moonlight-rail) var(--range-fill,0%))!important
      }
      ${moon}.immersive .volume input::-webkit-slider-thumb{background:var(--moonlight-accent)!important}
      ${moon}.immersive .volume input::-moz-range-track{background:var(--moonlight-rail)}
      ${moon}.immersive .volume input::-moz-range-progress,${moon}.immersive .volume input::-moz-range-thumb{background:var(--moonlight-accent)}

      ${moon}.moonlight-library:not(.immersive) :is(.now,.lyrics),${front}.moonlight-lyrics :is(.now,.lyrics){display:none!important}
      ${moon}.moonlight-library:not(.immersive) .list:not([hidden]){flex:1 1 auto!important;min-height:44px!important}
      ${front}.moonlight-lyrics .immersive-view{display:flex!important;flex:1 1 0;position:relative;min-height:0}
      ${front}.moonlight-lyrics .immersive-info{display:flex;flex:1;min-width:0;min-height:0;padding-top:28px}
      ${front}.moonlight-lyrics :is(.ambient,.cover-glass,.immersive-info>small,.immersive-info>h2,.immersive-info>p){display:none!important}
      ${front}.moonlight-lyrics .immersive-close{position:absolute;z-index:2;top:0;right:0;display:grid!important;place-items:center;
        width:30px!important;height:30px!important;min-width:30px!important;padding:0!important;border:0!important;border-radius:50%;background:var(--smp-control-bg)!important}
      ${front}.moonlight-lyrics .immersive-lyric{position:relative;flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;
        scrollbar-width:none;text-align:center;mask-image:linear-gradient(transparent,#000 12% 88%,transparent)}
      ${front}.moonlight-lyrics .immersive-lyric:before,${front}.moonlight-lyrics .immersive-lyric:after{content:'';display:block;height:var(--lyric-edge,0)}
      ${front}.moonlight-lyrics .immersive-line{display:block!important;width:100%!important;height:auto!important;min-height:0!important;
        margin:0!important;padding:7px 0!important;border:0!important;background:transparent!important;box-shadow:none!important;
        font:500 calc(16px * var(--text-scale,1))/1.4 system-ui!important;white-space:normal;overflow-wrap:anywhere;opacity:.35}
      ${front}.moonlight-lyrics .immersive-line.near{opacity:.65}
      ${front}.moonlight-lyrics .immersive-line.active{opacity:1;font-weight:700!important}
      ${moon} .controls .progress{
        grid-area:2 / 1 / 3 / -1!important;height:16px!important;margin:0!important;opacity:0!important
      }
      ${moon} .controls>.selene-moonlight-progress{
        display:block!important;position:relative;align-self:center;grid-area:2 / 1 / 3 / -1;
        height:2px;border-radius:99px;pointer-events:none;
        background:linear-gradient(to right,var(--moonlight-accent) var(--range-fill,0%),var(--moonlight-rail) var(--range-fill,0%))
      }
      ${moon} .selene-moonlight-progress::after{
        content:'';position:absolute;top:50%;left:clamp(3.5px,var(--range-fill,0%),calc(100% - 3.5px));
        width:7px;height:7px;border-radius:50%;background:var(--moonlight-accent);transform:translate(-50%,-50%)
      }
      ${moon} .progress:focus-visible+.selene-moonlight-progress{outline:1px solid var(--moonlight-accent);outline-offset:4px}
      @container(max-height:390px){
        ${front} .now{min-height:39px!important;padding-bottom:2px!important}
        ${front} .lyrics{margin-bottom:0!important}
        ${moon}>.body{padding-bottom:6px!important}
        ${moon}.moonlight-library>.body{overflow:auto!important}
      }
      @media(prefers-reduced-motion:reduce){
        ${moon}::before,${front} :is(.selene-moonlight-disc,.selene-moonlight-halo){animation:none!important}
      }
    </style>`);
  }
  function createMoonlightDust(canvas){
    const context=canvas.getContext('2d');
    if(!context)return ()=>{};
    const center=canvas.width/2,particles=[],spare=[];
    const colors=['#fff3e4','#ffd4a4','#f4aeab'];
    let time=0,remainder=0,gust=.5,nextGust=0,emission=.5;
    function draw(delta,level,paint=true){
      time+=delta;
      if(time>=nextGust){gust=Math.random();nextGust=time+.18+Math.random()*.53;}
      emission+=(gust-emission)*Math.min(1,delta*5);
      const desired=(1450+emission*1320+level*1040)*delta+remainder;
      const count=Math.floor(desired);
      remainder=desired-count;
      for(let i=0;i<count;i++){
        const particle=spare.pop()||{};
        const clustered=Math.random()<.46,cluster=i%3;
        particle.angle=clustered?time*.29+cluster*2.1+(Math.random()-Math.random())*.9:Math.random()*Math.PI*2;
        // The 170px artwork ends before the first dust can appear.
        particle.radius=183+Math.random()**2*7;
        particle.speed=13+Math.random()**1.6*(28+level*19);
        particle.drift=(Math.random()-.5)*.28;
        particle.age=0;particle.life=.72+Math.random()*1.18;
        particle.size=.65+Math.random()**2.1*1.55;
        particle.opacity=.31+Math.random()*(clustered?.65:.45);
        particle.color=colors[Math.random()<.71?0:Math.random()<.62?1:2];
        particles.push(particle);
      }
      for(let i=particles.length-1;i>=0;i--){
        const particle=particles[i];
        particle.age+=delta;particle.angle+=particle.drift*delta;particle.radius+=particle.speed*delta;
        if(particle.age>=particle.life||particle.radius>=247){
          particles[i]=particles[particles.length-1];particles.pop();spare.push(particle);
        }
      }
      if(!paint)return;
      context.clearRect(0,0,canvas.width,canvas.height);
      for(const particle of particles){
        const progress=particle.age/particle.life;
        context.globalAlpha=particle.opacity*Math.min(1,particle.age/.1)*(1-progress**1.65)*Math.min(1,(247-particle.radius)/12);
        context.fillStyle=particle.color;
        context.fillRect(center+Math.cos(particle.angle)*particle.radius,center+Math.sin(particle.angle)*particle.radius,particle.size,particle.size);
      }
    }
    // Fill the halo before first paint so stopped playback and reduced motion have a still image.
    for(let i=0;i<35;i++)draw(.05,0,false);
    draw(.05,0);
    return draw;
  }
  function syncOrbitMotion(event){
    const playing=event?.type==='playing'||(!audio.paused&&!audio.ended&&audio.readyState>=3&&!['waiting','emptied','error'].includes(event?.type));
    DOC.getElementById(ID)?.classList.toggle('orbit-playing',playing);
  }
  function seleneControlIcon(name){
    const paths={locked:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',unlocked:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 7.5-2M12 14v3"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="m9 3-.6 2-1.8 1L4.5 6.5 3 9l1.5 1.5v3L3 15l1.5 2.5 2.1.5 1.8 1L9 21h6l.6-2 1.8-1 2.1-.5L21 15l-1.5-1.5v-3L21 9l-1.5-2.5-2.1-.5-1.8-1L15 3z"/>',pin:'<path d="m9 3 6 0-1 6 4 4H6l4-4zM12 13v8"/>',skin:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'};
    paths.more='<path d="M5 12h.5m6.25 0h.5m6.25 0h.5" stroke-width="2.5"/>';
    paths.lyrics='<path d="M5 5h14v11h-7l-4 3v-3H5zM8 9h8m-8 3h5"/>';
    paths.search='<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>';
    return `<svg class="selene-control-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.gear}</svg>`;
  }
  function installControlStyleGuard(){
    const scope=`:is(#${ID},[id^="${ID}-"],#selene-music-extension-settings)`;
    const lyricsPage=`#${ID}:is(.immersive,.skin-moonlight.moonlight-lyrics):not(.mini)`;
    DOC.head.insertAdjacentHTML('afterbegin',`<style id="${ID}-control-guard">
      /* Guard shared button properties before unlayered theme and extension rules. */
      @layer selene-control-guard {
        ${scope} :is(button,input[type=button],input[type=submit]) {
          appearance:none!important;-webkit-appearance:none!important;box-sizing:border-box!important;
          writing-mode:horizontal-tb!important;text-transform:none!important;text-shadow:none!important;
          -webkit-text-fill-color:currentColor!important;
          filter:none!important;mix-blend-mode:normal!important;
          scale:none!important;rotate:none!important;translate:none!important;
          mask:none!important;-webkit-mask:none!important;
        }
        ${scope} button:not(.companion-avatar-button,.companion-roster button,.controls button,.selene-mag-switch,
          .selene-library-nav button,
          [data-heading-action=play],[data-playlist-play-all])::before,
        ${scope} button:not(.companion-avatar-button,.companion-roster button,
          .selene-library-nav button)::after {
          content:none!important;display:none!important;
        }
        ${scope} :is(.selene-control-icon,.selene-velvet-chevron) {
          fill:none!important;stroke:currentColor!important;pointer-events:none!important;
        }
        #${ID} .settings-panel button,
        #${ID}-companion .companion-settings button,
        #selene-music-extension-settings button {
          position:relative!important;inset:auto!important;float:none!important;
          transform:none!important;animation:none!important;max-width:100%!important;
        }
        #${ID} .settings-panel button {
          width:auto!important;min-width:0!important;white-space:normal!important;
          padding:7px 12px!important;border:1px solid var(--smp-control-border)!important;
          border-radius:9px!important;color:var(--smp-text)!important;
          background:var(--smp-control-bg)!important;box-shadow:none!important;
          font:600 calc(12px * var(--button-scale,1))/1.3 system-ui,sans-serif!important;
        }
        #${ID} .settings-panel button:hover {
          background:color-mix(in srgb,var(--smp-text) 14%,transparent)!important;
        }
        #${ID} .settings-panel button:focus-visible {
          outline:2px solid var(--smp-switch)!important;outline-offset:2px!important;
        }
        #${ID} .settings-panel .scale-row button {min-width:31px!important;padding:3px!important}
        #${ID} .settings-panel [data-x] {width:30px!important;padding:0!important;border:0!important}
        #${ID}.skin-moonlight .settings-panel button {
          background:var(--moonlight-action)!important;color:var(--moonlight-action-text)!important;
        }
        #${ID}.skin-moonlight .settings-panel button:hover {background:var(--moonlight-hover)!important}
        #${ID} .controls [data-c=play],
        #${ID}:is(${libraryShellSelector}) .controls :is([data-c=prev],[data-c=next]) {font-size:0!important}
        #${ID} .controls [data-c=play]::before,
        #${ID}:is(${libraryShellSelector}) .controls :is([data-c=prev],[data-c=next])::before {
          content:''!important;display:block!important;position:static!important;inset:auto!important;
          width:20px!important;height:20px!important;margin:auto!important;padding:0!important;
          border:0!important;box-shadow:none!important;transform:none!important;
          background:currentColor!important;pointer-events:none!important;
          mask:var(--control-icon) center/contain no-repeat!important;
          -webkit-mask:var(--control-icon) center/contain no-repeat!important;
        }
        #${ID} .controls [data-c=play][aria-busy=true]::before {
          mask:none!important;-webkit-mask:none!important;width:16px!important;height:4px!important;
          background:radial-gradient(circle closest-side,currentColor 90%,transparent) left center/33.33% 100% repeat-x!important;
        }
      }
      #${ID} .selene-lyrics-backdrop{display:none}
      ${lyricsPage}{
        --lyrics-bg:#131722;--lyrics-tint:#394158;--lyrics-ink:#f6f4f1;--lyrics-accent:#d9e5fa;
        --lyrics-cover-opacity:.33;
        --lyrics-rail:color-mix(in srgb,var(--lyrics-ink) 20%,transparent);
        isolation:isolate;
      }
      ${lyricsPage}.skin-magazine{--lyrics-bg:#101716;--lyrics-tint:#354139;--lyrics-ink:#f3e9d2;--lyrics-accent:#e3cb96}
      ${lyricsPage}.skin-velvet{--lyrics-bg:#1b111f;--lyrics-tint:#612e43;--lyrics-ink:#fff4f6;--lyrics-accent:#ffb4c1}
      ${lyricsPage}.skin-velvet[data-velvet-appearance=day]{--lyrics-bg:#fff8f7;--lyrics-tint:#f2e8ec;--lyrics-ink:#28232b;--lyrics-accent:#a12d50;--lyrics-cover-opacity:.16}
      ${lyricsPage}.skin-winter{--lyrics-bg:#fffae9;--lyrics-tint:#eadbbc;--lyrics-ink:#382d22;--lyrics-accent:#903849;--lyrics-cover-opacity:.16}
      ${lyricsPage}.skin-orbit{--lyrics-bg:#281623;--lyrics-tint:#663750;--lyrics-accent:#ffd2bb;--lyrics-cover-opacity:.45}
      ${lyricsPage}.skin-moonlight{--lyrics-bg:#161526;--lyrics-tint:#423d68;--lyrics-ink:#f7efff;--lyrics-accent:var(--moonlight-accent,#decef7)}
      ${lyricsPage}.skin-film{--lyrics-bg:#211b19;--lyrics-tint:#5b4537;--lyrics-accent:#f6d3a1}
      ${lyricsPage}.skin-red{--lyrics-bg:#350e17;--lyrics-tint:#841f30;--lyrics-accent:#ffd5ba}
      ${lyricsPage}.skin-black{--lyrics-bg:#141414;--lyrics-tint:#363636;--lyrics-accent:#e4e4e4}
      ${lyricsPage}.skin-blue{--lyrics-bg:#112339;--lyrics-tint:#214d70;--lyrics-accent:#bde0ff}
      ${lyricsPage}.skin-green{--lyrics-bg:#152720;--lyrics-tint:#325742;--lyrics-accent:#c3e6bd}
      ${lyricsPage}.skin-white{--lyrics-bg:#fafafa;--lyrics-tint:#e2e9ef;--lyrics-ink:#252b32;--lyrics-accent:#315b68;--lyrics-cover-opacity:.14}
      ${lyricsPage}.skin-cream{--lyrics-bg:#fff7ea;--lyrics-tint:#ead8be;--lyrics-ink:#493124;--lyrics-accent:#7b4528;--lyrics-cover-opacity:.14}
      ${lyricsPage}::before,${lyricsPage}::after{display:none!important}
      ${lyricsPage}>.selene-lyrics-backdrop{
        display:block;position:absolute;inset:0;z-index:0;overflow:hidden;
        border-radius:inherit;pointer-events:none;
        background:linear-gradient(155deg,var(--lyrics-tint),var(--lyrics-bg) 80%);
      }
      ${lyricsPage}>.selene-lyrics-backdrop::before{
        content:'';position:absolute;inset:-45px;
        background:var(--album-cover,none) center/cover;
        filter:blur(42px) saturate(.85);opacity:var(--lyrics-cover-opacity);
      }
      @layer selene-control-guard {
        ${lyricsPage}>.selene-player-head{
          --velvet-toolbar-ink:var(--lyrics-ink);--velvet-toolbar-accent:var(--lyrics-accent);
          --smp-head-text:var(--lyrics-ink);
          border-bottom:1px solid color-mix(in srgb,var(--lyrics-ink) 13%,transparent)!important;
          background:transparent!important;color:var(--lyrics-ink)!important;
          box-shadow:none!important;backdrop-filter:none!important;
        }
        ${lyricsPage}>.selene-player-head>:is(button,.lyrics-tools){
          border:0!important;border-radius:8px!important;background:transparent!important;
          box-shadow:none!important;color:inherit!important;
        }
        ${lyricsPage}>.selene-player-head button:is(:hover,:focus-visible){background:var(--lyrics-rail)!important}
        ${lyricsPage}>.selene-player-head button:is([aria-pressed=true],.active){color:var(--lyrics-accent)!important}
      }
      ${lyricsPage}>.body{background:transparent!important;backdrop-filter:none!important;color:var(--lyrics-ink)!important}
      ${lyricsPage} :is(.immersive-info,.immersive-info *,.time,.volume,.controls button,.immersive-close){color:var(--lyrics-ink)!important}
      ${lyricsPage}.skin-magazine .immersive-info h2{font-family:"Songti SC","Noto Serif CJK SC",Georgia,serif!important}
      ${lyricsPage} .immersive-line.active,${lyricsPage} .controls [data-c=mode].active{color:var(--lyrics-accent)!important}
      ${lyricsPage} .immersive-close{background:var(--lyrics-rail)!important}
      ${lyricsPage} .controls [data-c=play]{
        background:var(--lyrics-accent)!important;color:var(--lyrics-bg)!important;
        border:0!important;box-shadow:none!important;
      }
      ${lyricsPage} input[type=range]::-webkit-slider-runnable-track{
        background:linear-gradient(to right,var(--lyrics-accent) var(--range-fill,0%),var(--lyrics-rail) var(--range-fill,0%))!important;
      }
      ${lyricsPage} input[type=range]::-webkit-slider-thumb{background:var(--lyrics-accent)!important}
      ${lyricsPage} input[type=range]::-moz-range-track{background:var(--lyrics-rail)!important}
      ${lyricsPage} input[type=range]::-moz-range-progress,${lyricsPage} input[type=range]::-moz-range-thumb{background:var(--lyrics-accent)!important}
    </style>`);
  }
  function hardenResizeInteractions(el){
    if(!el||el.dataset.resizeHardened)return;
    el.dataset.resizeHardened='1';
    for(const name of ['gear','pin','skin']){const button=el.querySelector(`.selene-player-head .${name}`);if(button){button.innerHTML=seleneControlIcon(name);button.setAttribute('aria-label',button.title||({gear:'播放器设置',pin:'固定窗口',skin:'切换皮肤'})[name]);}}
    if(!DOC.getElementById(`${ID}-interaction-fix-style`))DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-interaction-fix-style">
      #${ID}:not(.mini){min-width:min(320px,calc(100vw - 12px))!important;min-height:min(280px,calc(100vh - 12px))!important}
      #${ID}.mini>.settings-panel[style]{display:none!important;visibility:hidden!important;pointer-events:none!important}
      #${ID}.pointer-interacting{transition:none!important;will-change:transform!important}
      #${ID}.pointer-interacting *{transition:none!important}
      #${ID}:not(.mini)>.selene-player-head>.lyrics-tools{display:inline-flex!important;align-items:center!important;flex:0 0 62px!important;width:62px!important;height:30px!important;gap:0!important;overflow:hidden!important;padding:0!important;position:relative!important;z-index:35!important;touch-action:manipulation}
      #${ID}:not(.mini)>.selene-player-head>.lyrics-tools>button{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 30px!important;width:30px!important;min-width:30px!important;height:28px!important;min-height:28px!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;transform:none!important;background:transparent!important;color:inherit!important;font:600 13px/1 system-ui!important;pointer-events:auto!important;touch-action:manipulation!important}
      #${ID} .lyrics-tools>button::before,#${ID} .lyrics-tools>button::after{content:none!important;display:none!important}
      #${ID} .quick-lyrics-lock .selene-control-icon{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7}
      #${ID} .quick-lyrics-lock[aria-pressed=true]{color:var(--smp-switch,#a8d9ce)!important}

      #${ID}-companion.pointer-interacting{transition:none!important;will-change:transform!important}
      #${ID}-companion.pointer-interacting,#${ID}-companion.pointer-interacting *{transition:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
      /* Keep host header/close styles and oversized button presets out of the toolbar. */
      #${ID}:not(.mini)>.selene-player-head{position:relative!important;inset:auto!important;display:flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:4px!important;flex:0 0 45px!important;width:100%!important;min-width:0!important;max-width:100%!important;height:45px!important;min-height:45px!important;max-height:45px!important;margin:0!important;padding:0 6px!important;overflow:hidden!important;transform:none!important;visibility:visible!important;opacity:1!important;writing-mode:horizontal-tb!important}
      #${ID}:not(.mini)>.selene-player-head>b{position:static!important;display:block!important;flex:1 1 0!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;font:600 13px/1.2 system-ui,sans-serif!important;letter-spacing:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;transform:none!important;visibility:visible!important;opacity:1!important}
      #${ID}:not(.mini)>.selene-player-head>button{position:relative!important;inset:auto!important;z-index:35!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 28px!important;width:28px!important;min-width:28px!important;max-width:28px!important;height:30px!important;min-height:30px!important;max-height:30px!important;margin:0!important;padding:0!important;border-radius:7px!important;font:600 14px/1 system-ui,sans-serif!important;letter-spacing:0!important;white-space:nowrap!important;transform:none!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;cursor:pointer!important;touch-action:manipulation!important;-webkit-appearance:none!important;appearance:none!important}
      #${ID}:not(.mini)>.selene-player-head>button::before,#${ID}:not(.mini)>.selene-player-head>button::after{content:none!important;display:none!important}
      #${ID} .settings-panel[style*="display: block"]{display:block!important;z-index:60!important;inset:45px 0 0!important;overflow:auto!important;pointer-events:auto!important}
      #${ID} .settings-panel [data-keepalive-card]{background:#11121a!important;color:#f5f5f7!important;border-color:#ffffff22!important;color-scheme:dark!important}
      #${ID} .settings-panel [data-keepalive-card].keepalive-running{background:linear-gradient(145deg,#18231d,#11151a)!important;border-color:#70b88188!important;box-shadow:inset 0 1px #ffffff12!important}
      #${ID} .settings-panel [data-keepalive-card] button{color:#f5f5f7!important;-webkit-text-fill-color:currentColor!important;background:#ffffff12!important;border-color:#ffffff32!important}
      #${ID} .settings-panel [data-keepalive-card] small{color:#c8c1b0!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .settings-panel input[type="checkbox"]{-webkit-appearance:none!important;appearance:none!important;display:inline-block!important;width:22px!important;height:22px!important;min-width:22px!important;min-height:22px!important;margin:0 7px 0 0!important;vertical-align:-5px!important;border:2px solid #555966!important;border-radius:50%!important;background-color:#15161d!important;background-image:none!important;box-shadow:inset 0 1px 3px #000d,0 0 0 3px #262832!important;filter:none!important;opacity:1!important;cursor:pointer!important}
      #${ID} .settings-panel input[type="checkbox"]:checked{border-color:#686d7b!important;background-color:#171820!important;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.2 4.2L19 7' fill='none' stroke='%23fff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:center!important;background-size:18px 18px!important;box-shadow:inset 0 1px 2px #ffffff12,0 0 0 3px #2a2c36!important}
      #${ID} .settings-panel input[type="checkbox"]:focus-visible{outline:2px solid #f2cf70!important;outline-offset:3px!important}
      #${ID} .resize-handle.n,#${ID} .resize-handle.s{height:8px!important}
      #${ID} .resize-handle.e,#${ID} .resize-handle.w{width:8px!important}
      #${ID} .resize-handle.ne,#${ID} .resize-handle.se,#${ID} .resize-handle.sw,#${ID} .resize-handle.nw{width:14px!important;height:14px!important}
      @media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){#${ID}:not(.mini){min-width:min(280px,calc(100vw - 12px))!important;min-height:min(250px,calc(var(--selene-stable-vh,100vh) - 12px))!important}#${ID}.pointer-interacting,#${ID}.pointer-interacting>.selene-player-head,#${ID}.pointer-interacting>.body{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}#${ID}.pointer-interacting:after{filter:blur(8px) saturate(1.15)!important;opacity:.28!important}}

      /* Rounded controls are scoped here so host button borders cannot square them off. */
      #${ID} button,#${ID}-skin-float button{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border-width:1px!important;border-style:solid!important;border-radius:12px!important;box-shadow:none!important;background-image:none!important;text-shadow:none!important;transition:background-color .16s,border-color .16s,opacity .16s!important}
      #${ID} button:hover{background-color:color-mix(in srgb,var(--smp-text) 14%,transparent)!important;border-color:color-mix(in srgb,var(--smp-text) 22%,transparent)!important}
      #${ID} button:active{opacity:.72!important}
      #${ID} button:focus-visible,#${ID}-skin-float button:focus-visible{outline:2px solid #70b7ff!important;outline-offset:2px!important}
      #${ID}:not(.mini)>.selene-player-head>button{color:var(--smp-head-text)!important}
      #${ID}:not(.mini)>.selene-player-head>.selene-player-close{border:0!important;border-radius:50%!important;background:color-mix(in srgb,var(--smp-head-text) 8%,transparent)!important}
      #${ID}:not(.mini)>.selene-player-head>:is(.lyrics-tools,.pin,.skin,.gear){
        border:1px solid var(--smp-control-border,#ffffff24)!important;
        border-radius:999px!important;
        background:var(--smp-control-bg,#ffffff10)!important;
      }
      #${ID}:not(.mini)>.selene-player-head>button:hover{background:color-mix(in srgb,var(--smp-head-text) 18%,transparent)!important}
      #${ID}.pinned:not(.mini)>.selene-player-head>button.pin{
        border-color:var(--smp-switch,var(--smp-control-border))!important;
        background:color-mix(in srgb,var(--smp-head-text) 22%,transparent)!important;
      }
      #${ID} .selene-control-icon,#${ID}-companion .selene-control-icon{display:block;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
      #${ID} .actions button{border-radius:12px!important;border-color:color-mix(in srgb,var(--smp-text) 10%,transparent)!important;background:color-mix(in srgb,var(--smp-text) 6%,transparent)!important}
      #${ID} .row .row-tools button{border-color:transparent!important;border-radius:10px!important;background:color-mix(in srgb,var(--smp-text) 6%,transparent)!important}
      #${ID} .now .current-favorite{background:transparent!important;border:0!important;box-shadow:none!important}
      #${ID} .settings-panel{background:var(--smp-settings-bg,#1b1c25f2)!important;color:var(--smp-text)!important;color-scheme:inherit!important;backdrop-filter:blur(20px);padding:16px!important;scrollbar-width:thin;scrollbar-color:var(--smp-control-border) transparent}
      #${ID} .settings-panel .set-grid{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:12px!important;margin:14px 0!important}#${ID} .settings-panel .settings-heading{display:flex;align-items:center;justify-content:space-between;gap:10px}#${ID} .settings-panel h3{display:flex;align-items:center;gap:8px;margin:0!important;font:600 16px/1.5 system-ui!important}#${ID} .settings-panel [data-player-version]{font:11px/1.5 system-ui!important;border:1px solid var(--smp-control-border);border-radius:999px;padding:2px 7px;white-space:nowrap}#${ID} .settings-panel .setting-field{display:grid;gap:9px}#${ID} .settings-panel .setting-toggle,#${ID} .settings-panel .setting-row{display:flex;align-items:center;justify-content:space-between;gap:12px}#${ID} .settings-panel small{font:11px/1.6 system-ui!important}#${ID} .settings-panel .set-card{min-width:0;box-sizing:border-box;padding:14px!important;border:1px solid var(--smp-control-border)!important;border-radius:16px!important;background:color-mix(in srgb,var(--smp-text) 3%,transparent)!important;box-shadow:none!important;line-height:1.7}
      #${ID} .settings-panel button{border:1px solid var(--smp-control-border)!important;border-radius:11px!important;background:var(--smp-control-bg)!important;padding:7px 12px!important;min-height:32px!important}
      #${ID} .settings-panel [data-x]{border:0!important;border-radius:50%!important;padding:0!important;width:30px!important;min-height:30px!important}
      #${ID} .settings-panel select{display:block;max-width:100%;width:100%;box-sizing:border-box;font:12px/1.5 system-ui!important}#${ID} .settings-panel .custom-scales>b{display:block;margin-bottom:10px}#${ID} .settings-panel .scale-row{grid-template-columns:minmax(0,1fr) 30px 44px 30px;gap:6px;margin:10px 0;font:12px/1.5 system-ui}#${ID} .settings-panel .scale-row button{padding:0!important;min-width:30px!important}#${ID} .settings-panel select,#${ID} .settings-panel input:not([type=checkbox]){border:1px solid var(--smp-control-border)!important;border-radius:10px!important;background:var(--smp-input-bg)!important;color:var(--smp-text)!important;min-height:32px;padding:5px 9px}
      #${ID} .settings-panel select[name="searchMode"]{-webkit-appearance:none!important;appearance:none!important;background-image:none!important;cursor:pointer}
      #${ID} .settings-panel input[type=checkbox]{appearance:none!important;-webkit-appearance:none!important;position:relative!important;display:inline-block!important;flex:0 0 32px!important;width:32px!important;min-width:32px!important;max-width:32px!important;height:20px!important;min-height:20px!important;margin:0 7px 0 0!important;vertical-align:middle!important;border:0!important;border-radius:999px!important;background:#ffffff24!important;background-image:none!important;box-shadow:none!important;filter:none!important;cursor:pointer!important}
      #${ID} .settings-panel input[type=checkbox]::before{content:''!important;position:absolute!important;top:3px!important;left:3px!important;width:14px!important;height:14px!important;border:0!important;border-radius:50%!important;background:#fff!important;box-shadow:0 1px 3px #0003!important;transform:none!important;transition:left .16s!important}
      #${ID} .settings-panel input[type=checkbox]::after{content:none!important}
      #${ID} .settings-panel input[type=checkbox]:checked{background:#409a79!important}
      #${ID} .settings-panel input[type=checkbox]:checked::before{left:15px!important}
      #${ID} .settings-panel input[type=checkbox]:focus-visible{outline:2px solid #70b7ff!important;outline-offset:3px!important}
      @media(prefers-reduced-motion:reduce){#${ID} button,#${ID} .settings-panel input::before{transition:none!important}}

      #${ID}{--smp-settings-bg:#1c1b27f5;--smp-switch:#66ab92}
      #${ID}.skin-white{--smp-settings-bg:#fafafaf8;--smp-switch:#638d7c}
      #${ID}.skin-red{--smp-settings-bg:#fff5eef8;--smp-switch:#b32b40}
      #${ID}.skin-blue{--smp-settings-bg:#eef7fff7;--smp-switch:#3987bd}
      #${ID}.skin-green{--smp-settings-bg:#eff8f0f7;--smp-switch:#528e68}
      #${ID}.skin-cream{--smp-settings-bg:#fff6e5f8;--smp-switch:#ab8555}
      #${ID}.skin-black{--smp-settings-bg:#141414f7;--smp-switch:#739b90}
      #${ID}.skin-albumglass{--smp-settings-bg:#151820de;--smp-switch:#77a99c}
      #${ID} .settings-panel button,#${ID} .settings-panel label,#${ID} .settings-panel output,#${ID} .settings-panel h3{color:var(--smp-text)!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .settings-panel .set-card small{color:var(--smp-muted)!important;-webkit-text-fill-color:currentColor!important}
      #${ID} .settings-panel .window-settings-card{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
      #${ID} .window-settings-card h4{margin:0;font:600 14px/1.4 system-ui;color:var(--smp-text)}
      #${ID} .window-settings-card .window-settings-field{display:grid;gap:6px}
      #${ID} .window-settings-card .window-settings-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:26px}
      #${ID} .settings-panel .window-settings-toggle input[type=checkbox]{margin:0!important}
      #${ID} .window-settings-card .window-settings-note{display:block}
      #${ID} .window-settings-card .window-settings-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,124px),1fr));gap:8px;padding-top:12px;border-top:1px solid var(--smp-control-border)}
      #${ID} .window-settings-card .window-settings-actions button{min-width:0}
      #${ID} .window-settings-card [data-window-mini]{background:color-mix(in srgb,var(--smp-switch) 20%,var(--smp-control-bg))!important}
      #${ID} .settings-panel [data-player-version]{color:var(--smp-muted)!important;border-color:var(--smp-control-border)!important;background:var(--smp-control-bg)!important}
      #${ID} .settings-panel [data-keepalive-card],#${ID} .settings-panel [data-keepalive-card].keepalive-running{background:color-mix(in srgb,var(--smp-text) 3%,transparent)!important;color:var(--smp-text)!important;border-color:var(--smp-control-border)!important;box-shadow:none!important;color-scheme:inherit!important}
      #${ID} .settings-panel [data-keepalive-card] button{color:var(--smp-text)!important;background:var(--smp-control-bg)!important;border-color:var(--smp-control-border)!important}
      #${ID} .settings-panel [data-keepalive-card] small{color:var(--smp-muted)!important}
      #${ID} .settings-panel input[type=checkbox]{background:color-mix(in srgb,var(--smp-text) 20%,transparent)!important}
      #${ID} .settings-panel input[type=checkbox]:checked{background:var(--smp-switch)!important}
      #${ID} .settings-panel button:hover{background:color-mix(in srgb,var(--smp-text) 12%,transparent)!important}

      /* Content-first library: fewer visible actions and room for song titles. */
      #${ID}:not(.mini):not(.immersive)>.body{padding:14px 16px 12px!important;gap:0!important}
      #${ID}:not(.mini):not(.immersive) .now{padding:0 0 14px!important;min-height:68px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;gap:12px!important}
      #${ID}:not(.mini):not(.immersive) .now img{width:56px!important;height:56px!important;flex:0 0 56px!important;border:0!important;border-radius:12px!important;box-shadow:0 5px 14px #0002!important}
      #${ID}:not(.mini):not(.immersive) .now .title{font-size:15px!important;font-weight:600!important}
      #${ID}:not(.mini):not(.immersive) .now .artist{font-size:12px!important}
      #${ID}:not(.mini):not(.immersive) .now .reason,#${ID}:not(.mini):not(.immersive) .now .status{display:none!important}
      #${ID}:not(.mini):not(.immersive)>.body>form{margin:0 0 12px!important;gap:7px!important;min-height:34px!important}
      #${ID}:not(.mini):not(.immersive)>.body>form input{padding:8px 12px!important;border:1px solid var(--smp-control-border)!important;border-radius:12px!important;font-size:12px!important}
      #${ID}:not(.mini):not(.immersive)>.body>form button{padding:6px 11px!important;min-height:34px!important;font-size:12px!important;border:0!important;background:var(--smp-control-bg)!important}
      #${ID} .selene-library-nav{position:relative;z-index:3;display:flex;align-items:center;flex:0 0 auto;gap:8px;padding:0 0 9px;margin:0;border-bottom:1px solid var(--smp-control-border)}
      #${ID}:not(.mini):not(.immersive) .selene-library-nav>[data-library]{position:relative;flex:1;min-width:0;padding:8px 0!important;min-height:34px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;font-size:12px!important;color:var(--smp-muted)!important;font-weight:500!important}
      #${ID}:not(.mini):not(.immersive) .selene-library-nav>[aria-pressed=true]{color:var(--smp-text)!important;font-weight:700!important}
      #${ID} .selene-library-nav>[aria-pressed=true]::after{content:'';position:absolute;bottom:0;left:35%;right:35%;height:2px;border-radius:2px;background:var(--smp-switch,#7fa99a)}
      #${ID}:not(.mini):not(.immersive) .selene-library-nav>.actions-toggle{flex:0 0 30px!important;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;margin:0!important;padding:0!important;display:grid!important;place-items:center!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important}
      #${ID} .selene-library-nav>.actions-toggle span,#${ID} .selene-library-nav>.actions-toggle small,#${ID} .selene-library-nav>.actions-toggle i{display:none!important}
      #${ID} .selene-library-nav>.actions-toggle::after{content:'···';font:700 18px/1 system-ui}
      #${ID}:not(.mini):not(.immersive) .actions{position:absolute!important;z-index:64!important;left:12px!important;right:12px!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important;padding:12px!important;margin:0!important;border:1px solid var(--smp-control-border)!important;border-radius:18px!important;background:var(--smp-settings-bg)!important;backdrop-filter:blur(20px);box-shadow:0 12px 30px #0004!important}
      #${ID}.actions-collapsed:not(.mini):not(.immersive) .actions{display:none!important}
      #${ID}:not(.mini):not(.immersive) .actions button{padding:9px 4px!important;font-size:11px!important;min-height:34px!important;white-space:nowrap!important}
      #${ID}:not(.mini):not(.immersive) .list{padding:4px 0 10px!important;margin:0!important;border:0!important;scrollbar-width:thin;scrollbar-gutter:auto!important}
      #${ID}:not(.mini):not(.immersive) .list[hidden]{display:none!important}
      #${ID}:not(.mini):not(.immersive) .list>.row,#${ID}:not(.mini):not(.immersive) .list>article{padding:11px 2px!important;gap:10px!important;border-bottom:1px solid color-mix(in srgb,var(--smp-text) 7%,transparent)!important;background:transparent!important;align-items:center!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading)>img{width:36px!important;height:36px!important;flex:0 0 36px!important;border-radius:7px!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading)>div{flex:1 1 0!important;min-width:0!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading) b{font-size:13px!important;font-weight:500!important;line-height:1.4!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading) span:not(.row-tools){font-size:11px!important;line-height:1.5!important}
      #${ID}:not(.mini):not(.immersive) .row .row-tools{flex:0 0 auto!important;gap:3px!important;max-width:70px!important;white-space:nowrap!important;display:flex!important;align-items:center!important}
      #${ID}:not(.mini):not(.immersive) .row .row-tools button{width:28px!important;min-width:28px!important;height:30px!important;min-height:30px!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;font:400 18px/1 system-ui!important}
      #${ID}:not(.mini):not(.immersive) .list>[data-history-index]{gap:3px!important;padding:4px 0!important;cursor:default}
      #${ID} .list [data-history-index]>button{
        border:0!important;background:transparent!important;box-shadow:none!important;color:inherit!important
      }
      #${ID} .list [data-history-index]>button:focus-visible{outline:2px solid var(--smp-switch,#6a9d89)!important;outline-offset:-2px}
      #${ID} .list [data-history-index]>button:hover{background:var(--smp-control-bg)!important}
      #${ID} .list [data-history-play]{
        display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;
        flex:1 1 0;min-width:0;min-height:46px;padding:6px!important;text-align:left;border-radius:9px!important
      }
      #${ID} .list [data-history-play]>.history-art{
        display:grid;position:relative;place-items:center;width:calc(36px * var(--list-scale,1));
        aspect-ratio:1;border-radius:7px;background:var(--smp-control-bg);
        color:var(--smp-muted)!important;font-size:16px!important
      }
      #${ID} .list .history-art>img{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover;border-radius:inherit}
      #${ID} .list .history-track{display:grid;gap:2px;min-width:0}
      #${ID} .list .history-track small{
        display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--smp-muted)!important;
        font-size:calc(11px * var(--text-scale,1));line-height:1.35
      }
      #${ID} .list [data-history-index] time{color:var(--smp-muted);font-size:11px;white-space:nowrap;font-variant-numeric:tabular-nums}
      #${ID} .list [data-history-index]>[data-history-add]{flex:0 0 34px;min-width:34px;min-height:36px;padding:0!important;border-radius:8px!important}
      #${ID} .row-tools>button[hidden]{display:none!important}
      #${ID}:not(.mini):not(.immersive) .row .row-tools .is-favorite{color:#e95067!important;-webkit-text-fill-color:#e95067!important}
      #${ID}:not(.mini):not(.immersive) .list .batch-heading{gap:7px!important;flex-wrap:wrap!important;border-bottom:0!important;padding:14px 0 10px!important}
      #${ID}:not(.mini):not(.immersive) .list .batch-heading>b{font-size:15px!important;font-weight:600!important;flex-basis:100%!important;min-width:0!important;margin:0 0 6px!important}
      #${ID}:not(.mini):not(.immersive) .list .batch-heading>button{padding:6px 10px!important;font-size:11px!important;border:0!important;min-height:30px!important;background:var(--smp-control-bg)!important}
      #${ID}:not(.mini):not(.immersive) .list>.history-heading{gap:4px!important;padding:8px 0!important}
      #${ID}:not(.mini):not(.immersive) .list>.history-heading>b{flex:1 0 auto!important;margin:0!important}
      #${ID}:not(.mini):not(.immersive) .list>.history-heading>button{
        background:transparent!important;box-shadow:none!important;color:var(--smp-muted)!important
      }
      #${ID}:not(.mini):not(.immersive) .list .batch-heading>[data-playlist-play-all],#${ID}:not(.mini):not(.immersive) .list .batch-heading>[data-heading-action=play]{background:var(--smp-switch,#6a9d89)!important;color:#fff!important}
      #${ID}:not(.mini):not(.immersive) .lyrics{flex:0 0 auto!important;min-height:30px!important;max-height:64px!important;margin:0!important;padding:10px 4px 8px!important;border:0!important;border-top:1px solid var(--smp-control-border)!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;overflow:hidden!important;font-size:13px!important;font-family:system-ui,sans-serif!important;font-style:normal!important;line-height:1.5!important;text-align:center!important}
      #${ID}:not(.mini):not(.immersive) .controls{display:grid!important;grid-template-columns:1fr 34px 44px 34px 1fr!important;gap:8px!important;align-items:center!important;margin:0!important;padding:3px 0 0!important}
      #${ID}:not(.mini):not(.immersive) .controls button{grid-row:1!important;justify-self:center!important;width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;font-size:18px!important}
      #${ID}:not(.mini):not(.immersive) .controls [data-c=prev]{grid-column:2!important}
      #${ID}:not(.mini):not(.immersive) .controls [data-c=play]{grid-column:3!important;width:40px!important;height:40px!important;background:var(--smp-switch,#6a9d89)!important;color:#fff!important;font-size:17px!important}
      #${ID}:not(.mini):not(.immersive) .controls [data-c=next]{grid-column:4!important}
      #${ID}:not(.mini):not(.immersive) .controls [data-c=mode]{grid-column:5!important;justify-self:center!important;display:grid!important;place-items:center!important}
      #${ID}:not(.mini):not(.immersive) .controls .progress{grid-column:1/-1!important;grid-row:2!important;width:100%!important;height:4px!important;margin:5px 0 0!important;accent-color:var(--smp-switch,#6a9d89)}
      #${ID}:not(.mini):not(.immersive) .time{padding:5px 0 0!important;margin:0!important;font-size:10px!important;line-height:1.5!important;text-align:left!important}
      #${ID}:not(.mini):not(.immersive) .volume{align-self:flex-end!important;display:flex!important;align-items:center!important;width:38%!important;margin:-15px 0 0!important;gap:6px!important;font-size:10px!important;line-height:15px!important}
      #${ID}:not(.mini):not(.immersive) .volume input{width:100%!important;height:3px!important;min-width:0!important;accent-color:var(--smp-switch,#6a9d89)}
      #${ID} .selene-row-menu{position:absolute;z-index:75;width:min(190px,calc(100% - 24px));padding:6px;border:1px solid var(--smp-control-border);border-radius:15px;background:var(--smp-settings-bg);backdrop-filter:blur(20px);box-shadow:0 12px 32px #0005}
      #${ID} .selene-row-menu[hidden]{display:none!important}
      #${ID} .selene-row-menu>button{display:block;width:100%;margin:0;padding:10px 12px!important;border:0!important;border-radius:9px!important;background:transparent!important;color:var(--smp-text)!important;text-align:left!important;font:12px/1.4 system-ui!important}
      #${ID} .selene-row-menu>button.is-danger{color:#e95067!important}
      #${ID}.mini .selene-library-nav,#${ID}.immersive .selene-library-nav{display:none!important}
      @container(max-height:440px){
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit)>.body{display:flex!important;flex-direction:column!important;height:calc(100% - 45px)!important;min-height:0!important;overflow:hidden!important;padding:8px 16px!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .now{display:flex!important;flex:0 0 auto!important;align-items:center!important;min-height:40px!important;max-height:48px!important;padding:0 0 4px!important;gap:8px!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .now img{width:36px!important;height:36px!important;flex:0 0 36px!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .now .title{font-size:13px!important;line-height:1.25!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .now .artist{font-size:11px!important;line-height:1.2!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit)>.body>form,#${ID}:not(.mini):not(.immersive):not(.skin-orbit) .selene-library-nav,#${ID}:not(.mini):not(.immersive):not(.skin-orbit) .actions,#${ID}:not(.mini):not(.immersive):not(.skin-orbit) .list{display:none!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .lyrics{display:flex!important;flex:1 1 0!important;align-items:center!important;justify-content:center!important;height:auto!important;min-height:24px!important;max-height:none!important;padding:6px 0!important;margin:0!important;border:0!important;font-size:14px!important;line-height:1.4!important}
        #${ID}:not(.mini):not(.immersive):not(.skin-orbit) .controls,#${ID}:not(.mini):not(.immersive):not(.skin-orbit) .time,#${ID}:not(.mini):not(.immersive):not(.skin-orbit) .volume{flex:0 0 auto!important}
      }
      @container(max-height:280px){#${ID}:not(.mini):not(.immersive) .selene-library-nav{display:none!important}#${ID}:not(.mini):not(.immersive) .controls{gap:3px!important}}

      #${ID}:not(.mini):not(.immersive) .now img:not([src]),#${ID}:not(.mini):not(.immersive) .list .row>img:not([src]){background:linear-gradient(140deg,color-mix(in srgb,var(--smp-text) 10%,transparent),color-mix(in srgb,var(--smp-text) 3%,transparent))!important}
      #${ID}:not(.mini) .volume,#${ID}:not(.mini) .volume input[type=range]{background:transparent!important;background-image:none!important;box-shadow:none!important;filter:none!important}
      #${ID}:not(.mini) .volume input[type=range]{-webkit-appearance:none!important;appearance:none!important;padding:0!important;border:0!important;border-radius:0!important;outline-offset:2px}
      #${ID}:not(.mini) .volume input[type=range]::-webkit-slider-container{background:transparent!important;box-shadow:none!important;border:0!important}
      #${ID}:not(.mini) .volume input[type=range]::-webkit-slider-runnable-track{box-shadow:none!important;border:0!important}
      #${ID}:not(.mini) .volume input[type=range]::-webkit-slider-thumb{box-shadow:none!important;border:0!important}
      #${ID}:not(.mini):not(.immersive) input[type=range]{-webkit-appearance:none!important;appearance:none!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:0!important;height:12px!important;cursor:pointer!important}
      #${ID}:not(.mini):not(.immersive) input[type=range]::-webkit-slider-runnable-track{height:3px!important;border:0!important;border-radius:99px!important;background:linear-gradient(to right,var(--smp-switch,#6a9d89) var(--range-fill,0%),color-mix(in srgb,var(--smp-text) 18%,transparent) var(--range-fill,0%))!important;box-shadow:none!important}
      #${ID}:not(.mini):not(.immersive) input[type=range]::-webkit-slider-thumb{-webkit-appearance:none!important;appearance:none!important;width:10px!important;height:10px!important;margin-top:-3.5px!important;border:0!important;border-radius:50%!important;background:var(--smp-switch,#6a9d89)!important;box-shadow:none!important}
      #${ID}:not(.mini):not(.immersive) input[type=range]::-moz-range-track{height:3px;border:0;border-radius:99px;background:color-mix(in srgb,var(--smp-text) 18%,transparent)}
      #${ID}:not(.mini):not(.immersive) input[type=range]::-moz-range-thumb{width:10px;height:10px;border:0;border-radius:50%;background:var(--smp-switch,#6a9d89)}
      #${ID}:not(.mini):not(.immersive) .controls .progress::-moz-range-progress{height:3px;border-radius:99px;background:var(--smp-switch,#6a9d89)}
      #${ID} .controls .progress::-webkit-slider-thumb,#${ID} .volume input[type=range]::-webkit-slider-thumb{opacity:0!important;transition:opacity .12s}
      #${ID} .controls .progress::-moz-range-thumb,#${ID} .volume input[type=range]::-moz-range-thumb{opacity:0!important;transition:opacity .12s}
      #${ID} .controls .progress:is(.is-seeking,:active,:focus-visible)::-webkit-slider-thumb,#${ID} .volume input[type=range]:is(.is-seeking,:active,:focus-visible)::-webkit-slider-thumb{opacity:1!important}
      #${ID} .controls .progress:is(.is-seeking,:active,:focus-visible)::-moz-range-thumb,#${ID} .volume input[type=range]:is(.is-seeking,:active,:focus-visible)::-moz-range-thumb{opacity:1!important}
      @media(hover:hover) and (pointer:fine){
        #${ID} .controls .progress:hover::-webkit-slider-thumb,#${ID} .volume input[type=range]:hover::-webkit-slider-thumb{opacity:1!important}
        #${ID} .controls .progress:hover::-moz-range-thumb,#${ID} .volume input[type=range]:hover::-moz-range-thumb{opacity:1!important}
      }


      #${ID}:not(.mini):not(.immersive) .now .title{font-size:calc(15px * var(--text-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .now .artist{font-size:calc(12px * var(--text-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .now img{width:calc(56px * var(--cover-scale,1))!important;height:calc(56px * var(--cover-scale,1))!important;flex-basis:calc(56px * var(--cover-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading) b{font-size:calc(13px * var(--text-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading) span:not(.row-tools){font-size:calc(11px * var(--text-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .list .row:not(.batch-heading)>img{width:calc(36px * var(--list-scale,1))!important;height:calc(36px * var(--list-scale,1))!important;flex-basis:calc(36px * var(--list-scale,1))!important}
      #${ID}:not(.mini):not(.immersive) .row .row-tools{max-width:none!important}
      #${ID}:not(.mini):not(.immersive) .row .row-tools button{width:calc(28px * var(--button-scale,1))!important;min-width:calc(28px * var(--button-scale,1))!important;height:calc(30px * var(--button-scale,1))!important;min-height:calc(30px * var(--button-scale,1))!important;font-size:calc(18px * var(--button-scale,1))!important}

      #${ID}:not(.mini):not(.immersive) .now .status.status-alert{display:block!important;color:var(--smp-muted)!important;font:10px/1.4 system-ui!important}
      #${ID} .selene-playback-notice{display:block;flex:none;max-height:4.2em;overflow:auto;margin:4px 0;color:var(--smp-muted);font:11px/1.4 system-ui;overflow-wrap:anywhere}
      #${ID}.mini .selene-playback-notice{display:none}
      #${ID} [data-library-queue-count]{font:500 9px/1 system-ui;opacity:.7}
      #${ID} [data-library-queue-count][hidden]{display:none!important}
</style>`);
    el.querySelectorAll('.resize-handle').forEach(handle=>{
      const down=handle.onpointerdown,move=handle.onpointermove,up=handle.onpointerup,cancel=handle.onpointercancel;
      let guard=null;
      handle.onpointerdown=e=>{
        if(e.pointerType==='mouse'&&(e.button!==0||e.isPrimary===false))return;
        guard={id:e.pointerId,x:e.clientX,y:e.clientY,active:false,pointerType:e.pointerType};
        down?.call(handle,e);
      };
      handle.onpointermove=e=>{
        if(!guard||e.pointerId!==guard.id)return;
        if(guard.pointerType==='mouse'&&(e.buttons&1)!==1){cancel?.call(handle,e);guard=null;return;}
        if(!guard.active){const distance=Math.hypot(e.clientX-guard.x,e.clientY-guard.y),threshold=guard.pointerType==='mouse'?10:6;if(distance<threshold)return;guard.active=true;}
        move?.call(handle,e);
      };
      const finish=(handler,e)=>{if(!guard||e?.pointerId!==undefined&&e.pointerId!==guard.id)return;handler?.call(handle,e);guard=null;};
      handle.onpointerup=e=>finish(up,e);
      handle.onpointercancel=e=>finish(cancel,e);
      handle.onlostpointercapture=e=>finish(cancel,e);
    });
  }
  function optimizeWindowInteractions(el,targets){
    if(!el||el.dataset.pointerOptimized)return;
    el.dataset.pointerOptimized='1';
    const requestFrame=ROOT.requestAnimationFrame?.bind(ROOT)||((callback)=>ROOT.setTimeout(callback,16));
    const cancelFrame=ROOT.cancelAnimationFrame?.bind(ROOT)||ROOT.clearTimeout.bind(ROOT);
    let owner=null;
    const wrap=target=>{
      if(!target?.onpointermove)return;
      const down=target.onpointerdown,move=target.onpointermove,up=target.onpointerup,cancel=target.onpointercancel,lost=target.onlostpointercapture;
      let activePointer=null,frame=0,pending=null;
      const flush=()=>{frame=0;const event=pending;pending=null;if(event&&el.isConnected!==false)move?.call(target,event);};
      target.onpointerdown=e=>{if(activePointer!==null||owner&&owner!==target)return;down?.call(target,e);if(e.defaultPrevented){activePointer=e.pointerId;owner=target;el.classList.add('pointer-interacting');}};
      target.onpointermove=e=>{if(activePointer===null||e.pointerId!==activePointer)return;pending=e;if(e.cancelable)e.preventDefault();if(!frame)frame=requestFrame(flush);};
      const finish=(handler,e,flushMove)=>{if(activePointer===null||e?.pointerId!==undefined&&e.pointerId!==activePointer)return;if(frame){cancelFrame(frame);frame=0;}if(flushMove){if(e?.type==='pointerup')pending=e;flush();}else pending=null;activePointer=null;handler?.call(target,e);owner=null;el.classList.remove('pointer-interacting');};
      const keepLastMove=target.matches?.('.mini-cover-shell')===true;
      target.onpointerup=e=>finish(up,e,true);
      target.onpointercancel=e=>finish(cancel,e,keepLastMove);
      target.onlostpointercapture=e=>finish(lost||cancel,e,keepLastMove);
    };
    (targets||el.querySelectorAll('.selene-player-head,.selene-player-head>b,.resize-handle,.mini-cover-shell')).forEach(wrap);
  }
  function handleAudioPlay(){if(audioPriming)return;interruptionRetryCount=0;clearInterruptionRetry();updatePlayButton();trackCompanionListeningTime({reset:true});}
  function handleUnexpectedPause(){if(audioPriming)return;trackCompanionListeningTime({stop:true,saveNow:true});checkpointPlayback(true);updatePlayButton();if(playbackWanted&&!audio.ended&&playbackPhase==='playing')scheduleInterruptionRecovery();}
  const companionColorScheme=ROOT.matchMedia?.('(prefers-color-scheme:dark)');
  let contextEventBindings=[],contextRecommendationTimer=0;
  function cleanupContextEvents(){
    if(contextRecommendationTimer){ROOT.clearTimeout(contextRecommendationTimer);contextRecommendationTimer=0;}
    for(const [source,type,handler] of contextEventBindings){try{if(typeof source?.off==='function')source.off(type,handler);else source?.removeListener?.(type,handler);}catch(error){console.warn('[Selene] 解除可选事件监听失败',error);}}
    contextEventBindings=[];
  }
  function bindContextEvents(){
    cleanupContextEvents();
    const c=context(),source=c?.eventSource||ROOT.eventSource,t=c?.eventTypes||c?.event_types||ROOT.event_types||{};
    // An optional event bus must support teardown before Selene subscribes.
    if(typeof source?.on!=='function'||!(typeof source.off==='function'||typeof source.removeListener==='function'))return;
    const handler=()=>{
      if(disposed)return;
      if(contextRecommendationTimer)ROOT.clearTimeout(contextRecommendationTimer);
      contextRecommendationTimer=ROOT.setTimeout(()=>{contextRecommendationTimer=0;if(!disposed)recommendation();},50);
    };
    for(const type of new Set(['CHARACTER_MESSAGE_RENDERED','MESSAGE_SWIPED','MESSAGE_EDITED','CHAT_CHANGED'].map(name=>t[name]).filter(Boolean))){
      try{source.on(type,handler);contextEventBindings.push([source,type,handler]);}
      catch(error){console.warn('[Selene] 可选消息事件不可用',error);}
    }
  }
  function events(){
    const player=DOC.getElementById(ID);hardenResizeInteractions(player);ensureCleanLibraryLayout(player);bindOrbitStyle(player);companionColorScheme?.addEventListener?.('change',syncCompanionAppearance);companionColorScheme?.addEventListener?.('change',syncFloatingPanelThemes);optimizeWindowInteractions(player);setupMediaSession();
    for(const event of ['playing','pause','waiting','ended','emptied','error'])audio.addEventListener(event,syncOrbitMotion);
    bindMoonlightStyle(player);
    bindVelvetStyle(player);
    installControlStyleGuard();
    installNewAppearanceStyles(player);
    companionColorScheme?.addEventListener?.('change',refreshVelvetAppearance);
    audio.addEventListener('play',handleAudioPlay);audio.addEventListener('pause',handleUnexpectedPause);audio.addEventListener('timeupdate',()=>{if(!audioPriming){paintTime();trackCompanionListeningTime();checkpointPlayback();}});audio.addEventListener('loadedmetadata',()=>{if(!audioPriming){paintTime();updateMediaPosition(true);}});audio.addEventListener('durationchange',()=>updateMediaPosition(true));audio.addEventListener('seeked',()=>{updateMediaPosition(true);checkpointPlayback(true);});audio.addEventListener('ratechange',()=>updateMediaPosition(true));
    audio.addEventListener('ended',()=>{if(bilibiliPlayer.isOpen()||audioPriming||!audio.ended)return;trackCompanionListeningTime({stop:true,saveNow:true});checkpointPlayback(true);updatePlayButton();paintTime();if(current)createCompanionTicket({automatic:true});if(settings.playMode==='one'&&current){const memories=companionMemoryList(),entry=memories[offlineKey(current)];if(entry){entry.loops=(Number(entry.loops)||0)+1;save();}audio.currentTime=0;playbackWanted=true;void resumeMainAudioFromMediaSession();return;}if(!switchMediaTrack(1))playbackWanted=false;});
    audioSession?.addEventListener?.('statechange',handleAudioSessionState);
    bindContextEvents();
  }
  const miniFocusTimers=new Set();
  const miniFocusGuard=e=>{if(!e.target?.matches?.('textarea,input,[contenteditable="true"]'))return;for(const timer of miniFocusTimers)ROOT.clearTimeout(timer);miniFocusTimers.clear();for(const delay of [0,120,360]){const timer=ROOT.setTimeout(()=>{miniFocusTimers.delete(timer);if(!disposed)preserveMiniGeometry();},delay);miniFocusTimers.add(timer);}};
  const blockPlaybackWhenDisabled=()=>{if(disposed)stopPlayback({release:true});};
  const normalizeScriptName=value=>String(value||'').normalize('NFKC').trim().toLowerCase().replace(/\.js$/i,'').replace(/[\s「」『』【】\[\]()（）·._—–-]+/g,'');
  const ownScriptNames=new Set(['纯音乐播放器','Selene播放器','Selene音乐播放器','Selene Music'].map(normalizeScriptName));
  function isOwnScriptRow(row,toggle){
    if(!row||!toggle)return false;
    const explicit=row.querySelector('[data-script-name],.script-name,.TH-script-name,input[name="name"],input[name="scriptName"]');
    const candidates=[row.dataset?.scriptName,row.dataset?.name,row.getAttribute?.('aria-label'),explicit?.value,explicit?.textContent,
      ...Array.from(row.children).filter(child=>child!==toggle&&!child.contains(toggle)&&!child.matches('.TH-handle,.cursor-pointer')).map(child=>child.textContent)];
    return candidates.some(name=>ownScriptNames.has(normalizeScriptName(name)));
  }
  const scriptToggleCleanup=e=>{
    const toggle=e.target?.closest?.('.cursor-pointer.enabled');
    if(!toggle?.querySelector?.(':scope > i.fa-solid.fa-toggle-on,:scope > i.fa-toggle-on'))return;
    const row=toggle.closest('[data-type="script"],[data-script-name],.script-item,.TH-script-item');
    if(isOwnScriptRow(row,toggle))cleanupPlayer();
  };
  function cleanupPlayer(){if(disposed||ROOT.__SAFE_MUSIC_CLEANUP__!==cleanupPlayer)return;checkpointPlayback(true);disposed=true;resetLyrics();emitPlaybackState(true);disposeMusicLibrary();playbackPublicReady=false;for(const event of playbackPublicEvents)audio.removeEventListener(event,handlePublicPlaybackEvent);cleanupMoonlight?.();stopFloatingLyricAnimation();DOC.removeEventListener('visibilitychange',flushPlaybackOnHide);watchMiniDock();ROOT.clearInterval(playbackNoticeTimer);ROOT.clearTimeout(miniTapTimer);dismissCompanionPickToast();bilibili.closeSearch();try{scriptRecoveryListener?.stop?.();}catch{}scriptRecoveryListener=null;resultCoverObserver?.disconnect();resultCoverObserver=null;immersiveLyricsObserver?.disconnect();immersiveLyricsObserver=null;skinMenuCleanup?.();skinMenuCleanup=null;lyricMenuCleanup?.();lyricMenuCleanup=null;sourceMenuCleanup?.();sourceMenuCleanup=null;for(const cancel of companionToneLoads.values())cancel();companionToneLoads.clear();companionToneCache.clear();companionColorScheme?.removeEventListener?.('change',syncCompanionAppearance);companionColorScheme?.removeEventListener?.('change',syncFloatingPanelThemes);companionColorScheme?.removeEventListener?.('change',refreshVelvetAppearance);libraryObserver?.disconnect();libraryObserver=null;if(menuAddTimer){ROOT.clearTimeout(menuAddTimer);menuAddTimer=0;}menuObserver?.disconnect();menuObserver=null;cleanupContextEvents();clearInterruptionRetry();audioSession?.removeEventListener?.('statechange',handleAudioSessionState);stopPlayback({release:true});if(audioPrimeUrl){ROOT.URL.revokeObjectURL(audioPrimeUrl);audioPrimeUrl='';}audio.remove();clearMediaSession();cleanupKeepAlive();const menuHandler=ROOT.__SAFE_MUSIC_MENU_HANDLER__;if(menuHandler){menuHandler.btn?.removeEventListener('click',menuHandler.handler);menuHandler.btn?.removeAttribute('data-safe-music');delete ROOT.__SAFE_MUSIC_MENU_HANDLER__;}for(const timer of miniFocusTimers)ROOT.clearTimeout(timer);miniFocusTimers.clear();DOC.removeEventListener('focusin',miniFocusGuard,true);DOC.removeEventListener('pointerdown',scriptToggleCleanup,true);DOC.removeEventListener('click',scriptToggleCleanup,true);ROOT.removeEventListener('pagehide',handlePlayerPageHide);if(window!==ROOT)window.removeEventListener('pagehide',handlePlayerPageHide);ROOT.removeEventListener('resize',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__);ROOT.visualViewport?.removeEventListener('resize',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__);ROOT.visualViewport?.removeEventListener('scroll',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__);DOC.getElementById(ID)?.remove();DOC.querySelectorAll(`[id^="${ID}-"]`).forEach(x=>x.remove());delete ROOT.__SELENE_MUSIC_PLAYER__;delete ROOT.__SAFE_MUSIC_PAGEHIDE__;delete ROOT.__SAFE_MUSIC_RESIZE_HANDLER__;delete ROOT.__SAFE_MUSIC_CLEANUP__;}
  function handlePlayerPageHide(event){if(event?.persisted)checkpointPlayback(true);else cleanupPlayer();}
  ROOT.__SAFE_MUSIC_CLEANUP__=cleanupPlayer;ROOT.__SAFE_MUSIC_PAGEHIDE__=handlePlayerPageHide; ROOT.__SAFE_MUSIC_RESIZE_HANDLER__=()=>{const el=DOC.getElementById(ID),mobile=isMobile(),keyboard=mobile&&mobileKeyboardOpen();el?.classList.toggle('touch-layout',mobile);el?.classList.toggle('keyboard-open',keyboard);if(!keyboard&&!el?.classList.contains('pointer-interacting')){refreshStableMobileViewport(el);if(!preserveMiniGeometry(el)&&mobile){applyPlayerSize(el);applyMobilePosition(el);}applyCompanionPosition();}else if(keyboard)preserveMiniGeometry(el);renderDesktopLyrics(currentLyricWords);}; DOC.addEventListener('focusin',miniFocusGuard,true); DOC.addEventListener('pointerdown',scriptToggleCleanup,true); DOC.addEventListener('click',scriptToggleCleanup,true); ROOT.addEventListener('pagehide',handlePlayerPageHide);if(window!==ROOT)window.addEventListener('pagehide',handlePlayerPageHide); ROOT.addEventListener('resize',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__); ROOT.visualViewport?.addEventListener('resize',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__); ROOT.visualViewport?.addEventListener('scroll',ROOT.__SAFE_MUSIC_RESIZE_HANDLER__); loadPlaybackRecord();const playerWindow=mount();applyPlayerVisibility(settings.enabled);events();restorePlaybackSelection();DOC.addEventListener('visibilitychange',flushPlaybackOnHide);audio.addEventListener('play',blockPlaybackWhenDisabled);menu();bindScriptRecoveryButton(playerWindow);
  function bindWindowFeatures(el){const toggleImmersive=value=>{settings.immersive=value??!el.classList.contains('immersive');el.classList.toggle('immersive',settings.immersive);updatePlayMode();el.classList.remove('lyrics-focus');renderImmersiveLyrics(activeLyricIndex(audio.currentTime),true);if(settings.immersive&&!settings.windowSize&&!isMobile()){el.style.width='min(900px,calc(100vw - 28px))';el.style.height='min(680px,calc(100vh - 28px))';}save();};el.querySelector('.now img').onclick=()=>{if(current)toggleImmersive(true);};el.querySelector('.selene-open-synced-lyrics')?.addEventListener('click',()=>{toggleImmersive(true);el.querySelector('.immersive-close').focus({preventScroll:true});});if(ROOT.ResizeObserver){immersiveLyricsObserver?.disconnect();immersiveLyricsObserver=new ROOT.ResizeObserver(()=>renderImmersiveLyrics(activeLyricIndex(audio.currentTime),true));immersiveLyricsObserver.observe(el.querySelector('.immersive-lyric'));}el.querySelector('.immersive-close').onclick=()=>toggleImmersive(false);const cover=el.querySelector('.immersive-cover');cover.onclick=()=>toggleImmersive(false);cover.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();cover.click();}};el.querySelector('.immersive-lyric').onclick=event=>{const row=event.target.closest('[data-lyric-index]');if(!row)return;const line=lyricTimeline[Number(row.dataset.lyricIndex)],duration=Number(audio.duration);if(line&&Number.isFinite(duration)&&line.time<=duration){audio.currentTime=line.time;paintTime();updateMediaPosition(true);}};el.querySelector('.pin').onclick=()=>{settings.windowPinned=!settings.windowPinned;el.classList.toggle('pinned',settings.windowPinned);el.querySelector('.pin').title=settings.windowPinned?'取消固定窗口':'固定窗口，禁止移动和缩放';save();};const head=el.querySelector('.selene-player-head'),startMove=head.onpointerdown;head.onpointerdown=e=>{if(settings.windowPinned)return;startMove?.call(head,e);};let resize=null;el.querySelectorAll('.resize-handle').forEach(handle=>{handle.onpointerdown=e=>{if(settings.windowPinned||isMobile())return;const rect=el.getBoundingClientRect();resize={dir:handle.dataset.r,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height};handle.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopPropagation();};handle.onpointermove=e=>{if(!resize)return;const dx=e.clientX-resize.x,dy=e.clientY-resize.y,west=resize.dir.includes('w'),north=resize.dir.includes('n'),east=resize.dir.includes('e'),south=resize.dir.includes('s'),minW=300,minH=220,maxW=(ROOT.innerWidth||1200)-12,maxH=(ROOT.innerHeight||800)-12;let width=resize.width+(east?dx:west?-dx:0),height=resize.height+(south?dy:north?-dy:0),left=resize.left+(west?dx:0),top=resize.top+(north?dy:0);width=Math.max(minW,Math.min(maxW,width));height=Math.max(minH,Math.min(maxH,height));if(west)left=resize.left+resize.width-width;if(north)top=resize.top+resize.height-height;left=Math.max(6,Math.min((ROOT.innerWidth||1200)-width-6,left));top=Math.max(6,Math.min((ROOT.innerHeight||800)-height-6,top));el.style.setProperty('left',`${left}px`,'important');el.style.setProperty('top',`${top}px`,'important');el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');el.style.setProperty('width',`${width}px`,'important');el.style.setProperty('height',`${height}px`,'important');e.preventDefault();};const finish=()=>{if(!resize)return;const rect=el.getBoundingClientRect();settings.windowSize={width:Math.round(rect.width),height:Math.round(rect.height)};settings.position={right:Math.max(0,Math.round((ROOT.innerWidth||0)-rect.right)),bottom:Math.max(0,Math.round((ROOT.innerHeight||0)-rect.bottom))};resize=null;save();};handle.onpointerup=finish;handle.onpointercancel=finish;});}
  function bindAdaptiveWindow(el){if(!DOC.getElementById(`${ID}-adaptive-style`))DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-adaptive-style">#${ID}{container-type:size}#${ID}.immersive{overflow:hidden!important}#${ID}.immersive .body{min-height:0!important;overflow:hidden!important}#${ID} .resize-handle{touch-action:none!important}#${ID} .resize-handle.n,#${ID} .resize-handle.s{height:16px}#${ID} .resize-handle.e,#${ID} .resize-handle.w{width:16px}#${ID} .resize-handle.ne,#${ID} .resize-handle.se,#${ID} .resize-handle.sw,#${ID} .resize-handle.nw{width:26px;height:26px}@media(max-width:480px),(max-width:1024px) and (hover:none) and (pointer:coarse){#${ID}{max-width:calc(100vw - 12px)!important;max-height:calc(var(--selene-stable-vh,100vh) - 12px)!important;min-width:220px!important;min-height:190px!important}#${ID}.immersive{width:calc(100vw - 28px)!important;height:calc(var(--selene-stable-vh,100vh) - 28px)!important;max-height:calc(var(--selene-stable-vh,100vh) - 12px)!important}#${ID}.immersive .body{height:calc(100% - 45px)!important}}</style>`);refreshStableMobileViewport(el);
    const viewport=()=>({left:Number(ROOT.visualViewport?.offsetLeft)||0,top:Number(ROOT.visualViewport?.offsetTop)||0,width:ROOT.visualViewport?.width||ROOT.innerWidth||390,height:ROOT.visualViewport?.height||ROOT.innerHeight||700});
    const place=(left,top,width,height,resize=false)=>{
      const view=viewport(),w=resize?Math.max(220,Math.min(view.width-12,width)):width,h=resize?Math.max(190,Math.min(view.height-12,height)):height;
      const x=Math.max(view.left+6,Math.min(Math.max(view.left+6,view.left+view.width-w-6),left)),y=Math.max(view.top+6,Math.min(Math.max(view.top+6,view.top+view.height-h-6),top));
      el.style.setProperty('left',`${x}px`,'important');el.style.setProperty('top',`${y}px`,'important');el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');
      if(resize){el.style.setProperty('width',`${w}px`,'important');el.style.setProperty('height',`${h}px`,'important');}
    };
    const persist=(resized=false)=>{
      const rect=el.getBoundingClientRect(),view=viewport();
      if(resized)settings.windowSize={width:Math.round(rect.width),height:Math.round(rect.height)};
      settings.position={right:Math.max(0,Math.round((ROOT.innerWidth||view.left+view.width)-rect.right)),bottom:Math.max(0,Math.round((ROOT.innerHeight||view.top+view.height)-rect.bottom))};
      if(isMobile())settings.mobilePosition={left:Math.round(rect.left),top:Math.round((rect.top-view.top)/view.height*100)};
      save();
    };
    const head=el.querySelector('.selene-player-head');let drag=null;
    head.onpointerdown=e=>{
      if(drag||settings.windowPinned||e.target.closest('button,.lyrics-tools')||(e.pointerType==='mouse'&&e.button!==0))return;
      const rect=el.getBoundingClientRect();
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,view:viewport(),dx:0,dy:0,moved:false};
      // Freeze the starting anchor before changing rendering or applying a transform.
      place(rect.left,rect.top,rect.width,rect.height);head.setPointerCapture?.(e.pointerId);e.preventDefault();
    };
    head.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const view=drag.view,dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<3)return;drag.moved=true;
      const left=Math.max(view.left+6,Math.min(Math.max(view.left+6,view.left+view.width-drag.width-6),drag.left+dx)),top=Math.max(view.top+6,Math.min(Math.max(view.top+6,view.top+view.height-drag.height-6),drag.top+dy));
      drag.dx=left-drag.left;drag.dy=top-drag.top;el.style.setProperty('transform',`translate3d(${drag.dx}px,${drag.dy}px,0)`,'important');e.preventDefault();
    };
    const endDrag=e=>{
      if(!drag||e?.pointerId!==undefined&&e.pointerId!==drag.id)return;
      const state=drag;drag=null;
      // Commit the painted position while transitions remain disabled. Never resize on drag.
      place(state.left+state.dx,state.top+state.dy,state.width,state.height);el.style.removeProperty('transform');
      try{head.releasePointerCapture?.(state.id);}catch{}if(state.moved)persist();
    };
    head.onpointerup=endDrag;head.onpointercancel=endDrag;head.onlostpointercapture=endDrag;
    let resize=null;
    el.querySelectorAll('.resize-handle').forEach(handle=>{
      handle.onpointerdown=e=>{if(resize||settings.windowPinned||(e.pointerType==='mouse'&&e.button!==0))return;const rect=el.getBoundingClientRect();resize={id:e.pointerId,dir:handle.dataset.r,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height};handle.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopPropagation();};
      handle.onpointermove=e=>{
        if(!resize||e.pointerId!==resize.id)return;
        const dx=e.clientX-resize.x,dy=e.clientY-resize.y,west=resize.dir.includes('w'),north=resize.dir.includes('n'),east=resize.dir.includes('e'),south=resize.dir.includes('s'),view=viewport();
        const width=Math.max(220,Math.min(view.width-12,resize.width+(east?dx:west?-dx:0))),height=Math.max(190,Math.min(view.height-12,resize.height+(south?dy:north?-dy:0)));
        place(west?resize.left+resize.width-width:resize.left,north?resize.top+resize.height-height:resize.top,width,height,true);e.preventDefault();e.stopPropagation();
      };
      const endResize=e=>{if(!resize||e?.pointerId!==undefined&&e.pointerId!==resize.id)return;const state=resize;resize=null;try{handle.releasePointerCapture?.(state.id);}catch{}persist(true);};
      handle.onpointerup=endResize;handle.onpointercancel=endResize;handle.onlostpointercapture=endResize;
    });
  }
  function syncFloatingPanelThemes(){
    const player=DOC.getElementById(ID);if(!player)return;
    // Keep the popover palette in sync with the current player skin.
    const style=ROOT.getComputedStyle(player),read=(name,fallback)=>style.getPropertyValue(name).trim()||fallback;
    const text=read('--smp-text','#f5f4f7'),light=(colorLuminance(text)??1)<.45;
    const palette={
      '--picker-bg':read('--smp-settings-bg',light?'#fafbfdf5':'#1b1d27f5'),
      '--picker-text':text,'--picker-muted':read('--smp-muted',light?'#626573':'#b9bac5'),
      '--picker-line':read('--smp-control-border',light?'#00000020':'#ffffff26'),
      '--picker-accent':read('--smp-switch',light?'#367b6d':'#a8d9ce'),
      '--picker-control':read('--smp-control-bg',light?'#00000008':'#ffffff0d'),
      '--picker-cover':['albumglass','orbit','moonlight','velvet','magazine'].includes(settings.skin)?read('--album-cover','none'):'none'
    };
    for(const suffix of ['source-float','skin-float','lyrics-float','video','bilibili-search']){
      const panel=DOC.getElementById(`${ID}-${suffix}`);if(!panel)continue;
      for(const [name,value] of Object.entries(palette))panel.style.setProperty(name,value);
      panel.dataset.tone=light?'light':'dark';panel.style.colorScheme=light?'light':'dark';
    }
  }
  function placeFloatingPanel(panel,button,width=300){
    const rect=button.getBoundingClientRect(),view=ROOT.visualViewport,left=Number(view?.offsetLeft)||0,top=Number(view?.offsetTop)||0,vw=view?.width||ROOT.innerWidth||390,vh=view?.height||ROOT.innerHeight||700,w=Math.min(width,vw-16);
    const below=Math.max(0,top+vh-rect.bottom-16),above=Math.max(0,rect.top-top-16),down=below>=Math.min(260,above),room=down?below:above;
    panel.style.width=`${w}px`;panel.style.maxHeight=`${Math.max(30,room)}px`;panel.style.left=`${Math.max(left+8,Math.min(left+vw-w-8,rect.right-w))}px`;
    panel.style.top=`${Math.max(top+8,down?rect.bottom+8:rect.top-panel.offsetHeight-8)}px`;
  }
  function playbackSourceOptions(song){
    if(!song||song.source==='direct'||isVideoEntry(song))return [];
    return [
      {id:'auto',label:'自动回退',available:true},
      ...GD_SOURCES.map(id=>({id,label:GD_SOURCE_LABELS[id],available:true})),
      ...(settings.lxMusicEnabled?[{id:'lx-tencent',label:lxSourceLabel(),available:true}]:[]),
    ];
  }
  function selectPlaybackSource(song,source){
    playbackSources.set(song,source);emitPlaybackOptionsState();
    if(!source.startsWith('lx-')){
      // Explicit retry discards stale URL responses, preserving searches and the shared quota.
      for(const key of gdResponses.keys()){const url=new URL(key);if(url.searchParams.get('types')==='url'&&(source==='auto'||url.searchParams.get('source')===source))gdResponses.delete(key);}
      if(!['direct','tencent','kugou'].includes(song.source))song.audio='';
    }
    return play(song);
  }
  function selectS01SQuality(song,quality){
    settings.s01sQuality=quality;save();
    return selectPlaybackSource(song,'lx-tencent');
  }
  function bindPlaybackSources(el){
    const controls=el.querySelector('.controls');
    controls.insertAdjacentHTML('afterbegin',`<button type="button" data-c="source" title="切换当前歌曲播放源" aria-label="切换当前歌曲播放源" aria-haspopup="dialog" aria-expanded="false" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/></svg></button>`);
    const button=controls.querySelector('[data-c=source]'),panel=DOC.createElement('section');
    panel.id=`${ID}-source-float`;panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','切换播放源');DOC.body.append(panel);
    const close=()=>{panel.hidden=true;button.setAttribute('aria-expanded','false');};
    bindReliableTap(button,()=>{
      if(!panel.hidden){close();return;}if(!current)return;
      syncFloatingPanelThemes();
      const choice=playbackSourceChoice(current);
      const lxOptions=settings.lxMusicEnabled?['tencent'].map(platform=>[`lx-${platform}`,lxSourceLabel(platform)]):[];
      const options=playbackSourceOptions(current).map(({id,label})=>[id,label]);
      panel.innerHTML=`<div class="source-heading"><b>播放源</b><button type="button" data-source-close aria-label="关闭播放源选择">×</button></div><small>当前：${esc(playbackLabel(current))} · 仅本曲生效</small><div class="source-options">${options.map(([source,label])=>`<button type="button" data-playback-source="${source}" aria-pressed="${choice===source}">${esc(label)}</button>`).join('')}</div><small class="source-hint">离线缓存、手动音源优先${lxOptions.length?' · S01S · QQ 音乐':''}</small>`;
      panel.querySelector('[data-source-close]').onclick=close;
      if(settings.lxMusicEnabled){
        const qualityPanel=DOC.createElement('div');qualityPanel.className='source-options';qualityPanel.setAttribute('role','group');qualityPanel.setAttribute('aria-label','S01S 音质');
        qualityPanel.innerHTML=Object.entries(S01S_QUALITIES).map(([quality,info])=>`<button type="button" data-s01s-quality="${quality}" aria-pressed="${s01sQuality()===quality}">${esc(info.label)}</button>`).join('');
        const heading=DOC.createElement('small');heading.textContent='S01S 音质 · 选择后立即播放并记住偏好';panel.querySelector('.source-hint').before(heading,qualityPanel);
        qualityPanel.querySelectorAll('[data-s01s-quality]').forEach(option=>bindReliableTap(option,()=>{
          const song=current;if(!song)return;close();void selectS01SQuality(song,option.dataset.s01sQuality);
        }));
      }
      panel.querySelectorAll('[data-playback-source]').forEach(option=>bindReliableTap(option,()=>{
        const song=current,source=option.dataset.playbackSource;if(!song)return;close();void selectPlaybackSource(song,source);
      }));
      panel.hidden=false;button.setAttribute('aria-expanded','true');placeFloatingPanel(panel,button,220);
    });
    const outside=e=>{if(!panel.contains(e.target)&&!button.contains(e.target))close();},escape=e=>{if(e.key==='Escape')close();},reposition=()=>{if(!panel.hidden)placeFloatingPanel(panel,button,220);};
    DOC.addEventListener('pointerdown',outside,true);DOC.addEventListener('keydown',escape);ROOT.addEventListener('resize',reposition);ROOT.visualViewport?.addEventListener('resize',reposition);ROOT.visualViewport?.addEventListener('scroll',reposition);
    sourceMenuCleanup=()=>{DOC.removeEventListener('pointerdown',outside,true);DOC.removeEventListener('keydown',escape);ROOT.removeEventListener('resize',reposition);ROOT.visualViewport?.removeEventListener('resize',reposition);ROOT.visualViewport?.removeEventListener('scroll',reposition);};
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-source-style">
      #${ID}:not(.mini) .controls [data-c=source]{grid-column:1!important;justify-self:center!important;display:flex!important;align-items:center!important;justify-content:center!important;width:32px!important;min-width:32px!important;height:32px!important;padding:0!important;border-radius:50%!important}
      #${ID}:not(.mini) .controls :is([data-c=source],[data-c=mode]){color:inherit!important;opacity:.72}
      #${ID} .controls [data-c=source]>svg{display:block!important;flex:none!important;width:17px!important;height:17px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
      /* The loop paths fill more of their view box than the source arrows. */
      #${ID} .controls button[data-c=mode]:before{width:15px;height:15px}
      #${ID}.immersive .controls [data-c=source]:before{display:none!important}
      #${ID}-source-float{position:fixed;z-index:2147483647;box-sizing:border-box;padding:12px!important;border:1px solid var(--picker-line,#ffffff26);border-radius:16px;background:var(--picker-bg,#20212afa);color:var(--picker-text,#f5f4f7);box-shadow:0 12px 36px #0005;font:12px/1.4 system-ui!important;overflow:auto;overscroll-behavior:contain}
      #${ID}-source-float[hidden]{display:none!important}#${ID}-source-float>.source-heading{display:flex!important;align-items:center;justify-content:space-between;margin:0 0 5px!important;padding:0!important;height:auto!important;background:none!important}
      #${ID}-source-float b{font:600 12px/1.4 system-ui!important}#${ID}-source-float small{display:block;margin:0 0 10px;font:10px/1.5 system-ui!important;color:var(--picker-muted,#b9bac8)}
      #${ID}-source-float>.source-options{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}
      #${ID}-source-float button{min-width:0!important;min-height:32px!important;padding:6px 8px!important;border:1px solid var(--picker-line,#ffffff26);border-radius:9px;background:var(--picker-control,#ffffff0d);color:inherit;font:11px/1.4 system-ui!important;cursor:pointer}
      #${ID}-source-float [aria-pressed=true]{border-color:var(--picker-accent,#a8d9ce);background:color-mix(in srgb,var(--picker-accent,#a8d9ce) 14%,transparent)}#${ID}-source-float [data-source-close]{width:24px!important;height:24px!important;min-height:24px!important;padding:0!important;border:0;background:transparent;font-size:18px!important}
      #${ID}-source-float .source-hint{margin:0!important;font-size:9px!important}
    </style>`);
  }
  function updateQuickLyricsButton(el=DOC.getElementById(ID)){
    const button=el?.querySelector('.desktop-lyric-toggle');if(!button)return;
    button.classList.toggle('active',settings.floatingLyrics);button.textContent='词';button.title='歌词设置';
  }
  function bindQuickLyrics(el){
    const button=el.querySelector('.desktop-lyric-toggle');if(!button)return;
    const lock=el.querySelector('.quick-lyrics-lock');bindReliableTap(lock,()=>{settings.lyricsLocked=!settings.lyricsLocked;updateLyricsLock();save();});
    DOC.getElementById(`${ID}-lyrics-float`)?.remove();
    const menu=DOC.createElement('section');menu.id=`${ID}-lyrics-float`;menu.hidden=true;menu.setAttribute('role','dialog');menu.setAttribute('aria-label','歌词设置');
    menu.innerHTML=`<div class="lyrics-heading"><b>歌词设置</b><button type="button" data-lyrics-close aria-label="关闭歌词设置">×</button></div>
      <div class="lyrics-preview"><span>音乐响起，让歌词陪着你</span><small>悬浮歌词外观预览</small></div>
      <label class="lyric-option"><span>悬浮歌词</span><input name="floatingLyrics" type="checkbox"></label>
      <label class="lyric-option"><span>锁定歌词位置</span><input name="lyricsLocked" type="checkbox"></label>
      <div class="lyric-fonts">
        <label><span>桌面字号 <output data-for="desktopLyricFontSize"></output></span><input type="range" name="desktopLyricFontSize" min="12" max="68"></label>
        <label><span>手机字号 <output data-for="mobileLyricFontSize"></output></span><input type="range" name="mobileLyricFontSize" min="10" max="42"></label>
      </div>
      <label class="lyric-option"><span>渐变文字</span><input name="lyricGradient" type="checkbox"></label>
      <label class="lyric-option"><span>实时变色</span><input name="lyricLiveColor" type="checkbox"></label>
      <div class="lyric-colors"><label><span>歌词主色</span><input name="lyricColor" type="color"></label><label><span>渐变副色</span><input name="lyricGradientColor" type="color"></label></div>
      <button type="button" data-lyrics-reset>重置位置与字号</button>`;
    DOC.body.appendChild(menu);
    const close=()=>{menu.hidden=true;button.setAttribute('aria-expanded','false');};
    const preview=()=>{
      for(const name of ['desktopLyricFontSize','mobileLyricFontSize'])menu.querySelector(`[data-for="${name}"]`).textContent=`${settings[name]} px`;
      const text=menu.querySelector('.lyrics-preview span');text.style.color=settings.lyricColor;
      const end=settings.lyricGradient?settings.lyricGradientColor:settings.lyricColor;
      const gradient=`linear-gradient(90deg,${settings.lyricColor},${end})`;
      text.style.backgroundImage=settings.lyricLiveColor?`linear-gradient(90deg,transparent 56%,#a2a2ad 56%),${gradient}`:settings.lyricGradient?gradient:'';
      text.classList.toggle('gradient',!!(settings.lyricGradient||settings.lyricLiveColor));menu.querySelector('[name=lyricGradientColor]').disabled=!settings.lyricGradient;
    };
    const refresh=()=>{
      syncFloatingPanelThemes();
      menu.querySelectorAll('input[name]').forEach(input=>{if(input.type==='checkbox')input.checked=!!settings[input.name];else input.value=settings[input.name];});preview();
    };
    const place=()=>placeFloatingPanel(menu,button);
    const apply=event=>{
      const input=event.target;if(!input.matches('input[name]'))return;
      settings[input.name]=input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value;
      preview();updateLyricsLock();renderDesktopLyrics(currentLyricWords);updateQuickLyricsButton(el);
    };
    menu.oninput=apply;menu.onchange=event=>{apply(event);save();};
    menu.querySelector('[data-lyrics-close]').onclick=close;
    menu.querySelector('[data-lyrics-reset]').onclick=()=>{
      settings.desktopPosition={...defaults.desktopPosition};settings.mobileLyricsPosition={...defaults.mobileLyricsPosition};settings.desktopLyricFontSize=defaults.desktopLyricFontSize;settings.mobileLyricFontSize=defaults.mobileLyricFontSize;
      refresh();renderDesktopLyrics(currentLyricWords);save();
    };
    button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',menu.id);button.setAttribute('aria-expanded','false');
    bindReliableTap(button,()=>{
      if(!menu.hidden){close();return;}
      closeSkinMenu(el);
      refresh();menu.classList.remove('hidden');menu.hidden=false;button.setAttribute('aria-expanded','true');place();
    });
    const outside=event=>{if(!menu.hidden&&!menu.contains(event.target)&&!button.contains(event.target))close();};
    const escape=event=>{if(event.key==='Escape'&&!menu.hidden){close();button.focus({preventScroll:true});}};
    const reposition=()=>{if(!menu.hidden)place();};
    DOC.addEventListener('pointerdown',outside,true);DOC.addEventListener('keydown',escape);ROOT.addEventListener('resize',reposition);ROOT.visualViewport?.addEventListener('resize',reposition);ROOT.visualViewport?.addEventListener('scroll',reposition);
    lyricMenuCleanup=()=>{DOC.removeEventListener('pointerdown',outside,true);DOC.removeEventListener('keydown',escape);ROOT.removeEventListener('resize',reposition);ROOT.visualViewport?.removeEventListener('resize',reposition);ROOT.visualViewport?.removeEventListener('scroll',reposition);};
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-lyrics-settings-style">
      #${ID}-lyrics-float{position:fixed!important;z-index:2147483647!important;box-sizing:border-box!important;--picker-bg:#1b1d27f5;--picker-text:#f5f4f7;--picker-muted:#a8abbc;--picker-line:#ffffff19;--picker-accent:#a8d9ce;margin:0!important;padding:16px!important;border:1px solid var(--picker-line)!important;border-radius:22px!important;background:var(--picker-bg)!important;color:var(--picker-text)!important;font:13px/1.5 system-ui!important;box-shadow:0 20px 60px #0006!important;backdrop-filter:blur(28px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;color-scheme:dark}
      #${ID}-lyrics-float[data-tone=light]{color-scheme:light}
      #${ID}-lyrics-float[hidden]{display:none!important}
      #${ID}-lyrics-float *{box-sizing:border-box}
      #${ID}-lyrics-float .lyrics-heading,#${ID}-lyrics-float .lyric-option{display:flex;align-items:center;justify-content:space-between;gap:12px}
      #${ID}-lyrics-float .lyrics-heading{margin-bottom:12px;font-size:15px}
      #${ID}-lyrics-float button{appearance:none!important;border:1px solid var(--picker-line)!important;border-radius:12px!important;background:transparent!important;color:var(--picker-text)!important;font:12px/1.5 system-ui!important;min-height:32px!important;padding:6px 12px!important;cursor:pointer}
      #${ID}-lyrics-float .lyrics-heading button{width:28px!important;min-height:28px!important;padding:0!important;border:0!important;font-size:20px!important}
      #${ID}-lyrics-float .lyrics-preview{padding:16px 10px;border:1px solid var(--picker-line);border-radius:14px;text-align:center;margin-bottom:10px}
      #${ID}-lyrics-float .lyrics-preview span{display:block;font:600 15px/1.6 system-ui}
      #${ID}-lyrics-float .lyrics-preview span.gradient{background-clip:text;-webkit-background-clip:text;color:transparent!important}
      #${ID}-lyrics-float .lyrics-preview small{display:block;font-size:10px;color:var(--picker-muted);margin-top:5px}
      #${ID}-lyrics-float .lyric-option{padding:10px 0;border-bottom:1px solid var(--picker-line);font:12px/1.6 system-ui}
      #${ID}-lyrics-float input[type=checkbox]{appearance:none!important;-webkit-appearance:none!important;flex:0 0 32px;position:relative;width:32px!important;min-width:32px!important;height:20px!important;margin:0!important;padding:0!important;border:0!important;border-radius:99px!important;background:color-mix(in srgb,var(--picker-text) 20%,transparent)!important;background-image:none!important;box-shadow:none!important;cursor:pointer}
      #${ID}-lyrics-float input[type=checkbox]::before{content:''!important;position:absolute;top:3px;left:3px;width:14px;height:14px;border:0;border-radius:50%;background:#fff!important;background-image:none!important;mask:none!important;-webkit-mask:none!important;box-shadow:none!important;transform:none!important;transition:left .12s}
      #${ID}-lyrics-float input[type=checkbox]::after{content:none!important}
      #${ID}-lyrics-float input[type=checkbox]:checked{background:var(--picker-accent)!important;background-image:none!important;mask:none!important;-webkit-mask:none!important}
      #${ID}-lyrics-float input[type=checkbox]:checked::before{left:15px}
      #${ID}-lyrics-float .lyric-fonts{display:grid;gap:12px;padding:14px 0 5px}
      #${ID}-lyrics-float .lyric-fonts label{display:grid;gap:8px;font:12px/1.5 system-ui}
      #${ID}-lyrics-float .lyric-fonts span{display:flex;justify-content:space-between}
      #${ID}-lyrics-float output{color:var(--picker-muted);font-variant-numeric:tabular-nums}
      #${ID}-lyrics-float input[type=range]{width:100%;min-width:0;height:14px;margin:0;padding:0;border:0;background:transparent;accent-color:var(--picker-accent)}
      #${ID}-lyrics-float .lyric-colors{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:14px 0}
      #${ID}-lyrics-float .lyric-colors label{display:flex;align-items:center;justify-content:space-between;gap:5px;font:11px/1.5 system-ui}
      #${ID}-lyrics-float input[type=color]{appearance:none;width:36px!important;min-width:36px!important;height:28px!important;padding:3px!important;border:1px solid var(--picker-line)!important;border-radius:8px!important;background:transparent!important}
      #${ID}-lyrics-float input:disabled{opacity:.35}#${ID}-lyrics-float [data-lyrics-reset]{width:100%}
    </style>`);updateQuickLyricsButton(el);
  }
  function applyCustomScales(el=DOC.getElementById(ID)){if(!el)return;for(const key of ['buttonScale','textScale','coverScale','listScale']){const value=Math.max(.6,Math.min(1.6,Number(settings[key])||1));settings[key]=value;el.style.setProperty(`--${key.replace('Scale','-scale').replace(/[A-Z]/g,m=>`-${m.toLowerCase()}`)}`,String(value));}}
  function bindScaleSettings(el){const gear=el.querySelector('.gear'),open=gear.onclick,labels={buttonScale:'按钮大小',textScale:'文字大小',coverScale:'封面大小',listScale:'歌曲列表规格',miniScale:'悬浮窗大小'};gear.onclick=e=>{open?.call(gear,e);const panel=el.querySelector('.settings-panel'),grid=panel?.querySelector('.set-grid');if(!grid)return;let card=grid.querySelector('.custom-scales');if(!card){card=DOC.createElement('div');card.className='set-card custom-scales';card.innerHTML=`<b>独立尺寸调整</b>${Object.entries(labels).map(([key,label])=>`<div class="scale-row" data-scale="${key}"><span>${label}</span><button type="button" data-step="-.1">−</button><output></output><button type="button" data-step=".1">＋</button></div>`).join('')}<button type="button" data-scale-reset>恢复默认</button>`;grid.appendChild(card);card.onclick=event=>{const reset=event.target.closest('[data-scale-reset]'),row=event.target.closest('[data-scale]'),step=Number(event.target.closest('[data-step]')?.dataset.step);if(reset){for(const key of Object.keys(labels))settings[key]=1;}else if(row&&step){const key=row.dataset.scale;settings[key]=Math.round(Math.max(.6,Math.min(1.6,(Number(settings[key])||1)+step))*10)/10;}else return;applyCustomScales(el);update();save();};}const update=()=>card.querySelectorAll('[data-scale]').forEach(row=>{row.querySelector('output').textContent=`${Math.round((Number(settings[row.dataset.scale])||1)*100)}%`;});update();};}
  function bindUiPresetOnly(el){el.classList.remove('ui-size-s','ui-size-m','ui-size-l');el.classList.add(`ui-size-${['s','m','l'].includes(settings.playerSize)?settings.playerSize:'m'}`);}
  function bindWindowResetSetting(el){
    const gear=el.querySelector('.gear'),open=gear.onclick;
    gear.onclick=e=>{
      open?.call(gear,e);
      const grid=el.querySelector('.settings-panel .set-grid');
      if(!grid||grid.querySelector('.window-settings-card'))return;
      const card=DOC.createElement('section');
      card.className='set-card window-settings-card';
      card.setAttribute('aria-labelledby',`${ID}-window-settings-heading`);
      card.innerHTML=`
        <h4 id="${ID}-window-settings-heading">播放器窗口</h4>
        <label class="window-settings-field">悬浮窗外形
          <select name="miniShape"><option value="round">圆形</option><option value="square">方形</option><option value="selene">Selene</option></select>
        </label>
        <div class="window-settings-field">
          <label class="window-settings-toggle"><span>悬浮窗吸附</span><input type="checkbox" name="miniSnap" aria-describedby="${ID}-window-snap-note"></label>
          <small class="window-settings-note" id="${ID}-window-snap-note">松手后自动吸附到顶部工具栏上沿、聊天输入框上方或左右屏幕边缘。</small>
          <small class="window-settings-note">单击播放或暂停，双击展开播放器。</small>
        </div>
        <div class="window-settings-actions">
          <button type="button" data-window-mini>缩成悬浮窗</button>
          <button type="button" data-window-default>恢复默认尺寸</button>
        </div>`;
      grid.appendChild(card);
      const shape=card.querySelector('[name=miniShape]'),snap=card.querySelector('[name=miniSnap]');
      shape.value=playerMiniShape();snap.checked=!!settings.miniSnap;
      snap.onchange=event=>{event.stopPropagation();settings.miniSnap=snap.checked;save();};
      shape.onchange=event=>{event.stopPropagation();settings.miniShape=shape.value;el.dataset.miniShape=shape.value;save();};
      card.querySelector('[data-window-mini]').onclick=()=>el.dispatchEvent(new ROOT.Event('selene:mini'));
      card.querySelector('[data-window-default]').onclick=()=>{
        const vw=ROOT.visualViewport?.width||ROOT.innerWidth||390,vh=ROOT.visualViewport?.height||ROOT.innerHeight||700;
        const width=Math.min(365,vw-12),height=Math.min(600,vh-12),rect=el.getBoundingClientRect();
        const left=Math.max(6,Math.min(vw-width-6,rect.left)),top=Math.max(6,Math.min(vh-height-6,rect.top));
        for(const [key,value] of Object.entries({left,top,width,height}))el.style.setProperty(key,`${value}px`,'important');
        el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');
        settings.windowSize={width,height};save();toast('success','已恢复播放器默认尺寸');
      };
    };
  }
  function closeSkinMenu(el){
    el.querySelector(`#${ID}-skin-float`)?.classList.add('hidden');
    el.querySelector('.skin')?.setAttribute('aria-expanded','false');
  }
  function bindFloatingSkinMenu(el){
    const button=el.querySelector('.skin');
    const skins=[['albumglass','专辑玻璃','默认 · 随封面变色'],['magazine','暗夜杂志','香槟衬线 · 电影封面'],['velvet','绯夜','日间 / 夜间 · 独立播放页'],['winter','吉伊卡哇 · 冬日手账','暖纸 · 贴纸 · 手账书签'],['orbit','流光唱片','圆形唱片 · 动态流光'],['moonlight','月晕唱片','旋转封面 · 细粒律动'],['film','胶片','复古暖调'],['red','中国红','绛红与鎏金'],['white','简约白','干净明亮'],['black','简约黑','安静深邃'],['blue','深海蓝','清透海蓝'],['cream','INS 奶油','柔和暖色'],['green','森系绿','自然清新']];
    DOC.getElementById(`${ID}-skin-float`)?.remove();
    const menu=DOC.createElement('div');menu.id=`${ID}-skin-float`;menu.className='hidden';menu.setAttribute('role','dialog');menu.setAttribute('aria-label','选择播放器外观');
    menu.innerHTML='<div class="selene-skin-heading">选择外观</div><label class="selene-velvet-appearance">绯夜模式 <select aria-label="绯夜模式"><option value="auto">跟随系统</option><option value="day">日间</option><option value="night">夜间</option></select></label><div class="selene-skin-options">'+skins.map(([key,label,note])=>`<button type="button" data-skin="${key}" aria-pressed="false"><i class="selene-skin-swatch" aria-hidden="true"></i><span>${label}</span><small>${note}</small><i class="selene-skin-check" aria-hidden="true">✓</i></button>`).join('')+'</div>';
    el.appendChild(menu);
    const options=menu.querySelector('.selene-skin-options');
    const toneRow=menu.querySelector('.selene-velvet-appearance'),toneChoice=toneRow.querySelector('select');
    toneChoice.onchange=()=>{settings.velvetAppearance=toneChoice.value;refreshVelvetAppearance();save();};
    const close=()=>closeSkinMenu(el);
    const refresh=()=>{
      syncFloatingPanelThemes();
      toneRow.hidden=settings.skin!=='velvet';
      toneChoice.value=['day','night'].includes(settings.velvetAppearance)?settings.velvetAppearance:'auto';
      menu.style.setProperty('--skin-preview-cover',el.style.getPropertyValue('--album-cover')||'none');
      menu.querySelectorAll('[data-skin]').forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.skin===(settings.skin||'albumglass'))));
    };
    menu.onclick=event=>{const choice=event.target.closest('[data-skin]');if(!choice)return;settings.skin=choice.dataset.skin;applySkin(el);refresh();close();button.focus({preventScroll:true});save();};
    button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',menu.id);
    bindReliableTap(button,()=>{
      if(!menu.classList.contains('hidden')){close();return;}
      const lyrics=DOC.getElementById(`${ID}-lyrics-float`);
      if(lyrics)lyrics.hidden=true;
      el.querySelector('.desktop-lyric-toggle')?.setAttribute('aria-expanded','false');
      const settingsPanel=el.querySelector('.settings-panel');
      if(settingsPanel)settingsPanel.style.display='none';
      refresh();menu.classList.remove('hidden');options.scrollTop=0;button.setAttribute('aria-expanded','true');
    });
    const outside=event=>{if(!menu.classList.contains('hidden')&&!menu.contains(event.target)&&!button.contains(event.target))close();};
    const escape=event=>{if(event.key==='Escape'&&!menu.classList.contains('hidden')){close();button.focus({preventScroll:true});}};
    DOC.addEventListener('pointerdown',outside,true);DOC.addEventListener('keydown',escape);
    skinMenuCleanup=()=>{DOC.removeEventListener('pointerdown',outside,true);DOC.removeEventListener('keydown',escape);};
    DOC.head.insertAdjacentHTML('beforeend',`<style id="${ID}-skin-cards-style">
      #${ID}-skin-float{position:absolute!important;z-index:25!important;inset:49px 6px 6px auto!important;width:min(288px,calc(100% - 12px))!important;box-sizing:border-box!important;display:flex!important;flex-direction:column;overflow:hidden!important;margin:0!important;padding:0!important;border:1px solid var(--picker-line)!important;border-radius:14px!important;background:var(--picker-bg)!important;color:var(--picker-text)!important;box-shadow:0 12px 32px #0005!important;--picker-bg:#1b1d27f5;--picker-text:#f5f4f7;--picker-muted:#a8abbc;--picker-line:#ffffff19;--picker-accent:#a8d9ce}
      #${ID}.touch-layout>#${ID}-skin-float{width:calc(100% - 12px)!important}
      :is(#${ID}-skin-float,#${ID}-lyrics-float,#${ID}-source-float){isolation:isolate}
      :is(#${ID}-skin-float,#${ID}-lyrics-float,#${ID}-source-float)::before{content:'';position:absolute;z-index:-1;inset:0;border-radius:inherit;background-image:var(--picker-cover,none);background-size:cover;background-position:center;filter:blur(24px) saturate(.8);opacity:.22;pointer-events:none}
      :is(#${ID}-skin-float,#${ID}-lyrics-float,#${ID}-source-float) button:focus-visible{outline:2px solid var(--picker-accent);outline-offset:2px}
      #${ID}-skin-float.hidden{display:none!important}
      #${ID}-skin-float .selene-skin-heading{flex:none;padding:10px 12px 6px;font:600 13px/1.5 system-ui!important;color:var(--picker-text)!important}
      #${ID}-skin-float .selene-skin-options{display:grid;flex:1 1 0;min-height:0;align-content:start;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:4px 10px 10px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;touch-action:pan-y}
      #${ID}-skin-float .selene-skin-options>button{position:relative;display:flex!important;flex-direction:column;align-items:stretch;gap:4px;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:90px!important;max-height:none!important;margin:0!important;padding:8px!important;border:1px solid var(--picker-line)!important;border-radius:12px!important;background:transparent!important;color:var(--picker-text)!important;text-align:left!important;box-shadow:none!important;transform:none!important;cursor:pointer}
      #${ID}-skin-float .selene-skin-options>button:hover{background:color-mix(in srgb,var(--picker-text) 5%,transparent)!important;border-color:var(--picker-accent)!important}
      #${ID}-skin-float .selene-skin-options>[aria-pressed=true]{border-color:var(--picker-accent)!important;background:color-mix(in srgb,var(--picker-accent) 12%,transparent)!important}
      #${ID}-skin-float .selene-skin-options>button>span{font:600 11px/1.4 system-ui!important;color:var(--picker-text)!important}
      #${ID}-skin-float .selene-skin-options>button>small{font:9px/1.4 system-ui!important;color:var(--picker-muted)!important;white-space:normal}
      #${ID}-skin-float .selene-skin-swatch{display:block;position:relative;overflow:hidden;height:36px;flex:0 0 36px;width:100%;border-radius:8px;background:linear-gradient(120deg,#363846,#171b23)}
      #${ID}-skin-float .selene-skin-swatch:after{content:'';position:absolute;inset:8px 36% 8px 8px;border-radius:4px;border-top:3px solid #ffffff82;border-bottom:2px solid #ffffff33}
      #${ID}-skin-float [data-skin=albumglass] .selene-skin-swatch{background-image:linear-gradient(120deg,#527a8d66,#172133aa),var(--skin-preview-cover);background-position:center;background-size:cover;background-color:#4d6972}
      #${ID}-skin-float [data-skin=orbit] .selene-skin-swatch{background:repeating-radial-gradient(circle at 50% 50%,#f5947955 0 1px,transparent 1px 4px),linear-gradient(120deg,#932f2b,#391525)}
      #${ID}-skin-float [data-skin=orbit] .selene-skin-swatch:after{inset:7px auto 7px calc(50% - 11px);width:22px;border:0;border-radius:50%;background:#f2a48d;box-shadow:0 0 10px #ffad8e}
      #${ID}-skin-float [data-skin=moonlight] .selene-skin-swatch{background:linear-gradient(145deg,#795650,#3c2a29)}
      #${ID}-skin-float [data-skin=moonlight] .selene-skin-swatch:after{inset:8px auto auto calc(50% - 10px);width:20px;height:20px;border:0;
        border-radius:50%;background:var(--skin-preview-cover) center/cover,#b17d72;outline:2px dotted #efd6c9;outline-offset:2px}
      #${ID}-skin-float [data-skin=magazine] .selene-skin-swatch{background:linear-gradient(135deg,#687975,#23312c 52%,#111715)}
      #${ID}-skin-float .selene-velvet-appearance:not([hidden]){display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px;padding:6px 9px;border-radius:9px;background:var(--picker-control);font-size:12px}
      #${ID}-skin-float .selene-velvet-appearance select{max-width:66%;color:var(--picker-text);background:var(--picker-bg);border:1px solid var(--picker-line);border-radius:6px;padding:3px 5px}
      #${ID}-skin-float [data-skin=winter] .selene-skin-swatch{background:repeating-linear-gradient(0deg,transparent 0 7px,#b28c531b 7px 8px),linear-gradient(115deg,#faedc9,#e5eaf0)}
      #${ID}-skin-float [data-skin=winter] .selene-skin-swatch:after{border-color:#8d5e3d7a}
      #${ID}-skin-float [data-skin=velvet] .selene-skin-swatch{background:linear-gradient(145deg,#b05f78,#52253f 62%,#231629)}
      #${ID}-skin-float [data-skin=film] .selene-skin-swatch{background:linear-gradient(120deg,#705044,#292234)}
      #${ID}-skin-float [data-skin=red] .selene-skin-swatch{background:linear-gradient(120deg,#cf3048,#710d26)}
      #${ID}-skin-float [data-skin=white] .selene-skin-swatch{background:linear-gradient(120deg,#fff,#dfe4ee)}
      #${ID}-skin-float [data-skin=white] .selene-skin-swatch:after,#${ID}-skin-float [data-skin=cream] .selene-skin-swatch:after{border-color:#6c655b66}
      #${ID}-skin-float [data-skin=black] .selene-skin-swatch{background:linear-gradient(120deg,#33343d,#090a0e)}
      #${ID}-skin-float [data-skin=blue] .selene-skin-swatch{background:linear-gradient(120deg,#419ec2,#123c73)}
      #${ID}-skin-float [data-skin=cream] .selene-skin-swatch{background:linear-gradient(120deg,#fff4df,#d7b58b)}
      #${ID}-skin-float [data-skin=green] .selene-skin-swatch{background:linear-gradient(120deg,#91b391,#2c5f4f)}
      #${ID}-skin-float .selene-skin-check{position:absolute;right:9px;top:50px;display:none;font:700 11px/1 system-ui;color:var(--picker-accent)}
      #${ID}-skin-float [aria-pressed=true] .selene-skin-check{display:block}
    </style>`);
  }
  function seleneMiniArt(){
    const openPalm=`<path class="selene-mini-palm" fill="#fff0e8" stroke-width=".9" d="M-2.7 3.6C-4.1 2.8-5.3 1-5.4-.1c-.1-1.1 1-1.5 1.8-.7l1 .9-1-2.8c-.4-1.2 1-1.8 1.6-.7l1 1.8-.3-2.7c-.2-1.3 1.5-1.4 1.7-.1l.5 2.5.7-2.3c.3-1.1 1.8-.8 1.7.4l-.4 2.2 1.3-1.6c.8-.9 2.1-.1 1.5 1l-.9 2.5C4.8 2.7 3 4.5.6 4.6c-1.3.1-2.4-.3-3.3-1Z"/>
      <path fill="none" stroke="#e6afbc" stroke-width=".65" d="M-1 1.9q.8-.7 2-.4"/>`;
    return `<svg class="selene-mini-art" viewBox="0 0 52 58" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <g class="selene-mini-body" stroke="#694b78" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
      <g class="selene-mini-hanging" fill="none">
        <path stroke-width="6" d="M24 40C15 34 7 24 7 6"/>
        <path stroke="#ad91de" stroke-width="3.8" d="M24 40C15 34 7 24 7 6"/>
      </g>
      <g class="selene-mini-head">
        <path fill="#dbc6fa" d="M31 3C17 2 8 11 8 24c0 10-1 15-5 19 3 4 8 3 12 1 3 5 9 6 14 2l13-2c4-2 7-7 7-13C53 17 45 4 31 3Z"/>
        <path fill="#bfa1e6" stroke="none" d="M10 32c5 5 14 8 23 7 7-1 12-4 15-9-1 10-5 15-15 16l-4-1c-5 4-11 4-14-2-4 3-9 3-11 0 3-2 5-6 6-11Z"/>
      </g>
      <g class="selene-mini-hanging" fill="#ffe4dd">
        <path class="selene-mini-leg" d="M24 47h5l-1 6c0 3-6 3-6 0Z"/>
        <path class="selene-mini-leg" d="M34 47h5l2 6c1 3-5 4-6 1Z"/>
      </g>
      <g class="selene-mini-standing">
        <path class="selene-mini-upright" fill="#ffe4dd" d="M24 49v4c0 3 5 3 5 0v-4m6 0 1 4c0 3 5 2 5-1l-1-4"/>
        <path fill="#ad91de" d="M25 38c-2 4-5 7-5 10 3 4 17 5 23 0-2-3-5-5-6-10Z"/>
        <path fill="none" stroke="#f7e8ff" d="M22 47c5 2 13 3 19 0"/>
      </g>
      <g class="selene-mini-sitting">
        <path fill="#ad91de" d="M25 37c-4 4-8 12-6 17 4 3 16 3 21-2 1-5-2-10-4-15Z"/>
        <path fill="#ffe4dd" d="M35 50c2-2 7-2 8 0 1 2-2 5-5 6h-7c-2 0-2-3 0-4Zm9 1c2-1 5 0 5 2 0 2-4 4-7 3 1-1 2-3 2-5Z"/>
      </g>
      <g class="selene-mini-head">
        <path fill="#fff0e8" d="M13 22c2-7 9-12 17-12 11 0 18 7 17 17-1 8-7 14-17 14-10 1-18-4-18-13 0-2 0-4 1-6Z"/>
        <path fill="#eadcff" d="M10 26c-2-9 2-17 10-21 10-5 25-1 29 9 2 4 2 8 0 12-3-6-7-10-13-12-1 4-5 8-10 9 1-2 2-4 2-6-4 5-10 8-18 9Z"/>
        <path fill="none" stroke="#fff4ff" stroke-width="1.6" d="M13 20c1-4 4-8 8-10m20-1 3 2"/>
        <path fill="#ffe9a3" stroke-width="1.05" d="M25 6c-4 0-7 3-7 6s3 6 6 6c2 0 4-1 5-2-6 0-8-5-4-10Z"/>
        <path fill="#ffd9ee" stroke-width=".8" d="M45 9c1-3 2-3 3 0 3 1 3 2 0 3-1 3-2 3-3 0-3-1-3-2 0-3Z"/>
        <g class="selene-mini-eyes" stroke="none">
          <ellipse cx="22.5" cy="29.4" rx="3.5" ry="4.6" fill="#59406f"/><ellipse cx="37" cy="28.8" rx="3.5" ry="4.6" fill="#59406f"/>
          <path fill="#a87dc7" d="M20 31a2.7 2.7 0 0 0 5 0 5 5 0 0 1-5 0Zm14.5-.6a2.7 2.7 0 0 0 5 0 5 5 0 0 1-5 0Z"/>
          <circle cx="21.7" cy="28" r="1.15" fill="#fff"/><circle cx="36.2" cy="27.4" r="1.15" fill="#fff"/>
        </g>
        <g fill="#f4a8bb" stroke="none"><ellipse cx="17.3" cy="34.7" rx="2.7" ry="1.35"/><ellipse cx="42" cy="34.1" rx="2.7" ry="1.35"/></g>
        <path fill="none" stroke="#9b5777" stroke-width="1.1" d="M27.7 34.3q1 1.5 2.3 0 1.3 1.5 2.4-.2"/>
      </g>
      <g class="selene-mini-sitting selene-mini-hands">
        <path fill="none" stroke="#876aa7" stroke-width="1.1" d="M24 42q-.4 3 2.3 4m12-4q.4 3-2.2 4"/>
        <path fill="#fff0e8" stroke-width="1.05" d="M24.5 45.3q1.1-1.3 3.8-.8c2 .4 2.2 2.1 1.1 3.1q-1.3 1.2-3.8.6c-1.6-.4-2.2-1.6-1.1-2.9Z"/>
        <path fill="#fff0e8" stroke-width="1.05" d="M38.2 45.3q-1.1-1.3-3.8-.8c-2 .4-2.2 2.1-1.1 3.1q1.3 1.2 3.8.6c1.6-.4 2.2-1.6 1.1-2.9Z"/>
      </g>
      <g class="selene-mini-hanging selene-mini-beat">
        <path fill="#ad91de" d="M36 40q4.8 1.8 7.7-1.9l3.8 2.9q-3.5 5.4-9.5 4.2Z"/>
        <g transform="translate(45.8 38.2) rotate(21) scale(.78)">${openPalm}</g>
      </g>
      <g class="selene-mini-hanging" stroke-width="1.05">
        <path fill="#fff0e8" d="M3.5 5.4C2.6 3.3 3.6 1.2 5.4 1.2q.9-.6 1.8 0c2.1-.3 3.6.9 3.5 2.9-.1 2.1-1.3 3.6-3.5 3.8-1.5.1-3-.8-3.7-2.5Z"/>
        <path fill="none" stroke="#dbaab8" stroke-width=".75" d="M5.8 5c.4-1 1.6-1.2 2.3-.7M5.3 2.3l.2.6m2-1 .2.7"/>
      </g>
      <path class="selene-mini-standing selene-mini-upright selene-mini-folded-hands" fill="#fff0e8" d="M26 43q4-2 5 1 2-3 5-1 2 3-2 4h-5q-4 0-3-4Z"/>
      <g class="selene-mini-peek">
        <path fill="#ad91de" d="M24 41q-5 1-10-1l-4 4q5 6 13 2Z"/>
        <g transform="translate(10.2 40.6) rotate(-24) scale(.78)">${openPalm}</g>
      </g>
    </g>
  </svg>`;}
  let miniTapTimer=0;
  function bindMiniPlayer(el){
    const title=el.querySelector('.selene-player-head b'),cover=el.querySelector('.mini-cover-shell');
    const enter=()=>{
      if(el.classList.contains('mini'))return;
      const rect=el.getBoundingClientRect();
      settings.miniRestore={width:Math.round(rect.width),height:Math.round(rect.height),left:Math.round(rect.left),top:Math.round(rect.top)};
      closeSkinMenu(el);
      settings.miniMode=true;settings.immersive=false;el.classList.remove('immersive');el.classList.add('mini');
      el.querySelector('.settings-panel [data-x]')?.click();
      const key=playerMiniPositionKey(),remembered=settings.miniReturnPosition||settings[key];
      // Title taps switch modes before the pointer wrapper clears pointer-interacting.
      // Restore directly here; only passive resize/focus handlers should skip a drag.
      const placed=restoreMiniGeometry(el,remembered||rect);
      settings[key]=remembered||placed;settings.miniReturnPosition=null;save();
    };
    const exit=()=>{
      ROOT.clearTimeout(miniTapTimer);miniTapTimer=0;
      if(!el.classList.contains('mini'))return;
      const rect=el.getBoundingClientRect(),view=miniViewport(),restore=settings.miniRestore||settings.windowSize||{width:365,height:600};
      const {miniEdge,miniAnchor}=el.dataset;
      settings.miniReturnPosition=settings[playerMiniPositionKey()]||{
        left:Math.round(rect.left),top:Math.round(rect.top),...(miniAnchor?{dock:miniAnchor}:miniEdge?{dock:'edge',edge:miniEdge}:{}),
      };
      const width=Math.max(1,Math.min(Number(restore.width)||365,view.width-12));
      const height=Math.max(1,Math.min(Number(restore.height)||600,view.height-12));
      const left=Math.max(view.left+6,Math.min(view.left+view.width-width-6,restore.left??rect.left)),top=Math.max(view.top+6,Math.min(view.top+view.height-height-6,restore.top??rect.top));
      settings.miniMode=false;el.classList.remove('mini');delete el.dataset.miniEdge;delete el.dataset.miniDock;delete el.dataset.miniAnchor;watchMiniDock();
      for(const key of ['min-width','min-height','max-width','max-height'])el.style.removeProperty(key);
      for(const [key,value] of Object.entries({left,top,width,height}))el.style.setProperty(key,`${value}px`,'important');
      settings.windowSize={width,height};save();
    };
    title.onclick=e=>{e.stopPropagation();enter();};
    el.addEventListener('selene:mini',enter);
    el.addEventListener('selene:expand',exit);
    cover.onclick=e=>{if(!e.detail)exit();}; // Keyboard and assistive technology.
    const tap=()=>{
      if(miniTapTimer){exit();return;}
      miniTapTimer=ROOT.setTimeout(()=>{
        miniTapTimer=0;
        if(!disposed&&el.classList.contains('mini')&&el.isConnected)el.querySelector('[data-c=play]')?.click();
      },320);
    };
    let drag=null;
    cover.onpointerdown=e=>{
      if(drag||(e.pointerType==='mouse'&&e.button!==0))return;
      const rect=el.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,moved:false};
      cover.setPointerCapture?.(e.pointerId);e.preventDefault();
    };
    const updateDrag=e=>{
      if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?4:3))return;
      if(!drag.moved){ROOT.clearTimeout(miniTapTimer);miniTapTimer=0;drag.moved=true;}
      const view=miniViewport();
      drag.dropX=e.clientX;drag.dropY=e.clientY;
      drag.nextLeft=Math.max(view.left,Math.min(view.left+view.width-drag.width,drag.left+dx));
      drag.nextTop=Math.max(view.top+6,Math.min(view.top+view.height-drag.height-6,drag.top+dy));
    };
    cover.onpointermove=e=>{
      if(!drag||e.pointerId!==drag.id||e.type==='pointerup')return;
      updateDrag(e);
      if(drag.moved)el.style.setProperty('transform',`translate3d(${drag.nextLeft-drag.left}px,${drag.nextTop-drag.top}px,0)`,'important');
    };
    const end=(e,cancelled=false)=>{
      if(!drag||drag.id!==e.pointerId)return;
      // A quick release can arrive before the last pointermove has been painted.
      if(!cancelled)updateDrag(e);
      const previous=drag;drag=null;
      try{cover.releasePointerCapture?.(previous.id);}catch{}
      el.style.removeProperty('transform');
      if(!previous.moved){if(!cancelled)tap();return;}
      settings[playerMiniPositionKey()]=placeMiniWindow(el,previous.nextLeft,previous.nextTop,{snap:!!settings.miniSnap,dropX:previous.dropX,dropY:previous.dropY,dragWidth:previous.width,dragHeight:previous.height});save();
    };
    cover.onpointerup=e=>end(e);cover.onpointercancel=e=>end(e,true);cover.onlostpointercapture=e=>end(e,true);
  }
  function bindTitleGesture(el){
    const title=el.querySelector('.selene-player-head b'),activateMini=title.onclick,viewport=()=>({left:Number(ROOT.visualViewport?.offsetLeft)||0,top:Number(ROOT.visualViewport?.offsetTop)||0,width:ROOT.visualViewport?.width||ROOT.innerWidth||390,height:ROOT.visualViewport?.height||ROOT.innerHeight||700});let gesture=null;
    title.onclick=e=>{e?.preventDefault?.();e?.stopPropagation?.();};
    title.onpointerdown=e=>{
      if(gesture||(e.pointerType==='mouse'&&e.button!==0))return;
      const rect=el.getBoundingClientRect();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top,width:rect.width,height:rect.height,view:viewport(),dx:0,dy:0,long:false,timer:ROOT.setTimeout(()=>{if(gesture)gesture.long=true;},240)};
      el.style.setProperty('left',`${rect.left}px`,'important');el.style.setProperty('top',`${rect.top}px`,'important');el.style.setProperty('right','auto','important');el.style.setProperty('bottom','auto','important');
      title.setPointerCapture?.(e.pointerId);e.preventDefault();e.stopPropagation();
    };
    title.onpointermove=e=>{
      if(!gesture||e.pointerId!==gesture.id||settings.windowPinned)return;
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(!gesture.long){if(Math.hypot(dx,dy)<4)return;gesture.long=true;ROOT.clearTimeout(gesture.timer);}
      const view=gesture.view,left=Math.max(view.left+6,Math.min(Math.max(view.left+6,view.left+view.width-gesture.width-6),gesture.left+dx)),top=Math.max(view.top+6,Math.min(Math.max(view.top+6,view.top+view.height-gesture.height-6),gesture.top+dy));
      gesture.dx=left-gesture.left;gesture.dy=top-gesture.top;el.style.setProperty('transform',`translate3d(${gesture.dx}px,${gesture.dy}px,0)`,'important');e.preventDefault();
    };
    const finish=(event,cancelled=false)=>{
      if(!gesture||event?.pointerId!==undefined&&event.pointerId!==gesture.id)return;
      const state=gesture;gesture=null;ROOT.clearTimeout(state.timer);
      if(state.long){
        // A cancelled gesture keeps the last painted position instead of snapping back.
        const view=viewport(),left=Math.max(view.left+6,Math.min(Math.max(view.left+6,view.left+view.width-state.width-6),state.left+state.dx)),top=Math.max(view.top+6,Math.min(Math.max(view.top+6,view.top+view.height-state.height-6),state.top+state.dy));
        el.style.setProperty('left',`${left}px`,'important');el.style.setProperty('top',`${top}px`,'important');el.style.removeProperty('transform');
        settings.position={right:Math.max(0,Math.round((ROOT.innerWidth||view.left+view.width)-left-state.width)),bottom:Math.max(0,Math.round((ROOT.innerHeight||view.top+view.height)-top-state.height))};
        if(isMobile())settings.mobilePosition={left:Math.round(left),top:Math.round((top-view.top)/view.height*100)};save();
      }else if(!cancelled)activateMini?.call(title,{stopPropagation(){}});
      try{title.releasePointerCapture?.(state.id);}catch{}
    };
    title.onpointerup=e=>finish(e);title.onpointercancel=e=>finish(e,true);title.onlostpointercapture=e=>finish(e,true);
  }
  function bindListBatchActions(el){el.querySelector('[data-a="fav-queue"]')?.remove();const inject=kind=>{const box=el.querySelector('.list');if(!box||box.hidden)return;box.querySelector('.batch-bar')?.remove();const bar=DOC.createElement('div');bar.className='batch-bar';bar.innerHTML=`<b>${kind==='fav'?'收藏歌曲':'播放队列'}</b>${kind==='fav'?'<button data-batch-queue>收藏入队</button>':''}<button data-batch-play>一键播放</button>`;box.prepend(bar);bar.onclick=e=>{const favorites=settings.favorites||[];if(e.target.closest('[data-batch-queue]')){const known=new Set(queue.map(x=>x.id));let added=0;for(const song of favorites)if(!known.has(song.id)){queue.push(strip(song));known.add(song.id);added++;}count();setStatus(added?`已将 ${added} 首收藏加入播放队列`:'收藏歌曲已在播放队列中');}if(e.target.closest('[data-batch-play]')){if(kind==='fav'){queue=favorites.map(strip);count();}if(!queue.length){setStatus('没有可播放的歌曲');return;}queueIndex=0;playListEntry(queue[0]);}};};el.querySelector('.actions').addEventListener('click',e=>{const action=e.target.dataset.a;if(action==='fav'||action==='queue')ROOT.setTimeout(()=>inject(action),0);});}
  function bindListHeadingActions(el){el.querySelector('[data-a="fav-queue"]')?.remove();}
  // Library protocol v2. All references resolve back to this runtime's real collections.
  publicMusicLibrary={instanceId:ROOT.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,active:false,revision:0,queued:false,dirty:new Set(),signatures:null,trackIds:new WeakMap(),trackSequence:0,searchSequence:0,searches:new Map(),jobs:new Map()};
  function musicLibraryLoaded(){return playbackPublicReady&&!disposed&&!!DOC.getElementById(ID);}
  function musicTrackId(song){
    if(!song)return '';
    let id=publicMusicLibrary.trackIds.get(song);
    if(!id){id=`track-${++publicMusicLibrary.trackSequence}`;publicMusicLibrary.trackIds.set(song,id);}
    return id;
  }
  function musicQueueIndex(){return current?queue[queueIndex]===current?queueIndex:queue.indexOf(current):-1;}
  function musicLibrarySignature(domain){
    const track=song=>[musicTrackId(song),getSongTitle(song),getSongArtist(song),getSongAlbum(song),song.cover||'',songDuration(song),song.source||'',!isVideoEntry(song)];
    if(domain==='favorites')return JSON.stringify((settings.favorites||[]).map(track));
    if(domain==='playlists')return JSON.stringify((settings.playlists||[]).map(list=>[list.id,list.name,(list.songs||[]).map(track)]));
    return JSON.stringify([musicQueueIndex(),queue.map(track)]);
  }
  function activateMusicLibrary(){
    if(!musicLibraryLoaded()||publicMusicLibrary.active)return;
    publicMusicLibrary.active=true;
    publicMusicLibrary.signatures=Object.fromEntries(['favorites','playlists','queue'].map(domain=>[domain,musicLibrarySignature(domain)]));
  }
  function musicLibraryResult(data={},error=null){
    if(publicMusicLibrary.queued)flushMusicLibraryState();
    const loaded=musicLibraryLoaded();
    return {protocolVersion:2,instanceId:publicMusicLibrary.instanceId,loaded,available:loaded,revision:publicMusicLibrary.revision,ok:!error,...data,...(error?{error}:{} )};
  }
  function musicLibraryError(code,message){return musicLibraryResult({}, {code,message});}
  function emitMusicLibraryState(changed){
    const detail=musicLibraryResult({changed:[...changed],counts:{favorites:(settings.favorites||[]).length,playlists:(settings.playlists||[]).length,queue:queue.length}});
    try{ROOT.dispatchEvent(new ROOT.CustomEvent('selene-music-library-state',{detail}));}catch{}
  }
  function flushMusicLibraryState(){
    const state=publicMusicLibrary;if(!state?.active||!musicLibraryLoaded())return;
    state.queued=false;const changed=[];
    for(const domain of state.dirty){const signature=musicLibrarySignature(domain);if(signature!==state.signatures[domain]){state.signatures[domain]=signature;changed.push(domain);}}
    state.dirty.clear();
    if(changed.length){state.revision++;emitMusicLibraryState(changed);}
  }
  function scheduleMusicLibraryState(scope='library'){
    const state=publicMusicLibrary;if(!state?.active||!musicLibraryLoaded())return;
    for(const domain of scope==='queue'?['queue']:scope==='all'?['favorites','playlists','queue']:['favorites','playlists'])state.dirty.add(domain);
    if(state.queued)return;
    state.queued=true;Promise.resolve().then(flushMusicLibraryState);
  }
  function disposeMusicLibrary(){
    if(!publicMusicLibrary)return;
    for(const job of publicMusicLibrary.jobs.values())job.cancel('UNLOADED');
    publicMusicLibrary.jobs.clear();publicMusicLibrary.searches.clear();publicMusicLibrary.dirty.clear();publicMusicLibrary.queued=false;
    publicMusicLibrary.revision++;emitMusicLibraryState(['availability']);
    publicMusicLibrary.active=false;
  }
  function getMusicCapabilities(){
    activateMusicLibrary();
    if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器已卸载或尚未就绪');
    return musicLibraryResult({playbackProtocolVersion:1,capabilities:{getMusicLibrary:true,getQueueState:true,searchMusic:true,cancelMusicSearch:true,playTrack:true,playPlaylist:true,addToQueue:true,toggleFavorite:true,getLyricsState:true,getPlayMode:true,setPlayMode:true,getPlaybackSources:true,setPlaybackSource:true,setS01SQuality:true},searchModes:['gd','other'],maxPageSize:100,searchResultTtlMs:300000,maxSearchSessions:8,maxConcurrentSearches:4});
  }
  function musicPage(rows,options,toItem){
    const offset=options.offset??0,limit=options.limit??30;
    if(!Number.isInteger(offset)||offset<0||!Number.isInteger(limit)||limit<1||limit>100)return null;
    const end=Math.min(rows.length,offset+limit);
    return {offset,limit,total:rows.length,nextOffset:end<rows.length?end:null,items:rows.slice(offset,end).map((song,index)=>toItem(song,offset+index))};
  }
  function musicTrackData(song,context){
    const trackId=musicTrackId(song);
    return {trackId,trackRef:{instanceId:publicMusicLibrary.instanceId,...context,trackId},title:getSongTitle(song),artist:getSongArtist(song),album:getSongAlbum(song),artwork:String(song.cover||''),duration:songDuration(song),source:String(song.source||''),favorite:currentIsFavorite(song),playable:!isVideoEntry(song)};
  }
  function musicPlaylist(id){return id==='selene-favorites'?{id,name:'收藏歌单',isFavorites:true,songs:settings.favorites||[]}:(settings.playlists||[]).find(list=>list.id===id);}
  function getPublicMusicLibrary(options={}){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    if(!options||typeof options!=='object')return musicLibraryError('INVALID_OPTIONS','options 必须是对象');
    const kind=options.kind||'favorites';let rows,toItem,extra={kind};
    if(kind==='playlists'){
      rows=settings.playlists||[];
      toItem=list=>({playlistId:String(list.id),name:String(list.name||''),trackCount:(list.songs||[]).length,isFavorites:false});
    }else if(kind==='favorites'||kind==='playlist'){
      const list=musicPlaylist(kind==='favorites'?'selene-favorites':options.playlistId);
      if(!list)return musicLibraryError('NOT_FOUND','歌单不存在');
      rows=list.songs||[];extra.playlist={playlistId:list.id,name:list.name,trackCount:rows.length,isFavorites:!!list.isFavorites};
      const context=list.isFavorites?{kind:'favorites'}:{kind:'playlist',playlistId:list.id};
      toItem=song=>musicTrackData(song,context);
    }else return musicLibraryError('INVALID_OPTIONS','kind 必须为 favorites、playlists 或 playlist');
    const page=musicPage(rows,options,toItem);
    return page?musicLibraryResult({...extra,...page}):musicLibraryError('INVALID_OPTIONS','offset 须为非负整数，limit 须为 1–100');
  }
  function getPublicQueueState(options={}){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    if(!options||typeof options!=='object')return musicLibraryError('INVALID_OPTIONS','options 必须是对象');
    reuseLibraryCovers(queue);
    const page=musicPage(queue,options,(song,index)=>({...musicTrackData(song,{kind:'queue'}),index}));
    return page?musicLibraryResult({...page,queueIndex:musicQueueIndex(),currentTrackId:musicTrackId(current),currentTrack:current?musicTrackData(current,{kind:'current'}):null}):musicLibraryError('INVALID_OPTIONS','offset 须为非负整数，limit 须为 1–100');
  }
  function pruneMusicSearches(){for(const [id,session] of publicMusicLibrary.searches)if(session.expiresAt<=Date.now())publicMusicLibrary.searches.delete(id);}
  function resolveMusicTrack(ref){
    if(!ref||typeof ref!=='object'||typeof ref.trackId!=='string')return {error:musicLibraryError('INVALID_REF','请传入播放器返回的 trackRef')};
    if(ref.instanceId!==publicMusicLibrary.instanceId)return {error:musicLibraryError('STALE_REF','播放器实例已变化，请重新读取歌曲')};
    let rows;
    if(ref.kind==='favorites')rows=settings.favorites||[];
    else if(ref.kind==='playlist')rows=musicPlaylist(ref.playlistId)?.songs;
    else if(ref.kind==='queue')rows=queue;
    else if(ref.kind==='current')rows=current?[current]:[];
    else if(ref.kind==='search'){
      pruneMusicSearches();rows=publicMusicLibrary.searches.get(ref.searchId)?.rows;
      if(!rows)return {error:musicLibraryError('EXPIRED_SEARCH','搜索结果已过期，请重新搜索')};
    }
    if(!Array.isArray(rows))return {error:musicLibraryError('NOT_FOUND','歌曲所在列表不存在')};
    const index=rows.findIndex(song=>musicTrackId(song)===ref.trackId),song=rows[index];
    if(!song)return {error:musicLibraryError('NOT_FOUND','歌曲已移出列表，请重新读取')};
    if(isVideoEntry(song))return {error:musicLibraryError('UNSUPPORTED_TRACK','此音乐接口不播放视频条目')};
    return {song,rows,index};
  }
  function playPublicTrack(ref){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    const resolved=resolveMusicTrack(ref);if(resolved.error)return resolved.error;
    const playlist=ref.kind==='playlist'||ref.kind==='favorites';
    if(playlist)playPlaylistAt(resolved.rows,resolved.index);
    else{if(ref.kind==='queue'){queueIndex=resolved.index;count();}void playListEntry(resolved.song);}
    scheduleMusicLibraryState('all');flushMusicLibraryState();
    if(current!==(playlist?queue[resolved.index]:resolved.song))return musicLibraryError('PLAYBACK_NOT_STARTED','播放器未启动所选歌曲，请检查音源设置');
    return musicLibraryResult({accepted:true,trackId:musicTrackId(current),queueIndex:musicQueueIndex()});
  }
  function playPublicPlaylist(playlistId,options={}){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    if(!options||typeof options!=='object')return musicLibraryError('INVALID_OPTIONS','options 必须是对象');
    const list=musicPlaylist(playlistId);if(!list)return musicLibraryError('NOT_FOUND','歌单不存在');
    const rows=list.songs||[];
    if(!rows.length)return musicLibraryError('EMPTY_PLAYLIST','歌单为空');
    if(options.startIndex!==undefined&&options.startTrackId!==undefined)return musicLibraryError('INVALID_OPTIONS','startIndex 与 startTrackId 只能选择一个');
    const index=options.startTrackId!==undefined?rows.findIndex(song=>musicTrackId(song)===options.startTrackId):options.startIndex??0;
    if(!Number.isInteger(index)||index<0||index>=rows.length)return musicLibraryError('NOT_FOUND','起始歌曲不存在');
    if(isVideoEntry(rows[index]))return musicLibraryError('UNSUPPORTED_TRACK','起始歌曲不是音乐条目');
    playPlaylistAt(rows,index);scheduleMusicLibraryState('queue');flushMusicLibraryState();
    if(current!==queue[index])return musicLibraryError('PLAYBACK_NOT_STARTED','播放器未启动所选歌曲，请检查音源设置');
    return musicLibraryResult({accepted:true,trackId:musicTrackId(current),queueIndex:musicQueueIndex()});
  }
  function addPublicToQueue(ref){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    const resolved=resolveMusicTrack(ref);if(resolved.error)return resolved.error;
    const before=queue.length;queuePlaylistSongs([resolved.song]);flushMusicLibraryState();
    return musicLibraryResult({added:queue.length>before,total:queue.length});
  }
  function togglePublicFavorite(ref){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    const resolved=resolveMusicTrack(ref);if(resolved.error)return resolved.error;
    favorite(resolved.song);flushMusicLibraryState();
    return musicLibraryResult({trackId:musicTrackId(resolved.song),favorite:currentIsFavorite(resolved.song)});
  }
  async function runPublicMusicSearch(query,mode,source,isActive){
    if(mode==='other')return searchMetingSource('tencent',query,{isActive});
    const sources=source==='auto'?GD_SOURCES:[source];let found=[],lastError;
    for(const provider of sources){
      if(!isActive())return [];
      try{
        const rows=await searchSource(provider,query);if(!isActive())return [];
        found.push(...rows);
        const precise=querySongHits(rows,query).some(song=>normalizeSongText(query)!==normalizeSongText(song.title));
        if(source!=='auto'||precise)break;
      }catch(error){lastError=error;if(error.retryAt)break;}
    }
    if(!found.length&&lastError)throw lastError;
    return rankSearchResults(found,query);
  }
  function musicSearchError(code){
    return musicLibraryError(code,({CANCELED:'搜索已取消',STALE_SEARCH:'同一 channel 的新搜索已替代此请求',UNLOADED:'播放器已卸载'})[code]||'搜索暂不可用，请稍后重试');
  }
  function cancelPublicMusicSearch(channel='default'){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    if(typeof channel!=='string'||!channel||channel.length>64)return musicLibraryError('INVALID_OPTIONS','channel 须为 1–64 字符');
    const job=publicMusicLibrary.jobs.get(channel);job?.cancel('CANCELED');
    return musicLibraryResult({canceled:!!job});
  }
  async function searchPublicMusic(query,options={}){
    activateMusicLibrary();if(!musicLibraryLoaded())return musicLibraryError('UNLOADED','播放器未就绪');
    if(typeof query!=='string'||!(query=query.trim())||query.length>200)return musicLibraryError('INVALID_QUERY','query 须为 1–200 字符的关键词');
    if(!options||typeof options!=='object'||!musicPage([],options,()=>null))return musicLibraryError('INVALID_OPTIONS','请检查 options、offset 和 limit');
    const channel=options.channel??'default';
    if(typeof channel!=='string'||!channel||channel.length>64)return musicLibraryError('INVALID_OPTIONS','channel 须为 1–64 字符');
    const signal=options.signal;
    if(signal&&(typeof signal.addEventListener!=='function'||typeof signal.removeEventListener!=='function'))return musicLibraryError('INVALID_OPTIONS','signal 须为 AbortSignal');
    if(signal?.aborted)return musicSearchError('CANCELED');
    pruneMusicSearches();
    if(options.searchId!==undefined){
      const session=publicMusicLibrary.searches.get(options.searchId);
      if(!session)return musicLibraryError('EXPIRED_SEARCH','搜索结果已过期，请重新搜索');
      if(query!==session.query)return musicLibraryError('INVALID_QUERY','分页关键词必须与原搜索一致');
      return musicLibraryResult({searchId:session.id,expiresAt:session.expiresAt,query,mode:session.mode,source:session.source,...musicPage(session.rows,options,song=>musicTrackData(song,{kind:'search',searchId:session.id}))});
    }
    const mode=options.mode??settings.searchMode,source=options.source??(mode==='other'?'tencent':settings.searchSource);
    if(!['gd','other'].includes(mode)||mode==='gd'&&!['auto',...GD_SOURCES].includes(source)||mode==='other'&&!['auto','tencent'].includes(source))return musicLibraryError('UNSUPPORTED_SEARCH','仅支持现有 GD 音乐与 QQ 音乐搜索源');
    const previous=publicMusicLibrary.jobs.get(channel);
    if(!previous&&publicMusicLibrary.jobs.size>=4)return musicLibraryError('BUSY','最多同时进行 4 个音乐搜索');
    previous?.cancel('STALE_SEARCH');
    const job={id:`search-${++publicMusicLibrary.searchSequence}`,canceled:'',cancel:null};
    const canceled=new Promise(resolve=>{job.cancel=code=>{if(!job.canceled){job.canceled=code;resolve(musicSearchError(code));}};});
    publicMusicLibrary.jobs.set(channel,job);
    const isActive=()=>musicLibraryLoaded()&&!job.canceled&&publicMusicLibrary.jobs.get(channel)===job;
    const abort=()=>job.cancel('CANCELED');signal?.addEventListener('abort',abort,{once:true});
    const run=async()=>{
      try{
        const rows=await runPublicMusicSearch(query,mode,source,isActive);
        if(!isActive())return musicSearchError(job.canceled||'UNLOADED');
        const session={id:job.id,query,mode,source,rows,expiresAt:Date.now()+300000};
        publicMusicLibrary.searches.set(session.id,session);
        while(publicMusicLibrary.searches.size>8)publicMusicLibrary.searches.delete(publicMusicLibrary.searches.keys().next().value);
        return musicLibraryResult({searchId:session.id,expiresAt:session.expiresAt,query,mode,source,...musicPage(rows,options,song=>musicTrackData(song,{kind:'search',searchId:session.id}))});
      }catch(error){
        if(!isActive())return musicSearchError(job.canceled||'UNLOADED');
        return musicLibraryResult({...(Number.isFinite(error.retryAt)?{retryAt:error.retryAt}:{})},{code:'SEARCH_FAILED',message:'音乐搜索暂不可用，请稍后重试'});
      }
    };
    try{return await Promise.race([run(),canceled]);}
    finally{signal?.removeEventListener('abort',abort);if(publicMusicLibrary.jobs.get(channel)===job)publicMusicLibrary.jobs.delete(channel);}
  }
  // Optional playback controls share settings and the source menu's selection path.
  function playbackOptionsLoaded(){return playbackPublicReady&&!disposed&&!!DOC.getElementById(ID);}
  function publicPlayMode(){return ['loop','one','shuffle'].includes(settings.playMode)?settings.playMode:'loop';}
  function playbackOptionsState(){
    const loaded=playbackOptionsLoaded(),song=loaded?current:null;
    const actual=!!song&&verifiedPlaybackSong===song&&!audioPriming&&!pendingPlaybackSelection&&!!(audio.currentSrc||audio.src);
    const actualSong=song?.customAudio&&song.audio!==song.customAudio?{...song,customAudio:''}:song;
    return {protocolVersion:1,loaded,trackId:song?String(song.id||song.mediaId||''):'',playMode:publicPlayMode(),selectedSource:song?playbackSourceChoice(song):'auto',actualSource:actual?playbackLabel(actualSong):'',quality:s01sQuality()};
  }
  function emitPlaybackOptionsState(force=false){
    if(!playbackPublicReady)return;
    const detail=playbackOptionsState(),key=JSON.stringify([detail,!!settings.lxMusicEnabled]);
    if(!force&&key===lastPlaybackOptionsStateKey)return;
    lastPlaybackOptionsStateKey=key;
    try{ROOT.dispatchEvent(new ROOT.CustomEvent('selene-music-playback-options-state',{detail}));}catch{}
  }
  function playbackOptionsError(code,message){return {code,message};}
  function getPublicPlayMode(){
    const mode=publicPlayMode();
    return playbackOptionsLoaded()?{ok:true,mode}:{ok:false,mode,error:playbackOptionsError('UNLOADED','播放器已卸载或尚未就绪')};
  }
  function setPublicPlayMode(mode){
    if(!playbackOptionsLoaded())return getPublicPlayMode();
    if(!['loop','one','shuffle'].includes(mode))return {ok:false,mode:publicPlayMode(),error:playbackOptionsError('INVALID_MODE','播放模式须为 loop、one 或 shuffle')};
    settings.playMode=mode;updatePlayMode();save();
    return getPublicPlayMode();
  }
  function sourceControlError(){
    if(!playbackOptionsLoaded())return playbackOptionsError('UNLOADED','播放器已卸载或尚未就绪');
    if(settings.enabled===false)return playbackOptionsError('PLAYER_DISABLED','播放器当前已停用');
    if(!current)return playbackOptionsError('NO_TRACK','请先选择一首歌曲');
    if(current.source==='direct'||isVideoEntry(current))return playbackOptionsError('UNSUPPORTED_TRACK','当前歌曲不支持切换播放源');
    return null;
  }
  function getPublicPlaybackSources(){
    const state=playbackOptionsState(),error=sourceControlError(),options=error?[]:playbackSourceOptions(current);
    const qualityOptions=options.some(option=>option.id==='lx-tencent')?Object.entries(S01S_QUALITIES).map(([id,info])=>({id,label:info.label})):[];
    return {ok:!error,trackId:state.trackId,selected:state.selectedSource,actualSource:state.actualSource,options,quality:state.quality,qualityOptions,...(error?{error}:{})};
  }
  function sourceControlResult(error){return {...getPublicPlaybackSources(),ok:false,error};}
  async function runPublicSourceSelection(select){
    const song=current;
    try{
      const pending=select(song),request=playRequest;
      const started=await pending;
      if(!playbackOptionsLoaded())return sourceControlResult(playbackOptionsError('UNLOADED','播放器已卸载或尚未就绪'));
      if(current!==song||playRequest!==request)return sourceControlResult(playbackOptionsError('CANCELED','播放请求已被新的操作替代'));
      emitPlaybackOptionsState();
      return started?getPublicPlaybackSources():sourceControlResult(playbackOptionsError('PLAYBACK_NOT_STARTED','尚未开始播放，请查看播放器提示或再次点击播放'));
    }catch{
      return sourceControlResult(playbackOptionsError('PLAYBACK_FAILED','音源切换失败，请查看播放器提示'));
    }
  }
  async function setPublicPlaybackSource(source){
    const error=sourceControlError();if(error)return sourceControlResult(error);
    if(typeof source!=='string'||!['auto',...GD_SOURCES,'lx-tencent'].includes(source))return sourceControlResult(playbackOptionsError('INVALID_SOURCE','无效的播放源'));
    if(!playbackSourceOptions(current).some(option=>option.id===source&&option.available))return sourceControlResult(playbackOptionsError('SOURCE_UNAVAILABLE','当前配置未启用此播放源'));
    return runPublicSourceSelection(song=>selectPlaybackSource(song,source));
  }
  async function setPublicS01SQuality(quality){
    const error=sourceControlError();if(error)return sourceControlResult(error);
    if(!settings.lxMusicEnabled)return sourceControlResult(playbackOptionsError('SOURCE_UNAVAILABLE','请先在播放器设置中启用 S01S'));
    if(typeof quality!=='string'||!Object.hasOwn(S01S_QUALITIES,quality))return sourceControlResult(playbackOptionsError('INVALID_QUALITY','无效的 S01S 音质'));
    return runPublicSourceSelection(song=>selectS01SQuality(song,quality));
  }
  // Lyrics protocol v1 reads the existing merged timeline, never the rendered lyric UI.
  function lyricsStateMetadata(){
    const loaded=playbackPublicReady&&!disposed&&!!DOC.getElementById(ID),song=loaded?current:null;
    let status='idle';
    if(song){
      if(lyricState==='纯音乐 · 请欣赏')status='instrumental';
      else if(lyricState==='歌词请求限流，请稍后再试'||lyricState==='歌词暂时加载失败')status='error';
      else if(lyricState==='加载歌词…'||lyricState==='正在准备播放…')status='loading';
      else if(lyricTimeline.length)status='ready';
      else if(lyricState==='暂无歌词'||song.source==='direct'||isVideoEntry(song))status='unavailable';
    }
    return {protocolVersion:1,loaded,trackId:song?String(song.id||song.mediaId||''):'',revision:lyricsRevision,status,message:loaded?lyricState:''};
  }
  function getLyricsState(){
    const state=lyricsStateMetadata();
    return {...state,lines:state.status==='ready'?lyricTimeline.map(row=>({
      time:row.time,lines:[...row.lines],
      ...(row.wordTimes?.length?{wordTimes:row.wordTimes.map(({text,start,end})=>({text,start,end}))}:{}),
    })):[]};
  }
  function emitLyricsState(force=false){
    if(!playbackPublicReady)return;
    const {revision,...state}=lyricsStateMetadata(),key=JSON.stringify(state);
    if(!force&&key===lastLyricsStateKey&&lyricTimeline===lastLyricsTimeline)return;
    lastLyricsStateKey=key;lastLyricsTimeline=lyricTimeline;
    // No timeupdate/line-highlight notifications or timeline copies in the event path.
    lyricsRevision++;
    try{ROOT.dispatchEvent(new ROOT.CustomEvent('selene-music-lyrics-state',{detail:{...state,revision:lyricsRevision}}));}catch{}
  }
  function resetLyrics(message='暂无歌词'){
    lyricTimeline=[];currentLyricWords='';lyricState=message;
    emitLyricsState();
  }
  // Read only the existing main-track runtime; keep-alive and source probes are separate audio.
  function getPlaybackState(){
    const loaded=playbackPublicReady&&!disposed&&!!DOC.getElementById(ID),song=current;
    const preparing=audioPriming||pendingPlaybackSelection,saved=resumePoint?.song===song;
    const finite=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
    return {
      protocolVersion:1,
      loaded,
      trackId:song?String(song.id||song.mediaId||''):'',
      title:song?String(song.title||''):'',
      artist:song?String(song.artist||''):'',
      artwork:song?DOC.querySelector(`#${ID} .now img`)?.getAttribute('src')||'':'',
      playing:!!(loaded&&song&&playbackWanted&&!preparing&&playbackPhase==='playing'&&!audio.paused&&!audio.ended&&!audio.error&&audio.readyState>=3),
      loading:!!(loaded&&song&&playbackWanted&&!audio.error&&!audio.ended&&(preparing||playbackPhase==='loading')),
      currentTime:song?finite(saved?resumePoint.position:preparing?0:audio.currentTime):0,
      duration:song?finite(preparing||saved?song.duration:audio.duration):0,
      playbackRate:finite(audio.playbackRate)||1,
    };
  }
  function emitPlaybackState(force=false){
    if(!playbackPublicReady)return;
    emitPlaybackOptionsState();
    const state=getPlaybackState();
    // Progress is available on demand. Broadcast transitions without a polling timer.
    const {currentTime,...transition}=state,key=JSON.stringify(transition);
    if(!force&&key===lastPlaybackStateKey)return;
    lastPlaybackStateKey=key;
    try{ROOT.dispatchEvent(new ROOT.CustomEvent('selene-music-playback-state',{detail:state}));}catch{}
  }
  const playbackPublicEvents=['play','playing','pause','waiting','stalled','ended','emptied','error','loadedmetadata','durationchange','seeked','ratechange'];
  function handlePublicPlaybackEvent(event){
    // Let the existing state machine finish processing this media event first.
    const force=event.type==='seeked';
    Promise.resolve().then(()=>emitPlaybackState(force));
  }
  async function playPublicPlayback(){
    if(!disposed&&(!playbackWanted||audio.paused&&playbackPhase!=='loading'))await resumeMainAudioFromMediaSession();
    return getPlaybackState();
  }
  function pausePublicPlayback(){
    if(!disposed){
      // Same cancellation path as the main play/pause control, including pending sources.
      playbackWanted=false;++playRequest;cancelPlaybackProbe?.();playbackPhase='idle';audio.pause();updatePlayButton();
    }
    return getPlaybackState();
  }
  function togglePublicPlayback(){
    return !playbackWanted||audio.paused&&playbackPhase!=='loading'?playPublicPlayback():pausePublicPlayback();
  }
  function previousPublicTrack(){if(!disposed)switchMediaTrack(-1);return getPlaybackState();}
  function nextPublicTrack(){if(!disposed)switchMediaTrack(1);return getPlaybackState();}
  function seekPublicPlayback(seconds){
    if(!disposed&&current&&!audioPriming&&!pendingPlaybackSelection&&Number.isFinite(seconds)){
      seekMediaTo(seconds);emitPlaybackState(true);
    }
    return getPlaybackState();
  }
  function publicState(){
    const player=DOC.getElementById(ID);
    return {
      version:VERSION,
      loaded:!!player,
      visible:!!player&&!player.hidden&&!player.classList.contains('hidden'),
      companionVisible:!!DOC.getElementById(`${ID}-companion`)&&!DOC.getElementById(`${ID}-companion`).hidden,
      autoShow:settings.autoShow!==false,
      menuEnabled:!EXTENSION_MODE||settings.menuEnabled!==false,
      audioSessionMode:settings.audioSessionMode==='mix'?'mix':'priority',
      audioSessionSupported:!!audioSession,
      keepAlive:!!settings.keepAlive,
      keepAliveActive:keepAliveActive(),
      keepAliveSuspended:!!settings.keepAlive&&keepAliveSuspendedForTrack,
      keepAliveManualTakeover:!!settings.keepAlive&&keepAliveManualTakeover,
      keepAliveError,
    };
  }
  function emitPublicState(){
    try{ROOT.dispatchEvent(new ROOT.CustomEvent('selene-music-player-state',{detail:publicState()}));}catch{}
  }
  function playerWindowReachable(player){
    if(player.hidden||player.classList.contains('hidden'))return false;
    const style=ROOT.getComputedStyle(player);
    if(style.display==='none'||style.visibility!=='visible'||Number(style.opacity)===0)return false;
    const view=miniViewport(),header=player.querySelector('.selene-player-head')||player;
    const rect=header.getBoundingClientRect();
    const visibleWidth=Math.min(view.left+view.width,rect.right)-Math.max(view.left,rect.left);
    const visibleHeight=Math.min(view.top+view.height,rect.bottom)-Math.max(view.top,rect.top);
    return rect.width>0&&rect.height>0&&visibleWidth>=Math.min(rect.width,120)&&visibleHeight>=Math.min(rect.height,28);
  }
  function fitPlayerWindow(player){
    const style=ROOT.getComputedStyle(player);
    if(style.display==='none')player.style.setProperty('display','block','important');
    if(style.visibility!=='visible')player.style.setProperty('visibility','visible','important');
    if(Number(style.opacity)===0)player.style.setProperty('opacity','1','important');
    player.classList.remove('pointer-interacting');
    player.style.removeProperty('transform');
    if(preserveMiniGeometry(player))return;

    const view=miniViewport(),rect=player.getBoundingClientRect(),gap=6;
    const maxWidth=Math.max(1,view.width-2*gap),maxHeight=Math.max(1,view.height-2*gap);
    const width=Math.min(rect.width,maxWidth),height=Math.min(rect.height,maxHeight);
    const left=Math.max(view.left+gap,Math.min(rect.left,view.left+view.width-width-gap));
    const top=Math.max(view.top+gap,Math.min(rect.top,view.top+view.height-height-gap));
    if(width<rect.width){
      player.style.setProperty('min-width','0','important');
      player.style.setProperty('width',`${width}px`,'important');
    }
    if(height<rect.height){
      player.style.setProperty('min-height','0','important');
      player.style.setProperty('height',`${height}px`,'important');
    }
    if(Math.abs(left-rect.left)<1&&Math.abs(top-rect.top)<1&&width===rect.width&&height===rect.height)return;
    player.style.setProperty('left',`${left}px`,'important');
    player.style.setProperty('top',`${top}px`,'important');
    player.style.setProperty('right','auto','important');
    player.style.setProperty('bottom','auto','important');
  }
  function applyPlayerVisibility(visible,{expand=false}={}){
    const player=DOC.getElementById(ID);if(!player)return;
    player.hidden=!visible;player.classList.toggle('hidden',!visible);
    if(visible){
      player.style.removeProperty('display');
      if(expand)player.dispatchEvent(new ROOT.Event('selene:expand'));
      fitPlayerWindow(player);
    }else{
      bilibili.closeSearch();
      player.style.setProperty('display','none','important');
      DOC.getElementById(`${ID}-source-float`)?.setAttribute('hidden','');
      closeSkinMenu(player);
      const lyrics=DOC.getElementById(`${ID}-lyrics-float`);
      if(lyrics)lyrics.hidden=true;
    }
  }
  function setPublicVisible(value,{persist=true,expand=false}={}){
    settings.enabled=!!value;
    applyPlayerVisibility(settings.enabled,{expand});
    if(persist)save();
    emitPublicState();
    return publicState();
  }
  function setPublicCompanionVisible(value){const dialog=DOC.getElementById(`${ID}-companion`);if(value)openCompanionDialog();else if(dialog){trackCompanionListeningTime({stop:true,saveNow:true});dialog.hidden=true;}emitPublicState();return publicState();}
  function setPublicAutoShow(value){settings.autoShow=!!value;save();emitPublicState();return publicState();}
  function setPublicMenuEnabled(value){settings.menuEnabled=EXTENSION_MODE?!!value:true;save();menu();emitPublicState();return publicState();}
  function attachPublicKeepAliveControl(container){
    if(container){
      if(keepAliveAudio.parentElement!==container)container.appendChild(keepAliveAudio);
      keepAliveAudio.hidden=false;
    }
    return publicState();
  }
  async function setPublicKeepAlive(value){
    if(value)await startKeepAlive({persist:true,notify:true});
    else stopKeepAlive({persist:true,notify:true});
    emitPublicState();
    return publicState();
  }
  async function returnPublicToKeepAlive(){
    settings.keepAlive=true;
    save();
    playbackWanted=false;
    try{audio.pause();}catch{}
    keepAliveManualTakeover=true;
    keepAliveSuspendedForTrack=false;
    keepAlivePending=false;
    keepAliveError='';
    const started=await startKeepAlive({persist:false,notify:false});
    emitPublicState();
    if(started)toast('success','已回到静音保活，播放歌曲时会自动让位');
    else if(keepAlivePending)toast('warning','请再点击一次页面，启动静音保活');
    else if(keepAliveError)toast('error',`回到保活失败：${keepAliveError}`);
    return publicState();
  }
  function setPublicAudioSessionMode(value){
    settings.audioSessionMode=value==='mix'?'mix':'priority';
    applyAudioSessionMode();
    if(settings.audioSessionMode==='mix')clearInterruptionRetry();
    const input=DOC.querySelector(`#${ID} .settings-panel [name=audioSessionMode]`);
    if(input)input.value=settings.audioSessionMode;
    save();emitPublicState();return publicState();
  }
  function resetPublicPosition(){
    settings.position={...defaults.position};
    settings.mobilePosition={...defaults.mobilePosition};
    settings.miniPosition=settings.mobileMiniPosition=settings.miniReturnPosition=null;
    settings.windowPinned=false;
    const player=DOC.getElementById(ID);
    if(player){
      player.classList.remove('pinned');
      for(const key of ['left','top','right','bottom'])player.style.removeProperty(key);
      if(isMobile())applyMobilePosition(player);
      else{
        player.style.setProperty('right',`${defaults.position.right}px`,'important');
        player.style.setProperty('bottom',`${defaults.position.bottom}px`,'important');
        player.style.setProperty('left','auto','important');
        player.style.setProperty('top','auto','important');
      }
    }
    preserveMiniGeometry(player);save();emitPublicState();return publicState();
  }
  function resetPublicWindow(){
    settings.windowSize=null;
    settings.miniRestore=settings.miniReturnPosition=null;
    settings.miniMode=false;watchMiniDock();
    settings.immersive=false;
    settings.windowPinned=false;
    settings.playerSize='m';
    const player=DOC.getElementById(ID);
    if(player){
      player.classList.remove('mini','immersive','pinned','ui-size-s','ui-size-l');
      player.classList.add('ui-size-m');
      for(const key of ['width','height','min-width','min-height','max-width','max-height'])player.style.removeProperty(key);
      applyPlayerSize(player);
      if(isMobile())applyMobilePosition(player);
    }
    save();emitPublicState();return publicState();
  }
  function bindScriptRecoveryButton(player){
    if(EXTENSION_MODE||typeof getButtonEvent!=='function'||typeof eventOn!=='function')return;
    const name='强制打开播放器';
    try{
      scriptRecoveryListener=eventOn(getButtonEvent(name),()=>{
        if(disposed)return;
        if(!player.isConnected)DOC.body.append(player);
        player.classList.remove('pointer-interacting');
        player.style.removeProperty('transform');
        setPublicVisible(true,{persist:false});
        resetPublicWindow();
        resetPublicPosition();
        const style=ROOT.getComputedStyle(player);
        if(style.display==='none')player.style.setProperty('display','block','important');
        if(style.visibility!=='visible')player.style.setProperty('visibility','visible','important');
        if(Number(style.opacity)===0)player.style.setProperty('opacity','1','important');
        menu();
      });
      if(typeof appendInexistentScriptButtons==='function')appendInexistentScriptButtons([{name,visible:false}]);
    }catch(error){console.warn('[音乐播放器] 无法注册酒馆助手恢复按钮',error);}
  }
  function resetPublicCompanionPosition(){
    settings.companionPosition=null;
    settings.companionMiniPosition=null;
    settings.companionMobilePosition=null;
    settings.companionMobileMiniPosition=null;
    const dialog=DOC.getElementById(`${ID}-companion`);
    if(dialog)defaultCompanionPosition(dialog,!!settings.companionMini);
    save();emitPublicState();return publicState();
  }
  ROOT.__SELENE_MUSIC_PLAYER__={
    getState:publicState,
    getCapabilities:getMusicCapabilities,
    getMusicLibrary:getPublicMusicLibrary,
    getQueueState:getPublicQueueState,
    searchMusic:searchPublicMusic,
    cancelMusicSearch:cancelPublicMusicSearch,
    playTrack:playPublicTrack,
    playPlaylist:playPublicPlaylist,
    addToQueue:addPublicToQueue,
    toggleFavorite:togglePublicFavorite,
    getPlaybackState,
    getLyricsState,
    getPlayMode: getPublicPlayMode,
    setPlayMode: setPublicPlayMode,
    getPlaybackSources: getPublicPlaybackSources,
    setPlaybackSource: setPublicPlaybackSource,
    setS01SQuality: setPublicS01SQuality,
    play:playPublicPlayback,
    pause:pausePublicPlayback,
    togglePlayback:togglePublicPlayback,
    previousTrack:previousPublicTrack,
    nextTrack:nextPublicTrack,
    seekTo:seekPublicPlayback,
    setVisible:setPublicVisible,
    setCompanionVisible:setPublicCompanionVisible,
    setAutoShow:setPublicAutoShow,
    setMenuEnabled:setPublicMenuEnabled,
    attachKeepAliveControl:attachPublicKeepAliveControl,
    setKeepAlive:setPublicKeepAlive,
    setAudioSessionMode:setPublicAudioSessionMode,
    returnToKeepAlive:returnPublicToKeepAlive,
    resetPosition:resetPublicPosition,
    resetWindow:resetPublicWindow,
    resetCompanionPosition:resetPublicCompanionPosition,
  };
  for(const event of playbackPublicEvents)audio.addEventListener(event,handlePublicPlaybackEvent);
  playbackPublicReady=true;
  emitPublicState();
  emitPlaybackState(true);
  emitLyricsState(true);
  emitMusicLibraryState(['availability']);
})();
