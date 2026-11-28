import { describe, it, expect } from 'vitest';
import { executeCommand } from '../utils/commands';

const root = {
  name: '~',
  path: '~',
  type: 'directory',
  children: {
    about: {
      name: 'about.md',
      path: '~/about.md',
      type: 'file',
      title: 'Gustavo',
      content: 'Technical Support Engineer at Braze.',
      learnings: ['Incident Resolution'],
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
          type: 'file',
          title: 'Second Brain',
          content: 'PKM framework in Obsidian.',
          url: 'https://github.com/Gussatt/second-brain',
          learnings: ['System Design'],
          tech: ['Obsidian']
        }
      }
    }
  }
};

const allFiles = [root.children.about, root.children.projects.children['second-brain']];

describe('Command Engine', () => {
  const baseCtx = { root, allFiles, cwd: '~', lang: 'en', theme: 'dark', history: [] };

  it('supports cd, pwd, and ls -la', () => {
    const cdRes = executeCommand('cd projects', baseCtx);
    expect(cdRes.nextCwd).toBe('~/projects');

    const pwdRes = executeCommand('pwd', { ...baseCtx, cwd: '~/projects' });
    expect(pwdRes.output).toBe('/home/gustavo/projects');

    const lsRes = executeCommand('ls -la', { ...baseCtx, cwd: '~/projects' });
    expect(lsRes.output).toContain('-rw-r--r--');
    expect(lsRes.output).toContain('second-brain.md');

    const backRes = executeCommand('cd ..', { ...baseCtx, cwd: '~/projects' });
    expect(backRes.nextCwd).toBe('~');
  });

  it('supports grep, find, echo, uname, neofetch, man, sudo, history, and doom', () => {
    expect(executeCommand('grep Braze', baseCtx).output).toContain('~/about.md');
    expect(executeCommand('find second', baseCtx).output).toBe('~/projects/second-brain.md');
    expect(executeCommand('echo $USER:$PWD', baseCtx).output).toBe('gustavo:/home/gustavo');
    expect(executeCommand('uname -a', baseCtx).output).toContain('6.12.0-dracula');
    expect(executeCommand('neofetch', baseCtx).output).toContain('gustavo@portfolio');
    expect(executeCommand('man doom', baseCtx).output).toContain('DOOM');
    expect(executeCommand('sudo rm -rf /', baseCtx).status).toBe('error');
    expect(executeCommand('history', { ...baseCtx, history: [{ cmd: 'ls' }] }).output).toContain('1  ls');
    expect(executeCommand('open linkedin', baseCtx).openUrl).toBe(
      'https://www.linkedin.com/in/gustavo-saturnino'
    );
    expect(executeCommand('doom', baseCtx).launchDoom).toBe(true);
  });
});
