import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import IncidentSimulator from '@/components/IncidentSimulator';
import { INCIDENT_STEPS } from '@/utils/terminalPersonality';

describe('IncidentSimulator', () => {
  it('renders step 1/3 with localized Portuguese content by default', () => {
    render(<IncidentSimulator />);
    const step1 = INCIDENT_STEPS.pt[0];

    expect(screen.getByLabelText('Tier 3 Incident Simulator')).toBeInTheDocument();
    expect(screen.getByText('~/bin/incident — P1: Sexta 17:55')).toBeInTheDocument();
    expect(screen.getByText(step1.title)).toBeInTheDocument();
    expect(screen.getByText(step1.alert)).toBeInTheDocument();
    expect(screen.getByText(step1.prompt)).toBeInTheDocument();

    step1.options.forEach((option) => {
      expect(screen.getByRole('button', { name: new RegExp(option.label) })).toBeInTheDocument();
    });
  });

  it('renders English content when lang="en"', () => {
    render(<IncidentSimulator lang="en" />);
    const step1 = INCIDENT_STEPS.en[0];

    expect(screen.getByText('~/bin/incident — P1: Friday 17:55')).toBeInTheDocument();
    expect(screen.getByText(step1.title)).toBeInTheDocument();
    expect(screen.getByText(step1.alert)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /restart \[r\]/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /exit \[esc\]/i })).toBeInTheDocument();
  });

  it('shows dry-humored reaction on wrong choice and stays on current step', () => {
    render(<IncidentSimulator lang="en" />);
    const step1 = INCIDENT_STEPS.en[0];
    const wrongOption = step1.options[1];

    fireEvent.click(screen.getByRole('button', { name: new RegExp(wrongOption.label) }));

    expect(screen.getByText(wrongOption.reaction)).toBeInTheDocument();
    expect(screen.getByText(step1.title)).toBeInTheDocument();
    expect(screen.queryByText(INCIDENT_STEPS.en[1].title)).not.toBeInTheDocument();
  });

  it('advances through all 3 steps via click and 1-3 keys to reach post-mortem summary', () => {
    render(<IncidentSimulator lang="en" />);
    const steps = INCIDENT_STEPS.en;

    // Step 1 via click
    fireEvent.click(screen.getByRole('button', { name: new RegExp(steps[0].options[0].label) }));
    expect(screen.getByText(steps[1].title)).toBeInTheDocument();

    // Step 2 via wrong key '3' first, then optimal key '1'
    fireEvent.keyDown(window, { key: '3' });
    expect(screen.getByText(steps[1].options[2].reaction)).toBeInTheDocument();
    expect(screen.getByText(steps[1].title)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText(steps[2].title)).toBeInTheDocument();

    // Step 3 via key '1'
    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText(steps[2].summary)).toBeInTheDocument();
  });

  it('ignores 1-3 keys after incident resolution without crashing or corrupting state', () => {
    render(<IncidentSimulator lang="pt" />);
    const steps = INCIDENT_STEPS.pt;

    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '1' });

    expect(screen.getByText(steps[2].summary)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '2' });
    fireEvent.keyDown(window, { key: '3' });

    expect(screen.getByText(steps[2].summary)).toBeInTheDocument();
    expect(screen.queryByText(steps[0].title)).not.toBeInTheDocument();
  });

  it('restarts back to step 1/3 with R key and restart button', () => {
    render(<IncidentSimulator lang="en" />);
    const steps = INCIDENT_STEPS.en;

    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText(steps[1].title)).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'R' });
    expect(screen.getByText(steps[0].title)).toBeInTheDocument();

    // Complete all steps, then restart via button
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText(steps[2].summary)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /restart \[r\]/i }));
    expect(screen.getByText(steps[0].title)).toBeInTheDocument();
    expect(screen.queryByText(steps[2].summary)).not.toBeInTheDocument();
  });

  it('calls onExit on Escape key and exit button, and cleans up keydown listener on unmount', () => {
    const onExit = vi.fn();
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<IncidentSimulator lang="pt" onExit={onExit} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onExit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /sair \[esc\]/i }));
    expect(onExit).toHaveBeenCalledTimes(2);

    unmount();
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  });
});
