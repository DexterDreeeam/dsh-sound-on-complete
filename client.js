window.__ModuleLoader__.load({
  id: 'dsh-sound-on-complete',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const SOUNDS = {
      chime: {
        label: 'Chime',
        notes: [
          { freq: 880.0, at: 0.0, dur: 0.5 },
          { freq: 1174.66, at: 0.12, dur: 0.5 },
        ],
      },
      ding: {
        label: 'Ding',
        notes: [{ freq: 1318.51, at: 0.0, dur: 0.7 }],
      },
      'double-ding': {
        label: 'Double ding',
        notes: [
          { freq: 1046.5, at: 0.0, dur: 0.22 },
          { freq: 1318.51, at: 0.18, dur: 0.45 },
        ],
      },
      ascending: {
        label: 'Ascending',
        notes: [
          { freq: 523.25, at: 0.0, dur: 0.2 },
          { freq: 659.25, at: 0.14, dur: 0.2 },
          { freq: 783.99, at: 0.28, dur: 0.4 },
        ],
      },
      notification: {
        label: 'Notification',
        type: 'triangle',
        notes: [
          { freq: 783.99, at: 0.0, dur: 0.18 },
          { freq: 1046.5, at: 0.14, dur: 0.5 },
        ],
      },
    };

    const SOUND_IDS = Object.keys(SOUNDS);

    const CSS = `
.soc-dropdown{position:relative;flex:1 1 auto;min-width:0}
.soc-btn{display:inline-flex;align-items:center;justify-content:space-between;gap:8px;min-width:96px;width:100%;padding:6px 10px;border-radius:8px;border:1px solid rgba(128,128,128,.18);background:rgba(128,128,128,.10);color:inherit;font:inherit;font-size:12px;line-height:1.2;white-space:nowrap;cursor:pointer;appearance:none}
.soc-btn:hover{background:rgba(128,128,128,.16)}
.soc-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#1976d2);outline-offset:2px}
.soc-chevron{display:inline-block;width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-top:-3px;transition:transform .12s;flex-shrink:0}
.soc-chevron.open{transform:rotate(-135deg);margin-top:2px}
.soc-menu{position:absolute;top:calc(100% + 4px);right:0;z-index:30;min-width:140px;padding:4px;border:1px solid rgba(128,128,128,.18);border-radius:10px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 8px 24px rgba(0,0,0,.16);overflow:hidden}
.soc-option{display:flex;align-items:center;gap:12px;width:100%;padding:7px 9px;border:none;border-radius:7px;background:transparent;color:inherit;font:inherit;font-size:12px;line-height:1.4;text-align:left;white-space:nowrap;cursor:pointer;appearance:none}
.soc-option:hover{background:rgba(128,128,128,.12)}
.soc-option.selected{font-weight:600}
.soc-card{display:flex;flex-direction:column;padding:4px 12px;border-radius:10px;background:rgba(128,128,128,.06);border:1px solid rgba(128,128,128,.16)}
.soc-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid rgba(128,128,128,.14);min-width:0}
.soc-row:last-child{border-bottom:none}
`;

    function createChime() {
      let audioContext = null;

      function ensureContext() {
        if (audioContext) {
          if (audioContext.state === 'suspended') audioContext.resume();
          return audioContext;
        }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioContext = new AC();
        if (audioContext.state === 'suspended') audioContext.resume();
        return audioContext;
      }

      function ding(soundId, peak) {
        const ac = ensureContext();
        if (!ac) return;
        const def = SOUNDS[soundId] || SOUNDS.chime;
        const now = ac.currentTime;
        const type = def.type || 'sine';
        for (const note of def.notes) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(note.freq, now + note.at);
          const start = now + note.at;
          const end = start + note.dur;
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(start);
          osc.stop(end + 0.02);
        }
      }

      return { ding, ensureContext };
    }

    function Dropdown({ value, options, onChange }) {
      const [open, setOpen] = React.useState(false);
      const rootRef = React.useRef(null);
      const selected = options.find((option) => option.value === value) || options[0];

      React.useEffect(() => {
        if (!open) return;
        const onDocument = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
        };
        document.addEventListener('mousedown', onDocument);
        return () => document.removeEventListener('mousedown', onDocument);
      }, [open]);

      return h('div', { ref: rootRef, className: 'soc-dropdown' },
        h('button', {
          type: 'button',
          className: 'soc-btn',
          onClick: () => setOpen((prev) => !prev),
        },
          h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', flex: '1 1 auto' } },
            selected ? selected.label : ''),
          h('span', { className: open ? 'soc-chevron open' : 'soc-chevron' }),
        ),
        open ? h('div', { className: 'soc-menu' },
          options.map((option) => h('button', {
            key: option.value,
            type: 'button',
            className: option.value === value ? 'soc-option selected' : 'soc-option',
            onClick: () => { onChange(option.value); setOpen(false); },
          }, option.label)),
        ) : null,
      );
    }

    function SoundControls({ useVolume, useSound, setVolume, setSound, preview }) {
      const volume = useVolume((value) => (typeof value === 'number' ? value : 0.6));
      const sound = useSound((value) => (typeof value === 'string' ? value : 'chime'));
      const [draft, setDraft] = React.useState(volume);
      const dragging = React.useRef(false);

      React.useEffect(() => {
        if (!dragging.current) setDraft(volume);
      }, [volume]);

      const commit = () => {
        dragging.current = false;
        if (draft !== volume) void setVolume(draft);
      };

      return h('div', {
        style: { width: '100%', maxWidth: '480px', padding: '4px 0' },
      },
        h('p', {
          style: {
            margin: '0 0 8px',
            fontSize: 'var(--dsh-content-font-size, 14px)',
            color: 'var(--dsw-alias-label-secondary, inherit)',
          },
        }, 'Plays a sound when a session fully completes.'),
        h('div', { className: 'soc-card' },
          h('div', { className: 'soc-row' },
            h('span', {
              style: { flex: '0 0 96px', fontSize: 'var(--dsh-content-font-size, 14px)', fontWeight: 500 },
            }, 'Sound'),
            h(Dropdown, {
              value: sound,
              options: SOUND_IDS.map((id) => ({ value: id, label: SOUNDS[id].label })),
              onChange: (value) => { void setSound(value); },
            }),
          ),
          h('div', { className: 'soc-row' },
            h('span', {
              style: { flex: '0 0 96px', fontSize: 'var(--dsh-content-font-size, 14px)', fontWeight: 500 },
            }, 'Volume'),
            h('input', {
              type: 'range', min: '0', max: '1', step: '0.05', value: draft,
              'aria-label': 'Volume',
              onMouseDown: () => { dragging.current = true; },
              onTouchStart: () => { dragging.current = true; },
              onChange: (event) => { setDraft(Number(event.currentTarget.value)); },
              onMouseUp: commit,
              onTouchEnd: commit,
              onKeyUp: commit,
              onBlur: commit,
              style: { flex: '1 1 auto', minWidth: '120px' },
            }),
            h('button', {
              type: 'button',
              onClick: () => { preview(sound, draft); },
              style: {
                flex: '0 0 auto',
                padding: '6px 14px', cursor: 'pointer',
                color: 'inherit',
                background: 'transparent',
                border: '1px solid rgba(128,128,128,.5)',
                borderRadius: '8px',
                fontSize: '12px',
              },
            }, 'Test'),
          ),
        ),
      );
    }

    return {
      inject: ['uiSession', 'configForms', 'slots', 'sessions'],
      apply(ctx) {
        const chime = createChime();
        let volume = 0.6;
        let sound = 'chime';

        const form = ctx.configForms.get('dsh-sound-on-complete');
        const readSettings = () => {
          const value = form.getSnapshot().value;
          if (value) {
            if (typeof value.volume === 'number' && value.volume >= 0 && value.volume <= 1) volume = value.volume;
            if (typeof value.sound === 'string' && SOUNDS[value.sound]) sound = value.sound;
          }
        };
        readSettings();
        ctx.effect(() => form.subscribe(readSettings));

        // Register the dropdown styles once for this plugin instance.
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute('data-plugin-css', 'dsh-sound-on-complete');
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => { style.remove(); };
        });

        const volumeObservable = {
          getSnapshot: () => {
            const value = form.getSnapshot().value && form.getSnapshot().value.volume;
            return typeof value === 'number' ? value : 0.6;
          },
          subscribe: (listener) => {
            let previous = volumeObservable.getSnapshot();
            return form.subscribe(() => {
              const next = volumeObservable.getSnapshot();
              if (next !== previous) { previous = next; listener(); }
            });
          },
        };

        const soundObservable = {
          getSnapshot: () => {
            const value = form.getSnapshot().value && form.getSnapshot().value.sound;
            return typeof value === 'string' ? value : 'chime';
          },
          subscribe: (listener) => {
            let previous = soundObservable.getSnapshot();
            return form.subscribe(() => {
              const next = soundObservable.getSnapshot();
              if (next !== previous) { previous = next; listener(); }
            });
          },
        };

        // Browsers block audio until a user gesture; unlock on the first interaction.
        ctx.effect(() => {
          const unlock = () => { chime.ensureContext(); };
          const events = ['pointerdown', 'keydown', 'touchstart'];
          for (const event of events) {
            window.addEventListener(event, unlock, { passive: true });
          }
          return () => {
            for (const event of events) {
              window.removeEventListener(event, unlock);
            }
          };
        });

        // Chime per top-level session: when that session's whole tree (main agent
        // plus every subagent descendant) has gone idle and nothing awaits the user.
        ctx.effect(() => {
          const status = ctx.uiSession.sessionStatus;
          const list = ctx.sessions.list;

          const rootOf = (id, byId) => {
            let current = id;
            const seen = new Set();
            while (current !== undefined && !seen.has(current)) {
              seen.add(current);
              const row = byId[current];
              if (!row || row.origin !== 'subagent' || row.parentId === undefined) return current;
              current = row.parentId;
            }
            return id;
          };

          const snapshotGroups = () => {
            const byId = list.getSnapshot().byId;
            const statusSnapshot = status.getSnapshot();
            const ids = new Set([...Object.keys(byId), ...statusSnapshot.keys()]);
            const groups = new Map();
            for (const id of ids) {
              const root = rootOf(id, byId);
              let group = groups.get(root);
              if (!group) { group = { running: false, pending: false }; groups.set(root, group); }
              const st = statusSnapshot.get(id);
              const row = byId[id];
              if ((st !== undefined && st.running === true) || (row !== undefined && row.running === true)) {
                group.running = true;
              }
              if (st !== undefined && st.pendingInteraction !== undefined) group.pending = true;
            }
            return groups;
          };

          let previous = snapshotGroups();
          const check = () => {
            const next = snapshotGroups();
            for (const [root, group] of next) {
              const before = previous.get(root);
              if (before && before.running && !group.running && !group.pending) {
                chime.ding(sound, volume);
              }
            }
            previous = next;
          };
          const disposeStatus = status.subscribe(check);
          const disposeList = list.subscribe(check);
          return () => { disposeStatus(); disposeList(); };
        });

        // Sound / volume controls on their own Settings page.
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'dsh-sound-on-complete',
          order: 100,
          label: () => 'Sound on complete',
          inject: () => ({
            hooks: { volume: volumeObservable, sound: soundObservable },
            setVolume: (value) => form.set('volume', value),
            setSound: (value) => form.set('sound', value),
            preview: (soundId, vol) => chime.ding(soundId, vol),
          }),
        }, SoundControls));
      },
    };
  },
});
