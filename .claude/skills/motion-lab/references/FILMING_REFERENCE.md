# Filming reference — "act it out" (for the owner; 5 minutes per beat)

Why: a real person's timing is the fastest way to stop motion looking stiff. You act the beat on your phone; the tool reads
your body and moves the character the same way (the character keeps its own look; only the movement is copied).

## Set-up (once)
- Phone on a shelf or stack of books at **chest height**, **3–4 m away**, landscape or portrait — your **whole body** in frame
  with a little space above the head and below the feet.
- **Plain wall** behind you, good light from the front or side (a window), no one else in the picture.
- Camera at 30 fps (60 is fine). Wear clothes that show your arms and legs (no long coat hiding the elbows).
- Face the camera for a front-facing shot; stand turned 3/4 if the character is seen 3/4 in that shot.

## Acting it
1. Play the voice-over line out loud from another device (or read it in your head) and act ON the words — the key move lands
   on the stressed word, like in the video.
2. Do it **3–5 times** with a 2-second pause between takes; vary it a little (one calmer, one bigger). Claude picks the best.
3. Hold still for a second at the start and end of each take (the tool needs the rest pose).
4. Act the EMOTION with the body, not only the hands: a reach starts with the eyes and chest, a kneel with a breath and a step.
5. Holy figures (Christ, saints): slow, dignified, no fidgeting — the tool also softens them automatically.

## Good beats to film
reach out and lift someone by the hand/wrist · kneel and rise · bow the head in prayer · turn your head to someone on a
name · point to something and look back at the camera · embrace · step back in shock · lift something heavy from the floor ·
hand an object to someone · throw · write at a table (sit, film from the front) · swing a censer (any weight on a string).

## Sending it
Upload the clip in the chat and say which beat/line it is for ("Christ lifting the man at the gate, take 3 is best").
Claude runs `tools/ref_motion.py`, shows you the tracking sheet, and builds the shot from it.

## What it cannot do
Fingers (only the hand position), faces (expressions stay on the face rig), two people touching (film each person
separately), very fast spins. Not a full 3D motion-capture suit — it is reference, used the way studios use it.
