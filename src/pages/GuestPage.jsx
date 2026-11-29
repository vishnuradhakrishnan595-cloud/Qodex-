import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Archive, Bookmark, Box, Check, ChevronDown, Code2, Copy, Database,
  FileText, FolderTree, Globe2, LayoutDashboard, LockKeyhole, Menu,
  Search, ShieldCheck, Star, Tags, X
} from 'lucide-react'

const navItems = [
  ['Features', 'features'],
  ['Solutions', 'solutions'],
  ['Resources', 'resources'],
  ['Open Source', 'open-source'],
  ['Pricing', 'pricing']
]

const features = [
  [Code2, 'Code Snippets', 'Save reusable code, functions, and programming solutions in one organized library.'],
  [FileText, 'Technical Notes', 'Document programming concepts, debugging solutions, and development knowledge.'],
  [Bookmark, 'Bookmarks', 'Keep documentation, GitHub repositories, tutorials, and useful links accessible.'],
  [Tags, 'Categories and Tags', 'Organize your resources by programming language, framework, topic, and project.'],
  [Search, 'Search', 'Find snippets, notes, and bookmarks quickly with centralized search.'],
  [Globe2, 'Public Sharing', 'Share selected resources while keeping private information protected.']
]

const faqs = [
  ['What is Qodex?', 'Qodex is a personal developer knowledge workspace for code snippets, technical notes, and bookmarks.'],
  ['Is Qodex free?', 'Qodex can be used to build and organize your personal knowledge library. Availability of any future paid plans may be announced separately.'],
  ['Can I store snippets in multiple programming languages?', 'Yes. Snippets can be labeled with a language and organized with categories and tags.'],
  ['Can I save technical notes and bookmarks?', 'Yes. Qodex provides dedicated areas for notes, bookmarks, and reusable code snippets.'],
  ['Can I share resources publicly?', 'You can choose public visibility for resources you want other users to discover. Private resources remain private.'],
  ['How is my private data protected?', 'Qodex uses Supabase authentication and PostgreSQL Row Level Security policies that limit database access to authorized users.']
]

function QodexMark({ small = false }) {
  return (
    <span className={`inline-flex items-center justify-center rounded-md border border-[#30363D] bg-[#161B22] ${small ? 'h-7 w-7' : 'h-8 w-8'}`}>
      <Archive size={small ? 15 : 17} className="text-[#E6EDF3]" />
    </span>
  )
}

function WorkspacePreview() {
  const snippets = [
    ['FastAPI auth dependency', 'Python', '2h ago'],
    ['React protected route', 'JavaScript', 'Yesterday'],
    ['Postgres RLS policy', 'SQL', '2d ago']
  ]

  return (
    <div className="overflow-hidden rounded-md border border-[#30363D] bg-[#0D1117] shadow-[0_18px_50px_rgba(0,0,0,0.28)]">
      <div className="flex h-11 items-center justify-between border-b border-[#30363D] bg-[#161B22] px-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
          <QodexMark small />
          <span>qodex / workspace</span>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex h-7 w-44 items-center gap-2 rounded-md border border-[#30363D] bg-[#0D1117] px-2 text-xs text-[#6E7681]">
            <Search size={12} /> Search resources
          </div>
          <button className="rounded-md border border-[#238636] bg-[#238636] px-2.5 py-1 text-xs font-medium text-white">New</button>
          <div className="h-7 w-7 rounded-full border border-[#30363D] bg-[#30363D]" />
        </div>
      </div>

      <div className="grid min-h-[390px] grid-cols-[150px_minmax(0,1fr)] md:grid-cols-[180px_minmax(0,1fr)]">
        <aside className="border-r border-[#30363D] bg-[#161B22] p-3">
          <nav className="space-y-1 text-xs">
            {[
              [LayoutDashboard, 'Overview', true],
              [Code2, 'Snippets', false],
              [Bookmark, 'Bookmarks', false],
              [FileText, 'Notes', false],
              [FolderTree, 'Categories', false],
              [Star, 'Favorites', false]
            ].map(([Icon, label, active]) => (
              <div key={label} className={`flex items-center gap-2 rounded-md px-2.5 py-2 ${active ? 'border border-[#30363D] bg-[#21262D] text-[#E6EDF3]' : 'text-[#9198A1]'}`}>
                <Icon size={13} /> {label}
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <p className="text-xs text-[#9198A1]">Workspace overview</p>
              <h3 className="mt-1 text-base font-semibold text-[#E6EDF3]">Welcome back, Developer</h3>
            </div>
            <span className="rounded-full border border-[#30363D] px-2 py-1 text-[10px] text-[#3FB950]">Synced</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              ['Snippets', '18'], ['Bookmarks', '12'], ['Notes', '9']
            ].map(([label, value]) => (
              <div key={label} className="rounded-md border border-[#30363D] bg-[#161B22] p-3">
                <p className="text-[10px] text-[#9198A1]">{label}</p>
                <p className="mt-1 text-lg font-semibold text-[#E6EDF3]">{value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-md border border-[#30363D]">
            <div className="flex items-center justify-between border-b border-[#30363D] px-3 py-2">
              <span className="text-xs font-semibold text-[#E6EDF3]">Recently saved</span>
              <span className="text-[10px] text-[#2F81F7]">View all</span>
            </div>
            {snippets.map(([title, language, time], index) => (
              <div key={title} className={`flex items-center gap-3 px-3 py-2.5 ${index ? 'border-t border-[#21262D]' : ''}`}>
                <Code2 size={14} className="shrink-0 text-[#9198A1]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[#E6EDF3]">{title}</p>
                  <p className="mt-0.5 text-[10px] text-[#6E7681]">{language}</p>
                </div>
                <span className="text-[10px] text-[#6E7681]">{time}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-md border border-[#30363D] p-3">
              <div className="flex items-center gap-2 text-[11px] text-[#E6EDF3]"><Bookmark size={12} /> Recent bookmarks</div>
              <p className="mt-2 text-[10px] text-[#6E7681]">PostgreSQL documentation</p>
            </div>
            <div className="rounded-md border border-[#30363D] p-3">
              <div className="flex items-center gap-2 text-[11px] text-[#E6EDF3]"><FileText size={12} /> Technical notes</div>
              <p className="mt-2 text-[10px] text-[#6E7681]">Database indexing review</p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function GuestPage() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [copied, setCopied] = useState(false)

  const copyCode = async () => {
    const code = `from fastapi import Depends, HTTPException\nfrom fastapi.security import HTTPBearer\n\nsecurity = HTTPBearer()\n\ndef require_authenticated_user(token=Depends(security)):\n    if not token:\n        raise HTTPException(status_code=401, detail="Unauthorized")\n    return token`
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#E6EDF3]" style={{ fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif' }}>
      <header className="sticky top-0 z-50 border-b border-[#30363D] bg-[#010409]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center px-4 lg:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-bold tracking-[0.06em] text-[#E6EDF3]">
            <QodexMark /> QODEX
          </Link>

          <nav className="ml-8 hidden items-center gap-6 lg:flex">
            {navItems.map(([label, id]) => (
              <a key={label} href={`#${id}`} className="text-sm font-medium text-[#9198A1] transition-colors hover:text-[#E6EDF3]">{label}</a>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="hidden h-9 w-48 items-center gap-2 rounded-md border border-[#30363D] bg-[#0D1117] px-3 text-sm text-[#6E7681] md:flex">
              <Search size={15} /> <span>Search Qodex...</span>
            </div>
            <Link to="/login" className="hidden rounded-md px-3 py-2 text-sm text-[#E6EDF3] hover:text-[#58A6FF] sm:block">Sign in</Link>
            <Link to="/register" className="hidden rounded-md border border-[#F0F6FC]/30 px-3 py-2 text-sm font-medium text-[#E6EDF3] hover:border-[#8B949E] sm:block">Sign up</Link>
            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              className="rounded-md p-2 text-[#9198A1] hover:bg-[#161B22] hover:text-[#E6EDF3] lg:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[#30363D] bg-[#010409] px-4 py-4 lg:hidden">
            <div className="mx-auto max-w-[1200px] space-y-1">
              {navItems.map(([label, id]) => (
                <a key={label} onClick={() => setMobileOpen(false)} href={`#${id}`} className="block rounded-md px-3 py-2.5 text-sm text-[#C9D1D9] hover:bg-[#161B22]">{label}</a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#30363D] pt-3">
                <Link to="/login" className="rounded-md border border-[#30363D] px-3 py-2 text-center text-sm">Sign in</Link>
                <Link to="/register" className="rounded-md border border-[#238636] bg-[#238636] px-3 py-2 text-center text-sm font-medium">Sign up</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-16 lg:grid-cols-[0.82fr_1.18fr] lg:px-6 lg:py-24">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#30363D] px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-[#9198A1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3FB950]" /> THE DEVELOPER KNOWLEDGE PLATFORM
            </div>
            <h1 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight text-[#E6EDF3] sm:text-5xl lg:text-[56px]">
              Build your personal<br className="hidden sm:block" /> developer knowledge hub.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#9198A1] sm:text-lg">
              Save code snippets, organize technical notes, bookmark useful resources, and keep everything you learn in one searchable workspace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="inline-flex h-11 items-center justify-center rounded-md bg-[#238636] px-5 text-sm font-semibold text-white hover:bg-[#2EA043]">Sign up for Qodex</Link>
              <a href="#features" className="inline-flex h-11 items-center justify-center rounded-md border border-[#30363D] bg-[#21262D] px-5 text-sm font-medium text-[#E6EDF3] hover:border-[#8B949E]">Explore features</a>
            </div>
            <p className="mt-5 text-xs text-[#6E7681]">Your knowledge. Your workflow. Always within reach.</p>
          </div>
          <WorkspacePreview />
        </section>

        <section id="features" className="border-y border-[#21262D] bg-[#010409] py-20">
          <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
            <div className="mb-8">
              <p className="text-sm font-semibold text-[#58A6FF]">Workspace features</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Everything developers need to stay organized.</h2>
            </div>
            <div className="grid border-l border-t border-[#30363D] md:grid-cols-2 lg:grid-cols-3">
              {features.map(([Icon, title, description]) => (
                <div key={title} className="min-h-52 border-b border-r border-[#30363D] p-6 transition-colors hover:bg-[#161B22]">
                  <Icon size={21} className="text-[#58A6FF]" />
                  <h3 className="mt-5 font-semibold text-[#E6EDF3]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#9198A1]">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="solutions" className="mx-auto max-w-[1200px] px-4 py-20 lg:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">Your knowledge, organized in three steps.</h2>
          <div className="mt-10 grid border border-[#30363D] md:grid-cols-3">
            {[
              ['01', 'Create your account', 'Register and access your personal developer workspace.'],
              ['02', 'Save what you learn', 'Add code snippets, technical notes, and useful bookmarks.'],
              ['03', 'Find it when you need it', 'Search your saved resources and reuse your knowledge.']
            ].map(([number, title, description], index) => (
              <div key={number} className={`p-6 ${index ? 'border-t border-[#30363D] md:border-l md:border-t-0' : ''}`}>
                <span className="font-mono text-xs text-[#58A6FF]">{number}</span>
                <h3 className="mt-5 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#9198A1]">{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="resources" className="border-y border-[#21262D] bg-[#010409] py-20">
          <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
            <h2 className="text-3xl font-bold tracking-tight">Built for the way developers work.</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-[#30363D] p-6">
                <p className="text-sm font-semibold text-[#9198A6]">Without Qodex</p>
                <ul className="mt-5 space-y-4 text-sm text-[#9198A1]">
                  {['Code scattered across files.', 'Bookmarks lost in browsers.', 'Notes stored in different applications.', 'Repeated searching for solutions.'].map((item) => (
                    <li key={item} className="flex items-start gap-3"><X size={15} className="mt-0.5 shrink-0 text-[#F85149]" /> {item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-[#238636]/50 bg-[#161B22] p-6">
                <p className="text-sm font-semibold text-[#E6EDF3]">With Qodex</p>
                <ul className="mt-5 space-y-4 text-sm text-[#C9D1D9]">
                  {['Centralized code library.', 'Organized bookmarks.', 'Structured technical notes.', 'Searchable development knowledge.'].map((item) => (
                    <li key={item} className="flex items-start gap-3"><Check size={15} className="mt-0.5 shrink-0 text-[#3FB950]" /> {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="open-source" className="mx-auto max-w-[1200px] px-4 py-20 lg:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-[#58A6FF]">Code library</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Keep your useful code close.</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-[#9198A1]">Save complete implementations, small helpers, and proven solutions with a language, category, and tags.</p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full border border-[#30363D] px-2.5 py-1 text-[#58A6FF]">Python</span>
                <span className="rounded-full border border-[#30363D] px-2.5 py-1 text-[#9198A6]">Authentication</span>
                <span className="rounded-full border border-[#30363D] px-2.5 py-1 text-[#9198A6]">#fastapi</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-[#30363D] bg-[#0D1117]">
              <div className="flex items-center justify-between border-b border-[#30363D] bg-[#161B22] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs"><span className="text-[#9198A6]">Python</span><span className="text-[#30363D]">/</span><span className="font-mono text-[#E6EDF3]">authentication.py</span></div>
                <button type="button" onClick={copyCode} className="flex items-center gap-1.5 rounded-md border border-[#30363D] px-2 py-1 text-xs text-[#C9D1D9] hover:bg-[#21262D]">
                  {copied ? <Check size={12} className="text-[#3FB950]" /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 text-[#C9D1D9]"><code>{`from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer

security = HTTPBearer()

def require_authenticated_user(token=Depends(security)):
    if not token:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return token`}</code></pre>
            </div>
          </div>
        </section>

        <section id="pricing" className="border-y border-[#21262D] bg-[#010409] py-20">
          <div className="mx-auto max-w-[1200px] px-4 lg:px-6">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Your knowledge stays yours.</h2>
                <p className="mt-4 text-sm leading-6 text-[#9198A1]">A straightforward account and database model designed around private resources and explicit public sharing.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  [LockKeyhole, 'Supabase authentication', 'Secure account access through email and password authentication.'],
                  [Database, 'PostgreSQL database', 'Your resources are stored in a managed relational database.'],
                  [ShieldCheck, 'Row Level Security', 'Database policies restrict access to authorized record owners.'],
                  [Globe2, 'Visibility controls', 'Choose private storage or explicitly share public resources.']
                ].map(([Icon, title, description]) => (
                  <div key={title} className="rounded-md border border-[#30363D] p-5">
                    <Icon size={18} className="text-[#3FB950]" />
                    <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#9198A1]">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[900px] px-4 py-20 lg:px-6">
          <h2 className="text-3xl font-bold tracking-tight">Frequently asked questions</h2>
          <div className="mt-8 divide-y divide-[#30363D] border-y border-[#30363D]">
            {faqs.map(([question, answer], index) => {
              const open = openFaq === index
              return (
                <div key={question}>
                  <button type="button" onClick={() => setOpenFaq(open ? -1 : index)} className="flex w-full items-center justify-between py-5 text-left text-sm font-semibold hover:text-[#58A6FF]" aria-expanded={open}>
                    {question}<ChevronDown size={16} className={`shrink-0 text-[#9198A1] transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <p className="pb-5 pr-8 text-sm leading-6 text-[#9198A1]">{answer}</p>}
                </div>
              )
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-4 pb-20 lg:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-md border border-[#30363D] bg-[#161B22] p-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Your next useful idea deserves a place.</h2>
              <p className="mt-2 text-sm text-[#9198A1]">Start building your personal developer knowledge library with Qodex.</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Link to="/register" className="rounded-md bg-[#238636] px-5 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#2EA043]">Create your account</Link>
              <Link to="/login" className="rounded-md border border-[#30363D] bg-[#21262D] px-5 py-2.5 text-center text-sm font-medium text-[#E6EDF3] hover:border-[#8B949E]">Sign in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#30363D] bg-[#010409]">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_repeat(3,1fr)] lg:px-6">
          <div>
            <div className="flex items-center gap-2 font-bold tracking-[0.06em]"><QodexMark /> QODEX</div>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#6E7681]">Your personal developer knowledge hub for code, notes, and resources.</p>
          </div>
          <div>
            <p className="text-sm font-semibold">Product</p>
            <div className="mt-3 space-y-2 text-sm text-[#9198A1]"><a href="#features" className="block hover:text-[#58A6FF]">Features</a><Link to="/login" className="block hover:text-[#58A6FF]">Sign in</Link><Link to="/register" className="block hover:text-[#58A6FF]">Sign up</Link></div>
          </div>
          <div>
            <p className="text-sm font-semibold">Resources</p>
            <div className="mt-3 space-y-2 text-sm text-[#9198A1]"><a href="#resources" className="block hover:text-[#58A6FF]">Documentation</a><a href="#open-source" className="block hover:text-[#58A6FF]">Code preview</a></div>
          </div>
          <div>
            <p className="text-sm font-semibold">Company</p>
            <div className="mt-3 space-y-2 text-sm text-[#9198A1]"><a href="#pricing" className="block hover:text-[#58A6FF]">Privacy</a><a href="#pricing" className="block hover:text-[#58A6FF]">Terms</a></div>
          </div>
        </div>
      </footer>
    </div>
  )
}
