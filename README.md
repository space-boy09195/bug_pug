# bug_pug
🪲 Welcome to the Bug Pub! 🍻

Hello! grab a cold syntax error, and take a break from the terminal.

The Bug Pub is a lightweight, real-time social lounge designed specifically for anyone to unwind, hang out, or connect. No pull requests, no failing pipelines, and absolutely no skibidi projects allowed here—just good vibes.

🎮 Features at a Glance:

-Choose Your Bug: Drop into the pub as a cozy little insect emoji (are you a feature-packed 🪲, a stealthy 🐛, or a buzzing 🐝?).

-Real-time Roaming: Move your bug freely around the pub using your arrow keys or WASD to mingle with fellow humans?

-Live Chatbox: Speak your mind! Drop a message in the chat to spawn a live bubble right over your emoji and swap your wildest debugging horror stories or just rant sum stuff.

📢 The Pub Rules:

-Keep it friendly and collaborative.

-Don't ask who's ligma.

-What happens in the Bug Pub stays in the Bug Pub.

👉 [Click here to step inside the lounge!](https://space-boy09195.github.io/bug_pug/)


## V2 preview
The upgraded branch retains the original tavern and adds a refreshed layout, six reachable quiz personas, connection status, improved movement and safer rendering. Run a local static server (`python -m http.server 8000`) and visit `http://localhost:8000`. For multiplayer configure Supabase in `players.js` and follow `set_up.md`. The live database is not modified by this branch. Review database access policies before public use.

### Adventure update
Original pixel sprites, activity shortcuts, local exploration journal, player roster, collision-aware keyboard movement and grid pathfinding for click-to-walk. No build step or external art assets needed. Journal and nickname persist locally; multiplayer schema remains unchanged.

## Chat upgrade
Global chat uses Supabase Realtime Broadcast, no history is loaded or stored by this client. Private is the default tab; click a player to start a conversation. To enable persistent DMs, enable Anonymous Sign-ins in Supabase Authentication and run `supabase/chat_v2.sql` in SQL Editor. The migration revokes legacy public message access. Private history is tied to the anonymous Auth session in this browser; clearing site data loses access unless a permanent account is linked. Private messaging fails closed if migration/auth is unavailable. Reload all clients after deployment.

## Activity update
All six station interfaces are redesigned. Activity shortcuts route the player to a reachable adjacent floor tile; actions open only on arrival. Movement uses swept collision checks and equal tile-space speed for keyboard and pointer navigation. Trivia, personal dice best and journal are local features. Community leaderboard remains casual and requires the existing dice_scores table. Server-authoritative movement is not implemented.

## World and animation refresh
The common room now has smaller peripheral stations and a larger open center, dedicated external HUD and collapsible chat. Shared station transforms keep the renderer, hit targets and collision bounds aligned. Characters use original procedural directional four-frame walking sprites with animated legs and antennae. All gameplay remains client-side compatible with existing normalized Supabase coordinates; reload clients together after the layout update.

## Persistent character and activity animation
The nickname and chosen persona are remembered locally and onboarding is skipped on refresh. Change character resets the appearance, not Supabase Auth or private inbox. Anonymous Auth is still needed for persistent DMs; guest ID is only a fallback. Activity poses and short gestures are broadcast live without message content and are not persisted. Seating is a crouched pose at the reachable approach to a table or bar, not an authoritative reserved chair slot. Remote animations are best-effort realtime visual effects.

## Low-poly common room
The room uses a custom oblique Canvas projection, faceted furniture, two wall elevations, projected player anchors and inverse pointer mapping. Existing 32×20 navigation coordinates and Supabase protocol are retained. The scene is cached on resize; animated flames and brewing effects render over it. This is 2.5D, not a full 3D engine; furniture does not depth-occlude DOM player sprites.

Camera controls: right drag to rotate/tilt, wheel to zoom, buttons for touch, reset. Chair slots use real rendered stool coordinates and animated visual seating from a collision-safe approach. Occupancy is best-effort realtime, not a transactional reservation. Species have distinct procedural silhouettes. Camera is still a 2.5D projection with approximate depth ordering.

Depth rendering upgrade: custom WebGL depth buffer for furniture and animated avatar billboards, with sorted Canvas fallback. Camera changes coalesce per frame, and hit testing selects the nearest intersected object face. Seats use the chosen chair and a stand/sit transition. Names and chat bubbles remain DOM overlays; seating remains best-effort multiplayer. No database changes.

Floating activity windows: drag the title, resize the lower-right handle (arrow keys also work), and close to return to movement. Layout is clamped to room bounds. Activity windows remain non-blocking visually, but player movement closes the current interaction on floor click. World avatars now use original articulated low-poly polygon meshes in the shared depth renderer, with travel-driven gait, heading interpolation, wing motion, idle motion and sitting blend. Profile portraits remain Canvas sprites. No RuneScape assets or database changes.

Activity animation polish: menu orders send an allowlisted item identifier with the live gesture. Eating uses three staged bites, hand-to-mouth articulation, chewing, crumbs and a shrinking food model; beverages use two raises and cup tilt. Dice, reading, writing, brewing and reactions have dedicated joint motion. Orders cannot restart an unfinished food/drink gesture. No schema changes.

Tavern polish: dining props rest at the selected chair's actual tabletop coordinate before and between bites/sips, with plate geometry and longer meal timing. Seated heading aligns to the tabletop. Remote standing transitions carry heading and seat state. Camera target values interpolate while static world geometry is reused. Fire and cauldron effects are depth-tested geometry; station hover uses a floor outline. No database migration.

Camera correction: orthonormal orthographic projection and matching depth/picking, fixed orbit framing, camera-facing wall cutaways, open fireplace and shelf meshes, corrected rug and cauldron surfaces. Floor sitting: double-click a reachable floor point or use Sit / Stand, with lower body pose and live broadcast. No schema changes. Canvas fallback uses approximate sorting.

Keyboard controls: WASD/arrows move relative to camera; E interacts with a nearby/selected station, F/Shift+F cycle stations, 1–9 directly select activities, Space sits/stands, Q/R orbit, Z/X tilt, +/- zoom, 0 reset, J journal, T or Enter chat, ?/F1 help, Esc returns focus to world. Tab and Shift+Tab navigate buttons, inputs and dialogs; Enter/Space activate controls. Focus a floating title bar and use arrows to move it, or focus the resize handle and use arrows to resize. Text inputs retain native typing and selection. External iframe controls depend on their provider.

Expansion: 52×34 world tiles, four connected activity wings and central cross passage. Added lounge, garden and reading tables; camera follows local avatar and M toggles full map. Positions remain normalized percentages for database compatibility (older clients must refresh). Existing activity implementations and nine journal discoveries remain unchanged.

Room expansion now has physical partitions and open doorways. V cycles third-person, first-person and overhead; M shows overhead map. Perspective rendering uses homogeneous WebGL clipping and distance fog, with collision-limited chase camera; mouse right drag or Q/R turns view. Overhead hides upper partition walls for visibility. Canvas-only clients stay in overhead. Existing activities and database schema retained.

First-person now supports automatic relative mouse-look whenever the pointer is over the game canvas; no held mouse button required. L pauses/resumes, Escape pauses and releases optional pointer capture; Capture mouse uses browser-approved pointer lock for unlimited rotation, while ordinary hover still works without activation. E targets crosshair furniture first. Third-person chase camera eases position and yaw, tracks forward/auto-walk heading, keeps strafing/backward movement stable, and retracts immediately at obstacles with smooth extension afterward. No backend changes.

Retro art pass: original procedural assets in materials.js, environment.js, furniture.js and lighting.js; deterministic tile variation, wood plank geometry, detailed four-leg stools, patterned gaming table, lanterns, decorative props, timber trim and complete exterior perimeter. Baked vertex/face tint with local warm-light falloff (not physically based lighting or real-time shadows). Camera perspective helpers and gait easing separated into modules. Existing normalized positions, station footprints, chat and activity APIs preserved. First-person and third-person still require WebGL.

Build updates: version.json and BUILD_VERSION are bumped together for each deployment; local script/style URLs include the same version. Clients check every 15 seconds and on focus, reload only once a different deployed build is found and the player is idle for eight seconds, with no active activity or unsent chat/board input. Update now explicitly overrides idle waiting. Position and camera settings are restored for automatic updates using sessionStorage. First-time installation of this checker requires loading this version. Camera boom now checks obstacle height and has immediate retraction/smoothed extension; perspective rendering avoids redundant camera-triggered canvas resizing. Masonry detail added to interior walls.

Activity camera: automatic temporary side/three-quarter perspective framing at activity stations, with station-specific distances, collision-checked candidate positions, panel-aware horizontal framing, and eased repositioning. C toggles it; camera controls or POV switch override it. Ending an activity restores the user's original POV. WebGL required; overhead-only fallback retained. Build version bumped for auto-refresh.

Interior art pass: varied timber planks in dining/library, beveled stone floor elsewhere, patterned rugs, heraldic banners, decorated thresholds, bar paneling, shelf trim, potion-pot fittings and character ground shadows. Side-profile activity framing and station footprints remain unchanged. All art is original procedural geometry; no downloaded asset packs. Version bumped for automatic refresh.

Seating and social emotes: actual chair backs/cushions, lowered body and folded legs, eight timed gestures using existing activity broadcast channel, B opens emote picker. Dance stands first; movement cancels social gestures. Emotes avoid interrupting active tasks. Bold room rug palettes, larger door arches and rebuilt tabletops; no new database schema.

Welcome and character creation: direct six-species selection with a rotating preview of the same procedural character meshes used in game, randomizer, nickname entry and explicit saved-profile Continue button. No new password/account system; existing browser guest identity and saved profile remain. Automatic deployment reload resumes existing session, while ordinary visits show welcome. Character editing retains identity.

Startup loading overlay displays initialization milestones (not measured byte progress), yields a paint before heavy setup, stays visible until local character initialization is complete, and exposes retry on failures or slow startup. Network startup steps have timeouts with offline fallback. Version refresh shows its own loading state.

Map (M) now toggles a separate north-up live position panel. Shows actual character anchors (including chairs), direction, online player markers, current area, furniture/stations and room walls. No change to the main POV, zoom or activity camera. Background is cached and markers refresh at up to 10 Hz. V retains manual POV cycling.

Copper Hall reference-inspired rebuild: timber/plaster walls, golden plank flooring, round tavern tables, square wooden stools, polygonal casks and barrels, bottle shelving, mugs, stone arch fireplace and warm lanterns. Existing interaction footprints and seat IDs retained. Other rooms unchanged. Original procedural models, not a downloaded art pack.

Navigation collision uses cached physical rectangular/circular furniture pieces, separate stools, actual tabletop footprints and walls rather than whole station rectangles. Half-tile route grid connects nearby reachable nodes and smooths paths. Camera collision shares the same height-aware shapes. Existing interaction zones and seat IDs retained.

Human-like seated rig: six species share upright pelvis/torso, bent knees, ground-level feet, front-limb activity motions, folded wings and staged 720ms seating / 520ms standing. Pose timing drives both local and remote model anchors; input waits for standing before walking. Seat IDs and furniture height are unchanged.

Transform & Dance: all six species temporarily transform into bipedal humanoid bug models, perform four choreographed dance sections with alternating footwork, arm swings and turns, then return to original form. 8.2s multiplayer gesture; seated players stand first. Dance is in-place and movement cancels it.

Dance picker adds Party Mix, Goofy Shuffle, Robot, Twerk, Chicken Dance, Disco, Moonwalk, The Worm (standing body wave), and Random Dance. Each uses the humanoid transformation and a distinct joint choreography, with the chosen gesture broadcast to peers. All species retain identity. Dance takes 8.2s and remains in place.

Emote expressions: timed eye closure/blinks, smiles, singing/laughing mouth shapes, questioning brows, sleepy head and rising Zzz. All social dances and several activity gestures have distinct floating glyph particles rendered from existing gesture timestamps. Effects fade and stop when the gesture ends, including remote players; own first-person view shows effects in the upper screen. Effects are screen-space overlays rather than depth-occluded world geometry.

Space jumps (650ms arc, no obstacle bypass), Sit/Stand remains a HUD action and chairs use E. Four local playable stations: timing-based darts, six-pair memory puzzle, reaction fishing, and performance stage dance selection. New landmarks appear on the map and journal; decorative plants at wall edges. Local minigame scores are session-only.

Activity refresh: grouped directory (G) replaces crowded activity HUD, larger responsive floating windows, two-axis circular darts with hit markers and personal best, rune cards with match feedback and best moves, illustrated fishing with bobber and bite timer, dance selection cards, bar tabs, improved dice/trivia controls and consistent warm UI. Arcade records are browser-local; dice reset no longer deletes the online score.

Expanded 76×50 map: courtyard with outdoor pond and patio, staircase-linked separate upstairs lounge and quiet corner. All five new activity gestures animate actual character limbs and 3D props. Multiplayer uses existing position and gesture fields; upstairs is a separate level connected by staircase transition, not stacked geometry.

Courtyard layout v23: clear east exit promenade, relocated staircase alcove and doorway, oval stone pond with dock and lily pads, defined patio and planting beds, collision matching visible obstacles.

Staircase v24: continuous sloped timber rails and stringers, consistent risers/treads, solid landing with framed floor-transition doorway. Navigation approaches the low end only. Both stair entries remain portal transitions, not continuous vertically stacked floors.

Tavern layout v25: enclosed stair alcoves, furniture aligned by activity zone, dedicated upstairs lounge and reading area with wall shelves, benches, desk, cabinet and window panels. Decorative fixtures participate in collision and minimap. Floor transitions remain separate levels.

V26: upstairs stairwell descends below floor through a cutout; both upstairs sofas are interactive two-seat objects with independent occupancy, approach points and facing. Stair transfer still uses level transition.

V27: enclosed second-floor timber/plaster walls, fitted window panels, wall-mounted lanterns and supported pendant fixtures, pitched roof and beam ceiling visible from upstairs first-person view; automatic cutaway for third-person and overhead. Lighting uses existing baked face illumination, not dynamic shadows.

V28 adds first-floor ceiling with underside and joists, pendant fixtures, courtyard-facing timber facade and gabled tiled roof with decorative upper-storey dormer, plus layered sky and distant mountain scenery. Exterior shell is visible from outdoor perspective; indoor first-person sees ceiling, overhead/activity views remain cutaway. Actual upstairs is still a separate playable map section; dormer is visual only.

V29: unified timber/plaster wall construction, removed duplicate wall and roof layers, indoor perspective ceilings, active-floor overhead cutaway, neutral overhead lighting and auto-fit. Removed decorative intersecting dormer; upstairs remains a separate playable level.

V30: local minimap automatically switches between dining, library, games, alchemy, courtyard, central corridor and upstairs based on player position. Only the current area's objects, labels and player markers are shown; no previously visited rooms remain revealed.
