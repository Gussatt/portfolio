import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import PortfolioClient from '../app/PortfolioClient';

const mockPortfolioData = {
  pt: {
    root: {
      name: '~',
      path: '~',
      type: 'directory',
      children: {
        about: {
          name: 'about.md',
          path: '~/about.md',
          category: 'about',
          type: 'file',
          title: 'Oi, eu sou o Gustavo',
          content: 'Descrição em português.',
          learnings: ['Suporte Técnico'],
          tech: ['React.js']
        },
        projects: {
          name: 'projects',
          path: '~/projects',
          type: 'directory',
          children: {
            'second-brain': {
              name: 'second-brain.md',
              path: '~/projects/second-brain.md',
              category: 'projects',
              type: 'file',
              title: 'Second Brain',
              content: 'Framework PKM.',
              url: 'https://github.com/Gussatt/second-brain',
              learnings: ['System Design'],
              tech: ['Obsidian']
            }
          }
        }
      }
    }
  },
  en: {
    root: {
      name: '~',
      path: '~',
      type: 'directory',
      children: {
        about: {
          name: 'about.md',
          path: '~/about.md',
          category: 'about',
          type: 'file',
          title: "Hi, I'm Gustavo",
          content: 'English description.',
          learnings: ['Technical Support'],
          tech: ['React.js']
        },
        projects: {
          name: 'projects',
          path: '~/projects',
          type: 'directory',
          children: {
            'second-brain': {
              name: 'second-brain.md',
              path: '~/projects/second-brain.md',
              category: 'projects',
              type: 'file',
              title: 'Second Brain',
              content: 'PKM framework.',
              url: 'https://github.com/Gussatt/second-brain',
              learnings: ['System Design'],
              tech: ['Obsidian']
            }
          }
        }
      }
    }
  }
};

describe('PortfolioClient', () => {
  beforeEach(() => {
    document.body.className = '';
    HTMLElement.prototype.scrollIntoView = () => {};
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to English for non-Portuguese locales and marks about active', () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    expect(screen.getByRole('heading', { name: "Hi, I'm Gustavo" })).toBeInTheDocument();
    const activeButton = screen.getByRole('button', { name: /^about$/i });
    expect(activeButton).toHaveAttribute('aria-current', 'page');
  });

  it('opens in Portuguese when browser locale is Portuguese', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pt-BR', 'en-US']);
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('pt-BR');

    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    expect(screen.getByRole('heading', { name: 'Oi, eu sou o Gustavo' })).toBeInTheDocument();
  });

  it('switches document when clicking a sidebar item', async () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    const projectBtn = screen.getByRole('button', { name: /^second-brain$/i });
    fireEvent.click(projectBtn);

    expect(await screen.findByRole('heading', { name: 'Second Brain' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Visit repository/i })).toHaveAttribute(
      'href',
      'https://github.com/Gussatt/second-brain'
    );
  });

  it('supports terminal commands: ls, cat, lang, theme, and clear', async () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    const input = screen.getByLabelText('Terminal command input');

    fireEvent.change(input, { target: { value: 'ls' } });
    fireEvent.submit(input.closest('form'));
    expect(within(screen.getByLabelText('Command output history')).getByText('projects/')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'cat second-brain.md' } });
    fireEvent.submit(input.closest('form'));
    expect(await screen.findByRole('heading', { name: 'Second Brain' })).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'lang pt' } });
    fireEvent.submit(input.closest('form'));
    expect(await screen.findByText('Framework PKM.')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'theme light' } });
    fireEvent.submit(input.closest('form'));
    expect(document.body).toHaveClass('theme-light');

    fireEvent.change(input, { target: { value: 'clear' } });
    fireEvent.submit(input.closest('form'));
    expect(await screen.findByText('~ (nenhum arquivo aberto)')).toBeInTheDocument();
  });

  it('launches and exits the DOOM player via terminal command', async () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    const input = screen.getByLabelText('Terminal command input');

    fireEvent.change(input, { target: { value: 'doom' } });
    fireEvent.submit(input.closest('form'));

    expect(await screen.findByLabelText('DOOM E1M1')).toBeInTheDocument();
    expect(screen.getByText('~/bin/doom — E1M1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /exit \[esc\]/i }));
    expect(screen.queryByLabelText('DOOM E1M1')).not.toBeInTheDocument();
  });

  it('launches IncidentSimulator via terminal, closes on sidebar click, and exits on Escape', async () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    const input = screen.getByLabelText('Terminal command input');

    fireEvent.change(input, { target: { value: 'incident' } });
    fireEvent.submit(input.closest('form'));

    expect(await screen.findByLabelText('Tier 3 Incident Simulator')).toBeInTheDocument();
    expect(screen.getByText('~/bin/incident — P1: Friday 17:55')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^second-brain$/i }));
    expect(screen.queryByLabelText('Tier 3 Incident Simulator')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Second Brain' })).toBeInTheDocument();

    const inputAfter = screen.getByLabelText('Terminal command input');
    fireEvent.change(inputAfter, { target: { value: 'incident' } });
    fireEvent.submit(inputAfter.closest('form'));
    expect(await screen.findByLabelText('Tier 3 Incident Simulator')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByLabelText('Tier 3 Incident Simulator')).not.toBeInTheDocument();
  });

  it('autocompletes talk topics and ping targets on Tab', () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);
    const input = screen.getByLabelText('Terminal command input');

    fireEvent.change(input, { target: { value: 'talk s' } });
    fireEvent.keyDown(input, { key: 'Tab' });
    expect(input).toHaveValue('talk support');

    fireEvent.change(input, { target: { value: 'ping g' } });
    fireEvent.keyDown(input, { key: 'Tab' });
    expect(input).toHaveValue('ping gustavo');
  });

  it('supports multi-tab buffer open/close, Ctrl+K palette, and tech filtering', async () => {
    render(<PortfolioClient portfolioData={mockPortfolioData} />);

    // Open Ctrl+K palette and close with Escape
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Filter by Obsidian tech tag on Home
    fireEvent.click(screen.getByRole('button', { name: 'Obsidian' }));
    expect(screen.getByText(/clear filter ×/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /clear filter ×/i }));
    expect(screen.queryByText(/clear filter ×/i)).not.toBeInTheDocument();

    // Open second-brain.md tab and close it back to about.md
    fireEvent.click(screen.getByRole('button', { name: /^second-brain$/i }));
    expect(await screen.findByRole('tab', { name: 'second-brain.md' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close tab second-brain.md' }));
    expect(await screen.findByRole('heading', { name: "Hi, I'm Gustavo" })).toBeInTheDocument();
  });
});
