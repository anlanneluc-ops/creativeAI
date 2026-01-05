
import React, { useState, useCallback, useEffect } from 'react';
import { Stepper } from './components/Stepper';
import { AppState, BrandContext, CreativeBrief, ScenePrompt, BrandResource } from './types';
import { GeminiService } from './services/geminiService';

// Individual Phase Components
const ContextPhase: React.FC<{ onComplete: (data: { visualDNA: string; briefs: CreativeBrief[]; context: BrandContext }) => void }> = ({ onComplete }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BrandContext>({
    name: '',
    role: '',
    description: '',
    guidelines: '',
    resources: []
  });

  const addResource = () => {
    setFormData(prev => ({
      ...prev,
      resources: [...(prev.resources || []), { type: 'link', label: '', url: '' }]
    }));
  };

  const updateResource = (index: number, field: keyof BrandResource, value: string) => {
    const updated = [...(formData.resources || [])];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, resources: updated });
  };

  const removeResource = (index: number) => {
    setFormData(prev => ({
      ...prev,
      resources: prev.resources?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const gemini = GeminiService.getInstance();
      const result = await gemini.extractVisualDNAAndBriefs(formData);
      onComplete({ ...result, context: formData });
    } catch (error) {
      console.error(error);
      alert("Error generating brand profile. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800 backdrop-blur-sm">
      <h2 className="text-3xl font-bold mb-2">Ingest Brand Context</h2>
      <p className="text-zinc-400 mb-8">Tell us about your brand to define its unique Visual DNA.</p>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Brand Name</label>
            <input
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Zenith Sportswear"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">Primary Role / Industry</label>
            <input
              required
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              value={formData.role}
              onChange={e => setFormData({ ...formData, role: e.target.value })}
              placeholder="e.g., Performance Outerwear"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">Product Description</label>
          <textarea
            required
            rows={3}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
            placeholder="What are we selling? What's the main hook?"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">Optional Resources (Links, Decks, Videos)</label>
          <div className="space-y-3">
            {formData.resources?.map((res, idx) => (
              <div key={idx} className="flex gap-2 items-center animate-in fade-in slide-in-from-top-2 duration-300">
                <select
                  className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-xs text-white focus:outline-none"
                  value={res.type}
                  onChange={e => updateResource(idx, 'type', e.target.value as any)}
                >
                  <option value="link">Link</option>
                  <option value="video">Video</option>
                  <option value="deck">Deck</option>
                  <option value="doc">Doc</option>
                </select>
                <input
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-xs text-white focus:outline-none"
                  placeholder="Label (e.g., Brand Guidelines)"
                  value={res.label}
                  onChange={e => updateResource(idx, 'label', e.target.value)}
                />
                <input
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-xs text-white focus:outline-none"
                  placeholder="URL"
                  value={res.url}
                  onChange={e => updateResource(idx, 'url', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeResource(idx)}
                  className="p-3 text-zinc-500 hover:text-red-500 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addResource}
              className="w-full py-2 border border-dashed border-zinc-700 rounded-lg text-xs text-zinc-500 hover:text-white hover:border-zinc-500 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Resource
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">Style Guidelines (Optional Text)</label>
          <textarea
            rows={2}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            value={formData.guidelines}
            onChange={e => setFormData({ ...formData, guidelines: e.target.value })}
            placeholder="Specific color palette, mood words, do's and don'ts..."
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Analyzing Visual DNA...</span>
            </div>
          ) : 'Extract Visual DNA & Generate Briefs'}
        </button>
      </form>
    </div>
  );
};

const BriefingPhase: React.FC<{ 
  state: AppState, 
  onSelect: (brief: CreativeBrief) => void,
  onRefine: (briefs: CreativeBrief[]) => void 
}> = ({ state, onSelect, onRefine }) => {
  const [feedback, setFeedback] = useState('');
  const [refining, setRefining] = useState(false);

  const handleRefine = async () => {
    if (!feedback.trim()) return;
    setRefining(true);
    try {
      const briefs = await GeminiService.getInstance().refineBriefs(state.context, state.briefs, feedback);
      onRefine(briefs);
      setFeedback('');
    } catch (err) {
      alert("Refinement failed.");
    } finally {
      setRefining(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-bold mb-4">Strategic Briefing</h2>
        <div className="inline-block px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-mono max-w-2xl overflow-hidden text-ellipsis whitespace-nowrap">
          VISUAL DNA: {state.visualDNA}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {state.briefs.map((brief) => (
          <div
            key={brief.id}
            onClick={() => onSelect(brief)}
            className="group cursor-pointer bg-zinc-900 border border-zinc-800 p-6 rounded-2xl hover:border-blue-500 hover:bg-zinc-800/50 transition-all flex flex-col h-full"
          >
            <h3 className="text-xl font-bold mb-3 group-hover:text-blue-400 transition-colors">{brief.title}</h3>
            <p className="text-xs text-zinc-500 font-mono uppercase tracking-tighter mb-4">{brief.angle}</p>
            <p className="text-sm text-zinc-400 flex-1">{brief.description}</p>
            <button className="mt-6 w-full py-2 bg-zinc-800 group-hover:bg-blue-600 text-sm font-bold rounded-lg transition-all">
              Select This Brief
            </button>
          </div>
        ))}
      </div>

      <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
        <h4 className="text-lg font-bold mb-4">Iterate via Chat</h4>
        <div className="flex gap-4">
          <input
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white focus:outline-none"
            placeholder="e.g., 'Make it punchier' or 'Focus more on the athlete's struggle'..."
            value={feedback}
            onChange={e => setFeedback(e.target.value)}
          />
          <button
            onClick={handleRefine}
            disabled={refining}
            className="px-8 py-3 bg-zinc-700 hover:bg-zinc-600 rounded-lg font-bold transition-all disabled:opacity-50"
          >
            {refining ? 'Updating...' : 'Update Briefs'}
          </button>
        </div>
      </div>
    </div>
  );
};

const StoryboardPhase: React.FC<{ 
  state: AppState, 
  onGenerateStoryboard: (storyboard: ScenePrompt[]) => void,
  onProceed: () => void 
}> = ({ state, onGenerateStoryboard, onProceed }) => {
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    const selectedBrief = state.briefs.find(b => b.id === state.selectedBriefId);
    if (!selectedBrief) return;
    setLoading(true);
    try {
      const storyboard = await GeminiService.getInstance().generateStoryboard(state.visualDNA, selectedBrief);
      onGenerateStoryboard(storyboard);
    } catch (err) {
      alert("Error generating storyboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.storyboard.length === 0) {
      generate();
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-bold">The Atomizer</h2>
          <p className="text-zinc-500">8 scenes synchronized with your Brand's Visual DNA.</p>
        </div>
        <button
          onClick={onProceed}
          className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg"
        >
          Proceed to Production
        </button>
      </div>

      {loading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-4 bg-zinc-900/50 rounded-3xl border border-zinc-800">
          <svg className="animate-spin h-10 w-10 text-blue-500" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-zinc-400 font-medium">Exploding brief into 8 cohesive scenes...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {state.storyboard.map((scene, idx) => (
            <div key={idx} className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl">
              <div className="flex justify-between mb-3">
                <span className="px-2 py-1 bg-zinc-800 text-[10px] font-bold rounded uppercase text-zinc-500">
                  Scene {idx + 1}
                </span>
                <span className="text-[10px] text-blue-500 font-bold uppercase">
                  {idx < 2 ? 'Hook' : idx < 5 ? 'Product' : idx < 7 ? 'Lifestyle' : 'CTA'}
                </span>
              </div>
              <textarea
                className="w-full bg-transparent text-sm text-zinc-300 resize-none focus:outline-none min-h-[120px]"
                value={scene.prompt}
                onChange={(e) => {
                  const newStoryboard = [...state.storyboard];
                  newStoryboard[idx].prompt = e.target.value;
                  onGenerateStoryboard(newStoryboard);
                }}
              />
              <div className="mt-4 pt-4 border-t border-zinc-800 text-[9px] text-zinc-600 font-mono italic">
                {scene.action}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ProductionPhase: React.FC<{ state: AppState }> = ({ state }) => {
  const [scenes, setScenes] = useState<ScenePrompt[]>(state.storyboard);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [selectedApiKey, setSelectedApiKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      // @ts-ignore
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setSelectedApiKey(hasKey);
    };
    checkKey();
  }, []);

  const openKeySelector = async () => {
    // @ts-ignore
    await window.aistudio.openSelectKey();
    setSelectedApiKey(true);
  };

  const generateScene = async (index: number) => {
    const gemini = GeminiService.getInstance();
    const updated = [...scenes];
    updated[index].status = 'generating';
    setScenes(updated);

    try {
      const opId = await gemini.triggerVideoGeneration(scenes[index].prompt);
      const sceneWithOp = [...scenes];
      sceneWithOp[index].operationId = opId;
      setScenes(sceneWithOp);

      // Simple polling mechanism
      const poll = async () => {
        const url = await gemini.pollVideoStatus(opId);
        if (url) {
          const finished = [...scenes];
          finished[index].videoUrl = url;
          finished[index].status = 'completed';
          setScenes(finished);
        } else {
          setTimeout(poll, 10000);
        }
      };
      poll();
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found")) {
        setSelectedApiKey(false);
      }
      const errored = [...scenes];
      errored[index].status = 'error';
      setScenes(errored);
    }
  };

  const generateAll = async () => {
    setGeneratingAll(true);
    for (let i = 0; i < scenes.length; i++) {
      if (scenes[i].status !== 'completed') {
        await generateScene(i);
        // Short delay to avoid rate limiting burst
        await new Promise(r => setTimeout(r, 1000));
      }
    }
    setGeneratingAll(false);
  };

  if (!selectedApiKey) {
    return (
      <div className="max-w-xl mx-auto text-center p-12 bg-zinc-900 border border-zinc-800 rounded-3xl">
        <h2 className="text-2xl font-bold mb-4">API Key Required for Video</h2>
        <p className="text-zinc-400 mb-8">
          To use Veo-3.1 video generation, you must select a paid API key. 
          Please see the <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-blue-500 underline">billing documentation</a> for details.
        </p>
        <button
          onClick={openKeySelector}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-xl"
        >
          Select API Key
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h2 className="text-4xl font-bold">Production Gallery</h2>
          <p className="text-zinc-500">Batch-triggering 8 specialized clips for the final master ad.</p>
        </div>
        <button
          onClick={generateAll}
          disabled={generatingAll}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-4 px-10 rounded-xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)]"
        >
          {generatingAll ? 'Generating Batch...' : 'Generate All Clips'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {scenes.map((scene, idx) => (
          <div key={idx} className="relative aspect-[9/16] bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 flex flex-col">
            {scene.videoUrl ? (
              <video 
                src={scene.videoUrl} 
                className="w-full h-full object-cover" 
                controls 
                autoPlay 
                loop 
                muted
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
                {scene.status === 'generating' ? (
                  <>
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-blue-500">
                        {idx + 1}
                      </div>
                    </div>
                    <p className="text-xs text-zinc-500 animate-pulse">Rendering 5.5s clip...</p>
                  </>
                ) : scene.status === 'error' ? (
                  <>
                    <div className="text-red-500">⚠️ Error</div>
                    <button onClick={() => generateScene(idx)} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1 rounded">Retry</button>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-600 font-bold">
                      {idx + 1}
                    </div>
                    <p className="text-[10px] text-zinc-500 line-clamp-3">{scene.prompt}</p>
                    <button 
                      onClick={() => generateScene(idx)}
                      className="text-[10px] bg-blue-600/20 text-blue-400 border border-blue-500/30 px-4 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all uppercase font-bold"
                    >
                      Generate
                    </button>
                  </>
                )}
              </div>
            )}
            
            <div className="absolute bottom-2 left-2 right-2 flex justify-between">
               {scene.videoUrl && (
                 <button 
                    onClick={() => generateScene(idx)}
                    className="bg-black/50 backdrop-blur-md text-[10px] text-white px-2 py-1 rounded hover:bg-blue-600 transition-colors"
                 >
                   Regenerate
                 </button>
               )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 p-8 bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-zinc-800 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold mb-2">Final Stitch Preview</h3>
          <p className="text-zinc-400 text-sm">Once all 8 clips are done, they combine for a 45-second cohesive narrative.</p>
        </div>
        <button 
          onClick={() => alert("Merging function: In a production environment, this would call a server-side FFmpeg task to concatenate these 8 files.")}
          className="bg-white text-black font-bold py-4 px-10 rounded-xl hover:bg-zinc-200 transition-all"
        >
          Export Master Ad (.mp4)
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [state, setState] = useState<AppState>({
    phase: 'context',
    context: { name: '', role: '', description: '' },
    visualDNA: '',
    briefs: [],
    selectedBriefId: null,
    storyboard: []
  });

  const handleContextComplete = (data: { visualDNA: string; briefs: CreativeBrief[]; context: BrandContext }) => {
    setState(prev => ({
      ...prev,
      ...data,
      phase: 'briefing'
    }));
  };

  const handleBriefSelect = (brief: CreativeBrief) => {
    setState(prev => ({
      ...prev,
      selectedBriefId: brief.id,
      phase: 'storyboard'
    }));
  };

  const handleBriefRefine = (briefs: CreativeBrief[]) => {
    setState(prev => ({ ...prev, briefs }));
  };

  const handleStoryboardUpdate = (storyboard: ScenePrompt[]) => {
    setState(prev => ({ ...prev, storyboard }));
  };

  return (
    <div className="min-h-screen pb-20 pt-10 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-black italic text-xl">CF</div>
            <h1 className="text-2xl font-bold tracking-tighter">CreativeFlow <span className="text-blue-500 italic underline">AI</span></h1>
          </div>
          <div className="text-xs font-mono text-zinc-600 uppercase tracking-widest bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-full">
            AD FACTORY v1.0
          </div>
        </div>

        <Stepper currentPhase={state.phase} />

        <div className="step-transition">
          {state.phase === 'context' && (
            <ContextPhase onComplete={handleContextComplete} />
          )}
          
          {state.phase === 'briefing' && (
            <BriefingPhase 
              state={state} 
              onSelect={handleBriefSelect} 
              onRefine={handleBriefRefine} 
            />
          )}

          {state.phase === 'storyboard' && (
            <StoryboardPhase 
              state={state} 
              onGenerateStoryboard={handleStoryboardUpdate}
              onProceed={() => setState(p => ({ ...p, phase: 'production' }))}
            />
          )}

          {state.phase === 'production' && (
            <ProductionPhase state={state} />
          )}
        </div>
      </div>

      <footer className="mt-20 border-t border-zinc-900 pt-10 text-center text-zinc-600 text-[10px] font-mono tracking-widest uppercase">
        Built with Google Gemini • Dynamic Consistency Protocol enabled
      </footer>
    </div>
  );
}
