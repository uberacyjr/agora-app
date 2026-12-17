import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

const at = vi.hoisted(() => ({ url: '/' }))
vi.hoisted(() => {
  const profile = { name: 'Alex', avatar: { face: '🧑🏽', color: '#fff' }, cityId: 'lisbon' }
  const saved = JSON.stringify({ state: { me: profile, actions: [] }, version: 2 })
  vi.stubGlobal('window', { localStorage: { getItem: () => saved, setItem: () => {} } })
})

// Without a browser, the app opens at `at.url` and a redirect shows where it would go.
vi.mock('react-router-dom', async (original) => {
  const router = await original<typeof import('react-router-dom')>()
  return {
    ...router,
    BrowserRouter: ({ children }: { children: ReactNode }) => <router.MemoryRouter initialEntries={[at.url]}>{children}</router.MemoryRouter>,
    Navigate: ({ to }: { to: Parameters<typeof router.createPath>[0] }) => <output data-to={router.createPath(to)} />,
  }
})

// A string render reads a store's initial state; the saved profile is only in the current one.
vi.mock('zustand', async (original) => {
  const zustand = await original<typeof import('zustand')>()
  return {
    ...zustand,
    create: (init?: Init) => (init ? hook(init) : hook),
  }
  type Init = import('zustand').StateCreator<unknown>
  function hook(init: Init) {
    const api = zustand.createStore(init)
    api.getInitialState = api.getState
    return Object.assign((selector: (state: unknown) => unknown) => zustand.useStore(api, selector), api)
  }
})

const { App } = await import('./App')

/** Where opening `url` sends me. */
function redirectOf(url: string) {
  at.url = url
  return renderToString(<App />).match(/data-to="([^"]*)"/)?.[1].replaceAll('&amp;', '&')
}

describe('older addresses', () => {
  it.each([
    ['/square', '/causes'],
    ['/square?cause=c1', '/causes?cause=c1'],
    ['/square?propose=farolim&demo', '/causes?propose=farolim&demo'],
    ['/square?propose', '/causes?propose'],
    ['/office', '/causes'],
  ])('sends %s to %s', (from, to) => {
    expect(redirectOf(from)).toBe(to)
  })
})

describe('a shared link', () => {
  // A visitor without a profile is sent to /welcome with the query; once onboarded, /welcome passes it on.
  it.each([
    ['/welcome?cause=c1', '/causes?cause=c1'],
    ['/welcome?shared=abc&demo', '/causes?shared=abc&demo'],
  ])('brings %s back to %s after onboarding', (from, to) => {
    expect(redirectOf(from)).toBe(to)
  })
})

describe('the Institutions sample line', () => {
  const line = 'These institutions, stories, and causes are samples (invented names).'
  const footer = 'the institutions, causes and people here are samples'

  function render(url: string) {
    at.url = url
    return renderToString(<App />)
  }

  it.each(['/institutions', '/institutions?demo'])('stays in the list header on %s', (url) => {
    const html = render(url)
    expect(html).toContain(line)
    expect(html).toContain(footer)
  })

  it.each(['/institutions?institution=farolim', '/institutions?institution=farolim&demo'])(
    'is gone from the institution header on %s, while the footer keeps its note',
    (url) => {
      const html = render(url)
      expect(html).toContain('<h1')
      expect(html).not.toContain(line)
      expect(html).toContain('A sample contact: it is invented and reaches nobody.')
      expect(html).toContain(footer)
    },
  )
})
