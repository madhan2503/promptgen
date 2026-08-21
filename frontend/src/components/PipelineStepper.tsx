import React from 'react';
import { Check } from 'lucide-react';

interface PipelineStepperProps {
  currentStage: number; // 0: Idle, 1: Analyzed, 2: Generated, 3: Executed & Evaluated, 4: Optimized
}

export const PipelineStepper: React.FC<PipelineStepperProps> = ({ currentStage }) => {
  const steps = [
    { id: 1, label: 'Intent & Context' },
    { id: 2, label: 'Strategy Selection' },
    { id: 3, label: 'Prompt Generation' },
    { id: 4, label: 'LLM Execution' },
    { id: 5, label: 'Response Evaluation' },
    { id: 6, label: 'Iterative Optimization' },
  ];

  return (
    <div className="pipeline-stepper">
      {steps.map((step, idx) => {
        const isCompleted = currentStage >= step.id;
        const isActive = currentStage === step.id - 1 && currentStage > 0;

        return (
          <React.Fragment key={step.id}>
            <div className={`step-item ${isCompleted ? 'completed' : isActive ? 'active' : ''}`}>
              <div className="step-circle">
                {isCompleted ? <Check size={14} strokeWidth={3} /> : step.id}
              </div>
              <span style={{ whiteSpace: 'nowrap' }}>{step.label}</span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
