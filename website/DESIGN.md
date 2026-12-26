# Midnight Mile: how it looks and why

**Idea.** The shop is a slatted billboard beside a road at midnight. Its slats turn, one after the other, to show the next shoe.
**Colours**, taken from the first look in the "Color theory" video (one loud colour, only where you want eyes):

| Role | Value | Used for |
|---|---|---|
| Night | `#131114` | page, bars, floor under the shoes |
| Midnight | `#1B2545` | glass wall, panels |
| Mist | `#EEF1FA` | text |
| Haze | `#A3AFD0` | quieter text |
| Loud | `#FF2399` | the lamp behind the shoe in the front window, the one main button, the spot you point at |

Loud never fills a section. Text on it is Night (5.3:1), never white.

**Type.** Saira, one variable family. Widest, heavy and italic for names and headlines; normal width for reading; narrow for the slats' labels.
**Effect.** Ribbed glass. In the hero it is a WebGL lens per rib over a live 3D shoe: ribs flatten where the pointer is, and turn like three-sided
billboard prisms when the shoe changes. Elsewhere the same idea in plain CSS: cards, page changes, categories and checkout steps all open slat by slat.
**Motion verb.** Turn, slat by slat. Left to right going in, right to left going back. 60 to 700 ms, `cubic-bezier(.7,0,.2,1)`.
**At rest.** A slow band of light crosses the ribs, like a car passing, and the open window drifts over the shoe.
The product photos never move.
**Without WebGL or with reduced motion.** The same picture as a still studio photograph on a ribbed wall, and everything switches without moving.
**Pictures.** Ordinary product photos that stand still, four of every pair: side, front, heel and top, all in the same calm light and at the same scale. They were made in Blender from 3D scans of the real shoes. Only the front window is 3D, and only there the magenta lamp is on.
**Admin, "Night desk".** The same night, with a ribbed rail on the left. The charts are quiet blue; only today is magenta, because today is what you can still change.
