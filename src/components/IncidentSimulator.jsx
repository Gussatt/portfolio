'use client';

import { useCallback, useEffect, useState } from 'react';
import { INCIDENT_STEPS } from '@/utils/terminalPersonality';

const UI_COPY = {
  pt: {
    topTitle: '~/bin/incident — P1: Sexta 17:55',
    restart: 'reiniciar [r]',
    exit: 'sair [esc]',
    resolvedTitle: '[POST-MORTEM — INCIDENTE RESOLVIDO]',
    replayHint: 'Pressione R para reiniciar ou Esc para sair.',
    statusActive: (step, total) => `ETAPA ${step}/${total}`,
    statusResolved: 'STATUS: RESOLVIDO',
    hint: '1–3 escolher · R reiniciar · Esc sair'
  },
  en: {
    topTitle: '~/bin/incident — P1: Friday 17:55',
    restart: 'restart [r]',
    exit: 'exit [esc]',
    resolvedTitle: '[POST-MORTEM — INCIDENT RESOLVED]',
    replayHint: 'Press R to restart or Esc to exit.',
    statusActive: (step, total) => `STEP ${step}/${total}`,
    statusResolved: 'STATUS: RESOLVED',
    hint: '1–3 choose · R restart · Esc exit'
  }
};

export default function IncidentSimulator({ lang = 'pt', onExit }) {
  const locale = lang === 'pt' ? 'pt' : 'en';
  const steps = INCIDENT_STEPS[locale];
  const copy = UI_COPY[locale];

  const [stepIndex, setStepIndex] = useState(0);
  const [resolved, setResolved] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const restart = useCallback(() => {
    setStepIndex(0);
    setResolved(false);
    setFeedback(null);
  }, []);

  const handleSelectOption = useCallback(
    (index) => {
      if (resolved) return;
      const currentStep = steps[stepIndex];
      const option = currentStep?.options?.[index];
      if (!option) return;

      if (!option.optimal) {
        setFeedback({ optimal: false, text: option.reaction });
        return;
      }

      setFeedback({ optimal: true, text: option.reaction });
      if (stepIndex >= steps.length - 1) {
        setResolved(true);
        return;
      }
      setStepIndex((prev) => prev + 1);
    },
    [resolved, stepIndex, steps]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onExit?.();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        restart();
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        if (resolved) return;
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSelectOption, onExit, resolved, restart]);

  const currentStep = steps[stepIndex];
  const summary = steps[steps.length - 1]?.summary;

  return (
    <section
      aria-label="Tier 3 Incident Simulator"
      className="mb-8 border border-dracula-selection bg-dracula-darker font-mono"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-dracula-selection/80 text-xs">
        <span className="text-dracula-fg/90">{copy.topTitle}</span>
        <div className="flex items-center gap-3 text-dracula-comment">
          <button
            type="button"
            onClick={restart}
            className="cursor-pointer hover:text-dracula-fg transition-colors"
          >
            {copy.restart}
          </button>
          <button
            type="button"
            onClick={() => onExit?.()}
            className="text-dracula-pink hover:underline underline-offset-4 cursor-pointer"
          >
            {copy.exit}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 text-xs sm:text-sm">
        {feedback && (
          <div
            role="status"
            className={`border-l-2 bg-dracula-bg/60 px-3 py-2 ${
              feedback.optimal
                ? 'border-dracula-green text-dracula-green'
                : 'border-dracula-orange text-dracula-orange'
            }`}
          >
            <span className="font-semibold mr-1.5">{feedback.optimal ? '[OK]' : '[!]'}</span>
            <span>{feedback.text}</span>
          </div>
        )}

        {resolved ? (
          <div className="space-y-3">
            <h2 className="text-dracula-green font-semibold">{copy.resolvedTitle}</h2>
            <p className="border border-dracula-green/50 bg-dracula-bg px-3 py-3 text-dracula-fg leading-relaxed">
              {summary}
            </p>
            <p className="text-dracula-comment text-xs">{copy.replayHint}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <h2 className="text-dracula-cyan font-semibold">{currentStep.title}</h2>
            <div className="border border-dracula-red/50 bg-dracula-bg px-3 py-2 text-dracula-red">
              {currentStep.alert}
            </div>
            <p className="text-dracula-fg leading-relaxed">{currentStep.prompt}</p>
            <div className="space-y-2">
              {currentStep.options.map((option, idx) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="w-full text-left flex items-start gap-2.5 px-3 py-2 border border-dracula-selection bg-dracula-bg text-dracula-fg hover:border-dracula-purple hover:bg-dracula-surface transition-colors cursor-pointer"
                >
                  <span className="text-dracula-purple font-semibold shrink-0">[{idx + 1}]</span>
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-4 py-2 border-t border-dracula-selection/80 text-xs">
        <span className={resolved ? 'text-dracula-green font-semibold' : 'text-dracula-yellow'}>
          {resolved ? copy.statusResolved : copy.statusActive(stepIndex + 1, steps.length)}
        </span>
        <span className="text-[11px] text-dracula-comment">{copy.hint}</span>
      </div>
    </section>
  );
}
