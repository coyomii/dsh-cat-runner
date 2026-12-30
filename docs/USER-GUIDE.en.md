# Composer Cat User Guide

Composer cat lives along the edge of the DeepSeek Harness message composer. It rests on the border, takes short strolls, and reacts to typing, thinking, replies, tool calls and session states.

It is a decoration layer that takes no layout space, does not block clicks on the composer or its buttons, and does not change the composer height. Preferences stay on this device. The cat does not read the conversation text and makes no network requests.

![Composer cat resting on the top edge of the DeepSeek Harness composer beside a typing bubble](images/composer.svg)

## What it does

- Twelve coats and eight personalities, available at any time.
- Adjustable activity, size, walk speed and random-event frequency.
- A Move gallery that previews every move and can trigger any move on the live composer cat.
- Mouse play, petting, random little plays and rare surprises.
- Reactions to DSH typing, thinking, replies, tool calls, pending requests, completion, errors and interruptions.
- Support for the system's reduced-motion preference and quiet nights.

## Quick start

1. Open any session. Composer cat appears on the top edge of the message composer automatically.
2. Open **Settings → Cat** to choose activity, personality, coat and interaction options. Changes take effect immediately.
3. The same settings are available under **Plugins → Composer cat → Settings**. That page cannot see the cat on the composer, so it does not show **Trigger now**. To demonstrate moves on the live cat, open Settings → Cat.
4. Preferences are saved locally and shared between windows with the same origin.

## Settings

Activity:

| Activity | Behavior |
| --- | --- |
| Stay put | Does not walk around the composer. Keeps small gestures, session hints and manual play. Turn off Mouse play and random events separately for a completely quiet companion. |
| Short strolls (default) | With the default Easygoing personality, walks for about two seconds, finds a comfortable spot on the top edge, rests for 32–65 seconds, then strolls again. On the sides and bottom it may keep walking to get back to the top edge. |
| Keep walking | Walks clockwise around the composer border; pauses for rest, play and session reactions. |

Quiet nights is off by default. When enabled, uses Stay put from 21:00 to 06:00 local time and resumes your chosen activity during the day. Turning off DSH animations hides sending, thinking, reply and tool animations while keeping typing, pending requests and outcome cues.

Other options:

- **Size**: Small, Normal or Large.
- **Walk speed**: Slow, Normal or Fast.
- **Random events**: Off, Rare, Regular or Frequent.
- **Mouse play**: chase the pointer nearby and summon the feather from a distance.
- **Petting**: hover to pet, click to hop and roll over.
- **DSH animations**: show sending, thinking, reply and tool animations.
- **Quiet nights**: use Stay put automatically from 21:00 to 06:00.
- **Restore defaults**: resets the coat, personality, activity and every switch; requires two confirmations.

## Personality and coats

Personality changes rest times, play habits and random-move preferences:

- **Easygoing**: enjoys sunny spots; takes a short walk and rests with paws tucked.
- **Lively**: loves pom-poms and butterflies; takes shorter breaks.
- **Sleepy**: loves long naps and stretches.
- **Affectionate**: purrs often and rolls over after three pets.
- **Aloof**: grooms often and only chases a close pointer.
- **Shy**: keeps watch and is easily startled by small visitors.
- **Mischievous**: chases its tail, dives into boxes and gets tangled in yarn.
- **Foodie**: hunts for snacks and dreams of fish.

The coats are Cream tabby (default), Dragon Li, Black & white, Snow white, Midnight, Golden shaded, Silver shaded, Maine Coon, Calico, Siamese, British blue and Ragdoll. Every coat shares the same gaits, interactions and session reactions.

![Composer cat's twelve coats: Cream tabby, Dragon Li, Black & white, Snow white, Midnight, Golden shaded, Silver shaded, Maine Coon, Calico, Siamese, British blue, Ragdoll](images/coats.svg)

## Move gallery

Open **Settings → Cat** and use the **Move gallery** to browse every move under Everyday, Little plays, Rare surprises, Mouse play, Idle and DSH reactions. Each card replays the move in real time.

- Previews use the currently selected coat and the default personality; the feather card uses Aloof so pointer play does not take over. Reduced motion shows a still frame.
- Each card has **Trigger now**. Clicking it closes Settings, puts the cat back at the middle of the top edge, performs that move once, then resumes normal activity.
- A demonstration only changes the cat's animation. It does not edit the conversation, submit an answer or authorize anything for you. Gallery previews and the live composer cat do not affect each other.
- Eight session-state moves only play while the session is idle and has no pending requests: Waiting, Dozing, Thinking, Writing a reply, Tool call, Approval, Question and Plan review. If the real session starts running or needs you during a demonstration, the cat switches back immediately.
- Other moves can be demonstrated while a session is running, but real pending requests always take priority and interrupt the demonstration. With reduced motion or no open session, the button shows a hint that the cat is not visible.

## Play

### Mouse play

- **Cursor hunt**: move the pointer to the outer edge of the composer near the cat (within roughly 108 pixels for Easygoing), or stop in front of it and wait for the cat to come over. Orange rings around the pointer show that it has noticed you. It lowers its body and follows all four edges and corners, turning when needed. Stop the pointer and it brings back a small arrow wearing a crown.
- **Feather from a distance**: when the cat is further away, quickly move the pointer left and right twice in the band about 32–92 pixels above the top edge. The feather follows the pointer and the cat runs along the border to it.
- **Fish rescue**: when a UFO projects a beam, move the pointer over the UFO. A small alien descends by parachute and the cat takes the fish.
- Moving the pointer, pressing, dragging, leaving the window or starting to type aborts a chase. The cat does not start a hunt while DSH is processing a session. Moving directly onto the cat still lets you pet it.

### Petting

- Hovering over the cat makes it stop, squint and show hearts. A click makes it hop outward along the border.
- Five pets within six seconds trigger a belly roll (three for Affectionate, seven for Aloof). Each entry counts once, and a click immediately after has a 0.2-second debounce.
- After three minutes without mouse or keyboard activity, an idle cat curls up in place with its face on its tail. Moving the pointer makes it stretch and wake up. Typing or pending requests wake it immediately.
- Cats also nap lying down or curl up for about ten seconds at random. Sleepy cats, or cats with Quiet nights enabled at night, also curl up while resting.
- With reduced motion, the cat rests still and play is disabled. Animations pause when the page is hidden or the composer leaves the viewport.

## Random events

| Category | Approximate interval at Regular | Moves |
| --- | --- | --- |
| Small gestures | About 2–6 seconds | Blinking, ear flicks and tail swishes |
| Everyday | 38–78 seconds | Kneading, washing, nap, curled nap, stretch, yawn, daydream, purr, loaf, zoomies, tail chase, pom-pom kick |
| Little plays | 2–5 minutes | Butterfly, yarn ball, fish snack, sudden brake, bubble, falling leaf, dream, UFO, bug, box portal, mirror cat, cucumber scare, tangled, nose butterfly, shark nightmare |
| Rare surprises | 20–60 minutes | Mouse, puffed up, flower, cardboard box, paw prints, nightcap |

These are visible-activity times at Regular frequency. The first everyday move arrives after about 15–32 seconds, and the first little play after about 55–100 seconds. Rare doubles the scheduling interval and Frequent shortens it to about 55%. A move only starts at a suitable border position and when the cat is free, and avoids the last three random moves. The nightcap only appears between 21:00 and 06:00 local time. With random events off, the cat still blinks, breathes and rests.

## Session reactions

| DSH state | Cat reaction |
| --- | --- |
| Typing, sending | Lies down in place while you type, with a keyboard bubble above its head. The bubble disappears about four seconds after typing stops; sending makes it run after the paper plane. |
| Thinking, writing a reply | Fishes with a star as bait while thinking. While writing, a pencil connects stars into a fish and the fish comes alive. |
| Tool call | Puts on a hard hat while a minecart fills with gems. It normally pulls a short distance; with Stay put the cart stays beside it. |
| Approval, question or plan review | Stops patrolling and shows a padlock, question bubble or checklist. Handle these in DSH's own controls. |
| Waiting for a response | Looks around and dozes off after more than 50 seconds. Thinking, writing, tool calls and waiting for you do not count toward this time. |
| Done | Jumps, swallows a goldfish and bursts into stars. It only reacts when it has seen the current turn run and receives an explicit `completed` outcome. |
| Stop, interruption, blocked or output limit | Tucks its paws and briefly shows a pause sign. |
| Request or run error | Droops its ears and shows sweat drops. |

Approval, question and plan-review cues have the highest priority. Done, error and stop can interrupt petting, belly rolls and random moves. A result is kept for at most four seconds if it overlaps pending requests, then dropped when it times out or a new turn begins.

No new random move starts for 15 seconds after a turn finishes. With the default Short strolls, after a task lasting at least eight seconds the cat rests once the result animation ends, so the reply is easier to read. It follows only its own session and never replays a past celebration after switching sessions.

## Data and privacy

Composer cat only runs in the DSH browser or desktop renderer. Preferences are kept in client localStorage and sync between windows with the same origin; when storage is unavailable, they apply only to the current window.

It does not read drafts, conversation text or tool parameters, makes no network requests, and never authorizes or submits anything for you. It does not block clicks and the decoration layer takes no layout space. A very narrow sidebar may clip part of the artwork.

Tested on DSH 0.4.0-rc.1 Desktop (Windows).
