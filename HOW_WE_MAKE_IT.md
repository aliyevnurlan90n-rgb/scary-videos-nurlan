# How we make "Pick or Die" videos

Give this file to Claude together with this repository. It explains the whole method and the plan for Part 4.

## 1. The format
- Vertical YouTube Short, 38-46 seconds, scary fictional story told to "you".
- Viewers comment A or B. The next part shows what happens for each choice, then ends on a new choice.
- Order: hook (0-3 s) > choice A and how it ends > "Let's go back." > choice B > new twist > new A or B > subscribe bar over the last seconds.
- Characters: smooth 3D dolls with big round heads, ink-style faces and striped pyjamas. You = black hair, blue. Brother = orange hair, green. The brothers and the fake brother must look identical. Monster = black, white glowing eyes, sharp white teeth.
- Never: realistic zombies, a flat look, or an obvious clue (such as one red arm).

## 2. Tools
| Job | Tool |
|---|---|
| 3D scenes, dolls, movement, light | Blender as a Python module (`bpy`), Cycles renderer. Everything is code, nothing is animated by hand |
| 3D furniture and wall textures | ready-made models and textures in `real/assets` |
| Captions, numbers, A/B labels, subscribe bar | TypeScript drawings rendered to transparent pictures (`src/p21o.ts`, `render21o.mjs`) |
| Finishing (tone, monster melt, rewind, captions) | Python, numpy, Pillow (`doll/v3/finish3.py`) |
| Final video file | ffmpeg |
| Narrator | ElevenLabs, voice "Max - Warm, Captivating Narrator", model v4 |
| Brother / monster whisper | made separately from the narrator, saved in `voice/` |
| Speech check and word timing | automatic speech recognition |

**Skills:** at the start we looked at two animation skills, `claude-animated-shorts` (github.com/mromidev/claude-animated-shorts) and `cartoon-3d-short`. The present 3D look is NOT made by a skill. It is our own code in `doll/v3/`, so this repository is what you need.

## 3. Steps
1. **Script.** Short sentences, one idea each. Agree on it before any 3D work.
2. **Voice.** Paste the script in ElevenLabs. Few tags only: `[whispers]`, `[serious]`, `[nervous]`, `[urgent]`. Best to record BEFORE animating, so movement matches the voice.
3. **Timing.** Find the start of every word (`voice/p20.py`), saved in `src/timing*.json`. Every movement is tied to a word.
4. **Scenes.** Write rooms, poses and cameras in `doll/v3/p3.py` (copy it to `p4.py`).
5. **Cheap test.** Render small, look at still pictures of every scene, fix mistakes now.
6. **Automatic checks.** `hit.py` (bodies passing through doors), `heads.py` (heads touching), `jump.py` (sudden light changes).
7. **Final render.** 1080x1920, 24 pictures per second, 2 samples plus denoise, no motion blur except running. About 1,100 pictures, 1.5-2 hours on 4 processor cores.
8. **Sound mix**, then **finishing** to 1440x2560.
9. **Check** (`doll/checks.sh`): length, loudness, black or frozen pictures, every word heard.
10. **Thumbnail, title, description, pinned comment.**

New voice on finished pictures: `doll/v3/voice21.sh voice.mp3 1.10` fits each sentence, with no new render.

## 4. Music and sound
**No downloaded music or sound effects.** The mix is generated with Python (`audio/dsp.py`, `instruments.py`, `sfx_gen.py`, `make_mix21.py`), so no music track has been licensed or borrowed.
- **Music:** one low dark drone that comes and goes, a few music box notes, almost silence before a scare.
- **Effects:** heartbeat, breathing, door creaks, slams, lock clicks, deep booms, one tick per finger.
- **Levels:** voice about -15.5 LUFS, music about -25 LUFS (well under the voice), whole video -14.3 LUFS.
- **Rules:** go quiet just before a scare, then hit hard. Never cover an important word with an effect.

## 5. Picture rules (learned from mistakes)
- Soft, steady light. No flicker, moving shadows, dark wall stains or animated grain.
- No blur on hands or faces.
- When a door closes, nobody may show through it. Check between the slats too.
- Elbows, sleeves and collars stay joined to the body. Look at every fast movement picture by picture.
- Captions: big, 1-4 words, scary word in red. Nothing may cover a mouth.
- Thumbnail: one face, one scary thing, 3-5 big words, readable when tiny.

## 6. The hook
**What we saw:** the versions we measured had about 47-52% "stayed to watch". Goal: 80% (a goal, not a promise).
**Good (Part 2):** "Two brothers. But only one of them is human. A, or B?" It asks a question, and you can play at once.
**Bad (first Part 3):** counting fingers one to six. Slow, and people swipe before the scare.

Rules:
1. Something is wrong in the FIRST picture, with no fade-in.
2. The viewer can choose within 3 seconds.
3. First scare or change before second 2.
4. No greeting, no "last time", no slow set-up. It must make sense without the earlier parts.
5. Make 3 hooks, compare them, and only then render the rest.

## 7. Plan for Part 4
**Where we are:** you are locked in the bathroom with your brother. You have SIX fingers. Your reflection turned round by itself and grinned. A = show him, B = hide it.

**Hook picture:** you and your reflection side by side, same face, split like Part 2. At "human" one of them smiles with sharp teeth, for a blink.

**Draft script (about 40 seconds):**

    Two of you. But only one of you is human.
    A, or B?
    Last night, you grew a sixth finger.
    If you showed your brother, he stops shaking.
    [whispers] He backs away. And he opens the door.
    But it was waiting right outside.
    Let's go back.
    If you hid your hand, he smiles.
    [whispers] Good, he says. I hide mine too.
    [nervous] Then you hear knocking. Not from the door.
    From the mirror.
    Your reflection holds up its hand.
    [whispers] Five fingers.
    [serious] The real you is trapped in there.
    And it is pointing behind you.
    Do you break the mirror? Or do you open the door?
    A, or B? Only one of them lets you out.

**Why it works:** instant question, a scare for each choice, and a twist nobody expects: maybe YOU are the fake one.

**Do better than Part 3:**
- Record the voice first, then animate to it.
- Cut or change the picture about every 2 seconds.
- More body movement: lean, step back, flinch, look around. Nobody stands still.
- Three scares: hook smile, thing at the door, knocking mirror. Silence before each.
- Last picture connects to the first, so the video loops.
- Approve a 5-second hook before the full render. This saves the most time and usage.

**Title:** `One of you is NOT human... 😨 Part 4`
**Thumbnail:** you and the grinning reflection, "WHICH ONE IS YOU?"
**Pinned comment:** `A = break the mirror 🪞  B = open the door 🚪  Only one lets you out.`

## 8. Message to paste to Claude

    Read HOW_WE_MAKE_IT.md in this repository and follow it. Make Part 4.
    First make only the 5-second hook and show me. Wait for my OK.
    Then ask me for the ElevenLabs voice, and make the rest.
    Keep answers short and don't waste usage.
