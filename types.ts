
export interface BrandResource {
  type: 'video' | 'doc' | 'deck' | 'link';
  url: string;
  label: string;
}

export interface BrandContext {
  name: string;
  role: string;
  description: string;
  guidelines?: string;
  resources?: BrandResource[];
}

export interface CreativeBrief {
  id: string;
  title: string;
  angle: string;
  description: string;
}

export interface ScenePrompt {
  id: number;
  visualDNA: string;
  action: string;
  prompt: string;
  videoUrl?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  operationId?: string;
}

export type AppPhase = 'context' | 'briefing' | 'storyboard' | 'production';

export interface AppState {
  phase: AppPhase;
  context: BrandContext;
  visualDNA: string;
  briefs: CreativeBrief[];
  selectedBriefId: string | null;
  storyboard: ScenePrompt[];
}
