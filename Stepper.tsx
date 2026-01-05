
import React from 'react';
import { AppPhase } from '../types';

interface StepperProps {
  currentPhase: AppPhase;
}

const steps: { key: AppPhase; label: string }[] = [
  { key: 'context', label: '1. Brand Context' },
  { key: 'briefing', label: '2. Creative Brief' },
  { key: 'storyboard', label: '3. Storyboard' },
  { key: 'production', label: '4. Production' },
];

export const Stepper: React.FC<StepperProps> = ({ currentPhase }) => {
  const currentIndex = steps.findIndex((s) => s.key === currentPhase);

  return (
    <div className="flex items-center justify-between w-full mb-12 px-4 max-w-4xl mx-auto">
      {steps.map((step, index) => {
        const isActive = index <= currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center relative group">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCurrent
                    ? 'bg-blue-600 border-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]'
                    : isActive
                    ? 'bg-green-600 border-green-600'
                    : 'bg-zinc-800 border-zinc-700'
                }`}
              >
                {isActive && index < currentIndex ? (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className={`text-sm font-bold ${isActive ? 'text-white' : 'text-zinc-500'}`}>
                    {index + 1}
                  </span>
                )}
              </div>
              <span
                className={`absolute -bottom-7 text-[10px] uppercase tracking-wider font-semibold whitespace-nowrap transition-colors duration-300 ${
                  isActive ? 'text-white' : 'text-zinc-500'
                }`}
              >
                {step.label.split('. ')[1]}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-[2px] mx-4 bg-zinc-800 relative">
                <div
                  className="absolute inset-0 bg-blue-600 transition-all duration-500 ease-out"
                  style={{ width: index < currentIndex ? '100%' : '0%' }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
