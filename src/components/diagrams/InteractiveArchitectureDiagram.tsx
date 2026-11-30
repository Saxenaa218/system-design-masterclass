import React, { useEffect, useMemo, useState } from 'react';
import { ArchitectureNode, ArchitectureEdge, FlowStep } from '../../types';
import { ChevronRight, ChevronLeft, Maximize2, Minimize2, X } from 'lucide-react';

interface Props {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  flowSteps: FlowStep[];
}

export const InteractiveArchitectureDiagram: React.FC<Props> = ({ nodes, edges, flowSteps }) => {
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentStep = flowSteps[currentStepIdx] || flowSteps[0];
  const canvasSize = useMemo(() => ({
    width: Math.max(900, ...nodes.map(node => node.x + 160)),
    height: Math.max(360, ...nodes.map(node => node.y + 110))
  }), [nodes]);

  useEffect(() => {
    if (!isFullscreen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isFullscreen]);

  const handleNext = () => {
    setCurrentStepIdx(prev => (prev + 1) % flowSteps.length);
  };

  const handlePrev = () => {
    setCurrentStepIdx(prev => (prev - 1 + flowSteps.length) % flowSteps.length);
  };

  const getNodeColor = (type: ArchitectureNode['type']) => {
    switch (type) {
      case 'client': return '#38bdf8';
      case 'gateway': return '#818cf8';
      case 'service': return '#c084fc';
      case 'cache': return '#f43f5e';
      case 'database': return '#10b981';
      case 'queue': return '#f59e0b';
      case 'worker': return '#06b6d4';
      case 'storage': return '#a855f7';
      case 'cdn': return '#ec4899';
      default: return '#94a3b8';
    }
  };

  const renderDiagramStage = (fullscreen = false) => (
    <div
      className={`diagram-stage-grid ${selectedNode ? 'has-selected-node' : ''}`}
      style={{
        minHeight: fullscreen ? 0 : undefined,
        height: fullscreen ? '100%' : undefined,
        minWidth: 0,
        maxWidth: '100%',
        width: '100%'
      }}
    >
      <div
        className="workbench-panel diagram-canvas-wrapper"
        style={{
          padding: fullscreen ? '14px' : '20px',
          minHeight: fullscreen ? 0 : '360px',
          position: 'relative',
          overflow: 'auto',
          overscrollBehavior: 'contain',
          touchAction: 'pan-x pan-y',
          minWidth: 0,
          maxWidth: '100%',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div className="diagram-scroll-hint">
          <span>↔ Scroll / drag diagram</span>
        </div>
        <svg
          width={canvasSize.width}
          height={canvasSize.height}
          viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`}
          style={{ display: 'block', minWidth: `${canvasSize.width}px`, minHeight: `${canvasSize.height}px` }}
        >
          <defs>
            <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {edges.map((edge, idx) => {
            const source = nodes.find(n => n.id === edge.from);
            const target = nodes.find(n => n.id === edge.to);
            if (!source || !target) return null;

            const isSourceActive = currentStep.activeNodeIds.includes(source.id);
            const isTargetActive = currentStep.activeNodeIds.includes(target.id);
            const isEdgeActive = isSourceActive && isTargetActive;
            const midX = (source.x + target.x) / 2 + 50;
            const midY = (source.y + target.y) / 2 + 25;

            return (
              <g key={`edge-${idx}`}>
                <path
                  d={`M ${source.x + 60} ${source.y + 30} Q ${midX} ${midY - 20} ${target.x + 60} ${target.y + 30}`}
                  fill="none"
                  stroke={isEdgeActive ? 'url(#edgeGrad)' : 'rgba(128, 128, 128, 0.25)'}
                  strokeWidth={isEdgeActive ? 3 : 1.5}
                  strokeDasharray={isEdgeActive ? '6 4' : 'none'}
                  style={{ animation: isEdgeActive ? 'packetFlow 1.2s linear infinite' : 'none', transition: 'stroke 0.3s ease' }}
                />
                {edge.label && (
                  <text x={midX} y={midY - 8} fill={isEdgeActive ? 'var(--signal-cyan)' : 'var(--text-muted)'} fontSize="11.5" fontWeight="600" fontFamily="var(--font-mono)" textAnchor="middle">
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {nodes.map((node) => {
            const isActive = currentStep.activeNodeIds.includes(node.id);
            const isSelected = selectedNode?.id === node.id;
            const color = getNodeColor(node.type);

            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`} onClick={() => setSelectedNode(node)} style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}>
                {isActive && <rect x="-6" y="-6" width="132" height="72" rx="14" fill="none" stroke={color} strokeWidth="2" strokeOpacity="0.6" filter="url(#glowFilter)" />}
                <rect x="0" y="0" width="120" height="60" rx="10" fill={isSelected ? 'var(--bg-card-hover)' : 'var(--bg-card)'} stroke={isActive ? color : isSelected ? 'var(--border-active)' : 'var(--border-glass)'} strokeWidth={isActive || isSelected ? 2 : 1} />
                <path d="M 2 8 Q 2 2 8 2 L 112 2 Q 118 2 118 8 L 118 10 L 2 10 Z" fill={color} opacity="0.8" />
                <text x="60" y="32" fill="var(--text-primary)" fontSize="12.5" fontWeight="700" fontFamily="var(--font-sans)" textAnchor="middle">
                  {node.label.length > 15 ? node.label.slice(0, 14) + '...' : node.label}
                </text>
                <text x="60" y="48" fill="var(--text-muted)" fontSize="10" fontWeight="600" fontFamily="var(--font-mono)" textAnchor="middle">
                  [{node.type.toUpperCase()}]
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedNode && (
        <div className="workbench-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0, overflow: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="badge badge-indigo">Component Detail</span>
            <button onClick={() => setSelectedNode(null)} aria-label="Close component detail" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '16px' }}>✕</button>
          </div>
          <h4 style={{ fontSize: '17px', color: 'var(--text-primary)' }}>{selectedNode.label}</h4>
          <div style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{selectedNode.description}</div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glass)', padding: '12px', borderRadius: 'var(--radius-sm)', fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>Architectural Role:</div>
            <strong>Type:</strong> {selectedNode.type.toUpperCase()}<br />
            <strong>Placement:</strong> Coordinate ({selectedNode.x}, {selectedNode.y})
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, maxWidth: '100%', width: '100%' }}>
      {/* Flow Step Header Controller */}
      <div className="workbench-panel diagram-header-bar" style={{ padding: '16px 20px', display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="diagram-step-title-wrap" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="badge badge-indigo" style={{ fontSize: '12px', flexShrink: 0 }}>
            Step {currentStep.stepNumber} of {flowSteps.length}
          </span>
          <h4 style={{ fontSize: '16px', color: 'var(--text-primary)', margin: 0 }}>
            {currentStep.title}
          </h4>
        </div>

        <div className="diagram-controls" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-secondary btn-icon" onClick={() => setIsFullscreen(true)} title="Open diagram fullscreen" aria-label="Open diagram fullscreen">
            <Maximize2 size={16} />
          </button>
          <button className="btn btn-secondary btn-icon" onClick={handlePrev} aria-label="Previous step" title="Previous step">
            <ChevronLeft size={16} />
          </button>
          <button className="btn btn-secondary btn-icon" onClick={handleNext} aria-label="Next step" title="Next step">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Step Description & Tip Callout */}
      <div className="diagram-callout-wrap" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)', flex: 1, minWidth: '240px', lineHeight: 1.6 }}>
          {currentStep.description}
        </div>
        {currentStep.highlightTip && (
          <div className="diagram-pro-tip" style={{ background: 'rgba(99, 102, 241, 0.1)', borderLeft: '3px solid var(--accent-indigo)', padding: '10px 14px', borderRadius: '0 6px 6px 0', fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
            💡 <strong>Pro Tip:</strong> {currentStep.highlightTip}
          </div>
        )}
      </div>

      {renderDiagramStage()}

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen architecture diagram"
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--bg-deep)', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>FULLSCREEN DIAGRAM · SCROLL TO EXPLORE</div>
              <h3 style={{ fontSize: '20px', marginTop: '4px' }}>{currentStep.title}</h3>
            </div>
            <button className="btn btn-secondary" onClick={() => setIsFullscreen(false)} style={{ padding: '8px 12px' }} title="Exit fullscreen (Esc)">
              <Minimize2 size={16} /> Exit fullscreen <X size={14} />
            </button>
          </div>
          <div style={{ minHeight: 0, flex: 1 }}>{renderDiagramStage(true)}</div>
        </div>
      )}
    </div>
  );
};
