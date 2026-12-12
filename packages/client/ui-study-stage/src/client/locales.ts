/** `studyStage` namespace dictionaries for the native character stage. */
export const NS = 'studyStage'

export const en = {
  'view.studyStage': 'Study Stage',
  'mode.label': 'Tutor mode',
  'mode.single': 'Single Tutor',
  'mode.dual': 'Dual Tutors',
  'stage.title': 'Character Visual Stage',
  'stage.subtitle': 'Original placeholder tutors; PNG or Live2D packs can replace these slots.',
  'character.pack': 'Character pack',
  'character.fallback': 'Placeholder visual',
  'role.intuition': 'Intuition & concepts',
  'role.challenge': 'Details & challenge',
  'role.mentor': 'Socratic guide',
  'mood.happy': 'Happy',
  'mood.thinking': 'Thinking',
  'mood.explaining': 'Explaining',
  'mood.surprised': 'Surprised',
  'notes.label': 'Focus question',
  'notes.placeholder': 'What should we work through first?',
  'notes.apply': 'Use as prompt',
  'single.prompt': 'Please tutor me in Single Tutor mode with short Socratic hints.',
  'dual.prompt': 'Please use Dual-Tutor mode: Persona A explains intuition with subagent (Spawn), Persona B adds details or challenges me with subagent_fork (Fork).',
  'reply.latest': 'Latest tutor note',
  'reply.empty': 'No tutor reply yet. Mood tags in replies will switch the sprite pose.',
  'details.title': 'Character pack format',
  'details.body': 'Each persona declares optional Live2D model, PNG sprite slots, and an SVG fallback. Missing PNGs use the bundled placeholder visual.',
  'sprite.alt': 'Tutor portrait',
} as const

export type StudyStageKey = keyof typeof en

export const zh: Record<StudyStageKey, string> = {
  'view.studyStage': '学习舞台',
  'mode.label': '导师模式',
  'mode.single': '单导师',
  'mode.dual': '双导师',
  'stage.title': '角色视觉舞台',
  'stage.subtitle': '原创占位导师；PNG 或 Live2D 包可替换这些槽位。',
  'character.pack': '角色包',
  'character.fallback': '占位视觉',
  'role.intuition': '直觉与概念',
  'role.challenge': '细节与挑战',
  'role.mentor': '苏格拉底式引导',
  'mood.happy': '开心',
  'mood.thinking': '思考中',
  'mood.explaining': '讲解中',
  'mood.surprised': '惊讶',
  'notes.label': '聚焦问题',
  'notes.placeholder': '我们先解决什么？',
  'notes.apply': '用作提示',
  'single.prompt': '请用单导师模式，以简短的苏格拉底式提示辅导我。',
  'dual.prompt': '请使用双导师模式：A 角色用 subagent（Spawn）讲解直觉，B 角色用 subagent_fork（Fork）补充细节或提出一个挑战问题。',
  'reply.latest': '最新导师提示',
  'reply.empty': '暂无导师回复。回复中的情绪标签会切换角色姿势。',
  'details.title': '角色包格式',
  'details.body': '每个角色声明可选的 Live2D 模型、PNG 精灵槽位和 SVG 回退图。缺少 PNG 时使用打包的占位视觉。',
  'sprite.alt': '导师肖像',
}

export const tr: Record<StudyStageKey, string> = {
  'view.studyStage': 'Çalışma Sahnesi',
  'mode.label': 'Rehber modu',
  'mode.single': 'Tek Rehber',
  'mode.dual': 'Çift Rehber',
  'stage.title': 'Karakter Görsel Sahnesi',
  'stage.subtitle': 'Özgün yer tutucu rehberler; PNG veya Live2D paketleri bu yuvaların yerine geçebilir.',
  'character.pack': 'Karakter paketi',
  'character.fallback': 'Yer tutucu görsel',
  'role.intuition': 'Sezgi ve kavramlar',
  'role.challenge': 'Ayrıntı ve sorgulama',
  'role.mentor': 'Sokratik rehber',
  'mood.happy': 'Mutlu',
  'mood.thinking': 'Düşünüyor',
  'mood.explaining': 'Anlatıyor',
  'mood.surprised': 'Şaşkın',
  'notes.label': 'Odak sorusu',
  'notes.placeholder': 'Önce neyi birlikte çözelim?',
  'notes.apply': 'İstem olarak kullan',
  'single.prompt': 'Lütfen Tek Rehber modunda kısa Sokratik ipuçlarıyla bana rehberlik et.',
  'dual.prompt': 'Lütfen Çift Rehber modunu kullan: A karakteri sezgiyi subagent (Spawn) ile anlatsın, B karakteri subagent_fork (Fork) ile ayrıntı eklesin veya bana meydan okusun.',
  'reply.latest': 'Son rehber notu',
  'reply.empty': 'Henüz rehber yanıtı yok. Yanıtlardaki ruh hâli etiketleri görsel pozu değiştirecek.',
  'details.title': 'Karakter paketi biçimi',
  'details.body': 'Her karakter isteğe bağlı Live2D modeli, PNG görsel yuvaları ve SVG yedeği tanımlar. Eksik PNG’ler paketlenmiş yer tutucu görseli kullanır.',
  'sprite.alt': 'Rehber portresi',
}

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** Split-screen character stage and tutor-mode copy. */
    studyStage: StudyStageKey
  }
}
