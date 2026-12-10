'use client'

import React, { useCallback, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/context/LanguageContext'
import { toEnPath, toFrPath } from '@/lib/localePath'

type Lang = 'fr' | 'en'

// Pages that only exist in French: their English flag leads to the English home
const FR_ONLY = /^\/(mentions-legales|confidentialite)(\/|$)/

const samePath = (a: string, b: string) => {
  const norm = (p: string) => {
    let s = p
    try { s = decodeURIComponent(p) } catch {}
    return s.normalize('NFC').replace(/\/+$/, '') || '/'
  }
  return norm(a) === norm(b)
}

// Same path in the other language. Articles and séjours with their own English slug are
// redirected once by their page; the head's hreflang below gives the exact URL in the browser.
function fallbackPath(pathname: string, target: Lang) {
  if (target === 'fr') return toFrPath(pathname)
  return FR_ONLY.test(pathname) ? '/en' : toEnPath(pathname)
}

// The page's own hreflang alternate for the target language, if the head belongs to the current page
function hreflangPath(pathname: string, current: Lang, target: Lang): string | null {
  const link = (lang: Lang) => document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${lang}"]`)
  const self = link(current)
  const other = link(target)
  if (!self || !other) return null
  const selfPath = new URL(self.href).pathname
  if (!samePath(selfPath, pathname)) return null // head not yet updated after a client navigation
  const url = new URL(other.href)
  return url.pathname + url.search
}

// Next updates the head after a client navigation: follow it
function subscribeToHead(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.head, { childList: true, subtree: true, attributes: true })
  return () => observer.disconnect()
}

const FLAGS: { lang: Lang; label: string; src: string }[] = [
  { lang: 'fr', label: 'Français', src: '/flags/fr.svg' },
  { lang: 'en', label: 'English', src: '/flags/gb.svg' },
]

// Real links to the other language, so crawlers and agents can follow them
export default function LanguageSwitch({ variant = 'bar', onNavigate }: { variant?: 'bar' | 'menu'; onNavigate?: () => void }) {
  const pathname = usePathname() || '/'
  const { language } = useLanguage()
  const target: Lang = language === 'en' ? 'fr' : 'en'

  // Server HTML: the fallback path. Browser (and Googlebot, which renders): the exact hreflang URL.
  const href = useSyncExternalStore(
    subscribeToHead,
    useCallback(() => hreflangPath(pathname, language, target) || fallbackPath(pathname, target), [pathname, language, target]),
    () => fallbackPath(pathname, target),
  )

  const menu = variant === 'menu'
  const wrapper = menu
    ? 'flex items-center justify-center gap-6 mt-8 py-4 border-t border-white/10'
    : 'flex items-center gap-2 mr-4 px-3 py-1 bg-foreground/5 rounded-full border border-border'

  return (
    <div className={wrapper}>
      {FLAGS.map(({ lang, label, src }) => {
        const active = lang === language
        const content = menu ? (
          <>
            <img src={src} alt="" className="w-10 h-10 rounded-full object-cover ring-2 ring-accent/50" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white">{label}</span>
          </>
        ) : (
          <img src={src} alt="" className="w-full h-full object-cover" />
        )
        const className = menu
          ? `flex flex-col items-center gap-2 transition-all ${active ? 'scale-110' : 'opacity-40'}`
          : `w-6 h-6 rounded-full overflow-hidden transition-all duration-300 ${active ? 'ring-2 ring-accent scale-110' : 'opacity-40 hover:opacity-100'}`
        if (active) {
          return (
            <span key={lang} className={className} title={label} aria-current="true" {...(menu ? {} : { role: 'img', 'aria-label': label })}>
              {content}
            </span>
          )
        }
        return (
          <a
            key={lang}
            href={href}
            hrefLang={lang}
            lang={lang}
            onClick={onNavigate}
            className={className}
            title={label}
            aria-label={menu ? undefined : label}
          >
            {content}
          </a>
        )
      })}
    </div>
  )
}
