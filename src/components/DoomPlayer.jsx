'use client';

import { useEffect, useRef, useState } from 'react';
import {
  SCREEN_W,
  SCREEN_H,
  createWallTextures,
  createInitialState,
  createSoundEngine,
  stepGame,
  renderFrame
} from '@/utils/doomEngine';

export default function DoomPlayer({ lang = 'pt', onExit }) {
  const canvasRef = useRef(null);
  const gameRef = useRef(createInitialState());
  const inputRef = useRef({
    forward: false,
    backward: false,
    strafeLeft: false,
    strafeRight: false,
    turnLeft: false,
    turnRight: false,
    sprint: false,
    shoot: false
  });
  const soundRef = useRef(null);
  const showMinimapRef = useRef(false);

  const [hud, setHud] = useState({ hp: 100, ammo: 24, kills: 0, total: 6, status: 'playing' });
  const [showMinimap, setShowMinimap] = useState(false);
  const [muted, setMuted] = useState(false);

  const restart = () => {
    gameRef.current = createInitialState();
    setHud({
      hp: 100,
      ammo: 24,
      kills: 0,
      total: gameRef.current.player.totalEnemies,
      status: 'playing'
    });
  };

  const toggleMinimap = () => {
    showMinimapRef.current = !showMinimapRef.current;
    setShowMinimap(showMinimapRef.current);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundRef.current?.setMuted(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.('2d') || null;
    const textures = createWallTextures();
    const sound = createSoundEngine();
    soundRef.current = sound;

    let lastTime = performance.now();
    let rafId = null;

    const loop = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const state = gameRef.current;
      stepGame(state, inputRef.current, dt, sound);
      if (ctx) {
        renderFrame(ctx, state, textures, showMinimapRef.current);
      }

      setHud((prev) => {
        const p = state.player;
        if (
          prev.hp === p.hp &&
          prev.ammo === p.ammo &&
          prev.kills === p.kills &&
          prev.status === state.status
        ) {
          return prev;
        }
        return {
          hp: p.hp,
          ammo: p.ammo,
          kills: p.kills,
          total: p.totalEnemies,
          status: state.status
        };
      });

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    const setKeyState = (code, pressed) => {
      const inp = inputRef.current;
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          inp.forward = pressed;
          return true;
        case 'KeyS':
        case 'ArrowDown':
          inp.backward = pressed;
          return true;
        case 'KeyA':
          inp.strafeLeft = pressed;
          return true;
        case 'KeyD':
          inp.strafeRight = pressed;
          return true;
        case 'ArrowLeft':
        case 'KeyQ':
          inp.turnLeft = pressed;
          return true;
        case 'ArrowRight':
        case 'KeyE':
          inp.turnRight = pressed;
          return true;
        case 'ShiftLeft':
        case 'ShiftRight':
          inp.sprint = pressed;
          return true;
        default:
          return false;
      }
    };

    const handleKeyDown = (e) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onExit?.();
        return;
      }
      if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMinimap();
        return;
      }
      if (e.code === 'KeyR') {
        e.preventDefault();
        restart();
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        inputRef.current.shoot = true;
        return;
      }
      if (setKeyState(e.code, true)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e) => {
      setKeyState(e.code, false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      sound.close();
    };
  }, [onExit]);

  const bindTouch = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      inputRef.current[key] = true;
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    }
  });

  const hpColor =
    hud.hp > 50 ? 'text-dracula-green' : hud.hp > 25 ? 'text-dracula-yellow' : 'text-dracula-red';

  return (
    <section
      aria-label="DOOM E1M1"
      className="mb-8 border border-dracula-selection bg-dracula-darker font-mono"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-dracula-selection/80 text-xs">
        <span className="text-dracula-fg/90">~/bin/doom — E1M1</span>
        <div className="flex items-center gap-3 text-dracula-comment">
          <button
            type="button"
            onClick={toggleMinimap}
            className={`cursor-pointer hover:text-dracula-fg transition-colors ${showMinimap ? 'text-dracula-cyan' : ''}`}
          >
            {lang === 'pt' ? 'mapa [m]' : 'map [m]'}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="cursor-pointer hover:text-dracula-fg transition-colors"
          >
            {muted ? (lang === 'pt' ? 'som: off' : 'sfx: off') : (lang === 'pt' ? 'som: on' : 'sfx: on')}
          </button>
          <button
            type="button"
            onClick={restart}
            className="cursor-pointer hover:text-dracula-fg transition-colors"
          >
            {lang === 'pt' ? 'reiniciar [r]' : 'restart [r]'}
          </button>
          <button
            type="button"
            onClick={() => onExit?.()}
            className="text-dracula-pink hover:underline underline-offset-4 cursor-pointer"
          >
            {lang === 'pt' ? 'sair [esc]' : 'exit [esc]'}
          </button>
        </div>
      </div>

      {/* Pixelated 320x200 Raycaster Viewport */}
      <div className="bg-[#181920] flex justify-center">
        <canvas
          ref={canvasRef}
          width={SCREEN_W}
          height={SCREEN_H}
          onClick={() => {
            inputRef.current.shoot = true;
          }}
          className="w-full max-w-[720px] aspect-[16/10] block cursor-crosshair select-none"
          style={{ imageRendering: 'pixelated' }}
        />
      </div>

      {/* Retro DOOM HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 sm:px-4 py-2 border-t border-dracula-selection/80 text-xs">
        <div className="flex items-center gap-4 sm:gap-6">
          <span>
            <span className="text-dracula-comment mr-1.5">HP</span>
            <span className={`font-semibold ${hpColor}`}>{hud.hp}%</span>
          </span>
          <span>
            <span className="text-dracula-comment mr-1.5">AMMO</span>
            <span className="font-semibold text-dracula-yellow">{hud.ammo}</span>
          </span>
          <span>
            <span className="text-dracula-comment mr-1.5">KILLS</span>
            <span className="font-semibold text-dracula-pink">
              {hud.kills}/{hud.total}
            </span>
          </span>
        </div>

        <span className="hidden sm:inline text-[11px] text-dracula-comment">
          {lang === 'pt'
            ? 'WASD/Setas mover · Espaço/Clique atirar · Esc sair'
            : 'WASD/Arrows move · Space/Click fire · Esc exit'}
        </span>
      </div>

      {/* Touch Controls for Mobile */}
      <div className="sm:hidden flex items-center justify-between gap-2 px-3 py-2.5 border-t border-dracula-selection/60 text-xs select-none">
        <div className="grid grid-cols-3 gap-1">
          <span />
          <button
            type="button"
            {...bindTouch('forward')}
            className="px-3 py-2 border border-dracula-selection bg-dracula-bg text-dracula-fg active:bg-dracula-selection"
            aria-label="Forward"
          >
            ↑
          </button>
          <span />
          <button
            type="button"
            {...bindTouch('turnLeft')}
            className="px-3 py-2 border border-dracula-selection bg-dracula-bg text-dracula-fg active:bg-dracula-selection"
            aria-label="Turn Left"
          >
            ↺
          </button>
          <button
            type="button"
            {...bindTouch('backward')}
            className="px-3 py-2 border border-dracula-selection bg-dracula-bg text-dracula-fg active:bg-dracula-selection"
            aria-label="Backward"
          >
            ↓
          </button>
          <button
            type="button"
            {...bindTouch('turnRight')}
            className="px-3 py-2 border border-dracula-selection bg-dracula-bg text-dracula-fg active:bg-dracula-selection"
            aria-label="Turn Right"
          >
            ↻
          </button>
        </div>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            inputRef.current.shoot = true;
          }}
          className="px-5 py-3 border border-dracula-pink/60 bg-dracula-bg text-dracula-pink font-semibold active:bg-dracula-selection"
        >
          FIRE
        </button>
      </div>
    </section>
  );
}
