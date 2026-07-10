import React, { useState, useEffect } from 'react';
import { 
  Decision, 
  DecisionOption, 
  DecisionCriteria, 
  AnalysisType, 
  ScoringMatrix 
} from './types';
import { 
  Scale, 
  Sparkles, 
  Plus, 
  Trash2, 
  Check, 
  Lock, 
  RotateCcw, 
  CheckCircle, 
  FileText, 
  TrendingUp, 
  ArrowLeft, 
  ChevronRight, 
  ChevronDown, 
  Lightbulb, 
  AlertTriangle 
} from 'lucide-react';

// ----------------------------------------------------------------------
// S.W.O.T component
// ----------------------------------------------------------------------
interface SwotCardProps {
  label: string;
  items: { point: string; details: string }[];
  colorClass: string;
  badgeClass: string;
}

function SwotCard({ label, items, colorClass, badgeClass }: SwotCardProps) {
  return (
    <div className="p-6 border border-zinc-800 bg-zinc-900/30 flex flex-col hover:border-zinc-700 transition-colors">
      <span className={`text-xs font-mono mb-3 font-bold tracking-wider ${badgeClass}`}>
        [{label.toUpperCase()}]
      </span>
      {items.length === 0 ? (
        <p className="text-xs text-zinc-500 italic">No specific points provided.</p>
      ) : (
        <ul className="space-y-3 flex-1">
          {items.map((item, idx) => (
            <li key={idx} className="text-sm">
              <span className="font-bold text-zinc-200 block">{item.point}</span>
              <span className="text-xs text-zinc-400 mt-0.5 block leading-relaxed">{item.details}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------
// Main Application
// ----------------------------------------------------------------------
export default function App() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // New Decision Setup States
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newOptions, setNewOptions] = useState<DecisionOption[]>([
    { id: 'opt-1', name: 'Option A', description: 'Describe Option A' },
    { id: 'opt-2', name: 'Option B', description: 'Describe Option B' }
  ]);
  const [newCriteria, setNewCriteria] = useState<DecisionCriteria[]>([
    { id: 'crit-1', name: 'Financial Cost', weight: 4 },
    { id: 'crit-2', name: 'Execution Speed', weight: 3 },
    { id: 'crit-3', name: 'Long-term Benefit', weight: 5 }
  ]);
  const [newAnalysisType, setNewAnalysisType] = useState<AnalysisType>('pros-cons');

  // Interactive Scoring Matrix Local State (Syncs back to selected decision)
  const [activeTab, setActiveTab] = useState<'analysis' | 'calculator'>('analysis');
  const [swotActiveOptionId, setSwotActiveOptionId] = useState<string>('');
  const [reflectionText, setReflectionText] = useState('');

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('the_tiebreaker_decisions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDecisions(parsed);
        if (parsed.length > 0) {
          setActiveId(parsed[0].id);
        }
      } catch (e) {
        console.error("Failed to parse saved decisions:", e);
      }
    }
  }, []);

  const activeDecision = decisions.find(d => d.id === activeId);

  // When active decision changes, update local state
  useEffect(() => {
    if (activeDecision) {
      setReflectionText(activeDecision.userReflection || '');
      if (activeDecision.options.length > 0) {
        setSwotActiveOptionId(activeDecision.options[0].id);
      }
    }
  }, [activeId]);

  // Save changes helper
  const saveDecisions = (updatedDecisions: Decision[]) => {
    setDecisions(updatedDecisions);
    localStorage.setItem('the_tiebreaker_decisions', JSON.stringify(updatedDecisions));
  };

  // Preset quick options
  const handleSelectPreset = (presetName: string) => {
    if (presetName === 'career') {
      setNewTitle('Accept a Remote Tech Offer vs. Relocate for Office Hybrid');
      setNewDesc('Choosing between a fully remote engineering role with a stable company versus relocating to Seattle for a fast-growing hybrid tech startup.');
      setNewOptions([
        { id: 'opt-remote', name: 'Remote Tech Offer', description: 'Fully remote, flexible lifestyle, lower cost of living' },
        { id: 'opt-seattle', name: 'Seattle Hybrid Role', description: 'Relocate, higher growth potential, office network' }
      ]);
      setNewCriteria([
        { id: 'crit-comp', name: 'Base Compensation & Benefits', weight: 5 },
        { id: 'crit-growth', name: 'Career Progression & Networking', weight: 4 },
        { id: 'crit-life', name: 'Lifestyle & Everyday Comfort', weight: 4 },
        { id: 'crit-reloc', name: 'Relocation Complexity / Stress', weight: 2 }
      ]);
      setNewAnalysisType('pros-cons');
    } else if (presetName === 'framework') {
      setNewTitle('Venture Project Tech Stack: Next.js or SolidJS');
      setNewDesc('Evaluating which modern JavaScript framework to build our micro-SaaS application on to optimize developer speed and load efficiency.');
      setNewOptions([
        { id: 'opt-next', name: 'Next.js App Router', description: 'Huge ecosystem, server actions, standard industry choice' },
        { id: 'opt-solid', name: 'SolidStart Ecosystem', description: 'Blazing fast, fine-grained reactivity, lean bundle size' }
      ]);
      setNewCriteria([
        { id: 'crit-eco', name: 'Ecosystem & Library Support', weight: 5 },
        { id: 'crit-perf', name: 'First Contentful Paint & Performance', weight: 4 },
        { id: 'crit-speed', name: 'Initial Developer Velocity', weight: 4 }
      ]);
      setNewAnalysisType('table');
    } else if (presetName === 'car') {
      setNewTitle('Purchase a Used Tesla Model 3 vs. New Hybrid Sedan');
      setNewDesc('Comparing a certified pre-owned EV against a brand-new hybrid vehicle for a 40-mile daily highway commute.');
      setNewOptions([
        { id: 'opt-tesla', name: 'Used Tesla Model 3 (2022)', description: 'Full EV, instant torque, autopilot convenience' },
        { id: 'opt-hybrid', name: 'New Toyota Camry Hybrid (2025)', description: 'Extremely reliable, high gas mileage, full warranty' }
      ]);
      setNewCriteria([
        { id: 'crit-dep', name: 'Long-term Depreciation', weight: 3 },
        { id: 'crit-fuel', name: 'Fuel & Electric Efficiency', weight: 5 },
        { id: 'crit-rel', name: 'Reliability & Repair Peace of Mind', weight: 4 }
      ]);
      setNewAnalysisType('swot');
    }
  };

  // Option actions during configuration
  const handleAddOption = () => {
    const id = `opt-${Date.now()}`;
    setNewOptions([...newOptions, { id, name: `Option #${newOptions.length + 1}`, description: '' }]);
  };

  const handleRemoveOption = (id: string) => {
    if (newOptions.length <= 2) return;
    setNewOptions(newOptions.filter(o => o.id !== id));
  };

  const handleUpdateOption = (id: string, field: 'name' | 'description', val: string) => {
    setNewOptions(newOptions.map(o => o.id === id ? { ...o, [field]: val } : o));
  };

  // Criteria actions during configuration
  const handleAddCriteria = () => {
    const id = `crit-${Date.now()}`;
    setNewCriteria([...newCriteria, { id, name: `Criteria Metric #${newCriteria.length + 1}`, weight: 3 }]);
  };

  const handleRemoveCriteria = (id: string) => {
    if (newCriteria.length <= 1) return;
    setNewCriteria(newCriteria.filter(c => c.id !== id));
  };

  const handleUpdateCriteria = (id: string, field: 'name' | 'weight', val: any) => {
    setNewCriteria(newCriteria.map(c => c.id === id ? { ...c, [field]: val } : c));
  };

  // Run AI Analysis API
  const handleLaunchAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setApiError('Dilemma statement cannot be empty.');
      return;
    }
    const filteredOptions = newOptions.filter(o => o.name.trim() !== '');
    const filteredCriteria = newCriteria.filter(c => c.name.trim() !== '');

    if (filteredOptions.length < 2) {
      setApiError('Please specify at least 2 clear alternatives/options.');
      return;
    }
    if (filteredCriteria.length < 1) {
      setApiError('Please define at least 1 evaluation criterion.');
      return;
    }

    setIsAnalyzing(true);
    setApiError(null);

    try {
      const response = await fetch('/api/decisions/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDesc,
          options: filteredOptions,
          criteria: filteredCriteria,
          analysisType: newAnalysisType
        }),
      });

      if (!response.ok) {
        const errorText = await response.json().catch(() => ({ error: 'Failed to communicate with analyzer.' }));
        throw new Error(errorText.error || 'Server error during AI generation.');
      }

      const rawResult = await response.json();

      // Setup default Interactive scoring matrix
      const defaultScoring: ScoringMatrix = {};
      filteredOptions.forEach(o => {
        defaultScoring[o.id] = {};
        filteredCriteria.forEach(c => {
          defaultScoring[o.id][c.id] = 5; // Default middle-of-the-road rating
        });
      });

      const newDecision: Decision = {
        id: `dec-${Date.now()}`,
        title: newTitle,
        description: newDesc,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        options: filteredOptions,
        criteria: filteredCriteria,
        scoring: defaultScoring,
        analysisType: newAnalysisType,
        status: 'draft',
        aiAnalysis: {
          prosCons: newAnalysisType === 'pros-cons' ? rawResult : undefined,
          swot: newAnalysisType === 'swot' ? rawResult.swots : undefined,
          table: newAnalysisType === 'table' ? rawResult : undefined,
        }
      };

      const updated = [newDecision, ...decisions];
      saveDecisions(updated);
      setActiveId(newDecision.id);
      setIsCreating(false);
      setActiveTab('analysis');

      // Reset Wizard
      setNewTitle('');
      setNewDesc('');
      setNewOptions([
        { id: 'opt-1', name: 'Option A', description: '' },
        { id: 'opt-2', name: 'Option B', description: '' }
      ]);
      setNewCriteria([
        { id: 'crit-1', name: 'Financial Cost', weight: 4 },
        { id: 'crit-2', name: 'Execution Speed', weight: 3 }
      ]);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || 'An error occurred during AI analysis. Ensure GEMINI_API_KEY is configured.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Interactive Calculator Score updates
  const handleScoreUpdate = (optionId: string, criteriaId: string, rating: number) => {
    if (!activeDecision) return;
    const updatedScoring = {
      ...activeDecision.scoring,
      [optionId]: {
        ...activeDecision.scoring[optionId],
        [criteriaId]: rating
      }
    };

    const updatedDecisions = decisions.map(d => {
      if (d.id === activeDecision.id) {
        return {
          ...d,
          scoring: updatedScoring,
          updatedAt: new Date().toISOString()
        };
      }
      return d;
    });

    saveDecisions(updatedDecisions);
  };

  // Final choice locking
  const handleSelectFinalChoice = (optionId: string) => {
    if (!activeDecision) return;
    const updatedDecisions = decisions.map(d => {
      if (d.id === activeDecision.id) {
        return {
          ...d,
          finalChoiceId: optionId,
          status: 'completed' as const,
          userReflection: reflectionText,
          updatedAt: new Date().toISOString()
        };
      }
      return d;
    });
    saveDecisions(updatedDecisions);
  };

  // Reset decision status to change scores or choice
  const handleResetDecision = () => {
    if (!activeDecision) return;
    const updatedDecisions = decisions.map(d => {
      if (d.id === activeDecision.id) {
        return {
          ...d,
          status: 'draft' as const,
          finalChoiceId: undefined,
          updatedAt: new Date().toISOString()
        };
      }
      return d;
    });
    saveDecisions(updatedDecisions);
  };

  // Update reflection notes
  const handleSaveReflection = () => {
    if (!activeDecision) return;
    const updatedDecisions = decisions.map(d => {
      if (d.id === activeDecision.id) {
        return {
          ...d,
          userReflection: reflectionText,
          updatedAt: new Date().toISOString()
        };
      }
      return d;
    });
    saveDecisions(updatedDecisions);
    alert('Reflection saved securely.');
  };

  // Delete decision
  const handleDeleteDecision = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm("Are you sure you want to delete this decision matrix permanent?");
    if (!confirmed) return;

    const filtered = decisions.filter(d => d.id !== id);
    saveDecisions(filtered);
    if (activeId === id) {
      setActiveId(filtered.length > 0 ? filtered[0].id : null);
    }
  };

  // Calculations for interactive weighted score
  const calculateWeightedScore = (optionId: string, d: Decision) => {
    let totalWeightedScore = 0;
    let totalWeight = 0;

    d.criteria.forEach(crit => {
      const rating = d.scoring[optionId]?.[crit.id] ?? 5;
      totalWeightedScore += rating * crit.weight;
      totalWeight += crit.weight;
    });

    if (totalWeight === 0) return 0;
    return parseFloat((totalWeightedScore / totalWeight).toFixed(2));
  };

  return (
    <div className="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans overflow-x-hidden antialiased selection:bg-zinc-800 selection:text-white" id="app-root-container">
      
      {/* HEADER SECTION - Beautiful Bold Typography */}
      <header className="px-6 md:px-12 py-8 flex flex-col md:flex-row justify-between items-start md:items-end border-b border-zinc-800 gap-6 bg-zinc-950/80 backdrop-blur" id="app-header">
        <div className="cursor-pointer" onClick={() => { setIsCreating(false); }} id="logo-header-group">
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter leading-none uppercase">
            THE TIEBREAKER
          </h1>
          <p className="text-zinc-500 font-mono mt-2 tracking-widest text-[10px] md:text-xs uppercase italic underline decoration-zinc-700 underline-offset-4 decoration-2">
            Decision Analysis Engine v4.2.0 • Objective Strategic Guidance
          </p>
        </div>
        
        {activeDecision && !isCreating && (
          <div className="text-left md:text-right max-w-md" id="active-decision-indicator-box">
            <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1 font-mono">
              [ACTIVE DILEMMA]
            </div>
            <div className="text-lg md:text-xl font-black tracking-tight leading-tight uppercase text-zinc-100 line-clamp-1">
              {activeDecision.title}
            </div>
          </div>
        )}
      </header>

      {/* WORKSPACE LAYOUT */}
      <div className="flex-1 flex flex-col md:flex-row" id="app-workspace-body">
        
        {/* SIDEBAR: History Panel */}
        <aside className="w-full md:w-80 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-950 flex flex-col shrink-0" id="sidebar-panel">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between" id="sidebar-action-header">
            <span className="font-mono text-xs font-bold tracking-widest text-zinc-400 uppercase">
              [DECISION LEDGER]
            </span>
            <button
              onClick={() => {
                setIsCreating(true);
                setApiError(null);
              }}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black text-xs uppercase tracking-tight transition-colors duration-150"
              id="btn-create-new-decision-aside"
            >
              <Plus className="h-3.5 w-3.5 stroke-[3]" />
              <span>New Matrix</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[300px] md:max-h-none" id="ledger-list-box">
            {decisions.length === 0 ? (
              <div className="py-12 text-center border-2 border-dashed border-zinc-800 rounded px-4" id="ledger-empty-box">
                <Scale className="h-8 w-8 text-zinc-700 mx-auto mb-3" />
                <p className="text-xs text-zinc-400 font-mono uppercase tracking-wider">No matrices analyzed yet.</p>
                <button
                  onClick={() => setIsCreating(true)}
                  className="mt-3 text-xs text-zinc-300 underline font-mono uppercase font-bold tracking-tight hover:text-white"
                  id="btn-start-first-ledger-item"
                >
                  Create First Matrix
                </button>
              </div>
            ) : (
              decisions.map((d) => {
                const isActive = d.id === activeId;
                const isCompleted = d.status === 'completed';
                const chosenOption = d.finalChoiceId ? d.options.find(o => o.id === d.finalChoiceId) : null;

                return (
                  <div
                    key={d.id}
                    onClick={() => {
                      setActiveId(d.id);
                      setIsCreating(false);
                    }}
                    className={`group relative p-4 border cursor-pointer transition-all duration-150 flex flex-col justify-between ${
                      isActive && !isCreating
                        ? 'bg-zinc-900 border-zinc-600'
                        : 'bg-zinc-950 border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/40'
                    }`}
                    id={`ledger-item-${d.id}`}
                  >
                    <button
                      onClick={(e) => handleDeleteDecision(d.id, e)}
                      className="absolute right-3 top-3 p-1 text-zinc-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete decision matrix"
                      id={`btn-delete-ledger-${d.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <div className="pr-6 space-y-1">
                      <h4 className="text-sm font-bold tracking-tight uppercase line-clamp-2 text-zinc-200 group-hover:text-white">
                        {d.title}
                      </h4>
                      <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
                        Format: {d.analysisType.replace('-', ' ')}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-2 border-t border-zinc-900">
                      <div className="flex items-center space-x-2">
                        {isCompleted ? (
                          <span className="inline-flex items-center text-[10px] font-mono font-bold tracking-wider text-emerald-500 bg-emerald-950/50 px-1.5 py-0.5 border border-emerald-900">
                            DECIDED
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-mono font-bold tracking-wider text-sky-400 bg-sky-950/50 px-1.5 py-0.5 border border-sky-900">
                            ANALYSIS READY
                          </span>
                        )}
                      </div>
                      {chosenOption && (
                        <span className="text-[10px] font-mono font-medium text-zinc-400 truncate max-w-[120px]">
                          Choice: {chosenOption.name}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* MAIN DISPLAY AREA */}
        <main className="flex-1 bg-zinc-950 flex flex-col overflow-y-auto" id="main-content-display">
          
          {/* STATE A: IS LOADING ANALYSIS */}
          {isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-6 min-h-[450px]" id="analyzing-state-box">
              <div className="p-4 bg-zinc-900 border border-zinc-800 animate-spin rounded-full">
                <Scale className="h-10 w-10 text-sky-500" />
              </div>
              <div className="text-center space-y-2 max-w-md">
                <h3 className="text-2xl font-black uppercase tracking-tight animate-pulse text-zinc-100">
                  ENGINE IN ACTION...
                </h3>
                <p className="text-zinc-400 text-xs font-mono tracking-widest uppercase">
                  Consulting Gemini 3.1 • Building Structured Trade-Off Model
                </p>
                <div className="w-64 h-1.5 bg-zinc-900 rounded-full overflow-hidden mx-auto mt-4">
                  <div className="h-full bg-sky-500 animate-infinite-loading w-1/2 rounded-full"></div>
                </div>
              </div>
            </div>
          )}

          {/* STATE B: CREATING / WIZARD SCREEN */}
          {!isAnalyzing && isCreating && (
            <div className="p-6 md:p-12 max-w-4xl mx-auto w-full space-y-10" id="wizard-form-box">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-6">
                <div>
                  <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase italic">
                    Configure New Dilemma
                  </h2>
                  <p className="text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">
                    Build a structured comparison matrix backed by weightings & Gemini
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 text-xs uppercase font-mono tracking-wider transition-colors"
                  id="btn-close-wizard"
                >
                  Cancel
                </button>
              </div>

              {/* Presets Row */}
              <div className="p-4 border border-zinc-800 bg-zinc-900/30 space-y-2" id="wizard-presets-box">
                <span className="text-[10px] font-mono font-bold text-zinc-500 tracking-widest uppercase block">
                  [QUICK START CASE STUDY PRESETS]
                </span>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSelectPreset('career')}
                    className="px-3 py-1.5 border border-zinc-800 text-xs font-bold font-mono tracking-tight uppercase hover:bg-zinc-900 hover:border-zinc-600 transition-all text-zinc-300"
                    id="preset-btn-career"
                  >
                    🚀 Career Offer (Pros/Cons)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset('framework')}
                    className="px-3 py-1.5 border border-zinc-800 text-xs font-bold font-mono tracking-tight uppercase hover:bg-zinc-900 hover:border-zinc-600 transition-all text-zinc-300"
                    id="preset-btn-framework"
                  >
                    💻 Tech Stack (Score Table)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectPreset('car')}
                    className="px-3 py-1.5 border border-zinc-800 text-xs font-bold font-mono tracking-tight uppercase hover:bg-zinc-900 hover:border-zinc-600 transition-all text-zinc-300"
                    id="preset-btn-car"
                  >
                    🚗 Car Choice (SWOT Grid)
                  </button>
                </div>
              </div>

              {apiError && (
                <div className="p-4 bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs font-mono uppercase tracking-wider rounded flex items-center space-x-2" id="wizard-error-banner">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              <form onSubmit={handleLaunchAnalysis} className="space-y-8 text-zinc-200">
                {/* Dilemma title */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                    [1] The Core Dilemma Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Relocate to San Francisco for Lead Engineer role"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-zinc-500 text-sm font-bold text-white placeholder:text-zinc-600 uppercase tracking-tight"
                    id="wizard-input-title"
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                    [2] Dilemma Context & Constraints (Optional)
                  </label>
                  <textarea
                    placeholder="Provide any context e.g., salary bump, rent increases, partner's opinion, weather, lifestyle changes..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 focus:outline-none focus:border-zinc-500 text-sm text-zinc-300 placeholder:text-zinc-600"
                    id="wizard-input-desc"
                  />
                </div>

                {/* Alternatives / Options */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                      [3] Alternatives / Options (Minimum 2)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddOption}
                      className="px-2 py-1 border border-zinc-800 text-[10px] font-mono uppercase font-bold tracking-wider hover:border-zinc-600 hover:text-white"
                      id="wizard-btn-add-option"
                    >
                      + Add Option
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {newOptions.map((opt, idx) => (
                      <div key={opt.id} className="p-4 bg-zinc-900/60 border border-zinc-800 space-y-3 relative group" id={`wizard-opt-card-${opt.id}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-widest">
                            Alternative #{idx + 1}
                          </span>
                          {newOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveOption(opt.id)}
                              className="text-zinc-500 hover:text-rose-500 text-xs font-mono uppercase tracking-tight"
                              id={`wizard-btn-remove-opt-${opt.id}`}
                            >
                              [Remove]
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          required
                          placeholder="e.g. Relocate to Seattle"
                          value={opt.name}
                          onChange={(e) => handleUpdateOption(opt.id, 'name', e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-zinc-600 uppercase tracking-tight"
                          id={`wizard-input-opt-name-${opt.id}`}
                        />
                        <input
                          type="text"
                          placeholder="Brief description (e.g., hybrid 3 days/week, $160k salary)"
                          value={opt.description || ''}
                          onChange={(e) => handleUpdateOption(opt.id, 'description', e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 px-3 py-2 text-xs text-zinc-400 focus:outline-none focus:border-zinc-600"
                          id={`wizard-input-opt-desc-${opt.id}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Evaluation Criteria */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                      [4] Weighted Evaluation Criteria (Weights 1 - 5)
                    </label>
                    <button
                      type="button"
                      onClick={handleAddCriteria}
                      className="px-2 py-1 border border-zinc-800 text-[10px] font-mono uppercase font-bold tracking-wider hover:border-zinc-600 hover:text-white"
                      id="wizard-btn-add-criteria"
                    >
                      + Add Criterion
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {newCriteria.map((crit, idx) => (
                      <div key={crit.id} className="p-4 bg-zinc-900/60 border border-zinc-800 space-y-3 relative flex flex-col justify-between" id={`wizard-crit-card-${crit.id}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-widest">
                            Metric #{idx + 1}
                          </span>
                          {newCriteria.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveCriteria(crit.id)}
                              className="text-zinc-500 hover:text-rose-500 text-xs font-mono uppercase tracking-tight"
                              id={`wizard-btn-remove-crit-${crit.id}`}
                            >
                              [Del]
                            </button>
                          )}
                        </div>

                        <input
                          type="text"
                          required
                          placeholder="e.g. Daily Commute Time"
                          value={crit.name}
                          onChange={(e) => handleUpdateCriteria(crit.id, 'name', e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-zinc-600 uppercase tracking-tight"
                          id={`wizard-input-crit-name-${crit.id}`}
                        />

                        <div className="space-y-1.5 pt-2">
                          <div className="flex justify-between text-[10px] font-mono font-semibold text-zinc-400">
                            <span>IMPORTANCE:</span>
                            <span className="text-sky-400">{crit.weight} / 5</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="5"
                            value={crit.weight}
                            onChange={(e) => handleUpdateCriteria(crit.id, 'weight', parseInt(e.target.value))}
                            className="w-full accent-zinc-300 cursor-pointer h-1 bg-zinc-950 rounded"
                            id={`wizard-input-crit-weight-${crit.id}`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Analysis Type */}
                <div className="space-y-3">
                  <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">
                    [5] Analytical Format
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="wizard-format-grid">
                    <div
                      onClick={() => setNewAnalysisType('pros-cons')}
                      className={`p-5 border cursor-pointer flex flex-col justify-between transition-all ${
                        newAnalysisType === 'pros-cons'
                          ? 'bg-zinc-900 border-zinc-200'
                          : 'bg-zinc-950 border-zinc-850 hover:border-zinc-700'
                      }`}
                      id="format-card-proscons"
                    >
                      <h4 className="font-black text-sm uppercase tracking-tight text-white italic">Pros & Cons Matrix</h4>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        Evaluates core advantages and major liabilities with impact weights for each option.
                      </p>
                    </div>

                    <div
                      onClick={() => setNewAnalysisType('swot')}
                      className={`p-5 border cursor-pointer flex flex-col justify-between transition-all ${
                        newAnalysisType === 'swot'
                          ? 'bg-zinc-900 border-zinc-200'
                          : 'bg-zinc-950 border-zinc-850 hover:border-zinc-700'
                      }`}
                      id="format-card-swot"
                    >
                      <h4 className="font-black text-sm uppercase tracking-tight text-white italic">S.W.O.T. Strategic Grid</h4>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        Maps internal strengths/weaknesses and external opportunities/threats.
                      </p>
                    </div>

                    <div
                      onClick={() => setNewAnalysisType('table')}
                      className={`p-5 border cursor-pointer flex flex-col justify-between transition-all ${
                        newAnalysisType === 'table'
                          ? 'bg-zinc-900 border-zinc-200'
                          : 'bg-zinc-950 border-zinc-850 hover:border-zinc-700'
                      }`}
                      id="format-card-table"
                    >
                      <h4 className="font-black text-sm uppercase tracking-tight text-white italic">AI Rating Scoreboard</h4>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        Produces side-by-side criteria scores out of 10 with direct justifications.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submissions */}
                <div className="pt-6 border-t border-zinc-800 flex items-center justify-end space-x-4">
                  <button
                    type="submit"
                    className="px-8 py-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black uppercase text-sm tracking-widest transition-colors shadow-lg hover:shadow-zinc-200/10 cursor-pointer"
                    id="wizard-btn-submit"
                  >
                    🚀 Run Analysis Matrix
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STATE C: WELCOME SCREEN (NO SELECTED DECISION) */}
          {!isCreating && !activeDecision && !isAnalyzing && (
            <div className="p-8 md:p-16 max-w-4xl mx-auto space-y-12" id="welcome-intro-screen">
              <div className="space-y-6 text-center md:text-left">
                <span className="inline-flex items-center text-xs font-mono font-black tracking-widest uppercase text-zinc-400 border border-zinc-800 px-3 py-1 bg-zinc-900/50">
                  ⚡ UNLEASH HIGH-IMPACT CLARITY
                </span>
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-none text-white">
                  BREAK THE <span className="text-sky-500">TIE.</span>
                </h2>
                <p className="text-zinc-400 text-base md:text-lg max-w-xl leading-relaxed font-sans font-light">
                  Pair sharp, structured AI heuristics with mathematical utility weights. Turn modern career, business, or lifestyle dilemmas into clean, visual roadmaps.
                </p>
                <div className="pt-4">
                  <button
                    onClick={() => {
                      setIsCreating(true);
                      setApiError(null);
                    }}
                    className="px-8 py-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black text-sm uppercase tracking-wider transition-all duration-150 shadow-md hover:scale-[1.02] cursor-pointer"
                    id="welcome-btn-create"
                  >
                    Create Your First Dilemma Matrix
                  </button>
                </div>
              </div>

              {/* Showcase Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-zinc-900" id="welcome-preset-grid">
                <div 
                  onClick={() => { setIsCreating(true); handleSelectPreset('career'); }}
                  className="p-6 border border-zinc-800 bg-zinc-900/30 hover:border-zinc-600 cursor-pointer transition-all flex flex-col justify-between h-44"
                >
                  <div>
                    <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 uppercase block mb-1">PROS & CONS</span>
                    <h4 className="font-bold text-sm uppercase text-white line-clamp-2">Accept Fully-Remote Offer vs. Seattle Relocation</h4>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Load preset →</span>
                </div>

                <div 
                  onClick={() => { setIsCreating(true); handleSelectPreset('framework'); }}
                  className="p-6 border border-zinc-800 bg-zinc-900/30 hover:border-zinc-600 cursor-pointer transition-all flex flex-col justify-between h-44"
                >
                  <div>
                    <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 uppercase block mb-1">AI SCORE TABLE</span>
                    <h4 className="font-bold text-sm uppercase text-white line-clamp-2">Venture Project Stack: Next.js vs SolidJS</h4>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Load preset →</span>
                </div>

                <div 
                  onClick={() => { setIsCreating(true); handleSelectPreset('car'); }}
                  className="p-6 border border-zinc-800 bg-zinc-900/30 hover:border-zinc-600 cursor-pointer transition-all flex flex-col justify-between h-44"
                >
                  <div>
                    <span className="text-[9px] font-mono font-bold tracking-widest text-zinc-500 uppercase block mb-1">S.W.O.T. ANALYSIS</span>
                    <h4 className="font-bold text-sm uppercase text-white line-clamp-2">Used Tesla Model 3 vs. New Hybrid Sedan</h4>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Load preset →</span>
                </div>
              </div>
            </div>
          )}

          {/* STATE D: ACTIVE DECISION VIEWER */}
          {!isCreating && activeDecision && !isAnalyzing && (
            <div className="flex-1 flex flex-col" id="active-decision-workspace">
              
              {/* Tab Toggles */}
              <div className="px-6 md:px-12 border-b border-zinc-800 flex justify-between items-center bg-zinc-950" id="tabs-header">
                <div className="flex space-x-6">
                  <button
                    onClick={() => setActiveTab('analysis')}
                    className={`py-4 font-black text-xs md:text-sm tracking-wider uppercase border-b-2 font-mono transition-colors ${
                      activeTab === 'analysis'
                        ? 'border-zinc-100 text-white'
                        : 'border-transparent text-zinc-500 hover:text-zinc-300'
                    }`}
                    id="tab-btn-analysis"
                  >
                    [1. AI Strategic Synthesis]
                  </button>
                  <button
                    onClick={() => setActiveTab('calculator')}
                    className={`py-4 font-black text-xs md:text-sm tracking-wider uppercase border-b-2 font-mono transition-colors ${
                      activeTab === 'calculator'
                        ? 'border-zinc-100 text-white'
                        : 'border-transparent text-zinc-500 hover:text-zinc-300'
                    }`}
                    id="tab-btn-calculator"
                  >
                    [2. Interactive Matrix & Math]
                  </button>
                </div>

                {activeDecision.status === 'completed' && (
                  <span className="inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-2 py-1 uppercase tracking-wider">
                    <CheckCircle className="h-3 w-3 stroke-[3]" />
                    <span>LOCKED IN</span>
                  </span>
                )}
              </div>

              {/* TAB CONTENT: AI ANALYSIS PANELS */}
              {activeTab === 'analysis' && (
                <div className="p-6 md:p-12 space-y-12" id="analysis-tab-content">
                  
                  {/* Dilemma Header Notes */}
                  <div className="p-6 border border-zinc-800 bg-zinc-900/20" id="active-decision-metadata">
                    <div className="text-[10px] font-mono font-bold text-zinc-500 tracking-widest uppercase mb-1">
                      [DILEMMA STATEMENT]
                    </div>
                    <h3 className="text-xl md:text-2xl font-black text-zinc-100 uppercase tracking-tight italic">
                      "{activeDecision.title}"
                    </h3>
                    {activeDecision.description && (
                      <p className="text-sm text-zinc-400 mt-3 border-l border-zinc-700 pl-3 leading-relaxed">
                        {activeDecision.description}
                      </p>
                    )}
                  </div>

                  {/* 1. Pros & Cons Analysis Format */}
                  {activeDecision.analysisType === 'pros-cons' && activeDecision.aiAnalysis?.prosCons && (
                    <div className="space-y-8" id="proscons-format-container">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {activeDecision.aiAnalysis.prosCons.options.map((opt) => (
                          <div key={opt.optionId} className="border border-zinc-850 p-6 bg-zinc-900/10 flex flex-col justify-between" id={`proscons-option-${opt.optionId}`}>
                            <div>
                              <div className="flex items-center space-x-2 border-b border-zinc-855 pb-2 mb-4">
                                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-bold">ALTERNATIVE:</span>
                                <h4 className="font-bold text-base text-zinc-100 uppercase tracking-tight">{opt.optionName}</h4>
                              </div>

                              <div className="space-y-6">
                                {/* PROS */}
                                <div className="space-y-3">
                                  <span className="text-[10px] font-mono font-bold text-emerald-500 tracking-wider uppercase block">[PROS]</span>
                                  {opt.pros.map((p, pIdx) => (
                                    <div key={pIdx} className="space-y-1" id={`pro-item-${pIdx}`}>
                                      <div className="flex items-start gap-2.5">
                                        <span className="w-5 h-5 shrink-0 bg-emerald-500 text-zinc-950 flex items-center justify-center font-bold text-xs rounded-full">✓</span>
                                        <div>
                                          <span className="font-bold text-sm text-zinc-200">{p.point}</span>
                                          <span className="text-[9px] font-mono text-emerald-500 uppercase font-bold tracking-widest ml-2 bg-emerald-950/80 px-1 border border-emerald-900">
                                            {p.impact} IMPACT
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-xs text-zinc-400 pl-7 leading-relaxed">{p.description}</p>
                                    </div>
                                  ))}
                                </div>

                                {/* CONS */}
                                <div className="space-y-3 pt-4 border-t border-zinc-900">
                                  <span className="text-[10px] font-mono font-bold text-rose-500 tracking-wider uppercase block">[CONS]</span>
                                  {opt.cons.map((c, cIdx) => (
                                    <div key={cIdx} className="space-y-1" id={`con-item-${cIdx}`}>
                                      <div className="flex items-start gap-2.5">
                                        <span className="w-5 h-5 shrink-0 bg-rose-500 text-zinc-950 flex items-center justify-center font-bold text-xs rounded-full">✗</span>
                                        <div>
                                          <span className="font-bold text-sm text-zinc-200">{c.point}</span>
                                          <span className="text-[9px] font-mono text-rose-500 uppercase font-bold tracking-widest ml-2 bg-rose-950/80 px-1 border border-rose-900">
                                            {c.impact} IMPACT
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-xs text-zinc-400 pl-7 leading-relaxed">{c.description}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Strategic Recommendation Callout */}
                      <div className="border border-zinc-800 p-8 bg-zinc-900/30 space-y-4" id="proscons-verdict-card">
                        <div className="flex items-center space-x-2">
                          <span className="p-2 bg-zinc-900 border border-zinc-800 text-sky-400">
                            <Lightbulb className="h-5 w-5" />
                          </span>
                          <div>
                            <span className="text-[10px] font-mono font-bold text-sky-400 tracking-widest uppercase block">[AI STRATEGIC VERDICT]</span>
                            <h4 className="font-bold text-lg text-white uppercase tracking-tight">
                              RECOMMENDATION: {activeDecision.aiAnalysis.prosCons.verdict.recommendedOptionName}
                            </h4>
                          </div>
                        </div>

                        <div className="space-y-3 pl-0 md:pl-11 pt-2">
                          <p className="text-sm leading-relaxed text-zinc-300">
                            <strong className="text-zinc-100 block mb-1">Reasoning Analysis:</strong>
                            {activeDecision.aiAnalysis.prosCons.verdict.reasoning}
                          </p>
                          <p className="text-sm leading-relaxed text-zinc-300 border-t border-zinc-850 pt-3 mt-3">
                            <strong className="text-zinc-100 block mb-1">Critical Compromise / Key Trade-off:</strong>
                            <span className="italic text-zinc-400">"{activeDecision.aiAnalysis.prosCons.verdict.keyTradeOff}"</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 2. S.W.O.T. Analysis Format */}
                  {activeDecision.analysisType === 'swot' && activeDecision.aiAnalysis?.swot && (
                    <div className="space-y-8" id="swot-format-container">
                      {/* Tabs to select active Option for SWOT details */}
                      <div className="flex flex-wrap border-b border-zinc-850 gap-2 pb-2" id="swot-options-toggles">
                        <span className="text-xs font-mono font-bold text-zinc-500 tracking-wider uppercase self-center mr-3">
                          [SWOT FOR OPTION]:
                        </span>
                        {activeDecision.options.map(opt => (
                          <button
                            key={opt.id}
                            onClick={() => setSwotActiveOptionId(opt.id)}
                            className={`px-4 py-2 border text-xs font-bold uppercase font-mono tracking-wider transition-all duration-150 ${
                              swotActiveOptionId === opt.id
                                ? 'bg-zinc-900 border-zinc-200 text-white'
                                : 'bg-zinc-950 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                            }`}
                            id={`btn-swot-opt-${opt.id}`}
                          >
                            {opt.name}
                          </button>
                        ))}
                      </div>

                      {/* Display Selected SWOT */}
                      {activeDecision.aiAnalysis.swot
                        .filter(s => s.optionId === swotActiveOptionId)
                        .map((swot) => (
                          <div key={swot.optionId} className="space-y-8" id={`swot-display-${swot.optionId}`}>
                            {/* Option Context Banner */}
                            <div className="p-4 bg-zinc-900/60 border border-zinc-800">
                              <span className="text-[9px] font-mono font-semibold text-zinc-500 block mb-1 uppercase">[OPTION ANALYSIS DETAILS]</span>
                              <h4 className="font-black text-lg text-white uppercase tracking-tight">{swot.optionName}</h4>
                            </div>

                            {/* Grid Matrix */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <SwotCard 
                                label="Strengths" 
                                items={swot.strengths} 
                                colorClass="emerald" 
                                badgeClass="text-emerald-500" 
                              />
                              <SwotCard 
                                label="Weaknesses" 
                                items={swot.weaknesses} 
                                colorClass="zinc" 
                                badgeClass="text-zinc-500" 
                              />
                              <SwotCard 
                                label="Opportunities" 
                                items={swot.opportunities} 
                                colorClass="zinc" 
                                badgeClass="text-zinc-400" 
                              />
                              <SwotCard 
                                label="Threats" 
                                items={swot.threats} 
                                colorClass="rose" 
                                badgeClass="text-rose-500" 
                              />
                            </div>

                            {/* Strategic Action Items */}
                            <div className="border border-zinc-800 p-6 bg-zinc-900/30 space-y-3">
                              <span className="text-[10px] font-mono font-bold tracking-widest text-sky-400 uppercase block">
                                [STRATEGIC TAKEAWAYS & ACTION PLANS]
                              </span>
                              <ul className="space-y-2.5">
                                {swot.strategicTakeaways.map((item, index) => (
                                  <li key={index} className="flex items-start space-x-2.5 text-sm text-zinc-300">
                                    <span className="text-sky-500 font-bold select-none shrink-0">•</span>
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* 3. Comparison Table Format */}
                  {activeDecision.analysisType === 'table' && activeDecision.aiAnalysis?.table && (
                    <div className="space-y-8" id="table-format-container">
                      <div className="overflow-x-auto border border-zinc-800" id="comparison-matrix-wrapper">
                        <table className="w-full text-left border-collapse text-xs md:text-sm">
                          <thead>
                            <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-400 font-mono text-[10px] tracking-wider uppercase">
                              <th className="p-4 font-black">EVALUATION CRITERIA</th>
                              <th className="p-4 font-black text-center">IMPORTANCE</th>
                              {activeDecision.options.map(opt => (
                                <th key={opt.id} className="p-4 font-black border-l border-zinc-800 uppercase tracking-tight text-white">
                                  {opt.name}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-850">
                            {activeDecision.aiAnalysis.table.comparisons.map((row, idx) => {
                              const matchingCrit = activeDecision.aiAnalysis?.table?.criteria.find(c => c.name.toLowerCase() === row.criteriaName.toLowerCase()) || 
                                                    activeDecision.criteria.find(c => c.name.toLowerCase() === row.criteriaName.toLowerCase());

                              return (
                                <tr key={idx} className="hover:bg-zinc-900/20 transition-colors">
                                  <td className="p-4 space-y-1">
                                    <div className="font-bold text-zinc-200 uppercase tracking-tight">{row.criteriaName}</div>
                                    {matchingCrit && 'description' in matchingCrit && (
                                      <div className="text-[11px] text-zinc-400 max-w-sm font-sans">{matchingCrit.description}</div>
                                    )}
                                  </td>
                                  <td className="p-4 text-center">
                                    {matchingCrit && 'importance' in matchingCrit ? (
                                      <span className={`inline-block px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-widest border uppercase ${
                                        matchingCrit.importance === 'critical' 
                                          ? 'text-rose-500 border-rose-900 bg-rose-950/20' 
                                          : matchingCrit.importance === 'important'
                                          ? 'text-sky-400 border-sky-900 bg-sky-950/20'
                                          : 'text-zinc-400 border-zinc-800 bg-zinc-900/40'
                                      }`}>
                                        {matchingCrit.importance}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] font-mono text-zinc-500">-</span>
                                    )}
                                  </td>
                                  {row.optionsData.map((optScore) => (
                                    <td key={optScore.optionId} className="p-4 border-l border-zinc-800 space-y-1.5 align-top">
                                      <div className="flex items-center space-x-2">
                                        <span className="text-xs font-mono font-bold text-zinc-500">Score:</span>
                                        <span className="font-mono font-black text-sm text-sky-400 bg-sky-950/50 border border-sky-900 px-1.5 py-0.2">
                                          {optScore.score}/10
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-zinc-400 leading-normal">{optScore.verdictText}</p>
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Synthesis Summary */}
                      <div className="border border-zinc-800 p-6 bg-zinc-900/30 space-y-3">
                        <span className="text-[10px] font-mono font-bold tracking-widest text-sky-400 uppercase block">
                          [AI SYNTHESIS SUMMARY]
                        </span>
                        <p className="text-sm leading-relaxed text-zinc-300">
                          {activeDecision.aiAnalysis.table.narrativeSummary}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Navigation prompt block */}
                  <div className="p-6 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4 bg-zinc-900/10">
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm uppercase text-white tracking-tight">Ready to verify the math & score?</h4>
                      <p className="text-xs text-zinc-500">Go to the interactive weighting calculator to dial in your custom criteria weights.</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('calculator')}
                      className="px-5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black text-xs uppercase tracking-wide transition-all"
                      id="btn-goto-calculator"
                    >
                      Configure Weighted Scores
                    </button>
                  </div>
                </div>
              )}

              {/* TAB CONTENT: INTERACTIVE WEIGHTING CALCULATOR */}
              {activeTab === 'calculator' && (
                <div className="p-6 md:p-12 space-y-10" id="calculator-tab-content">
                  
                  {/* Explanatory Banner */}
                  <div className="p-5 border border-zinc-800 bg-zinc-900/20 space-y-1" id="calculator-explanation">
                    <span className="text-[10px] font-mono font-bold text-zinc-500 tracking-widest uppercase block">[INTERACTIVE MATHEMATICAL CORE]</span>
                    <h3 className="font-bold text-lg text-white uppercase tracking-tight">Utility Weighting Matrix</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
                      The AI gave strategic context, but your priorities dictate the tiebreaker. Use the sliders below to rate each Option (1 to 10) against each Evaluation Criterion. We will multiply these ratings by your Importance Weights to calculate a definitive mathematical Index.
                    </p>
                  </div>

                  {/* Dynamically Updating Visual Index Bars */}
                  <div className="p-6 border border-zinc-800 bg-zinc-900/40 space-y-5" id="dynamic-leaderboard">
                    <span className="text-[10px] font-mono font-bold text-zinc-400 tracking-widest uppercase block">
                      [DECISIVE LEADERBOARD INDEX]
                    </span>

                    <div className="space-y-5">
                      {activeDecision.options.map(opt => {
                        const score = calculateWeightedScore(opt.id, activeDecision);
                        // Scale score to percent (0-10) -> 0-100%
                        const percent = score * 10;

                        return (
                          <div key={opt.id} className="space-y-2 bg-zinc-950 p-4 border border-zinc-900" id={`score-index-${opt.id}`}>
                            <div className="flex justify-between items-end">
                              <div>
                                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">ALTERNATIVE</span>
                                <h4 className="font-black text-base text-white uppercase tracking-tight">{opt.name}</h4>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">UTILITY INDEX</span>
                                <span className="font-mono font-black text-xl text-sky-400">{percent.toFixed(0)}%</span>
                              </div>
                            </div>

                            {/* Bar visual */}
                            <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                              <div 
                                className="h-full bg-sky-500 transition-all duration-300"
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>

                            <div className="flex justify-between text-[10px] font-mono text-zinc-500 italic">
                              <span>Raw Score: {score} / 10</span>
                              <span>{score >= 8 ? 'Strong Fit' : score >= 5 ? 'Moderate Fit' : 'Weak Fit'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Sliders Board */}
                  <div className="space-y-6" id="scoring-board-inputs">
                    <span className="text-[10px] font-mono font-bold text-zinc-400 tracking-widest uppercase block">
                      [DIAL IN RATINGS (1 - 10)]
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {activeDecision.options.map(opt => (
                        <div key={opt.id} className="p-6 border border-zinc-850 bg-zinc-900/10 space-y-6" id={`slider-card-${opt.id}`}>
                          <div className="border-b border-zinc-850 pb-2 flex justify-between items-center">
                            <h4 className="font-black text-sm uppercase text-white tracking-tight">{opt.name}</h4>
                            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold">RATING GRID</span>
                          </div>

                          <div className="space-y-5">
                            {activeDecision.criteria.map(crit => {
                              const currentVal = activeDecision.scoring[opt.id]?.[crit.id] ?? 5;

                              return (
                                <div key={crit.id} className="space-y-1.5" id={`slider-crit-${crit.id}`}>
                                  <div className="flex justify-between items-end text-xs font-mono">
                                    <span className="font-bold text-zinc-300 uppercase tracking-tight">{crit.name}</span>
                                    <span className="text-zinc-500 text-[11px]">
                                      Weight: {crit.weight} • <strong className="text-sky-400">{currentVal}/10</strong>
                                    </span>
                                  </div>

                                  <div className="flex items-center space-x-3">
                                    <input
                                      type="range"
                                      min="1"
                                      max="10"
                                      value={currentVal}
                                      onChange={(e) => handleScoreUpdate(opt.id, crit.id, parseInt(e.target.value))}
                                      className="flex-1 accent-zinc-200 cursor-pointer h-1.5 bg-zinc-950 rounded"
                                      id={`slider-input-${opt.id}-${crit.id}`}
                                      disabled={activeDecision.status === 'completed'}
                                    />
                                    <span className="font-mono text-xs w-6 text-center text-zinc-400 bg-zinc-900 border border-zinc-800 py-0.5 rounded">
                                      {currentVal}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* FINAL LOCK IN ACTION */}
                  <div className="pt-8 border-t border-zinc-800 space-y-6" id="final-lock-in-section">
                    <span className="text-[10px] font-mono font-bold text-zinc-400 tracking-widest uppercase block">
                      [DECISIVE RESOLUTION & REFLECTION]
                    </span>

                    {activeDecision.status !== 'completed' ? (
                      <div className="p-6 border border-zinc-800 bg-zinc-900/30 space-y-4" id="lock-in-form">
                        <div className="space-y-2">
                          <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
                            Personal Decision Notes & Reflections
                          </label>
                          <textarea
                            placeholder="Write about what you decided, any final feelings, why you made this choice, or the trade-offs you decided to make..."
                            value={reflectionText}
                            onChange={(e) => setReflectionText(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-3 bg-zinc-900 border border-zinc-850 focus:outline-none focus:border-zinc-500 text-sm text-zinc-300"
                            id="reflection-textarea"
                          />
                        </div>

                        <div className="space-y-2 pt-2">
                          <label className="block text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
                            Choose Your Final Path
                          </label>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {activeDecision.options.map(opt => (
                              <button
                                key={opt.id}
                                onClick={() => handleSelectFinalChoice(opt.id)}
                                className="p-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-black text-sm uppercase tracking-wider text-center transition-all cursor-pointer shadow-md hover:scale-[1.01]"
                                id={`btn-lock-${opt.id}`}
                              >
                                Mark "{opt.name}" as My Final Choice
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-6 border border-zinc-800 bg-zinc-900/20 space-y-4" id="locked-decision-summary">
                        <div className="flex items-center space-x-3">
                          <span className="p-2 bg-emerald-950 border border-emerald-900 text-emerald-400">
                            <Lock className="h-5 w-5" />
                          </span>
                          <div>
                            <span className="text-[10px] font-mono font-bold text-emerald-400 tracking-widest uppercase block">[DECISION MATRIX ARCHIVED]</span>
                            <h4 className="font-black text-lg text-white uppercase tracking-tight">
                              YOUR CHOICE: {activeDecision.options.find(o => o.id === activeDecision.finalChoiceId)?.name}
                            </h4>
                          </div>
                        </div>

                        {activeDecision.userReflection && (
                          <div className="p-4 bg-zinc-950 border border-zinc-900 space-y-1 mt-2">
                            <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">[YOUR SAVED REFLECTION]</span>
                            <p className="text-xs text-zinc-300 leading-relaxed italic">
                              "{activeDecision.userReflection}"
                            </p>
                          </div>
                        )}

                        <div className="flex items-center space-x-3 pt-2">
                          <button
                            onClick={handleResetDecision}
                            className="inline-flex items-center space-x-2 px-3 py-1.5 border border-zinc-800 text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
                            id="btn-reopen-matrix"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reopen Matrix / Change Choice</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* FOOTER ACTION BANNER */}
      <footer className="h-28 bg-zinc-100 text-zinc-950 flex flex-col md:flex-row items-center justify-between px-6 md:px-12 py-4 shrink-0 border-t border-zinc-200" id="app-footer-banner">
        <div className="flex-1 text-center md:text-left mb-3 md:mb-0">
          <span className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase">AI VERDICT: </span>
          {activeDecision ? (
            activeDecision.analysisType === 'pros-cons' && activeDecision.aiAnalysis?.prosCons ? (
              <span className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-sky-600">
                RECOMMEND {activeDecision.aiAnalysis.prosCons.verdict.recommendedOptionName}
              </span>
            ) : activeDecision.analysisType === 'swot' && activeDecision.aiAnalysis?.swot ? (
              <span className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-sky-600">
                SWOT ANALYSIS COMPILED
              </span>
            ) : (
              <span className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-sky-600">
                CRITERIA SCORE COMPLETED
              </span>
            )
          ) : (
            <span className="text-3xl md:text-5xl font-black tracking-tighter uppercase text-zinc-500">
              AWAITING DILEMMA
            </span>
          )}
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={() => {
              setIsCreating(true);
              setApiError(null);
            }}
            className="px-6 py-3.5 bg-zinc-950 hover:bg-zinc-800 text-white font-black text-xs md:text-sm tracking-widest hover:bg-zinc-900 transition-colors uppercase cursor-pointer"
            id="btn-footer-break-tie"
          >
            Break Another Tie
          </button>
        </div>
      </footer>
    </div>
  );
}
