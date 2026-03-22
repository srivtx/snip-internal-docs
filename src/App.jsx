import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Terminal,
  Layout,
  Play,
  Settings,
  Search,
  BookOpen,
  Code
} from 'lucide-react';

// Live-reload data from the local src/docs folder
const ALL_DOCS = import.meta.glob('./docs/**/README.md', { query: '?raw', eager: true });
const ALL_CODE = import.meta.glob('./docs/**/index.js', { query: '?raw', eager: true });

const STEPS = Object.keys(ALL_DOCS)
  .map(path => {
    const segments = path.split('/');
    // Handle root README.md specifically as Introduction
    if (segments[segments.length - 1] === 'README.md' && segments[segments.length - 2] === 'docs') {
      return { id: 'root', step: '00', title: 'Introduction', path };
    }
    const folder = segments[segments.length - 2];
    const [num, ...titleRest] = folder.split('-');
    return {
      id: folder,
      step: num,
      title: titleRest.join(' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Introduction',
      path: path
    };
  })
  .sort((a, b) => parseInt(a.step) - parseInt(b.step));

export default function App() {
  const [activeStep, setActiveStep] = useState('root');
  const [activeTab, setActiveTab] = useState('readme');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSteps = useMemo(() => {
    return STEPS.filter(s =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.step.includes(searchQuery)
    );
  }, [searchQuery]);

  const activeDoc = useMemo(() => {
    const step = STEPS.find(s => s.id === activeStep);
    return ALL_DOCS[step?.path]?.default || ALL_DOCS[step?.path] || '# Document Not Found';
  }, [activeStep]);

  const activeCode = useMemo(() => {
    const key = `./docs/${activeStep}/index.js`;
    return ALL_CODE[key]?.default || '// No standalone tutorial code for this step.';
  }, [activeStep]);

  return (
    <div className="app-container">
      {/* ── BACKGROUND LAYERS (Locked from main site) ── */}
      <div className="texture-grain" />
      <div className="texture-halftone" />
      <div className="scanline" />

      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-container">
            <div className="logo-box">
              <Terminal size={18} color="#000" strokeWidth={3} />
            </div>
            <div>
              <h1 className="logo-text">snip</h1>
              <p className="logo-subtext">Engine v1 Docs</p>
            </div>
          </div>

          <input
            type="text"
            placeholder="Search internals..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <nav className="sidebar-nav">
          {filteredSteps.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveStep(s.id)}
              className={`nav-item ${activeStep === s.id ? 'active' : ''}`}
            >
              <span className="step-num">{s.step}</span>
              <span className="step-title">{s.title}</span>
              <ChevronRight size={14} className="chevron" />
            </button>
          ))}
        </nav>
      </aside>

      {/* ── MAIN VIEWPORT ── */}
      <main className="viewport">
        <header className="viewport-header">
          <div className="tabs">
            <button
              onClick={() => setActiveTab('readme')}
              className={`tab ${activeTab === 'readme' ? 'active' : ''}`}
            >
              Explanation
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`tab ${activeTab === 'code' ? 'active' : ''}`}
            >
              Code Execution
            </button>
          </div>

          <div className="breadcrumb">
            {activeStep.toUpperCase().replace(/-/g, ' ')}
          </div>
        </header>

        <div className="content-container hide-scroll">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep + activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="content-inner"
            >
              {activeTab === 'readme' ? (
                <article className="prose">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {activeDoc}
                  </ReactMarkdown>
                </article>
              ) : (
                <div className="card-studio">
                  <div className="code-header">
                    <div style={{ width: '12px', height: '12px', background: '#ff5f57', borderRadius: '50%' }}></div>
                    <div style={{ width: '12px', height: '12px', background: '#febc2e', borderRadius: '50%' }}></div>
                    <div style={{ width: '12px', height: '12px', background: '#28c840', borderRadius: '50%' }}></div>
                    <span style={{ marginLeft: '12px' }}>index.js</span>
                  </div>
                  <pre className="code-block">
                    <code>{activeCode}</code>
                  </pre>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
