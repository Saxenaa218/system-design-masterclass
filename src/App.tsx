import React, { useState, useEffect, useMemo } from 'react';
import { CHAPTERS } from './data/chaptersData';
import { QUIZZES } from './data/quizzesData';
import { Chapter, CategoryType } from './types';
import { InteractiveArchitectureDiagram } from './components/diagrams/InteractiveArchitectureDiagram';
import { ConsistentHashingVisualizer } from './components/visualizers/ConsistentHashingVisualizer';
import { RateLimiterVisualizer } from './components/visualizers/RateLimiterVisualizer';
import { SnowflakeVisualizer } from './components/visualizers/SnowflakeVisualizer';
import { TrieVisualizer } from './components/visualizers/TrieVisualizer';
import { QuorumVisualizer } from './components/visualizers/QuorumVisualizer';
import { EstimatorCalculator } from './components/visualizers/EstimatorCalculator';
import { NewsfeedFanoutVisualizer } from './components/visualizers/NewsfeedFanoutVisualizer';
import { OrderBookVisualizer } from './components/visualizers/OrderBookVisualizer';
import { QuizModal } from './components/quiz/QuizModal';
import { InterviewWhiteboardModal } from './components/interview/InterviewWhiteboardModal';
import { AskAISelection, ContextualAIChatDrawer, SelectionContext } from './components/ai/ContextualAI';
import { AuthControls } from './components/auth/AuthControls';

import {
  Layers,
  Search,
  BookOpen,
  Zap,
  Award,
  Clock,
  CheckCircle2,
  Calculator,
  Compass,
  Code2,
  Menu,
  X,
  Sparkles,
  Sun,
  Moon,
  ArrowRight,
  ArrowLeft,
  Filter,
  SlidersHorizontal,
  BookmarkCheck,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  FileText,
  Video,
  FileCode,
  Globe
} from 'lucide-react';

const CATEGORIES: CategoryType[] = [
  'Foundations',
  'Core Distributed Systems',
  'Storage & Data',
  'Real-World Scale Systems',
  'Advanced Infrastructure'
];

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('system_design_theme');
      return (saved === 'light' || saved === 'dark') ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [selectedChapterId, setSelectedChapterId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'architecture' | 'lab' | 'deepdive' | 'tradeoffs' | 'resources'>('architecture');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [filterMasteredOnly, setFilterMasteredOnly] = useState<boolean>(false);
  const [masteredChapters, setMasteredChapters] = useState<{ [id: number]: boolean }>(() => {
    try {
      const saved = localStorage.getItem('mastered_chapters');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [showQuizModal, setShowQuizModal] = useState<boolean>(false);
  const [showInterviewModal, setShowInterviewModal] = useState<boolean>(false);
  const [showEstimatorModal, setShowEstimatorModal] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [askAIRequest, setAskAIRequest] = useState<{ selection: string; context: SelectionContext } | null>(null);

  // Sync theme with document root & local storage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('system_design_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeChapter = useMemo(() => {
    return CHAPTERS.find(c => c.id === selectedChapterId) || CHAPTERS[0];
  }, [selectedChapterId]);

  const activeChapterQuizzes = useMemo(() => {
    return QUIZZES.filter(q => q.chapterId === activeChapter.id);
  }, [activeChapter]);

  const activeTabLabel = {
    architecture: 'Visual Architecture & Flow',
    lab: 'Interactive Simulation Lab',
    deepdive: 'Deep Dive & Schemas',
    tradeoffs: 'Trade-off Matrix',
    resources: 'Engineering Resources & Papers'
  }[activeTab];

  const aiFallbackContext = useMemo<SelectionContext>(() => ({
    chapter: `Chapter ${activeChapter.number}: ${activeChapter.title}`,
    tab: activeTabLabel,
    section: 'Current module content'
  }), [activeChapter, activeTabLabel]);

  // Filtered Chapters for Sidebar
  const filteredChapters = useMemo(() => {
    return CHAPTERS.filter(c => {
      const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            c.number.includes(searchQuery);
      const matchesCategory = selectedCategory === 'All' || c.category === selectedCategory;
      const matchesMastered = !filterMasteredOnly || !!masteredChapters[c.id];
      return matchesSearch && matchesCategory && matchesMastered;
    });
  }, [searchQuery, selectedCategory, filterMasteredOnly, masteredChapters]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: { [key: string]: number } = { All: CHAPTERS.length };
    CATEGORIES.forEach(cat => {
      counts[cat] = CHAPTERS.filter(c => c.category === cat).length;
    });
    return counts;
  }, []);

  const toggleMastery = (id: number) => {
    const updated = { ...masteredChapters, [id]: !masteredChapters[id] };
    setMasteredChapters(updated);
    try {
      localStorage.setItem('mastered_chapters', JSON.stringify(updated));
    } catch {}
  };

  const selectChapter = (id: number) => {
    setSelectedChapterId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const masteredCount = Object.values(masteredChapters).filter(Boolean).length;
  const progressPercent = Math.round((masteredCount / CHAPTERS.length) * 100);

  const getDifficultyBadge = (diff: Chapter['difficulty']) => {
    switch (diff) {
      case 'Beginner': return 'badge-emerald';
      case 'Intermediate': return 'badge-cyan';
      case 'Advanced': return 'badge-rose';
      default: return 'badge-indigo';
    }
  };

  const renderActiveLab = () => {
    switch (activeChapter.labType) {
      case 'consistent-hashing':
        return <ConsistentHashingVisualizer />;
      case 'rate-limiter':
        return <RateLimiterVisualizer />;
      case 'unique-id':
        return <SnowflakeVisualizer />;
      case 'trie-autocomplete':
        return <TrieVisualizer />;
      case 'key-value-store':
        return <QuorumVisualizer />;
      case 'estimator':
        return <EstimatorCalculator />;
      case 'newsfeed':
        return <NewsfeedFanoutVisualizer />;
      case 'orderbook':
        return <OrderBookVisualizer />;
      case 'scaling':
        return <EstimatorCalculator />;
      default:
        return (
          <div className="workbench-panel" style={{ padding: '36px', textAlign: 'center' }}>
            <Zap size={36} color="var(--signal-cyan)" style={{ margin: '0 auto 14px' }} />
            <h4 style={{ color: 'var(--text-primary)', fontSize: '18px' }}>Interactive Flow Simulation Active</h4>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)', maxWidth: '540px', margin: '10px auto 18px' }}>
              Interact with the live animated topology graph in the "Visual Architecture & Flow" tab to trace packets and inspect component metrics.
            </p>
            <button className="btn btn-primary" onClick={() => setActiveTab('architecture')} style={{ fontSize: '14px', padding: '10px 18px' }}>
              Go to Architecture Flow
            </button>
          </div>
        );
    }
  };

  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', overflow: 'hidden', position: 'relative', zIndex: 1, width: '100%', maxWidth: '100vw' }}>
      {/* Precision Top Utility Bar */}
      <header className="app-header">
        <div className="app-brand">
          <button
            className="btn btn-ghost btn-icon sidebar-toggle-btn"
            onClick={() => setSidebarOpen(prev => !prev)}
            aria-label={sidebarOpen ? "Close chapter navigator" : "Open chapter navigator"}
            title={sidebarOpen ? "Close navigator" : "Open navigator"}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="brand-lockup">
            <div className="brand-logo-box">
              <Layers size={20} color="var(--signal-cyan)" />
            </div>
            <div className="brand-text">
              <h1 className="brand-title">
                System Design Field Manual
              </h1>
              <div className="brand-subtitle">
                Scenario-driven architecture practice · {CHAPTERS.length} modules
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Tools */}
        <div className="header-actions">
          {/* Progress Indicator */}
          <div className="progress-card">
            <Award size={16} color="var(--signal-amber)" style={{ flexShrink: 0 }} />
            <span className="progress-card-text">
              <span className="progress-card-count">{masteredCount}/{CHAPTERS.length}</span>
              <span className="progress-card-label"> Mastered ({progressPercent}%)</span>
            </span>
            <div className="progress-bar-wrap">
              <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--signal-emerald)' }} />
            </div>
          </div>

          <button
            className="btn btn-secondary header-action-btn"
            onClick={() => setShowEstimatorModal(true)}
            title="Back-of-the-envelope capacity sizer"
          >
            <Calculator size={15} color="var(--signal-cyan)" />
            <span className="header-btn-label">Capacity Sizer</span>
          </button>

          <button
            className="btn btn-primary header-action-btn"
            onClick={() => setShowInterviewModal(true)}
            title="45-Minute structured interview practice"
          >
            <Clock size={15} />
            <span className="header-btn-label">45-Min Interview</span>
          </button>

          <div className="header-utility">
            <button
              className="btn btn-ghost btn-icon theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun size={16} color="#fbbf24" /> : <Moon size={16} color="#6366f1" />}
            </button>
            <AuthControls />
          </div>
        </div>
      </header>

      {/* Backdrop for mobile & tablet off-canvas sidebar */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'is-visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Main Workspace Layout */}
      <div className="workspace" style={{ display: 'flex', flex: 1, position: 'relative', minWidth: 0, width: '100%', maxWidth: '100vw', height: 'calc(100dvh - 64px)', overflow: 'hidden' }}>
        {/* Left Chapter Navigator Sidebar */}
        <aside
          className={`nav-sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}
        >
          {/* Expanded View */}
          <div className="nav-sidebar-inner">
            {/* Header Row: Title & Collapse Button */}
            <div className="sidebar-header">
              <span className="sidebar-header-title">
                Navigator ({CHAPTERS.length} modules)
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="btn btn-ghost btn-icon btn-sm"
                title="Close navigator"
                aria-label="Close navigator"
              >
                <PanelLeftClose size={15} color="var(--signal-cyan)" className="sidebar-collapse-desktop-icon" />
                <X size={16} color="var(--signal-cyan)" className="sidebar-close-mobile-icon" />
              </button>
            </div>

            {/* Redesigned Sidebar Controls & Filter Bar */}
            <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              {/* Search Box with Clear Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-input)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' }}>
                <Search size={16} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search 28 topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '13.5px', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)' }}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px', padding: '0 2px' }}
                    title="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category Filter Pills Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.01em' }}>
                    Curriculum track
                  </span>
                  {/* Mastered Quick Filter Toggle */}
                  <button
                    onClick={() => setFilterMasteredOnly(!filterMasteredOnly)}
                    className={`btn btn-sm ${filterMasteredOnly ? 'btn-success' : 'btn-secondary'}`}
                    title="Toggle mastered modules only"
                  >
                    <BookmarkCheck size={12} />
                    {filterMasteredOnly ? 'Mastered only' : 'All status'}
                  </button>
                </div>

                {/* Tactile Category Buttons */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {['All', ...CATEGORIES].map(cat => {
                    const isCatSelected = selectedCategory === cat;
                    const count = categoryCounts[cat] || 0;

                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`btn btn-sm ${isCatSelected ? 'btn-accent' : 'btn-secondary'}`}
                      >
                        <span>{cat === 'Core Distributed Systems' ? 'Core Systems' : cat === 'Advanced Infrastructure' ? 'Adv. Infra' : cat}</span>
                        <span
                          style={{
                            fontSize: '10.5px',
                            fontFamily: 'var(--font-mono)',
                            background: isCatSelected ? 'rgba(0,0,0,0.25)' : 'var(--border-subtle)',
                            color: isCatSelected ? 'var(--primary-foreground)' : 'var(--text-muted)',
                            padding: '1px 5px',
                            borderRadius: '3px',
                            fontWeight: 700
                          }}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Chapters List */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
              {filteredChapters.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No modules match your current search or filter.
                </div>
              ) : (
                filteredChapters.map((ch) => {
                  const isSelected = ch.id === activeChapter.id;
                  const isMastered = !!masteredChapters[ch.id];

                  return (
                    <div
                      key={ch.id}
                      onClick={() => selectChapter(ch.id)}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: isSelected ? 'var(--bg-card-hover)' : 'transparent',
                        borderLeft: isSelected ? '3px solid var(--signal-cyan)' : '3px solid transparent',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        transition: 'all 0.12s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: isSelected ? 'var(--signal-cyan)' : 'var(--text-muted)' }}>
                          CH {ch.number}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span className={`badge ${getDifficultyBadge(ch.difficulty)}`} style={{ fontSize: '10px', padding: '2px 7px' }}>
                            {ch.difficulty}
                          </span>
                          {isMastered && (
                            <CheckCircle2 size={14} color="var(--signal-emerald)" />
                          )}
                        </div>
                      </div>

                      <div style={{ fontSize: '14px', fontWeight: 600, color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)', lineHeight: 1.4 }}>
                        {ch.title}
                      </div>

                      <div style={{ fontSize: '11.5px', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Clock size={12} /> {ch.readTimeMin} min • {ch.category}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Collapsed Compact View */}
          {!sidebarOpen && (
            <div className="nav-sidebar-rail">
              <div className="sidebar-header">
                <span className="sidebar-header-title">Modules ({filteredChapters.length})</span>
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="btn btn-ghost btn-icon btn-sm"
                  title="Expand navigator (360px)"
                >
                  <PanelLeftOpen size={15} color="var(--signal-cyan)" />
                </button>
              </div>

              {/* Compact Quick Search */}
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-deep)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-input)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '8px 10px' }}>
                  <Search size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Filter..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '12.5px', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)' }}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '11px', padding: '0 2px' }}
                      title="Clear search"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="rail-list">
                {filteredChapters.length === 0 ? (
                  <div style={{ padding: '16px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '11.5px' }}>
                    No matching modules
                  </div>
                ) : (
                  filteredChapters.map((ch) => {
                    const isSelected = ch.id === activeChapter.id;
                    const isMastered = !!masteredChapters[ch.id];
                    return (
                      <button
                        key={ch.id}
                        onClick={() => selectChapter(ch.id)}
                        className={`rail-module-item ${isSelected ? 'is-active' : ''}`}
                        title={`Chapter ${ch.number}: ${ch.title} • ${ch.category}`}
                      >
                        <span className="rail-module-number">{ch.number}</span>
                        <span className="rail-module-title">{ch.title}</span>
                        {isMastered && (
                          <span className="rail-module-status" title="Mastered">
                            <CheckCircle2 size={13} color="var(--signal-emerald)" />
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Right Scrollable Content Container (affixed sidebar remains stationary) */}
        <div className="workspace-main-scroll" style={{ flex: 1, height: '100%', overflowY: 'auto', overflowX: 'hidden', minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <main className="app-main" data-ai-section="Current module content" style={{ flex: '1 0 auto', maxWidth: '1200px', margin: '0 auto', width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
          {/* Chapter Header Banner */}
          <div className="workbench-panel chapter-hero" data-ai-section="Module overview" style={{ padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, width: '100%', boxSizing: 'border-box' }}>
            <div className="chapter-hero-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', width: '100%', minWidth: 0 }}>
              <div className="chapter-hero-title-group" style={{ flex: '1 1 280px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span className="badge badge-indigo" style={{ fontSize: '12px' }}>Chapter {activeChapter.number}</span>
                  <span className={`badge ${getDifficultyBadge(activeChapter.difficulty)}`} style={{ fontSize: '12px' }}>{activeChapter.difficulty}</span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} /> {activeChapter.readTimeMin} min read
                  </span>
                </div>

                <h2 className="chapter-title" style={{ color: 'var(--text-primary)', marginBottom: '6px' }}>
                  {activeChapter.title}
                </h2>
                <p className="chapter-summary" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {activeChapter.summary}
                </p>
              </div>

              {/* Mark Mastered & Quiz Action */}
              <div className="chapter-actions flex gap-2">
                <button
                  className={`btn ${masteredChapters[activeChapter.id] ? 'btn-success' : 'btn-secondary'}`}
                  onClick={() => toggleMastery(activeChapter.id)}
                >
                  <CheckCircle2 size={15} />
                  {masteredChapters[activeChapter.id] ? 'Mastered' : 'Mark as Mastered'}
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => setShowQuizModal(true)}
                >
                  <Award size={15} /> Knowledge Quiz ({activeChapterQuizzes.length})
                </button>
              </div>
            </div>

            {/* Intuition Callout Card */}
            <div className="intuition-card" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-sm)', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="intuition-heading" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--signal-cyan)', fontWeight: 700 }}>
                <Sparkles size={16} /> Intuitive Analogy & Core Breakthrough
              </div>
              <p className="intuition-body" style={{ color: 'var(--text-primary)', lineHeight: 1.65 }}>
                {activeChapter.intuition.analogy}
              </p>
              <div className="insight-grid">
                <div style={{ background: 'rgba(244, 63, 94, 0.06)', borderLeft: '3px solid var(--signal-rose)', padding: '9px 13px', borderRadius: '0 4px 4px 0', color: 'var(--signal-rose)', lineHeight: 1.5 }}>
                  <strong>Why Naive Fails:</strong> {activeChapter.intuition.whyNaiveFails}
                </div>
                <div style={{ background: 'rgba(16, 185, 129, 0.06)', borderLeft: '3px solid var(--signal-emerald)', padding: '9px 13px', borderRadius: '0 4px 4px 0', color: 'var(--signal-emerald)', lineHeight: 1.5 }}>
                  <strong>Core Insight:</strong> {activeChapter.intuition.coreInsight}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="chapter-tabs">
            {[
              { id: 'architecture', label: 'Visual Architecture & Flow', icon: Compass },
              { id: 'lab', label: 'Interactive Simulation Lab', icon: Zap },
              { id: 'deepdive', label: 'Deep Dive & Schemas', icon: Code2 },
              { id: 'tradeoffs', label: 'Trade-off Matrix', icon: BookOpen },
              { id: 'resources', label: `Engineering Resources ${activeChapter.resources && activeChapter.resources.length > 0 ? `(${activeChapter.resources.length})` : ''}`, icon: ExternalLink },
            ].map(t => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                >
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Visual Architecture Diagram */}
          {activeTab === 'architecture' && (
            <section data-ai-section="Visual Architecture & Flow" style={{ minWidth: 0, width: '100%', maxWidth: '100%' }}>
              <InteractiveArchitectureDiagram
                nodes={activeChapter.architectureNodes}
                edges={activeChapter.architectureEdges}
                flowSteps={activeChapter.flowSteps}
              />
            </section>
          )}

          {/* Tab 2: Interactive Simulation Lab */}
          {activeTab === 'lab' && (
            <section data-ai-section="Interactive Simulation Lab" style={{ minWidth: 0, width: '100%', maxWidth: '100%' }}>{renderActiveLab()}</section>
          )}

          {/* Tab 3: Deep Dive Topics */}
          {activeTab === 'deepdive' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, width: '100%', maxWidth: '100%' }}>
              {activeChapter.deepDiveTopics.map((topic, i) => (
                <div key={i} className="workbench-panel content-card" data-ai-section={topic.title} style={{ padding: '22px 26px' }}>
                  <h4 style={{ fontSize: '17px', color: 'var(--text-primary)', marginBottom: '10px' }}>
                    {topic.title}
                  </h4>
                  <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                    {topic.content}
                  </p>

                  {topic.codeSnippet && (
                    <div style={{ marginTop: '14px' }}>
                      {topic.codeSnippet.caption && (
                        <div style={{ fontSize: '12px', color: 'var(--text-dim)', marginBottom: '4px' }}>
                          {topic.codeSnippet.caption}
                        </div>
                      )}
                      <pre className="code-block">
                        <code>{topic.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}

                  {topic.callout && (
                    <div style={{ marginTop: '14px', background: 'rgba(245, 158, 11, 0.08)', borderLeft: '3px solid var(--signal-amber)', padding: '10px 14px', borderRadius: '0 4px 4px 0', fontSize: '12.5px', color: 'var(--signal-amber)' }}>
                      <strong>Note:</strong> {topic.callout.text}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Tab 4: Trade-off Matrix */}
          {activeTab === 'tradeoffs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, width: '100%', maxWidth: '100%' }}>
              {activeChapter.tradeoffs.map((t, idx) => (
                <div key={idx} className="workbench-panel content-card" data-ai-section={`${t.approachA} vs ${t.approachB}`} style={{ padding: '22px 26px' }}>
                  <h4 style={{ fontSize: '17px', color: 'var(--text-primary)', marginBottom: '14px' }}>
                    {t.approachA} vs {t.approachB}
                  </h4>

                  <div className="compare-grid">
                    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glass)', padding: '14px 16px', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--signal-cyan)', marginBottom: '8px' }}>
                        {t.approachA}
                      </div>
                      <ul style={{ paddingLeft: '18px', fontSize: '13.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px', lineHeight: 1.6 }}>
                        {t.prosA.map((p, pIdx) => <li key={pIdx}>{p}</li>)}
                      </ul>
                    </div>

                    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glass)', padding: '14px 16px', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--signal-indigo)', marginBottom: '8px' }}>
                        {t.approachB}
                      </div>
                      <ul style={{ paddingLeft: '18px', fontSize: '13.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px', lineHeight: 1.6 }}>
                        {t.prosB.map((p, pIdx) => <li key={pIdx}>{p}</li>)}
                      </ul>
                    </div>
                  </div>

                  <div style={{ background: 'rgba(16, 185, 129, 0.08)', borderLeft: '3px solid var(--signal-emerald)', padding: '10px 14px', borderRadius: '0 4px 4px 0', fontSize: '13px', color: 'var(--signal-emerald)' }}>
                    <strong>Senior Engineer Verdict:</strong> {t.verdict}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 5: Engineering Resources & Papers */}
          {activeTab === 'resources' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, width: '100%', maxWidth: '100%' }} data-ai-section="Engineering Resources & Papers">
              <div className="workbench-panel content-card" style={{ padding: '22px 26px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <ExternalLink size={20} color="var(--signal-cyan)" />
                  <h4 style={{ fontSize: '18px', color: 'var(--text-primary)' }}>
                    Original Engineering Papers, Tech Blogs & Architecture Talks
                  </h4>
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
                  Curated technical references, production post-mortems, and original research papers corresponding to {activeChapter.title}.
                </p>

                {(!activeChapter.resources || activeChapter.resources.length === 0) ? (
                  <div style={{ padding: '28px', background: 'var(--bg-surface)', border: '1px dashed var(--border-subtle)', textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '8px' }}>
                      Additional engineering references for this module are being curated from high-scale industry sources.
                    </p>
                    <span style={{ fontSize: '12px', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                      Included in upcoming curriculum sync
                    </span>
                  </div>
                ) : (
                  <div className="resources-grid">
                    {activeChapter.resources.map((res, idx) => {
                      const getIcon = (type?: string) => {
                        switch (type) {
                          case 'paper': return <FileText size={16} color="var(--signal-cyan)" />;
                          case 'video': return <Video size={16} color="var(--signal-rose)" />;
                          case 'code': return <FileCode size={16} color="var(--signal-emerald)" />;
                          case 'docs': return <BookOpen size={16} color="var(--signal-amber)" />;
                          default: return <Globe size={16} color="var(--signal-indigo)" />;
                        }
                      };

                      return (
                        <a
                          key={idx}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="workbench-panel"
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            padding: '16px 18px',
                            textDecoration: 'none',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-glass)',
                            gap: '12px',
                            transition: 'border-color 0.15s ease, background 0.15s ease'
                          }}
                        >
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                                {getIcon(res.type)}
                                {res.type || 'resource'}
                              </span>
                              <ExternalLink size={14} color="var(--text-dim)" />
                            </div>
                            <div style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: '6px' }}>
                              {res.title}
                            </div>
                          </div>

                          {res.authorOrSource && (
                            <div style={{ fontSize: '12px', color: 'var(--signal-cyan)', fontFamily: 'var(--font-mono)' }}>
                              Source: {res.authorOrSource}
                            </div>
                          )}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Module Pagination Footer */}
          <div className="module-pagination" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', borderTop: '1px solid var(--border-subtle)', paddingTop: '18px' }}>
            <button
              className="btn btn-secondary"
              disabled={activeChapter.id <= 1}
              onClick={() => setSelectedChapterId(prev => Math.max(1, prev - 1))}
            >
              <ArrowLeft size={15} /> Previous Module
            </button>

            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              Module {activeChapter.id} of {CHAPTERS.length}
            </span>

            <button
              className="btn btn-primary"
              disabled={activeChapter.id >= CHAPTERS.length}
              onClick={() => setSelectedChapterId(prev => Math.min(CHAPTERS.length, prev + 1))}
            >
              Next Module ({activeChapter.id + 1}) <ArrowRight size={15} />
            </button>
          </div>
        </main>
        </div>
      </div>

      {/* Modals */}
      {showQuizModal && (
        <QuizModal
          questions={activeChapterQuizzes}
          chapterTitle={activeChapter.title}
          onClose={() => setShowQuizModal(false)}
          onMastered={() => toggleMastery(activeChapter.id)}
        />
      )}

      {showInterviewModal && (
        <InterviewWhiteboardModal onClose={() => setShowInterviewModal(false)} />
      )}

      {showEstimatorModal && (
        <div className="modal-overlay">
          <div className="workbench-panel estimator-modal" style={{ maxWidth: '980px', width: '100%', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <button
              onClick={() => setShowEstimatorModal(false)}
              className="btn btn-ghost btn-icon"
              style={{ position: 'absolute', top: '12px', right: '14px', zIndex: 10 }}
              title="Close estimator"
              aria-label="Close estimator"
            >
              <X size={16} />
            </button>
            <h3 className="estimator-modal-title" style={{ color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calculator size={20} color="var(--signal-cyan)" />
              Universal Back-of-the-Envelope Estimation Workbench
            </h3>
            <EstimatorCalculator />
          </div>
        </div>
      )}

      <AskAISelection context={aiFallbackContext} onAsk={(selection, context) => setAskAIRequest({ selection, context })} />
      <ContextualAIChatDrawer request={askAIRequest} onOpenChange={(open) => {
        if (!open) setAskAIRequest(null);
      }} />
    </div>
  );
};
