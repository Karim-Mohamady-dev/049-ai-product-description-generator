export type Tone = 'professional' | 'friendly' | 'luxury' | 'playful' | 'concise'
export type Variation = 'short' | 'detailed' | 'seo'

export type GenInput = {
  name: string
  features: string[]
  audience: string
  keywords: string[]
  tone: Tone
}

const OPENERS: Record<Tone, { en: string; ar: string }> = {
  professional: {
    en: 'Designed for reliable everyday use, {name} delivers consistent quality where it matters.',
    ar: 'صُمم للاستخدام اليومي الموثوق، يقدم {name} جودة ثابتة حيث يهم الأمر.',
  },
  friendly: {
    en: 'Meet {name}, the little upgrade your day has been waiting for.',
    ar: 'تعرف على {name}، التحسين الصغير الذي كان يومك ينتظره.',
  },
  luxury: {
    en: '{name} is made for those who notice the details others miss.',
    ar: '{name} صُنع لمن يلاحظون التفاصيل التي يغفل عنها الآخرون.',
  },
  playful: {
    en: 'Say hello to {name}. It does the job and looks good doing it.',
    ar: 'قل مرحبا لـ {name}. يؤدي المهمة ويبدو جيدا وهو يفعلها.',
  },
  concise: {
    en: '{name}. Simple, solid, ready to use.',
    ar: '{name}. بسيط ومتين وجاهز للاستخدام.',
  },
}

const CLOSERS: Record<Tone, { en: string; ar: string }> = {
  professional: {
    en: 'A practical choice for {audience} who value quality and dependability.',
    ar: 'خيار عملي لـ {audience} ممن يقدرون الجودة والاعتمادية.',
  },
  friendly: {
    en: 'Made for {audience}, and ready to make your routine a little easier.',
    ar: 'صُنع لـ {audience} وجاهز ليجعل روتينك أسهل قليلا.',
  },
  luxury: {
    en: 'An understated piece for {audience} who choose quality over noise.',
    ar: 'قطعة هادئة لـ {audience} ممن يختارون الجودة على الضجيج.',
  },
  playful: {
    en: 'Perfect for {audience} who like their things useful and fun.',
    ar: 'مثالي لـ {audience} ممن يحبون أشياءهم مفيدة وممتعة.',
  },
  concise: {
    en: 'For {audience}. No fuss.',
    ar: 'لـ {audience}. بلا تعقيد.',
  },
}

const FEATURE_INTRO: Record<Tone, { en: string; ar: string }> = {
  professional: { en: 'Key features include', ar: 'تشمل المزايا الرئيسية' },
  friendly: { en: 'Here is what you get', ar: 'إليك ما ستحصل عليه' },
  luxury: { en: 'Crafted with', ar: 'صُنع بعناية مع' },
  playful: { en: 'It comes with', ar: 'يأتي مع' },
  concise: { en: 'Includes', ar: 'يشمل' },
}

function fill(template: string, name: string, audience: string): string {
  return template.replace('{name}', name).replace('{audience}', audience)
}

export function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

export function generateDescription(input: GenInput, variation: Variation, lang: 'en' | 'ar'): string {
  const opener = fill(OPENERS[input.tone][lang], input.name, input.audience)
  const closer = fill(CLOSERS[input.tone][lang], input.name, input.audience)
  const feats = input.features
  if (variation === 'short') {
    const featPart = feats.length > 0 ? ` ${feats.slice(0, 2).join(lang === 'ar' ? ' و' : ' and ')}.` : ''
    return `${opener}${featPart} ${closer}`
  }
  if (variation === 'detailed') {
    const intro = FEATURE_INTRO[input.tone][lang]
    const bullets = feats.map((f) => (lang === 'ar' ? `• ${f}` : `• ${f}`)).join('\n')
    return `${opener}\n\n${intro}:\n${bullets}\n\n${closer}`
  }
  const kw = input.keywords.length > 0
    ? (lang === 'ar' ? ` مثالي لمن يبحث عن ${input.keywords.join('، ')}.` : ` Ideal for anyone searching for ${input.keywords.join(', ')}.`)
    : ''
  const featSentence = feats.length > 0
    ? (lang === 'ar'
      ? ` يتميز بـ ${feats.join('، ')}.`
      : ` It features ${feats.join(', ')}.`)
    : ''
  return `${opener}${featSentence}${kw} ${closer}`
}

export type SavedSet = {
  id: string
  name: string
  tone: Tone
  category: string
  short: string
  detailed: string
  seo: string
  createdAt: number
}
