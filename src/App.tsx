import { useEffect, useRef, useState } from 'react'
import {
  Check, Copy, Globe, MagnifyingGlass, Tag, Trash,
} from '@phosphor-icons/react'
import { useI18n, type Lang } from './i18n.ts'
import {
  generateDescription, wordCount, type SavedSet, type Tone, type Variation,
} from './engine.ts'

const CATEGORIES = ['fashion', 'electronics', 'home', 'beauty', 'food', 'sports', 'toys']
const TONES: Tone[] = ['professional', 'friendly', 'luxury', 'playful', 'concise']
const AUDIENCES = ['adults', 'kids', 'teens', 'families', 'professionals', 'students']
const VARIATIONS: Variation[] = ['short', 'detailed', 'seo']
const SAVE_KEY = 'descripta-sets'
const LANG_KEY = 'descripta-lang'

function Tagline({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  return (
    <p ref={ref} className="heading-3 mx-auto max-w-2xl text-center text-[#181818]">
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block transition-opacity duration-500" style={{ transitionTimingFunction: 'cubic-bezier(0.22,1,0.36,1)', transitionDelay: `${i * 70}ms`, opacity: visible ? 1 : 0.3 }}>
          {w}&nbsp;
        </span>
      ))}
    </p>
  )
}

export default function App() {
  const { lang, setLang, t } = useI18n(LANG_KEY)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('fashion')
  const [features, setFeatures] = useState('')
  const [tone, setTone] = useState<Tone>('friendly')
  const [audience, setAudience] = useState('families')
  const [keywords, setKeywords] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [current, setCurrent] = useState<SavedSet | null>(null)
  const [saved, setSaved] = useState<SavedSet[]>(() => {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) ?? '[]') as SavedSet[] } catch { return [] }
  })
  const [search, setSearch] = useState('')
  const [copiedKey, setCopiedKey] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)) } catch { /* ignore */ }
  }, [saved])

  const featureList = features.split('\n').map((f) => f.trim()).filter(Boolean)
  const keywordList = keywords.split(',').map((k) => k.trim()).filter(Boolean)
  const filtered = saved.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))

  const handleGenerate = () => {
    const errs: string[] = []
    if (!name.trim()) errs.push(t('productNameRequired'))
    if (featureList.length === 0) errs.push(t('featuresRequired'))
    setErrors(errs)
    if (errs.length > 0) return
    setLoading(true)
    window.setTimeout(() => {
      const audienceLabel = t(`audience${audience[0].toUpperCase()}${audience.slice(1)}`)
      const input = { name: name.trim(), features: featureList, audience: audienceLabel, keywords: keywordList, tone }
      const l = lang as Lang
      setCurrent({
        id: `set-${Date.now()}`,
        name: name.trim(),
        tone,
        category,
        short: generateDescription(input, 'short', l),
        detailed: generateDescription(input, 'detailed', l),
        seo: generateDescription(input, 'seo', l),
        createdAt: Date.now(),
      })
      setLoading(false)
    }, 700)
  }

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(''), 2000)
    } catch { /* clipboard unavailable */ }
  }

  const saveCurrent = () => {
    if (!current || saved.some((s) => s.id === current.id)) return
    setSaved((prev) => [current, ...prev])
    setNotice(t('saved'))
    window.setTimeout(() => setNotice(''), 2000)
  }

  const inputCls = 'w-full rounded-xl border border-[#d4d4d4] bg-white px-4 py-3 text-base text-[#181818] outline-none focus:border-[#B45309]'
  const labelCls = 'mb-2 block text-sm font-semibold text-[#181818]'

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#181818]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold">
        {t('skipToContent')}
      </a>
      <header className="sticky top-4 z-20 mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-[#e5e5e5] bg-white/90 px-4 py-3 shadow-sm backdrop-blur sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B45309] text-white">
            <Tag size={20} weight="fill" />
          </span>
          <span className="text-xl font-semibold">{t('appName')}</span>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label={t('language')}>
          <Globe size={18} className="text-[#666666]" />
          <button type="button" onClick={() => setLang('en')} className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-300 ${lang === 'en' ? 'bg-[#B45309] text-white' : 'bg-[#f5f5f5] text-[#181818]'}`}>{t('english')}</button>
          <button type="button" onClick={() => setLang('ar')} className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-300 ${lang === 'ar' ? 'bg-[#B45309] text-white' : 'bg-[#f5f5f5] text-[#181818]'}`}>{t('arabic')}</button>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="py-16 text-center sm:py-24">
          <p className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-2 text-xs font-semibold text-[#B45309]">
            <Tag size={14} weight="fill" /> {t('demoNote')}
          </p>
          <h1 className="hero-gradient heading-1 mx-auto max-w-2xl">{t('heroTitle')}</h1>
          <p className="body-3 mx-auto mt-4 max-w-2xl text-[#525252]">{t('heroSub')}</p>
        </section>

        <section className="pb-16"><Tagline text={t('tagline')} /></section>

        <section className="grid gap-6 pb-16 lg:grid-cols-5" aria-label={t('yourProduct')}>
          <form className="rounded-2xl border border-[#e5e5e5] bg-white p-6 lg:col-span-2" onSubmit={(e) => { e.preventDefault(); handleGenerate() }}>
            <h2 className="heading-6 mb-6">{t('yourProduct')}</h2>
            <div className="mb-4">
              <label htmlFor="name" className={labelCls}>{t('productName')}</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('productNamePlaceholder')} className={inputCls} />
            </div>
            <div className="mb-4">
              <label htmlFor="category" className={labelCls}>{t('category')}</label>
              <select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{t(`category${c[0].toUpperCase()}${c.slice(1)}`)}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="features" className={labelCls}>{t('features')}</label>
              <textarea id="features" rows={4} value={features} onChange={(e) => setFeatures(e.target.value)} placeholder={t('featuresPlaceholder')} className={inputCls} />
            </div>
            <div className="mb-4">
              <label htmlFor="tone" className={labelCls}>{t('tone')}</label>
              <select id="tone" value={tone} onChange={(e) => setTone(e.target.value as Tone)} className={inputCls}>
                {TONES.map((tn) => <option key={tn} value={tn}>{t(`tone${tn[0].toUpperCase()}${tn.slice(1)}`)}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label htmlFor="audience" className={labelCls}>{t('audience')}</label>
              <select id="audience" value={audience} onChange={(e) => setAudience(e.target.value)} className={inputCls}>
                {AUDIENCES.map((a) => <option key={a} value={a}>{t(`audience${a[0].toUpperCase()}${a.slice(1)}`)}</option>)}
              </select>
            </div>
            <div className="mb-6">
              <label htmlFor="keywords" className={labelCls}>{t('keywords')}</label>
              <input id="keywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={t('keywordsPlaceholder')} className={inputCls} />
            </div>
            {errors.length > 0 && (
              <div className="mb-4 rounded-xl bg-[#FEF2F2] p-4" role="alert">
                {errors.map((e) => <p key={e} className="text-sm font-medium text-[#B91C1C]">{e}</p>)}
              </div>
            )}
            <button type="submit" disabled={loading} className="button-md w-full rounded-xl bg-[#B45309] px-3 py-2 text-white transition-colors duration-300 hover:bg-[#92400E] disabled:opacity-60">
              {loading ? t('generating') : t('generate')}
            </button>
          </form>

          <div className="lg:col-span-3">
            <h2 className="heading-5 mb-4">{t('resultsTitle')}</h2>
            {loading && (
              <div className="space-y-4" aria-live="polite">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skeleton rounded-2xl border border-[#e5e5e5] bg-white p-6">
                    <div className="mb-3 h-6 w-1/3 rounded bg-[#e5e5e5]" />
                    <div className="mb-2 h-4 w-full rounded bg-[#e5e5e5]" />
                    <div className="h-4 w-2/3 rounded bg-[#e5e5e5]" />
                  </div>
                ))}
              </div>
            )}
            {!loading && !current && (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#d4d4d4] bg-white p-12 text-center">
                <Tag size={40} className="mb-4 text-[#B45309]" />
                <p className="body-3 text-[#525252]">{t('resultsEmpty')}</p>
              </div>
            )}
            {!loading && current && (
              <div className="space-y-4">
                {VARIATIONS.map((v) => {
                  const text = current[v]
                  return (
                    <article key={v} className="rise-in rounded-2xl border border-[#e5e5e5] bg-white p-6">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="title-1">{t(`variation${v[0].toUpperCase()}${v.slice(1)}`)}</h3>
                        <span className="rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#B45309]">
                          {wordCount(text)} {t('words')}
                        </span>
                      </div>
                      <p className="body-3 whitespace-pre-line text-[#525252]">{text}</p>
                      <button type="button" onClick={() => copyText(`${current.id}-${v}`, text)} className="mt-4 flex items-center gap-2 rounded-xl bg-[#f5f5f5] px-3 py-2 text-sm font-semibold transition-colors duration-300">
                        {copiedKey === `${current.id}-${v}` ? <Check size={16} /> : <Copy size={16} />}
                        {copiedKey === `${current.id}-${v}` ? t('copied') : t('copy')}
                      </button>
                    </article>
                  )
                })}
                <button type="button" onClick={saveCurrent} disabled={saved.some((s) => s.id === current.id)} className="button-md w-full rounded-xl bg-[#B45309] px-3 py-2 text-white transition-colors duration-300 hover:bg-[#92400E] disabled:opacity-60">
                  {saved.some((s) => s.id === current.id) ? t('saved') : t('saveSet')}
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="pb-16" aria-label={t('history')}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="heading-5">{t('history')} ({saved.length})</h2>
            {saved.length > 0 && (
              <button type="button" onClick={() => setSaved([])} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-[#B91C1C] transition-colors duration-300">
                <Trash size={16} /> {t('clearHistory')}
              </button>
            )}
          </div>
          <div className="relative mb-4 max-w-md">
            <MagnifyingGlass size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-[#666666]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchPlaceholder')} aria-label={t('searchHistory')} className="w-full rounded-xl border border-[#d4d4d4] bg-white py-3 pe-4 ps-12 text-base outline-none focus:border-[#B45309]" />
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d4d4d4] bg-white p-8 text-center">
              <p className="body-3 text-[#525252]">{t('historyEmpty')}</p>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {filtered.map((s) => (
                <li key={s.id} className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="title-2">{s.name}</h3>
                    <button type="button" aria-label={t('clearHistory')} onClick={() => setSaved((prev) => prev.filter((x) => x.id !== s.id))} className="rounded-lg p-2 text-[#666666] transition-colors duration-300 hover:bg-[#f5f5f5]">
                      <Trash size={16} />
                    </button>
                  </div>
                  <p className="caption-4 mb-3 text-[#666666]">
                    {t(`category${s.category[0].toUpperCase()}${s.category.slice(1)}`)} · {t(`tone${s.tone[0].toUpperCase()}${s.tone.slice(1)}`)}
                  </p>
                  <p className="body-6 mb-4 line-clamp-3 text-[#525252]">{s.short}</p>
                  <button type="button" onClick={() => setCurrent(s)} className="rounded-xl bg-[#f5f5f5] px-3 py-2 text-sm font-semibold transition-colors duration-300">{t('view')}</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="pb-16" aria-label={t('howTitle')}>
          <h2 className="heading-5 mb-6 text-center">{t('howTitle')}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
                <span className="mb-4 flex h-8 w-8 items-center justify-center rounded-full bg-[#B45309] text-sm font-semibold text-white">{n}</span>
                <h3 className="title-2 mb-2">{t(`howStep${n}Title`)}</h3>
                <p className="body-6 text-[#525252]">{t(`howStep${n}Body`)}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e5e5e5] bg-white py-8">
        <p className="caption-5 mx-auto max-w-6xl px-4 text-center text-[#666666] sm:px-6">{t('footerNote')}</p>
      </footer>
      {notice && (
        <p className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-[#181818] px-4 py-2 text-sm font-semibold text-white shadow-lg" role="status">{notice}</p>
      )}
    </div>
  )
}
