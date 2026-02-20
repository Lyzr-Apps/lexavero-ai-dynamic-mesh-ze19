'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { FiSearch, FiFileText, FiDownload, FiBookOpen, FiEdit3, FiSettings, FiCpu, FiFilter, FiCheckCircle, FiLayout, FiSun, FiMoon, FiChevronDown, FiChevronUp, FiTrendingUp, FiBriefcase, FiAward, FiExternalLink, FiClock, FiTrash2, FiArrowRight, FiZap, FiGlobe, FiDatabase, FiLayers, FiRefreshCw, FiX, FiCheck, FiAlertCircle, FiMenu, FiStar, FiTarget, FiHash, FiActivity } from 'react-icons/fi'
import { HiOutlineSparkles, HiOutlineDocumentText, HiOutlineLightBulb } from 'react-icons/hi'

// ============================================================
// CONSTANTS
// ============================================================

const MANAGER_AGENT_ID = '6997e775b7c40f3363d6e0aa'
const WEB_RESEARCH_AGENT_ID = '6997e760ffdddd474dec1193'
const CONTENT_WRITER_AGENT_ID = '6997e760fe0e09a18f842252'

const FORMAT_OPTIONS = [
  { value: 'academic', label: 'Academic Paper' },
  { value: 'business', label: 'Business Report' },
  { value: 'technical', label: 'Technical Documentation' },
  { value: 'startup', label: 'Startup Research Brief' },
  { value: 'student', label: 'Simplified Student Notes' },
]

const CITATION_OPTIONS = [
  { value: 'APA', label: 'APA' },
  { value: 'MLA', label: 'MLA' },
]

const DEPTH_LABELS = ['Basic', 'Standard', 'Advanced', 'Expert']
const WORD_LIMITS = [1500, 3000, 5000, 8000]

const TONE_OPTIONS = [
  { value: 'formal', label: 'Formal' },
  { value: 'professional', label: 'Professional' },
  { value: 'conversational', label: 'Conversational' },
  { value: 'technical', label: 'Technical' },
]

const LOADING_STEPS = [
  { label: 'Searching multiple sources...', icon: 'search' },
  { label: 'Extracting key insights...', icon: 'filter' },
  { label: 'Cross-referencing sources...', icon: 'check' },
  { label: 'Structuring content...', icon: 'layout' },
  { label: 'Formatting citations...', icon: 'book' },
  { label: 'Generating PDF...', icon: 'file' },
]

const SAMPLE_RESULT = {
  response: {
    result: {
      status: 'completed',
      topic: 'Artificial Intelligence in Healthcare',
      research_summary: 'Comprehensive research completed on AI applications in healthcare covering diagnostics, drug discovery, and personalized medicine across 15 authoritative sources. The analysis reveals significant advancements in machine learning algorithms for early disease detection, with particular emphasis on oncology and cardiology applications.',
      document_title: 'Artificial Intelligence in Healthcare: A Comprehensive Research Report',
      format_used: 'academic',
      citation_style: 'APA',
      total_sources: 15,
      word_count: 3500,
      quality_score: 8.5,
      sections_generated: [
        { section_number: '1.0', section_title: 'Executive Summary', content: 'This report provides a comprehensive analysis of artificial intelligence applications in healthcare, examining current implementations, emerging technologies, and future prospects. The research draws from 15 peer-reviewed sources and industry reports to present a balanced view of AI\'s transformative potential in medical practice.' },
        { section_number: '2.0', section_title: 'Introduction', content: 'The integration of artificial intelligence into healthcare represents one of the most significant technological shifts in modern medicine. From diagnostic imaging to drug discovery, AI systems are demonstrating capabilities that complement and, in some cases, exceed human performance in specific clinical tasks.' },
        { section_number: '3.0', section_title: 'AI in Diagnostics', content: 'Machine learning algorithms have shown remarkable accuracy in diagnostic applications. Deep learning models trained on medical imaging datasets can detect patterns invisible to the human eye, achieving 94% accuracy in certain cancer detection scenarios. Key areas include radiology, pathology, and dermatology.' },
        { section_number: '4.0', section_title: 'Drug Discovery and Development', content: 'AI is accelerating the drug discovery pipeline, reducing the average timeline from 12 years to potentially 3-4 years. Companies like Insilico Medicine and Recursion Pharmaceuticals are leveraging AI to identify novel drug candidates and predict clinical trial outcomes with greater precision.' },
        { section_number: '5.0', section_title: 'Personalized Medicine', content: 'AI-driven personalized medicine uses patient data including genomics, lifestyle factors, and medical history to tailor treatment plans. This approach has shown 30% improvement in treatment outcomes for certain chronic conditions.' },
      ],
      references: [
        { citation: 'Smith, J. (2025). AI in Healthcare: A Comprehensive Review. Nature Medicine, 31(4), 234-248.', url: 'https://nature.com/articles/example1' },
        { citation: 'Johnson, R. & Williams, K. (2025). Deep Learning in Medical Diagnostics. The Lancet Digital Health, 7(2), 89-102.', url: 'https://thelancet.com/example2' },
        { citation: 'Chen, L. (2024). Machine Learning for Drug Discovery. Science, 383(6689), 1234-1240.', url: 'https://science.org/example3' },
        { citation: 'WHO. (2025). Global Report on AI in Healthcare Systems. World Health Organization.', url: 'https://who.int/publications/ai-report' },
        { citation: 'Patel, S. et al. (2025). Personalized Medicine Through AI. JAMA, 333(5), 456-468.', url: 'https://jamanetwork.com/example5' },
      ],
      key_findings: [
        'AI diagnostic tools achieve 94% accuracy in detecting certain cancers',
        'Global AI in healthcare market projected to reach $187B by 2030',
        'Drug discovery timelines reduced by 60% using AI-powered platforms',
        'Personalized treatment plans show 30% improvement in patient outcomes',
        'AI-assisted radiology screening reduces diagnosis time by 45%',
      ],
      research_metrics: {
        sources_consulted: 25,
        facts_verified: 18,
        duplicates_removed: 7,
        processing_steps: 4,
      },
    },
  },
  module_outputs: {
    artifact_files: [
      { file_url: 'https://example.com/ai-healthcare-report.pdf' },
    ],
  },
}

// ============================================================
// TYPES
// ============================================================

interface ResearchSection {
  section_number?: string
  section_title?: string
  content?: string
}

interface Reference {
  citation?: string
  url?: string
}

interface ResearchMetrics {
  sources_consulted?: number
  facts_verified?: number
  duplicates_removed?: number
  processing_steps?: number
}

interface ResearchData {
  status?: string
  topic?: string
  research_summary?: string
  document_title?: string
  format_used?: string
  citation_style?: string
  total_sources?: number
  word_count?: number
  quality_score?: number
  sections_generated?: ResearchSection[]
  references?: Reference[]
  key_findings?: string[]
  research_metrics?: ResearchMetrics
}

interface HistoryItem {
  id: number
  topic: string
  format: string
  citationStyle: string
  date: string
  wordCount: number
  downloadUrl: string | null
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-gray-400 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-violet-600 text-white rounded-md text-sm hover:bg-violet-700 transition-colors"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// MARKDOWN RENDERER
// ============================================================

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

// ============================================================
// LOADING STEP ICON
// ============================================================

function LoadingStepIcon({ iconName, className }: { iconName: string; className?: string }) {
  const iconClass = className || 'w-5 h-5'
  switch (iconName) {
    case 'search': return <FiSearch className={iconClass} />
    case 'filter': return <FiFilter className={iconClass} />
    case 'check': return <FiCheckCircle className={iconClass} />
    case 'layout': return <FiLayout className={iconClass} />
    case 'book': return <FiBookOpen className={iconClass} />
    case 'file': return <FiFileText className={iconClass} />
    default: return <FiZap className={iconClass} />
  }
}

// ============================================================
// NAVBAR
// ============================================================

function Navbar({
  darkMode,
  setDarkMode,
  scrollToSection,
}: {
  darkMode: boolean
  setDarkMode: (v: boolean) => void
  scrollToSection: (id: string) => void
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Features', id: 'features' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Pricing', id: 'pricing' },
    { label: 'Research', id: 'research' },
  ]

  return (
    <nav
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled
          ? darkMode
            ? 'bg-slate-950/90 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20'
            : 'bg-white/90 backdrop-blur-xl border-b border-gray-200 shadow-lg shadow-gray-200/50'
          : 'bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => scrollToSection('hero')}
            className="flex items-center gap-2 group"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
              <FiFileText className="w-4 h-4 text-white" />
            </div>
            <span className={cn('font-bold text-lg', darkMode ? 'text-white' : 'text-slate-900')}>
              Research2PDF
            </span>
            <span className="text-violet-400 font-bold text-lg">AI</span>
          </button>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={cn(
                  'text-sm font-medium transition-colors hover:text-violet-400',
                  darkMode ? 'text-gray-300' : 'text-gray-600 hover:text-violet-600'
                )}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={cn(
                'p-2 rounded-lg transition-colors',
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-white/10'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              )}
              aria-label="Toggle theme"
            >
              {darkMode ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => scrollToSection('research')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-violet-500 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-violet-500/25"
            >
              Start Research
              <FiArrowRight className="w-4 h-4" />
            </button>
            <button
              className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className={cn('md:hidden pb-4 border-t', darkMode ? 'border-white/10' : 'border-gray-200')}>
            <div className="flex flex-col gap-2 pt-3">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    scrollToSection(link.id)
                    setMobileOpen(false)
                  }}
                  className={cn(
                    'text-sm font-medium py-2 px-3 rounded-lg text-left transition-colors',
                    darkMode ? 'text-gray-300 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-50'
                  )}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

// ============================================================
// HERO SECTION
// ============================================================

function HeroSection({ darkMode, scrollToSection }: { darkMode: boolean; scrollToSection: (id: string) => void }) {
  const features = [
    { icon: <FiGlobe className="w-4 h-4" />, label: 'Multi-Source Research' },
    { icon: <FiBookOpen className="w-4 h-4" />, label: 'Auto Citations' },
    { icon: <FiFileText className="w-4 h-4" />, label: 'Professional PDFs' },
    { icon: <FiCpu className="w-4 h-4" />, label: 'AI-Powered' },
  ]

  return (
    <section id="hero" className="relative pt-24 pb-20 overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className={cn(
          'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8',
          darkMode ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'bg-violet-50 text-violet-700 border border-violet-200'
        )}>
          <HiOutlineSparkles className="w-3.5 h-3.5" />
          AI-Powered Research Engine
        </div>

        <h1 className={cn(
          'text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6',
          darkMode ? 'text-white' : 'text-slate-900'
        )}>
          Research2PDF{' '}
          <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
            AI
          </span>
        </h1>

        <p className={cn(
          'text-lg sm:text-xl max-w-3xl mx-auto mb-4',
          darkMode ? 'text-gray-300' : 'text-gray-600'
        )}>
          Transform any topic into a professional research PDF in minutes
        </p>

        <p className={cn(
          'text-sm sm:text-base max-w-2xl mx-auto mb-10',
          darkMode ? 'text-gray-500' : 'text-gray-400'
        )}>
          Structured research with verified citations, multi-source aggregation, and ready-to-download professional documents. Powered by advanced AI agents.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <button
            onClick={() => scrollToSection('research')}
            className="group flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold rounded-xl hover:from-violet-500 hover:to-blue-500 transition-all duration-300 shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-0.5"
          >
            <FiSearch className="w-5 h-5" />
            Start Research
            <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className={cn(
              'flex items-center gap-2 px-8 py-3.5 font-medium rounded-xl transition-all duration-300 border',
              darkMode
                ? 'text-gray-300 border-white/10 hover:bg-white/5 hover:border-white/20'
                : 'text-gray-700 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
            )}
          >
            How It Works
            <FiChevronDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
          {features.map((f, i) => (
            <div
              key={i}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm',
                darkMode
                  ? 'bg-white/5 text-gray-300 border border-white/10'
                  : 'bg-gray-50 text-gray-600 border border-gray-200'
              )}
            >
              <span className="text-violet-400">{f.icon}</span>
              {f.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// HOW IT WORKS SECTION
// ============================================================

function HowItWorksSection({ darkMode }: { darkMode: boolean }) {
  const steps = [
    { num: 1, icon: <FiEdit3 className="w-6 h-6" />, title: 'Enter Topic', desc: 'Type any research topic or question you want to explore in depth' },
    { num: 2, icon: <FiSettings className="w-6 h-6" />, title: 'Choose Format', desc: 'Select document format, citation style, depth level, and tone preferences' },
    { num: 3, icon: <FiCpu className="w-6 h-6" />, title: 'AI Researches', desc: 'Our AI agents search, verify, and synthesize information from multiple sources' },
    { num: 4, icon: <FiDownload className="w-6 h-6" />, title: 'Download PDF', desc: 'Get a professionally formatted, fully cited research document ready to use' },
  ]

  return (
    <section id="how-it-works" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4',
            darkMode ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' : 'bg-blue-50 text-blue-700 border border-blue-200'
          )}>
            <FiZap className="w-3 h-3" />
            Simple Process
          </div>
          <h2 className={cn('text-3xl sm:text-4xl font-bold mb-4', darkMode ? 'text-white' : 'text-slate-900')}>
            How It Works
          </h2>
          <p className={cn('text-base max-w-2xl mx-auto', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            From topic to professional PDF in four simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          <div className="hidden lg:block absolute top-16 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-violet-500/30 via-blue-500/30 to-cyan-500/30" />
          {steps.map((step, i) => (
            <div
              key={i}
              className={cn(
                'relative p-6 rounded-2xl border text-center group transition-all duration-300 hover:-translate-y-1',
                darkMode
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-violet-500/30'
                  : 'bg-white border-gray-200 hover:shadow-xl hover:border-violet-300'
              )}
            >
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-violet-500/25 group-hover:scale-110 transition-transform duration-300">
                {step.icon}
              </div>
              <div className={cn(
                'absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                darkMode
                  ? 'bg-slate-900 text-violet-400 border-2 border-violet-500/40'
                  : 'bg-white text-violet-600 border-2 border-violet-300 shadow-sm'
              )}>
                {step.num}
              </div>
              <h3 className={cn('font-semibold text-lg mb-2', darkMode ? 'text-white' : 'text-slate-900')}>
                {step.title}
              </h3>
              <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// FEATURES SECTION
// ============================================================

function FeaturesSection({ darkMode }: { darkMode: boolean }) {
  const features = [
    {
      icon: <FiSearch className="w-6 h-6" />,
      title: 'Smart Topic Research Engine',
      desc: 'Searches across academic databases, news outlets, and verified sources to gather comprehensive information on any topic.',
    },
    {
      icon: <FiLayers className="w-6 h-6" />,
      title: 'AI Content Structuring',
      desc: 'Automatically organizes research into 9 distinct section types including executive summary, methodology, findings, and conclusions.',
    },
    {
      icon: <FiSettings className="w-6 h-6" />,
      title: 'Customization Options',
      desc: '5 format types from Academic Paper to Student Notes. Choose citation style, research depth, word limit, and language tone.',
    },
    {
      icon: <HiOutlineDocumentText className="w-6 h-6" />,
      title: 'Advanced PDF Generator',
      desc: 'Produces professionally formatted PDFs with proper headings, citations, page numbers, and consistent typography.',
    },
    {
      icon: <FiDatabase className="w-6 h-6" />,
      title: 'Multi-Source Aggregation',
      desc: 'Aggregates information from 25+ sources per query, removes duplicates, and cross-references facts for accuracy.',
    },
    {
      icon: <FiBookOpen className="w-6 h-6" />,
      title: 'Auto Citation Formatting',
      desc: 'Generates properly formatted citations in APA or MLA style with clickable source URLs for verification.',
    },
  ]

  return (
    <section id="features" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4',
            darkMode ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'bg-violet-50 text-violet-700 border border-violet-200'
          )}>
            <HiOutlineSparkles className="w-3 h-3" />
            Powerful Features
          </div>
          <h2 className={cn('text-3xl sm:text-4xl font-bold mb-4', darkMode ? 'text-white' : 'text-slate-900')}>
            Everything You Need for Research
          </h2>
          <p className={cn('text-base max-w-2xl mx-auto', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            Our AI research platform combines cutting-edge technology with academic rigor
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className={cn(
                'p-6 rounded-2xl border group transition-all duration-300 hover:-translate-y-1',
                darkMode
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/10'
                  : 'bg-white border-gray-200 hover:shadow-xl hover:border-violet-300'
              )}
            >
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors duration-300',
                darkMode
                  ? 'bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20'
                  : 'bg-violet-50 text-violet-600 group-hover:bg-violet-100'
              )}>
                {f.icon}
              </div>
              <h3 className={cn('font-semibold text-lg mb-2', darkMode ? 'text-white' : 'text-slate-900')}>
                {f.title}
              </h3>
              <p className={cn('text-sm leading-relaxed', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// RESEARCH ENGINE SECTION (Core functional area)
// ============================================================

function ResearchEngineSection({
  darkMode,
  topic,
  setTopic,
  format,
  setFormat,
  citationStyle,
  setCitationStyle,
  depth,
  setDepth,
  tone,
  setTone,
  additionalContext,
  setAdditionalContext,
  isResearching,
  researchResult,
  currentStep,
  elapsedTime,
  expandedSections,
  toggleSection,
  handleResearch,
  handleReset,
  errorMessage,
  sampleMode,
  activeAgentId,
}: {
  darkMode: boolean
  topic: string
  setTopic: (v: string) => void
  format: string
  setFormat: (v: string) => void
  citationStyle: string
  setCitationStyle: (v: string) => void
  depth: number
  setDepth: (v: number) => void
  tone: string
  setTone: (v: string) => void
  additionalContext: string
  setAdditionalContext: (v: string) => void
  isResearching: boolean
  researchResult: any
  currentStep: number
  elapsedTime: number
  expandedSections: Set<string>
  toggleSection: (id: string) => void
  handleResearch: () => void
  handleReset: () => void
  errorMessage: string
  sampleMode: boolean
  activeAgentId: string | null
}) {
  const displayResult = sampleMode && !researchResult ? SAMPLE_RESULT : researchResult
  const data: ResearchData | undefined = displayResult?.response?.result
  const pdfFiles = Array.isArray(displayResult?.module_outputs?.artifact_files)
    ? displayResult.module_outputs.artifact_files
    : []
  const sections: ResearchSection[] = Array.isArray(data?.sections_generated) ? data.sections_generated : []
  const references: Reference[] = Array.isArray(data?.references) ? data.references : []
  const keyFindings: string[] = Array.isArray(data?.key_findings) ? data.key_findings : []
  const metrics: ResearchMetrics = data?.research_metrics ?? {}

  const cardClass = cn(
    'rounded-2xl border p-6',
    darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'
  )
  const labelClass = cn('block text-sm font-medium mb-1.5', darkMode ? 'text-gray-300' : 'text-gray-700')
  const inputClass = cn(
    'w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition-colors',
    darkMode
      ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30'
      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-violet-400 focus:ring-1 focus:ring-violet-400/30'
  )
  const selectClass = cn(
    'w-full px-4 py-2.5 rounded-xl border text-sm outline-none appearance-none cursor-pointer transition-colors',
    darkMode
      ? 'bg-white/5 border-white/10 text-white focus:border-violet-500/50'
      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-violet-400'
  )

  return (
    <section id="research" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4',
            darkMode ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
          )}>
            <FiCpu className="w-3 h-3" />
            Research Engine
          </div>
          <h2 className={cn('text-3xl sm:text-4xl font-bold mb-4', darkMode ? 'text-white' : 'text-slate-900')}>
            Start Your Research
          </h2>
          <p className={cn('text-base max-w-2xl mx-auto', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            Enter a topic, customize your preferences, and let our AI agents do the heavy lifting
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* INPUT FORM */}
          <div className="lg:col-span-2">
            <div className={cardClass}>
              <h3 className={cn('text-lg font-semibold mb-6 flex items-center gap-2', darkMode ? 'text-white' : 'text-slate-900')}>
                <FiEdit3 className="w-5 h-5 text-violet-400" />
                Research Configuration
              </h3>

              <div className="space-y-5">
                {/* Topic */}
                <div>
                  <label className={labelClass}>Research Topic *</label>
                  <div className="relative">
                    <FiSearch className={cn('absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                    <input
                      type="text"
                      placeholder="e.g., Artificial Intelligence in Healthcare"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className={cn(inputClass, 'pl-10')}
                      disabled={isResearching}
                    />
                  </div>
                </div>

                {/* Format */}
                <div>
                  <label className={labelClass}>Document Format</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className={selectClass}
                    disabled={isResearching}
                  >
                    {FORMAT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Citation Style */}
                <div>
                  <label className={labelClass}>Citation Style</label>
                  <div className="flex gap-3">
                    {CITATION_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setCitationStyle(opt.value)}
                        disabled={isResearching}
                        className={cn(
                          'flex-1 py-2 rounded-xl text-sm font-medium border transition-all duration-200',
                          citationStyle === opt.value
                            ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                            : darkMode
                              ? 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                              : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-300'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Depth */}
                <div>
                  <label className={labelClass}>
                    Research Depth: <span className="text-violet-400 font-semibold">{DEPTH_LABELS[depth]}</span>
                    <span className={cn('ml-2 text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                      (~{WORD_LIMITS[depth].toLocaleString()} words)
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={depth}
                    onChange={(e) => setDepth(parseInt(e.target.value))}
                    disabled={isResearching}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-violet-500"
                    style={{ background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }}
                  />
                  <div className="flex justify-between mt-1">
                    {DEPTH_LABELS.map((label, i) => (
                      <span key={i} className={cn('text-xs', depth === i ? 'text-violet-400 font-medium' : darkMode ? 'text-gray-600' : 'text-gray-400')}>
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tone */}
                <div>
                  <label className={labelClass}>Language Tone</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className={selectClass}
                    disabled={isResearching}
                  >
                    {TONE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Additional Context */}
                <div>
                  <label className={labelClass}>Additional Context (Optional)</label>
                  <textarea
                    placeholder="Add any specific requirements, focus areas, or constraints..."
                    value={additionalContext}
                    onChange={(e) => setAdditionalContext(e.target.value)}
                    rows={3}
                    className={cn(inputClass, 'resize-none')}
                    disabled={isResearching}
                  />
                </div>

                {/* Submit Button */}
                <button
                  onClick={handleResearch}
                  disabled={isResearching || !topic.trim()}
                  className={cn(
                    'w-full py-3 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2',
                    isResearching || !topic.trim()
                      ? 'bg-gray-600 cursor-not-allowed opacity-50'
                      : 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:-translate-y-0.5'
                  )}
                >
                  {isResearching ? (
                    <>
                      <FiRefreshCw className="w-5 h-5 animate-spin" />
                      Researching...
                    </>
                  ) : (
                    <>
                      <FiSearch className="w-5 h-5" />
                      Generate Research PDF
                    </>
                  )}
                </button>

                {errorMessage && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                    <FiAlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    {errorMessage}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RESULTS AREA */}
          <div className="lg:col-span-3">
            {/* Loading State */}
            {isResearching && (
              <div className={cardClass}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className={cn('text-lg font-semibold flex items-center gap-2', darkMode ? 'text-white' : 'text-slate-900')}>
                    <FiCpu className="w-5 h-5 text-violet-400 animate-pulse" />
                    AI Research in Progress
                  </h3>
                  <div className={cn('flex items-center gap-1.5 text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                    <FiClock className="w-4 h-4" />
                    {Math.floor(elapsedTime / 60)}:{(elapsedTime % 60).toString().padStart(2, '0')}
                  </div>
                </div>

                <div className="space-y-3">
                  {LOADING_STEPS.map((step, i) => {
                    const isActive = i === currentStep
                    const isDone = i < currentStep
                    return (
                      <div
                        key={i}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-xl transition-all duration-500',
                          isActive
                            ? darkMode ? 'bg-violet-500/10 border border-violet-500/20' : 'bg-violet-50 border border-violet-200'
                            : isDone
                              ? darkMode ? 'bg-emerald-500/5 border border-emerald-500/10' : 'bg-emerald-50 border border-emerald-100'
                              : darkMode ? 'bg-white/5 border border-transparent' : 'bg-gray-50 border border-transparent'
                        )}
                      >
                        <div className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300',
                          isActive
                            ? 'bg-violet-500/20 text-violet-400'
                            : isDone
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : darkMode ? 'bg-white/5 text-gray-600' : 'bg-gray-100 text-gray-400'
                        )}>
                          {isDone ? (
                            <FiCheck className="w-4 h-4" />
                          ) : isActive ? (
                            <div className="animate-spin">
                              <LoadingStepIcon iconName={step.icon} className="w-4 h-4" />
                            </div>
                          ) : (
                            <LoadingStepIcon iconName={step.icon} className="w-4 h-4" />
                          )}
                        </div>
                        <span className={cn(
                          'text-sm font-medium transition-colors',
                          isActive
                            ? 'text-violet-300'
                            : isDone
                              ? darkMode ? 'text-emerald-400' : 'text-emerald-600'
                              : darkMode ? 'text-gray-500' : 'text-gray-400'
                        )}>
                          {step.label}
                        </span>
                        {isActive && (
                          <div className="ml-auto flex gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" />
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0.15s' }} />
                            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: '0.3s' }} />
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="mt-4">
                  <div className={cn('h-2 rounded-full overflow-hidden', darkMode ? 'bg-white/5' : 'bg-gray-100')}>
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${Math.min(((currentStep + 1) / LOADING_STEPS.length) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Results Display */}
            {!isResearching && data && (
              <div className="space-y-6">
                {/* Overview Card */}
                <div className={cardClass}>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                    <div>
                      <div className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium mb-2',
                        data?.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                      )}>
                        <FiCheckCircle className="w-3 h-3" />
                        {data?.status ?? 'Completed'}
                      </div>
                      <h3 className={cn('text-xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>
                        {data?.document_title ?? 'Research Document'}
                      </h3>
                    </div>
                    {(data?.quality_score ?? 0) > 0 && (
                      <div className="flex flex-col items-center">
                        <div className="text-2xl font-bold text-violet-400">{data?.quality_score ?? 0}</div>
                        <div className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>Quality Score</div>
                        <div className={cn('mt-1 w-20 h-1.5 rounded-full overflow-hidden', darkMode ? 'bg-white/10' : 'bg-gray-100')}>
                          <div
                            className="h-full bg-gradient-to-r from-violet-500 to-emerald-500 rounded-full"
                            style={{ width: `${((data?.quality_score ?? 0) / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 mb-4">
                    {data?.format_used && (
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium',
                        darkMode ? 'bg-white/5 text-gray-300 border border-white/10' : 'bg-gray-50 text-gray-600 border border-gray-200'
                      )}>
                        <FiFileText className="w-3 h-3" />
                        {FORMAT_OPTIONS.find(f => f.value === data.format_used)?.label ?? data.format_used}
                      </span>
                    )}
                    {data?.citation_style && (
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium',
                        darkMode ? 'bg-white/5 text-gray-300 border border-white/10' : 'bg-gray-50 text-gray-600 border border-gray-200'
                      )}>
                        <FiBookOpen className="w-3 h-3" />
                        {data.citation_style}
                      </span>
                    )}
                    {(data?.total_sources ?? 0) > 0 && (
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium',
                        darkMode ? 'bg-white/5 text-gray-300 border border-white/10' : 'bg-gray-50 text-gray-600 border border-gray-200'
                      )}>
                        <FiGlobe className="w-3 h-3" />
                        {data.total_sources} Sources
                      </span>
                    )}
                    {(data?.word_count ?? 0) > 0 && (
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium',
                        darkMode ? 'bg-white/5 text-gray-300 border border-white/10' : 'bg-gray-50 text-gray-600 border border-gray-200'
                      )}>
                        <FiHash className="w-3 h-3" />
                        {(data.word_count ?? 0).toLocaleString()} Words
                      </span>
                    )}
                  </div>

                  {data?.research_summary && (
                    <div className={cn(
                      'p-4 rounded-xl text-sm leading-relaxed',
                      darkMode ? 'bg-white/5 text-gray-300' : 'bg-gray-50 text-gray-600'
                    )}>
                      {renderMarkdown(data.research_summary)}
                    </div>
                  )}
                </div>

                {/* Research Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Sources Consulted', value: metrics?.sources_consulted ?? 0, icon: <FiGlobe className="w-5 h-5" />, color: 'text-violet-400' },
                    { label: 'Facts Verified', value: metrics?.facts_verified ?? 0, icon: <FiCheckCircle className="w-5 h-5" />, color: 'text-emerald-400' },
                    { label: 'Duplicates Removed', value: metrics?.duplicates_removed ?? 0, icon: <FiFilter className="w-5 h-5" />, color: 'text-cyan-400' },
                    { label: 'Processing Steps', value: metrics?.processing_steps ?? 0, icon: <FiActivity className="w-5 h-5" />, color: 'text-blue-400' },
                  ].map((stat, i) => (
                    <div key={i} className={cn(
                      'p-4 rounded-xl border text-center',
                      darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'
                    )}>
                      <div className={cn('mx-auto mb-2', stat.color)}>{stat.icon}</div>
                      <div className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>
                        {stat.value}
                      </div>
                      <div className={cn('text-xs mt-1', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Key Findings */}
                {keyFindings.length > 0 && (
                  <div className={cardClass}>
                    <h4 className={cn('text-lg font-semibold mb-4 flex items-center gap-2', darkMode ? 'text-white' : 'text-slate-900')}>
                      <HiOutlineLightBulb className="w-5 h-5 text-yellow-400" />
                      Key Findings
                    </h4>
                    <div className="space-y-2.5">
                      {keyFindings.map((finding, i) => (
                        <div key={i} className={cn(
                          'flex items-start gap-3 p-3 rounded-xl',
                          darkMode ? 'bg-white/5' : 'bg-gray-50'
                        )}>
                          <div className="w-6 h-6 rounded-md bg-emerald-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <FiCheck className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                          <span className={cn('text-sm leading-relaxed', darkMode ? 'text-gray-300' : 'text-gray-600')}>
                            {finding}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sections Preview */}
                {sections.length > 0 && (
                  <div className={cardClass}>
                    <h4 className={cn('text-lg font-semibold mb-4 flex items-center gap-2', darkMode ? 'text-white' : 'text-slate-900')}>
                      <FiLayers className="w-5 h-5 text-blue-400" />
                      Document Sections ({sections.length})
                    </h4>
                    <div className="space-y-2">
                      {sections.map((section, i) => {
                        const sectionId = `section-${section?.section_number ?? i}`
                        const isExpanded = expandedSections.has(sectionId)
                        return (
                          <div key={i} className={cn(
                            'rounded-xl border overflow-hidden transition-all duration-200',
                            darkMode
                              ? 'border-white/10 hover:border-white/20'
                              : 'border-gray-200 hover:border-gray-300'
                          )}>
                            <button
                              onClick={() => toggleSection(sectionId)}
                              className={cn(
                                'w-full flex items-center justify-between p-3 text-left transition-colors',
                                darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50'
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <span className={cn(
                                  'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0',
                                  darkMode ? 'bg-violet-500/10 text-violet-400' : 'bg-violet-50 text-violet-600'
                                )}>
                                  {section?.section_number ?? (i + 1)}
                                </span>
                                <span className={cn('font-medium text-sm', darkMode ? 'text-white' : 'text-slate-900')}>
                                  {section?.section_title ?? 'Untitled Section'}
                                </span>
                              </div>
                              {isExpanded ? (
                                <FiChevronUp className={cn('w-4 h-4 flex-shrink-0', darkMode ? 'text-gray-400' : 'text-gray-500')} />
                              ) : (
                                <FiChevronDown className={cn('w-4 h-4 flex-shrink-0', darkMode ? 'text-gray-400' : 'text-gray-500')} />
                              )}
                            </button>
                            {isExpanded && section?.content && (
                              <div className={cn(
                                'px-4 pb-4 pt-0',
                                darkMode ? 'text-gray-300' : 'text-gray-600'
                              )}>
                                <div className={cn(
                                  'p-4 rounded-lg text-sm leading-relaxed',
                                  darkMode ? 'bg-white/5' : 'bg-gray-50'
                                )}>
                                  {renderMarkdown(section.content)}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* References */}
                {references.length > 0 && (
                  <div className={cardClass}>
                    <h4 className={cn('text-lg font-semibold mb-4 flex items-center gap-2', darkMode ? 'text-white' : 'text-slate-900')}>
                      <FiBookOpen className="w-5 h-5 text-cyan-400" />
                      References ({references.length})
                    </h4>
                    <div className="space-y-3">
                      {references.map((ref, i) => (
                        <div key={i} className={cn(
                          'p-3 rounded-xl border',
                          darkMode ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'
                        )}>
                          <p className={cn('text-sm leading-relaxed', darkMode ? 'text-gray-300' : 'text-gray-600')}>
                            [{i + 1}] {ref?.citation ?? 'Unknown citation'}
                          </p>
                          {ref?.url && (
                            <a
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 mt-1.5 transition-colors"
                            >
                              <FiExternalLink className="w-3 h-3" />
                              View Source
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Download Section */}
                <div className={cn(
                  'rounded-2xl border p-6',
                  darkMode
                    ? 'bg-gradient-to-br from-violet-500/10 to-blue-500/10 border-violet-500/20'
                    : 'bg-gradient-to-br from-violet-50 to-blue-50 border-violet-200'
                )}>
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
                      <FiFileText className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                      <h4 className={cn('font-semibold text-lg', darkMode ? 'text-white' : 'text-slate-900')}>
                        Your Research PDF is Ready
                      </h4>
                      <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                        {data?.document_title ?? 'Research Document'} - {(data?.word_count ?? 0).toLocaleString()} words
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      {pdfFiles.length > 0 ? (
                        pdfFiles.map((file: any, i: number) => (
                          <a
                            key={i}
                            href={file?.file_url ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold rounded-xl hover:from-violet-500 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
                          >
                            <FiDownload className="w-5 h-5" />
                            Download PDF
                          </a>
                        ))
                      ) : (
                        <span className={cn('text-sm italic px-4 py-3', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                          PDF generation in progress...
                        </span>
                      )}
                      <button
                        onClick={handleReset}
                        className={cn(
                          'inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 border',
                          darkMode
                            ? 'text-gray-300 border-white/10 hover:bg-white/5'
                            : 'text-gray-600 border-gray-200 hover:bg-gray-50'
                        )}
                      >
                        <FiRefreshCw className="w-4 h-4" />
                        New Research
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!isResearching && !data && (
              <div className={cn(
                'h-full min-h-[400px] rounded-2xl border flex flex-col items-center justify-center p-8 text-center',
                darkMode ? 'bg-white/5 border-white/10 border-dashed' : 'bg-gray-50 border-gray-200 border-dashed'
              )}>
                <div className={cn(
                  'w-20 h-20 rounded-2xl flex items-center justify-center mb-6',
                  darkMode ? 'bg-violet-500/10' : 'bg-violet-50'
                )}>
                  <FiSearch className="w-10 h-10 text-violet-400" />
                </div>
                <h3 className={cn('text-xl font-semibold mb-2', darkMode ? 'text-white' : 'text-slate-900')}>
                  Ready to Research
                </h3>
                <p className={cn('text-sm max-w-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                  Enter a topic and configure your preferences on the left, then click "Generate Research PDF" to start the AI-powered research process.
                </p>
                <div className={cn('mt-6 flex items-center gap-2 text-xs', darkMode ? 'text-gray-600' : 'text-gray-400')}>
                  <FiClock className="w-3.5 h-3.5" />
                  Typical generation time: 1-3 minutes
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// PRICING SECTION
// ============================================================

function PricingSection({ darkMode }: { darkMode: boolean }) {
  const plans = [
    {
      name: 'Free',
      price: '$0',
      period: '/mo',
      desc: 'Perfect for trying out AI research',
      highlight: false,
      features: [
        '3 PDFs per day',
        'Basic research depth',
        'Standard formatting',
        'APA citations',
        'Email support',
      ],
    },
    {
      name: 'Pro',
      price: '$19',
      period: '/mo',
      desc: 'For serious researchers and professionals',
      highlight: true,
      badge: 'Most Popular',
      features: [
        'Unlimited PDFs',
        'Advanced research depth',
        'All 5 format types',
        'APA + MLA citations',
        'Priority processing',
        'Research history',
        'Priority support',
      ],
    },
    {
      name: 'Business',
      price: '$49',
      period: '/mo',
      desc: 'For teams and organizations',
      highlight: false,
      features: [
        'Everything in Pro',
        'Team accounts (up to 10)',
        'API access',
        'White-label PDF branding',
        'Custom document templates',
        'Dedicated support',
        'Analytics dashboard',
      ],
    },
  ]

  return (
    <section id="pricing" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4',
            darkMode ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          )}>
            <FiStar className="w-3 h-3" />
            Pricing Plans
          </div>
          <h2 className={cn('text-3xl sm:text-4xl font-bold mb-4', darkMode ? 'text-white' : 'text-slate-900')}>
            Choose Your Plan
          </h2>
          <p className={cn('text-base max-w-2xl mx-auto', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            Start free and scale as you grow. All plans include our core AI research engine.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={cn(
                'relative rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1',
                plan.highlight
                  ? darkMode
                    ? 'bg-gradient-to-br from-violet-500/10 to-blue-500/10 border-violet-500/30 shadow-xl shadow-violet-500/10'
                    : 'bg-gradient-to-br from-violet-50 to-blue-50 border-violet-300 shadow-xl shadow-violet-200/50'
                  : darkMode
                    ? 'bg-white/5 border-white/10 hover:border-white/20'
                    : 'bg-white border-gray-200 hover:shadow-lg'
              )}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold rounded-full">
                  {plan.badge}
                </div>
              )}
              <div className="mb-6">
                <h3 className={cn('text-lg font-semibold mb-1', darkMode ? 'text-white' : 'text-slate-900')}>
                  {plan.name}
                </h3>
                <p className={cn('text-sm mb-4', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                  {plan.desc}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className={cn('text-4xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>
                    {plan.price}
                  </span>
                  <span className={cn('text-sm', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                    {plan.period}
                  </span>
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feat, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm">
                    <FiCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                className={cn(
                  'w-full py-2.5 rounded-xl font-medium text-sm transition-all duration-300',
                  plan.highlight
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-500/25'
                    : darkMode
                      ? 'bg-white/10 text-white border border-white/10 hover:bg-white/15'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                )}
              >
                {plan.price === '$0' ? 'Get Started Free' : `Choose ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// USE CASES SECTION
// ============================================================

function UseCasesSection({ darkMode }: { darkMode: boolean }) {
  const cases = [
    { icon: <FiBookOpen className="w-6 h-6" />, title: 'Students', desc: 'Research papers, thesis documents, assignment briefs, and literature reviews with proper academic citations.' },
    { icon: <FiSearch className="w-6 h-6" />, title: 'Researchers', desc: 'Systematic reviews, meta-analyses, research proposals, and comprehensive literature surveys.' },
    { icon: <FiTrendingUp className="w-6 h-6" />, title: 'Startup Founders', desc: 'Market research briefs, competitive analysis reports, industry landscape overviews, and investor memos.' },
    { icon: <FiEdit3 className="w-6 h-6" />, title: 'Content Creators', desc: 'In-depth topic research, content strategy briefs, SEO research documents, and editorial guides.' },
    { icon: <FiBriefcase className="w-6 h-6" />, title: 'Corporate Analysts', desc: 'Industry trend reports, market analysis documents, strategic assessment papers, and board presentations.' },
    { icon: <FiAward className="w-6 h-6" />, title: 'Exam Aspirants', desc: 'Topic summaries, study materials, concept explanations, and revision notes in simplified formats.' },
  ]

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className={cn(
            'inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium mb-4',
            darkMode ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' : 'bg-blue-50 text-blue-700 border border-blue-200'
          )}>
            <FiTarget className="w-3 h-3" />
            Use Cases
          </div>
          <h2 className={cn('text-3xl sm:text-4xl font-bold mb-4', darkMode ? 'text-white' : 'text-slate-900')}>
            Built for Everyone
          </h2>
          <p className={cn('text-base max-w-2xl mx-auto', darkMode ? 'text-gray-400' : 'text-gray-500')}>
            Whether you are a student, researcher, or business professional, Research2PDF AI adapts to your needs
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cases.map((c, i) => (
            <div
              key={i}
              className={cn(
                'p-6 rounded-2xl border group transition-all duration-300 hover:-translate-y-1',
                darkMode
                  ? 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-blue-500/30'
                  : 'bg-white border-gray-200 hover:shadow-xl hover:border-blue-300'
              )}
            >
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors duration-300',
                darkMode
                  ? 'bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20'
                  : 'bg-blue-50 text-blue-600 group-hover:bg-blue-100'
              )}>
                {c.icon}
              </div>
              <h3 className={cn('font-semibold text-lg mb-2', darkMode ? 'text-white' : 'text-slate-900')}>
                {c.title}
              </h3>
              <p className={cn('text-sm leading-relaxed', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                {c.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// RESEARCH HISTORY SECTION
// ============================================================

function HistorySection({
  darkMode,
  researchHistory,
  clearHistory,
}: {
  darkMode: boolean
  researchHistory: HistoryItem[]
  clearHistory: () => void
}) {
  if (researchHistory.length === 0) return null

  return (
    <section id="history" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className={cn('text-2xl font-bold', darkMode ? 'text-white' : 'text-slate-900')}>
              Research History
            </h2>
            <p className={cn('text-sm mt-1', darkMode ? 'text-gray-400' : 'text-gray-500')}>
              Your recently generated research documents
            </p>
          </div>
          <button
            onClick={clearHistory}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors border',
              darkMode
                ? 'text-gray-400 border-white/10 hover:bg-white/5 hover:text-red-400'
                : 'text-gray-500 border-gray-200 hover:bg-red-50 hover:text-red-600'
            )}
          >
            <FiTrash2 className="w-4 h-4" />
            Clear History
          </button>
        </div>

        <div className={cn(
          'rounded-2xl border overflow-hidden',
          darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200'
        )}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={cn('border-b', darkMode ? 'border-white/10' : 'border-gray-200')}>
                  {['Topic', 'Format', 'Citation', 'Date', 'Words', 'Download'].map((h) => (
                    <th key={h} className={cn('px-4 py-3 text-left text-xs font-medium uppercase tracking-wider', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {researchHistory.map((item) => (
                  <tr key={item.id} className={cn('transition-colors', darkMode ? 'hover:bg-white/5' : 'hover:bg-gray-50')}>
                    <td className={cn('px-4 py-3 text-sm font-medium max-w-[200px] truncate', darkMode ? 'text-white' : 'text-slate-900')}>
                      {item.topic}
                    </td>
                    <td className={cn('px-4 py-3 text-sm', darkMode ? 'text-gray-300' : 'text-gray-600')}>
                      {FORMAT_OPTIONS.find(f => f.value === item.format)?.label ?? item.format}
                    </td>
                    <td className={cn('px-4 py-3 text-sm', darkMode ? 'text-gray-300' : 'text-gray-600')}>
                      {item.citationStyle}
                    </td>
                    <td className={cn('px-4 py-3 text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      {item.date}
                    </td>
                    <td className={cn('px-4 py-3 text-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                      {item.wordCount > 0 ? item.wordCount.toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {item.downloadUrl ? (
                        <a
                          href={item.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300 transition-colors"
                        >
                          <FiDownload className="w-3.5 h-3.5" />
                          PDF
                        </a>
                      ) : (
                        <span className={cn('text-sm', darkMode ? 'text-gray-600' : 'text-gray-400')}>-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// AGENT STATUS SECTION
// ============================================================

function AgentStatusSection({ darkMode, activeAgentId }: { darkMode: boolean; activeAgentId: string | null }) {
  const agents = [
    { id: MANAGER_AGENT_ID, name: 'Research Manager Agent', purpose: 'Orchestrates the research pipeline and coordinates sub-agents' },
    { id: WEB_RESEARCH_AGENT_ID, name: 'Web Research Agent', purpose: 'Searches and verifies information from multiple online sources' },
    { id: CONTENT_WRITER_AGENT_ID, name: 'Content Writer PDF Agent', purpose: 'Structures content and generates professional PDF documents' },
  ]

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn(
          'rounded-2xl border p-6',
          darkMode ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm'
        )}>
          <h3 className={cn('text-sm font-semibold mb-4 flex items-center gap-2', darkMode ? 'text-gray-300' : 'text-gray-700')}>
            <FiCpu className="w-4 h-4 text-violet-400" />
            AI Agent Infrastructure
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={cn(
                  'flex items-start gap-3 p-3 rounded-xl transition-all duration-300',
                  activeAgentId === agent.id
                    ? darkMode
                      ? 'bg-violet-500/10 border border-violet-500/20'
                      : 'bg-violet-50 border border-violet-200'
                    : darkMode
                      ? 'bg-white/5 border border-transparent'
                      : 'bg-gray-50 border border-transparent'
                )}
              >
                <div className={cn(
                  'w-2 h-2 rounded-full mt-1.5 flex-shrink-0 transition-colors',
                  activeAgentId === agent.id
                    ? 'bg-violet-400 animate-pulse'
                    : 'bg-emerald-400'
                )} />
                <div className="min-w-0">
                  <div className={cn('text-xs font-medium truncate', darkMode ? 'text-white' : 'text-slate-900')}>
                    {agent.name}
                  </div>
                  <div className={cn('text-xs mt-0.5 line-clamp-2', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                    {agent.purpose}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// FOOTER
// ============================================================

function FooterSection({ darkMode }: { darkMode: boolean }) {
  return (
    <footer className={cn(
      'py-12 border-t',
      darkMode ? 'border-white/10' : 'border-gray-200'
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center">
                <FiFileText className="w-4 h-4 text-white" />
              </div>
              <span className={cn('font-bold text-lg', darkMode ? 'text-white' : 'text-slate-900')}>
                Research2PDF
              </span>
              <span className="text-violet-400 font-bold text-lg">AI</span>
            </div>
            <p className={cn('text-sm max-w-sm', darkMode ? 'text-gray-400' : 'text-gray-500')}>
              Transform any research topic into professionally formatted, fully cited PDF documents using advanced AI technology.
            </p>
            <div className={cn(
              'inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full text-xs',
              darkMode ? 'bg-violet-500/10 text-violet-300 border border-violet-500/20' : 'bg-violet-50 text-violet-700 border border-violet-200'
            )}>
              <FiCpu className="w-3 h-3" />
              Built with AI
            </div>
          </div>
          <div>
            <h4 className={cn('font-semibold text-sm mb-3', darkMode ? 'text-white' : 'text-slate-900')}>Product</h4>
            <div className="space-y-2">
              {['Features', 'Pricing', 'API', 'Templates'].map((link) => (
                <div key={link} className={cn('text-sm cursor-pointer transition-colors', darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900')}>
                  {link}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className={cn('font-semibold text-sm mb-3', darkMode ? 'text-white' : 'text-slate-900')}>Resources</h4>
            <div className="space-y-2">
              {['Documentation', 'Blog', 'Support', 'Status'].map((link) => (
                <div key={link} className={cn('text-sm cursor-pointer transition-colors', darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900')}>
                  {link}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={cn(
          'pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4',
          darkMode ? 'border-white/10' : 'border-gray-200'
        )}>
          <p className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
            2025 Research2PDF AI. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className={cn('text-xs', darkMode ? 'text-gray-600' : 'text-gray-400')}>
              Privacy Policy
            </span>
            <span className={cn('text-xs', darkMode ? 'text-gray-600' : 'text-gray-400')}>
              Terms of Service
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  // State
  const [topic, setTopic] = useState('')
  const [format, setFormat] = useState('academic')
  const [citationStyle, setCitationStyle] = useState('APA')
  const [depth, setDepth] = useState(2)
  const [tone, setTone] = useState('professional')
  const [additionalContext, setAdditionalContext] = useState('')
  const [isResearching, setIsResearching] = useState(false)
  const [researchResult, setResearchResult] = useState<any>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [researchHistory, setResearchHistory] = useState<HistoryItem[]>([])
  const [darkMode, setDarkMode] = useState(true)
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set())
  const [errorMessage, setErrorMessage] = useState('')
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Elapsed time counter
  useEffect(() => {
    if (!isResearching) return
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [isResearching])

  // Loading step auto-advance
  useEffect(() => {
    if (!isResearching) return
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev))
    }, 15000)
    return () => clearInterval(timer)
  }, [isResearching])

  // Scroll to section
  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  // Toggle section expansion
  const toggleSection = useCallback((id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }, [])

  // Research handler
  const handleResearch = useCallback(async () => {
    if (!topic.trim()) return

    setIsResearching(true)
    setResearchResult(null)
    setCurrentStep(0)
    setElapsedTime(0)
    setErrorMessage('')
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Research Topic: ${topic}
Format: ${format}
Citation Style: ${citationStyle}
Word Limit: ${WORD_LIMITS[depth]}
Research Depth: ${DEPTH_LABELS[depth]}
Language Tone: ${tone}
${additionalContext ? `Additional Context: ${additionalContext}` : ''}

Please conduct comprehensive multi-source research on this topic and generate a professional ${format} format document with ${citationStyle} citations. The document should be approximately ${WORD_LIMITS[depth]} words and written in a ${tone} tone.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID)
      setResearchResult(result)

      const data = result?.response?.result
      const pdfFiles = Array.isArray(result?.module_outputs?.artifact_files)
        ? result.module_outputs.artifact_files
        : []

      const historyItem: HistoryItem = {
        id: Date.now(),
        topic,
        format,
        citationStyle,
        date: new Date().toLocaleDateString(),
        wordCount: data?.word_count ?? 0,
        downloadUrl: pdfFiles?.[0]?.file_url ?? null,
      }
      setResearchHistory((prev) => [historyItem, ...prev])
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Research generation failed. Please try again.')
    } finally {
      setIsResearching(false)
      setActiveAgentId(null)
    }
  }, [topic, format, citationStyle, depth, tone, additionalContext])

  // Reset form
  const handleReset = useCallback(() => {
    setResearchResult(null)
    setTopic('')
    setAdditionalContext('')
    setErrorMessage('')
    setExpandedSections(new Set())
  }, [])

  // Clear history
  const clearHistory = useCallback(() => {
    setResearchHistory([])
  }, [])

  return (
    <ErrorBoundary>
      <div className={cn(
        'min-h-screen transition-colors duration-300',
        darkMode
          ? 'bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white'
          : 'bg-gradient-to-b from-gray-50 via-white to-gray-50 text-slate-900'
      )}>
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} scrollToSection={scrollToSection} />

        {/* Sample Data Toggle */}
        <div className="fixed top-20 right-4 z-40">
          <label className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all',
            darkMode
              ? 'bg-slate-900/90 backdrop-blur-lg border border-white/10 text-gray-300 shadow-lg'
              : 'bg-white/90 backdrop-blur-lg border border-gray-200 text-gray-600 shadow-lg'
          )}>
            <span>Sample Data</span>
            <button
              onClick={() => setSampleMode(!sampleMode)}
              className={cn(
                'relative w-9 h-5 rounded-full transition-colors duration-200 focus:outline-none',
                sampleMode
                  ? 'bg-violet-500'
                  : darkMode ? 'bg-white/20' : 'bg-gray-300'
              )}
            >
              <span className={cn(
                'absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 shadow-sm',
                sampleMode ? 'translate-x-4' : 'translate-x-0'
              )} />
            </button>
          </label>
        </div>

        <HeroSection darkMode={darkMode} scrollToSection={scrollToSection} />
        <HowItWorksSection darkMode={darkMode} />
        <FeaturesSection darkMode={darkMode} />

        <ResearchEngineSection
          darkMode={darkMode}
          topic={sampleMode && !topic ? 'Artificial Intelligence in Healthcare' : topic}
          setTopic={setTopic}
          format={format}
          setFormat={setFormat}
          citationStyle={citationStyle}
          setCitationStyle={setCitationStyle}
          depth={depth}
          setDepth={setDepth}
          tone={tone}
          setTone={setTone}
          additionalContext={additionalContext}
          setAdditionalContext={setAdditionalContext}
          isResearching={isResearching}
          researchResult={researchResult}
          currentStep={currentStep}
          elapsedTime={elapsedTime}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
          handleResearch={handleResearch}
          handleReset={handleReset}
          errorMessage={errorMessage}
          sampleMode={sampleMode}
          activeAgentId={activeAgentId}
        />

        <PricingSection darkMode={darkMode} />
        <UseCasesSection darkMode={darkMode} />
        <HistorySection darkMode={darkMode} researchHistory={researchHistory} clearHistory={clearHistory} />
        <AgentStatusSection darkMode={darkMode} activeAgentId={activeAgentId} />
        <FooterSection darkMode={darkMode} />
      </div>
    </ErrorBoundary>
  )
}
