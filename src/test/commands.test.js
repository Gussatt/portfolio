import { describe, it, expect } from 'vitest';
import { COMMANDS, executeCommand } from '../utils/commands';
import {
  TALK_TOPICS,
  PING_TARGETS,
  INCIDENT_STEPS,
  getNowOutput,
  getStackOutput,
  getPingOutput,
  getTalkOutput,
  getIdeaOutput
} from '../utils/terminalPersonality';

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

  it('registers personality and incident commands in COMMANDS, man, and help', () => {
    for (const cmd of ['now', 'stack', 'ping', 'talk', 'idea', 'incident', 'triage']) {
      expect(COMMANDS).toContain(cmd);
      expect(executeCommand(`man ${cmd}`, baseCtx).status).toBe('info');
      expect(executeCommand(`man ${cmd}`, { ...baseCtx, lang: 'pt' }).status).toBe('info');
    }

    const helpEn = executeCommand('help', baseCtx).output;
    const helpPt = executeCommand('help', { ...baseCtx, lang: 'pt' }).output;
    for (const cmd of ['now', 'stack', 'ping', 'talk', 'idea', 'incident']) {
      expect(helpEn).toContain(cmd);
      expect(helpPt).toContain(cmd);
    }
  });

  it('supports now command in en and pt', () => {
    const enRes = executeCommand('now', baseCtx);
    const ptRes = executeCommand('now', { ...baseCtx, lang: 'pt' });

    expect(enRes.status).toBe('info');
    expect(ptRes.status).toBe('info');
    expect(enRes.output).toContain('Braze');
    expect(ptRes.output).toContain('Braze');
    expect(enRes.output).not.toBe(ptRes.output);
    expect(getNowOutput('en')).toBe(enRes.output);
  });

  it('supports stack command for normal files and empty or missing tech', () => {
    const normalRes = executeCommand('stack', baseCtx);
    expect(normalRes.status).toBe('info');
    expect(normalRes.output).toContain('React.js');
    expect(normalRes.output).toContain('Obsidian');

    const filesWithoutTech = [{ name: 'notes.md', path: '~/notes.md' }, { name: 'empty.md', tech: [] }];
    const missingTechEn = getStackOutput(filesWithoutTech, 'en');
    const missingTechPt = getStackOutput([], 'pt');
    expect(missingTechEn.length).toBeGreaterThan(0);
    expect(missingTechPt.length).toBeGreaterThan(0);
    expect(missingTechEn).not.toBe(missingTechPt);
  });

  it('supports ping command for default host, fatec, braze, and unknown hosts', () => {
    expect(PING_TARGETS).toEqual(['gustavo', 'fatec', 'braze']);

    const defaultRes = executeCommand('ping', baseCtx);
    expect(defaultRes.status).toBe('info');
    expect(defaultRes.output.toLowerCase()).toContain('gustavo');

    const fatecRes = executeCommand('ping fatec', baseCtx);
    expect(fatecRes.status).toBe('info');
    expect(fatecRes.output.toLowerCase()).toContain('fatec');
    expect(fatecRes.output.toLowerCase()).toMatch(/electric|power|healthcheck/);

    const fatecPt = getPingOutput('fatec', 'pt');
    expect(fatecPt.toLowerCase()).toMatch(/energia|elétrica|healthcheck/);

    const brazeRes = executeCommand('ping braze', baseCtx);
    expect(brazeRes.status).toBe('info');
    expect(brazeRes.output.toLowerCase()).toContain('braze');

    const unknownRes = executeCommand('ping mars', baseCtx);
    expect(unknownRes.status).toBe('info');
    expect(unknownRes.output).toContain('gustavo');
  });

  it('supports talk command with valid, omitted, and unknown topics', () => {
    expect(TALK_TOPICS).toEqual(['support', 'ai', 'projects', 'tinkering']);

    for (const topic of TALK_TOPICS) {
      const res = executeCommand(`talk ${topic}`, baseCtx);
      expect(res.status).toBe('info');
      expect(res.output.length).toBeGreaterThan(10);
      expect(res.output).toContain('open linkedin');
    }

    const indexed = getTalkOutput('support', 'en', 0);
    expect(indexed.status).toBe('info');
    expect(indexed.output.length).toBeGreaterThan(10);
    expect(indexed.output).toContain('open linkedin');

    const ptRes = executeCommand('talk ai', { ...baseCtx, lang: 'pt' });
    expect(ptRes.status).toBe('info');
    expect(ptRes.output).toContain('open linkedin');

    const enRes = executeCommand('talk ai', { ...baseCtx, lang: 'en' });
    expect(enRes.status).toBe('info');
    expect(enRes.output).toContain('open linkedin');

    const omitted = executeCommand('talk', baseCtx);
    expect(omitted.status).toBe('info');
    expect(omitted.output.length).toBeGreaterThan(10);
    expect(omitted.output).toContain('open linkedin');

    const omittedPt = getTalkOutput(undefined, 'pt', 0);
    expect(omittedPt.status).toBe('info');
    expect(omittedPt.output).toContain('open linkedin');

    const unknownEn = executeCommand('talk cooking', baseCtx);
    const unknownPt = executeCommand('talk cooking', { ...baseCtx, lang: 'pt' });
    expect(unknownEn.status).toBe('error');
    expect(unknownPt.status).toBe('error');
    expect(unknownEn.output).toContain('support');
    expect(unknownPt.output).toContain('support');
  });

  it('supports idea command in en and pt', () => {
    const enRes = executeCommand('idea', baseCtx);
    const ptRes = executeCommand('idea', { ...baseCtx, lang: 'pt' });

    expect(enRes.status).toBe('info');
    expect(ptRes.status).toBe('info');
    expect(enRes.output.length).toBeGreaterThan(10);
    expect(ptRes.output.length).toBeGreaterThan(10);
    expect(getIdeaOutput('en', 0)).not.toBe(getIdeaOutput('pt', 0));
  });

  it('supports incident and triage alias and defines bilingual INCIDENT_STEPS', () => {
    const incidentRes = executeCommand('incident', baseCtx);
    const triageRes = executeCommand('triage', { ...baseCtx, lang: 'pt' });

    expect(incidentRes.status).toBe('success');
    expect(incidentRes.launchIncident).toBe(true);
    expect(incidentRes.output.length).toBeGreaterThan(0);

    expect(triageRes.status).toBe('success');
    expect(triageRes.launchIncident).toBe(true);
    expect(triageRes.output).not.toBe(incidentRes.output);

    for (const lang of ['en', 'pt']) {
      expect(INCIDENT_STEPS[lang]).toHaveLength(3);
      INCIDENT_STEPS[lang].forEach((step) => {
        expect(step.title).toBeTruthy();
        expect(step.prompt).toBeTruthy();
        expect(Array.isArray(step.options)).toBe(true);
        expect(step.options.length).toBeGreaterThanOrEqual(2);
        expect(step.options.some((opt) => opt.optimal === true)).toBe(true);
        step.options.forEach((opt) => {
          expect(opt.label).toBeTruthy();
          expect(typeof opt.optimal).toBe('boolean');
          expect(opt.reaction).toBeTruthy();
        });
      });
      expect(INCIDENT_STEPS[lang][2].summary).toBeTruthy();
    }
  });
});
