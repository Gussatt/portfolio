import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CommandPalette from '../components/CommandPalette';

const mockFiles = [
  {
    name: 'about.md',
    path: '~/about.md',
    title: "Hi, I'm Gustavo",
    tech: ['React.js']
  },
  {
    name: 'prumo.md',
    path: '~/projects/prumo.md',
    title: 'Prumo',
    tech: ['Expo', 'SQLite']
  }
];

describe('CommandPalette', () => {
  it('renders nothing when closed', () => {
    render(<CommandPalette isOpen={false} onClose={() => {}} allFiles={mockFiles} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('filters entries and runs selection on Enter', () => {
    const onSelectFile = vi.fn();
    const onClose = vi.fn();

    render(
      <CommandPalette
        isOpen
        onClose={onClose}
        allFiles={mockFiles}
        lang="en"
        onSelectFile={onSelectFile}
        onRunCommand={() => {}}
        onToggleLang={() => {}}
        onToggleTheme={() => {}}
      />
    );

    const input = screen.getByLabelText('Filter command palette');
    fireEvent.change(input, { target: { value: 'prumo' } });
    fireEvent.keyDown(window, { key: 'Enter' });

    expect(onSelectFile).toHaveBeenCalledWith(mockFiles[1]);
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <CommandPalette
        isOpen
        onClose={onClose}
        allFiles={mockFiles}
        lang="en"
        onSelectFile={() => {}}
        onRunCommand={() => {}}
        onToggleLang={() => {}}
        onToggleTheme={() => {}}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
