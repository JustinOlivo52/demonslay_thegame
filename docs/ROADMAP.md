# Nightfall · Roadmap

[Audit](AUDIT.md) · [Checklist](../TO-DO.md) · [Work packages](V1-IMPLEMENTATION.md) · [Art guide](ART-DIRECTION.md) · [Past milestones](ROADMAP-HISTORY.md)

## V1 · Single-player browser RPG

Work from left to right within each phase. The package IDs in the detailed checklist stay stable.

| Phase | Build | Playtest before moving on |
| --- | --- | --- |
| 1 · Combat and animation | Share starter casts, ground both characters, distinguish attack poses, polish sword combinations, dodge and finish. Review Mist separately. | Compare both modes with both recruits. Check contact, misses, movement, pause and fullscreen. |
| 2 · Final Selection | Branch the forest, connect landmarks naturally, teach one action per fight, retest the boss, polish the ceremony. | Reach HQ with each starter. Check two scarce caches, readable attacks and the four-second finish. |
| 3 · First hunt | Daytime crow assignment → night fork → clues → fight or retreat → reward → HQ. Start with one authored mission. | Complete three hunts. Spend or equip a reward and reload without duplication. |
| 4 · Mastery | Buy, equip and upgrade a third form, then expand to each starter kit. Add usage mastery, Breath training and mentor lessons. | Save a loadout and confirm its next cast, cost and upgrade. Compare short and long kits. |
| 5 · World | Connect the room, village, swordsmith and estates. Add inventory, travel, night encounters and equipment. | Find materials, forge an upgrade and use it in a different region. |
| 6 · Mission variety | Seed demon builds and clues. Test Blood Arts at demon level 10. Validate optional AI stories against playable templates. | Replay a seed, escape, retry and finish offline when text generation fails. |
| 7 · Trial and release | Fill levels 1–50, test promotion and save recovery, tune performance and accessibility. Review audio when available. | Pass the Hashira Trial from a normal save. Test keyboard, fullscreen and landscape layout. |

## Agreed rules

- Keep Phaser and TypeScript, top-down pixel art, desktop browser first. Prototype landscape touch controls in practice before campaign rollout.
- Choose Water, Flame, Thunder or Wind. Two free forms, one active style. Other standard forms become eligible through level 30. Spend skill points to learn and upgrade them. Reserve final mastery and the promotion trial for level 50.
- Keep the sandbox separate from saves. Test one form at a time at normal and slow speed. Review movement, purpose, blade contact and the elemental trail together. [Style queue](../BREATHING-STYLES-ROADMAP.md)
- Demons hunt at night. Approach a downed demon and press F within four seconds or it regenerates. Keep ordinary melee readable through poses. Reserve floor warnings for Blood Arts.

## Later versions

- V2 adds mentor and ally missions, world events and special style changes. Sun and Moon require level 30 plus special missions. Evaluate Python/FastAPI and cloud saves when needed.
- V3 explores Upper Rank fights and the final campaign with allies. Evaluate multiplayer, desktop packaging and a separate educational Pygame port.
