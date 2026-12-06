# dsh-sound-on-complete

Plays a sound in the DeepSeek Harness (DSH) web UI when a session fully completes —
its main agent and every subagent have stopped and nothing is waiting for you.

## Features

- Chimes per top-level session, independently of other sessions.
- Five sounds: Chime, Ding, Double ding, Ascending, Notification.
- Volume slider and a Test button to preview.
- Skips a pause where the agent is waiting for your answer (pending question).

## Configuration

Settings → **Sound on complete**:

| Field | Default | Meaning |
|---|---|---|
| `volume` | `0.6` | Playback volume, `0`–`1`. |
| `sound` | `chime` | One of `chime`, `ding`, `double-ding`, `ascending`, `notification`. |

Both are stored in the profile patch, so they survive DSH restarts.

## Install

1. In DSH: **Settings → Plugins → Add plugin**, enter `dsh-sound-on-complete`, install, then restart DSH.
2. Or install from a local directory via **Plugins → Add plugin → local directory**.

After restart, open **Settings → Sound on complete** to choose a sound, set the volume, and preview.

## Requirements

- DSH `>=0.2.1-0 <0.3.0-0`
- Node.js `>=20`

## Related

- [dsh-auto-goal](https://github.com/DexterDreeeam/dsh-auto-goal) — the **auto goal**
  (目标模式) run mode for DSH. A long goal runs several turns; this sound plugin
  only chimes when the whole session (including every automatic round) settles.

## License

MIT
