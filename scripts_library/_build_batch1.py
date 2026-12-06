# Builds the Batch 1 script files (001-010) from structured data so every file has the same sections.
# Run: python3 scripts_library/_build_batch1.py   (re-run after editing a story below)
import pathlib
OUT = pathlib.Path(__file__).parent
T = ['0:00','0:03','0:06','0:09','0:12','0:15','0:18','0:21','0:24','0:27','0:30','0:33','0:36']

def build(s):
    L = [f"# {s['num']} — {s['name']}", "",
         f"**Channel:** Stickman videos · **Style:** Calm Voice, Loud Picture (`original-shorts-storyteller`) · "
         f"**Category:** {s['cat']} · **Length:** 35–45 s · **Status:** script ready, not yet animated", "",
         f"**The Clock:** {s['clock']}  ", f"**Colour arc:** {s['colour']}", "",
         "## 1. Title & Hook Options", ""]
    for i, t in enumerate(s['titles'], 1):
        L.append(f"{i}. **{t}**")
    L += ["", f"**Opening on-screen text (frame 1):** `{s['open']}`  ",
          f"**Thumbnail text (max 3 words):** `{s['thumb']}`  ",
          f"**Frame-1 picture:** {s['frame1']}", "",
          "## 2. True Historical/Scientific Fact Check", ""]
    L += [f"- {f}" for f in s['facts']]
    L += ["", "**Sources checked:** " + " · ".join(f"[{n}]({u})" for n, u in s['sources']), ""]
    if s.get('caution'):
        L += [f"**Handled with care:** {s['caution']}", ""]
    L += ["## 3. Time-Coded Script & Animation Blueprint", ""]
    words = 0
    for t, b in zip(T, s['beats']):
        nar, vis, txt, sfx = b
        words += len(nar.replace('—', ' ').split())
        end = '0:39' if t == '0:36' else None
        L += [f"### {t}–{end or T[T.index(t)+1]}",
              f"- `[Narration]` {nar}", f"- `[Visual & Camera Action]` {vis}",
              f"- `[On-Screen Kinetic Text]` {txt}", f"- `[SFX / Music Cue]` {sfx}", ""]
    secs = round(words / 3.2)
    L += [f"*Narration: {words} words ≈ {secs} s at this channel's pace (about 3.2 words a second). The 3-second blocks are the "
          "plan; exact cut times come from the real voice recording. The video cuts 0.3–0.5 s after the last word, with the "
          "camera still moving.*", "",
          "## 4. Engagement Trigger", "",
          f"- **Loop ending:** {s['loop']}", f"- **Pinned comment (the Fork):** {s['fork']}",
          "- **Never:** no \"like and subscribe\", no recap, no fade-out.", ""]
    (OUT / f"{s['num']}_{s['slug']}.md").write_text("\n".join(L))
    return words, round(words/3.2)

S = []

S.append(dict(num='001', slug='wrong_resistor', name='The Wrong Resistor', cat='1 · Bizarre Inventions & Brilliant Mistakes',
 clock='SAVINGS — a dollar counter that starts at $2,000 when he quits his job and drains to almost nothing.',
 colour='workshop cream + teal → grey doubt in the barn → one clean red (a beating heart) at the turn.',
 titles=['He Grabbed the Wrong Part. It Started Beating.', 'The $2,000 Mistake Inside a Million Chests', 'One Wrong Resistor'],
 open='WRONG PART.', thumb='WRONG PART', frame1='A stick hand pushing a tiny striped part into a circuit; the screen behind it suddenly draws a heartbeat.',
 facts=['**Who/when/where:** Wilson Greatbatch, an electrical engineer in Buffalo, New York, 1956. He was building an oscillator to record heart sounds and fitted a 1-megaohm resistor instead of a 10,000-ohm one. The circuit pulsed, paused, and pulsed again, like a heartbeat. (One source, Lemelson-MIT, says the wrong part was a transistor; most say resistor. The narration just says "the wrong part" in line 1.)',
        '**The barn:** In 1958 he left his job and, with about $2,000 in savings, hand-built roughly 50 pacemakers in a barn workshop in Clarence, New York. Surgeon William Chardack tested them in animals first.',
        '**First patients:** The first human implants were in 1960 in Buffalo (sources disagree on April or June, so the script only says "1960"). The "about a million a year" figure is a widely repeated worldwide estimate, so the narration says "about".'],
 sources=[('Heart Rhythm Society', 'https://hrsonline.org/40th-Anniversary/Wilson-Greatbatch'), ('WBFO Heritage Moments', 'https://www.wbfo.org/heritage-moments/2016-03-28/heritage-moments-a-clarence-engineer-and-the-invention-that-saved-millions-of-lives'), ('Lemelson-MIT', 'https://lemelson.mit.edu/resources/wilson-greatbatch'), ('University at Buffalo', 'https://medicine.buffalo.edu/research/research_highlights.host.html/content/shared/smbs/research_highlights/pacemaker.detail.html')],
 beats=[
  ('An engineer grabs the wrong part. His circuit is ruined.', 'ECU: stick hand plugs a striped resistor into a breadboard. SMASH zoom to the scope: flat line → blip. FREEZE on his `shocked` face lit green.', '`WRONG PART.` slams in', 'Cold open: electric snap, one soft blip. No music yet.'),
  ('Buffalo, 1956. Wilson Greatbatch is building a machine to record heartbeats.', 'WHIP back to a wide workshop: Greatbatch (bow tie, lab coat) humming, soldering. A wall poster of a heart. DRIFT in.', 'LABEL `BUFFALO · 1956` · name tag `WILSON`', 'WHOOSH on the whip. Light plucked-string bed starts. Solder hiss.'),
  ('He needs a small resistor. He pulls out one a hundred times too strong.', 'Insert: a drawer of identical striped parts. His mitten hovers… picks the wrong one. SPLIT: `10,000` vs `1,000,000` side by side.', 'STAMP `DECISION 1` · numbers `10,000 Ω` ✕ `1,000,000 Ω`', 'THUD on the stamp. Tiny "ding" on the wrong pick.'),
  ('It does not record anything. It pulses. Waits. Pulses.', 'CU of the scope: blip… gap… blip. His head bobs in time without him noticing. Lamp on the bench flickers with each blip.', '`pulse` … `wait` … `pulse` (one word per blip)', 'A dry beep on each pulse, exactly one second apart. Music drops to almost nothing.'),
  ('He knows that rhythm. That is a heartbeat.', 'Slow push on his face: `curious` → `shocked`. BLUEPRINT overlay draws a heart next to the scope; both blink together.', '`= HEARTBEAT`', 'Beep becomes a soft heartbeat thump. RISER (small) into the next cut.'),
  ('Back then, pacemakers are big boxes that plug into the wall.', 'DROP to a hospital: a patient wired to a fridge-sized box with a cord running to a wall socket. A nurse trips over the cord; everyone freezes.', 'LABEL `1950s PACEMAKER` with an arrow to the plug', 'Clunky machine hum. Cord "twang". STING.'),
  ('So he quits his job.', 'Greatbatch drops his lab coat on a desk and walks out past a `shocked` boss. SMASH on the door closing.', 'STAMP `DECISION 2` · CLOCK appears `$2,000`', 'THUD. Door slam. TICK starts (slow).'),
  ('He has two thousand dollars, and a barn.', 'CRANE up to reveal a small wooden barn in a field, one window lit. Inside: him at a bench, a cow looking over his shoulder.', 'LABEL `CLARENCE, NEW YORK` · CLOCK `$1,400`', 'Crickets, a cow. TICK.'),
  ('Two years. About fifty pacemakers. Every one by hand.', 'Time-lapse: seasons flip in the window (snow/sun), a row of little discs grows on the shelf, his beard-stubble grows. Colours go grey.', 'Counter `1 … 12 … 50` · CLOCK `$90`', 'TICK speeds up. Soft hammer taps in rhythm.'),
  ('1960. A surgeon puts one inside a human chest.', 'Operating room, low angle: surgeon holds up a small disc under a hard white light. Greatbatch `worried` behind the glass.', 'RECEIPT `1960 · Buffalo · first patients` · LABEL `DR. CHARDACK`', 'PAPER on the receipt. RISER builds, music thins out.'),
  ('It works.', 'Monitor: flat… flat… then a strong blip. Near-monochrome frame; only the blip is red. Hold. Then Greatbatch slides down the glass in relief.', '(nothing for 0.5 s) then `IT WORKS.`', 'SILENCE DROP 0.5 s → one heartbeat thump → warm music returns.'),
  ('Today, about a million are implanted every year.', 'MAP DIVE out: the one red dot on the monitor becomes thousands of red dots pulsing across a world map.', 'Counter races to `≈ 1,000,000 / YEAR`', 'Heartbeats multiply into a soft rhythm. WHOOSH on the dive.'),
  ('All of it from one small part, and an engineer who grabs the wrong—', 'WHIP back into the first workshop, same ECU: the hand reaching for the drawer, about to pick. Camera still pushing in.', '`ONE PART.`', 'WHOOSH. Music cuts mid-phrase on the last frame.')],
 loop='The last line is cut off at "…an engineer who grabs the wrong—" and frame 1 finishes it ("An engineer grabs the wrong part."). The last picture is the same close-up of the hand and the drawer.',
 fork='"Decision 2: he quit a steady job with $2,000 and a barn to chase a circuit he built by mistake. Would you have quit, or kept the day job?"'))

S.append(dict(num='002', slug='log_cannon', name='The Log Cannon', cat='2 · Audacious War Strategies & Deceptions',
 clock='CANNONS — a counter stuck at 0 for the whole video. It never changes. That is the joke.',
 colour='cold winter blue-grey → smoky doubt inside the barn → a warm sunrise gold when the bluff works.',
 titles=['100 Soldiers Surrendered to a Tree', 'The Cannon That Was a Log', 'He Had Zero Cannons. He Won Anyway.'],
 open='SURRENDERING… TO A LOG', thumb='IT\'S A LOG', frame1='A line of soldiers with their hands up, facing a "cannon" that is clearly a tree trunk on two sticks.',
 facts=['**Who/when/where:** Lieutenant Colonel William Washington (a cousin of George Washington) and his cavalry, at Rugeley\'s Mill near Camden, South Carolina, in early December 1780 (most sources say December 4; a few argue for a few days earlier, so the script says "December 1780").',
        '**The trick:** Loyalist Colonel Henry Rugeley and just over 100 men (sources give 104 to 114) were inside a fortified log barn. Washington had no artillery, so his men shaped a pine log to look like a cannon, set it up in view, and demanded surrender. Rugeley gave up his whole force without a shot.',
        '**Aftermath:** British General Cornwallis reportedly wrote to Tarleton that Rugeley would not be made a brigadier. The script says "reportedly".'],
 sources=[('American Battlefield Trust', 'https://www.battlefields.org/learn/revolutionary-war/battles/rugeleys-mill'), ('Battlefield Trust: Henry Rugeley', 'https://www.battlefields.org/learn/biographies/henry-rugeley'), ('History.com', 'https://www.history.com/this-day-in-history/december-4/washingtons-cousin-tricks-loyalists'), ('Revolutionary War Journal', 'https://revolutionarywarjournal.com/rugeleys-mill-the-quaker-cannon/')],
 beats=[
  ('Over a hundred soldiers are surrendering to a log.', 'Low angle: a row of red-coated stick soldiers, hands up, `scared`. SMASH zoom past them to the "cannon": bark, a twig, a bird sitting on it. FREEZE.', '`SURRENDERING… TO A LOG`', 'Cold open: wind, one musket clattering to the ground, a bird chirp.'),
  ('South Carolina, December 1780. One hour earlier.', 'WHIP back. MAP DIVE onto a pin, then a wide wintry field: a fortified log barn, smoke from the chimney, bare trees.', 'LABEL `SOUTH CAROLINA · 1780` · `1 HOUR EARLIER`', 'WHOOSH. Snare-drum march bed starts, quiet.'),
  ('Colonel William Washington finds the enemy locked inside a fortified barn.', 'Washington (big hat, blue coat) on a horse, peeking over a hedge. SPLIT: outside, his riders; inside, soldiers playing cards.', 'Name tag `COL. WASHINGTON` · label `100+ INSIDE`', 'Horse snort. Muffled laughter from the barn.'),
  ('He has cavalry. Cavalry cannot charge a barn.', 'A horse trots up to the thick barn wall, sniffs it, looks back at the camera. Washington facepalms.', '`HORSE vs WALL` ✕', 'Hoof clops, a hollow "knock" on wood. STING.'),
  ('He needs a cannon. He has zero cannons.', 'Washington pats his pockets, looks in a saddlebag, looks under his hat. BLUEPRINT of a cannon appears with a big empty outline.', 'CLOCK appears: `CANNONS: 0`', 'TICK (dry, slow). Pocket-patting foley.'),
  ('So his men cut down a pine tree.', 'Soldier with an axe; a tall pine falls toward the camera. SHAKE on impact. Washington `smug`, hand on chin.', 'STAMP `DECISION 1`', 'Axe chops, timber creak, THUD (tree and stamp together).'),
  ('They trim it. Prop it up. Aim it at the barn.', 'Fast three-shot montage: branches fly off, two forked sticks go under, soldiers drag it into view. One paints the end black, badly.', '`TRIM.` `PROP.` `AIM.` (one per cut) · CLOCK still `CANNONS: 0`', 'Three quick wood sounds on the three cuts. Drum picks up.'),
  ('Then he sends a message. Surrender, or be blown to pieces.', 'A rider with a white flag gallops to the barn door and hands in a note. SMASH on the note. Washington behind him keeping a very straight face.', 'STAMP `DECISION 2` · note text `SURRENDER.`', 'THUD. Gallop. RISER begins.'),
  ('Inside, Colonel Rugeley takes one look at the cannon.', 'POV through a gap in the barn wall: far away, blurry, the log really does look like a cannon. Rugeley `worried`, sweat drop, soldiers crowding behind him.', 'Name tag `COL. RUGELEY` · `…IS THAT A CANNON?`', 'RISER peaks. Heartbeat. Colours drain toward grey.'),
  ('He surrenders. Everyone. Without a single shot.', 'Hold on the barn door, near-monochrome… it creaks open. A white cloth on a stick comes out first. Then the whole garrison files out.', '(nothing) then `0 SHOTS FIRED`', 'SILENCE DROP 0.6 s → one door creak → muskets dropping in a pile.'),
  ('His general is, reportedly, not impressed. Rugeley will not be getting promoted.', 'CUT to a British general reading a letter, eye twitching, quill snapping in his fist. Behind him a "PROMOTIONS" list; a name gets crossed out.', 'RECEIPT `1780 · Cornwallis, letter` · `PROMOTION` ✕', 'PAPER. Quill snap. STING.'),
  ('Total cost of the victory: one tree.', 'CRANE up over the field at sunrise: prisoners marching off, the log "cannon" alone in the middle, the bird back on it. Warm gold light.', 'Receipt-style tally `COST: 1 TREE` · CLOCK `CANNONS: 0`', 'Drum bed turns bright. Bird chirp.'),
  ('Which is how, in the winter of 1780, over a hundred soldiers—', 'DROP back down to the low angle of frame 1: hands going up, camera pushing toward the log.', '`100+`', 'WHOOSH. Music cuts on the last frame.')],
 loop='The last line ends on "…over a hundred soldiers—" and frame 1 completes it ("…are surrendering to a log."). Same low angle, same bird.',
 fork='"You are inside the barn. From that far away it looks like a cannon. Do you call the bluff, or surrender like Rugeley?"'))

S.append(dict(num='003', slug='the_lake_that_drained', name='The Lake That Went Down a Hole', cat='3 · Catastrophic Accidents & Near-Misses',
 clock='LAKE DEPTH — a gauge that reads 10 ft, drops to 0, then (last beat) shoots past the bottom of the scale to 200 ft.',
 colour='sunny bayou green + cream → muddy brown as it drains → dark navy whirlpool → clear morning blue at the end.',
 titles=['A 14-Inch Hole Swallowed a Whole Lake', 'The Day a Lake Went Down the Drain', 'The Drill Hit the Wrong Spot. The Lake Left.'],
 open='THE LAKE IS LEAVING.', thumb='LAKE: GONE', frame1='A whirlpool in a lake with a barge tipping into it, and a stick man on the bank holding a fishing rod, staring.',
 facts=['**What/when/where:** Lake Peigneur, Louisiana, 20 November 1980. A Texaco-contracted rig drilling in the shallow lake (about 10 feet deep) punctured the Diamond Crystal salt mine below. The drill had jammed at about 1,230 feet.',
        '**What it swallowed:** The whirlpool took the drilling platform, eleven barges, a tugboat, trees and about 65 acres of land, and the Delcambre Canal ran backward from the Gulf. About 50 miners and the 7 rig workers all got out; nobody was killed or injured.',
        '**After:** The exact cause was never officially pinned down (each side blamed the other), and Texaco and its contractor paid about $45 million in settlements. The refilled lake is salty and up to about 200 feet deep, the deepest in Louisiana.'],
 sources=[('Wikipedia: Lake Peigneur', 'https://en.wikipedia.org/wiki/Lake_Peigneur'), ('64 Parishes (Louisiana encyclopedia)', 'https://64parishes.org/entry/lake-peigneur-drilling-accident'), ('UPI, 21 Nov 1980', 'https://www.upi.com/Archives/1980/11/21/Salt-company-sues-over-drained-lake-ruined-saltmine/2980343630800/'), ('Damn Interesting', 'https://www.damninteresting.com/lake-peigneur-the-swirling-vortex-of-doom/')],
 beats=[
  ('A lake is going down a hole. It is taking the boats with it.', 'High angle: a giant whirlpool, a barge tilting on the rim. SMASH zoom to a fisherman on the bank, rod in hand, `shocked`. FREEZE.', '`THE LAKE IS LEAVING.`', 'Cold open: a huge bathtub-drain gurgle, creaking steel.'),
  ('Louisiana, 1980. That morning, it is a calm lake. Ten feet deep.', 'WHIP back to sunrise: flat water, a heron, the same fisherman happily casting. MAP DIVE in from a US map first.', 'LABEL `LOUISIANA · 1980` · CLOCK appears `DEPTH: 10 ft`', 'WHOOSH. Lazy slide-guitar bed, frogs.'),
  ('An oil company is drilling in the middle of it.', 'A drilling rig on a platform, workers in hard hats, the drill spinning down. DRIFT toward the drill.', 'LABEL `OIL RIG` with an arrow', 'Steady drill grind. TICK starts.'),
  ('Under it: a salt mine. About fifty men at work.', 'DROP straight down through the lake bed: cutaway view, white tunnels, tiny miners with lamps, a little truck.', 'BLUEPRINT cross-section: `LAKE` / `SALT MINE` · `50 MINERS`', 'WHOOSH down. Sound goes muffled and echoey. Drip.'),
  ('The drill goes down in the wrong place.', 'Cutaway: the drill line creeping down toward a tunnel roof. SPLIT at the bottom: two men in suits pointing at each other.', 'STAMP `DECISION 1` · dotted line `PLANNED` vs `ACTUAL`', 'THUD. Drill pitch rising. RISER starts under it.'),
  ('At twelve hundred feet, it jams. The rig starts to lean.', 'On the platform: the pipe shudders, coffee cup slides across a table, the horizon tilts (dutch angle 8°). Workers look at each other.', 'Depth counter `1,230 ft` · `STUCK`', 'Metal groan, a loud "clunk", cup rattling.'),
  ('The crew leaves. Quickly.', 'Seven hard hats sprint down a gangway and pile into a boat, legs spinning before they move. Rig sinks behind them like a candle.', 'STAMP `DECISION 2` · grade `EXCELLENT.`', 'THUD. Cartoon scramble, outboard motor. STING.'),
  ('Below, a worker spots water. Everyone gets out.', 'Cutaway: a jet of water bursting into a tunnel; a miner hits a big alarm button; lamps streaming toward a lift cage that rises.', 'Counter `OUT: 50 / 50` ✓', 'Alarm bell, rushing water, lift rattle. RISER keeps climbing.'),
  ('Up top, the hole becomes a whirlpool.', 'CRANE up from the mine through the hole to a top-down view: the spiral forming, widening. Colours go dark navy.', 'CLOCK plunges `10 … 6 … 2 ft`', 'Deep roar builds. TICK racing.'),
  ('It eats the rig. Eleven barges. A tugboat. Sixty-five acres of land.', 'Four fast cuts, one per item, each sliding into the spiral; on "land" a tree and a garden shed go in. The fisherman\'s float gets yanked.', 'Tally stamps in one by one: `RIG` `11 BARGES` `TUGBOAT` `65 ACRES` · RECEIPT `1980 · news wire`', 'A gulp on each item. PAPER.'),
  ('Then the canal to the sea starts flowing backward.', 'MAP view: an arrow on the canal flips direction; a shrimp boat is dragged backward past a confused pelican.', 'Arrow flips · `BACKWARD` · CLOCK `0 ft`', 'Reverse-tape whoosh. RISER peaks and stops dead.'),
  ('Nobody dies. Not one person.', 'Near-monochrome wide of the empty mud bed, boats lying on their sides. Hold. Then all 57 stick people on the bank, counting each other.', '(nothing) then `57 OUT OF 57`', 'SILENCE DROP 0.6 s → a single frog → relieved soft chord.'),
  ('The lake comes back. Salty. Two hundred feet deep. All from a fourteen-inch hole, when a lake—', 'Water rushes back blue; the gauge needle smashes through the bottom of its scale. Fisherman pulls up a sea fish, stares. Camera pushes into the water toward the whirlpool spot.', 'CLOCK breaks: `DEPTH: 200 ft` · `14-INCH HOLE`', 'Gauge "boing", waves. Music cuts mid-bar.')],
 loop='The final words "…when a lake—" run straight into frame 1 ("A lake is going down a hole."). The camera ends pushing toward the same spot where the whirlpool opens.',
 fork='"The oil company and the salt mine blamed each other for years. Who should have paid: the people drilling, or the people who dug a mine under a lake?"'))

S.append(dict(num='004', slug='twelve_minutes_of_air', name='Twelve Minutes of Air', cat='4 · Deep Sea & Maritime Mysteries',
 clock='AIR LEFT — an oxygen gauge in hours that runs from about 72 h down to 12 minutes.',
 colour='bright sea-surface blue → deep green-black inside the sub, one small yellow lamp → daylight white at the hatch.',
 titles=['Trapped 1,575 Feet Down With 3 Days of Air', '12 Minutes of Oxygen Left', 'The Deepest Rescue Ever Started With a Loose Rope'],
 open='1,575 FEET DOWN.', thumb='12 MINUTES LEFT', frame1='A tiny round sub nose-up on a black seabed, two faces at the porthole, an air gauge in the corner.',
 facts=['**Who/when/where:** Roger Chapman (28) and Roger Mallinson (35) in the mini-submarine Pisces III, about 150 miles off Cork, Ireland, 29 August to 1 September 1973. They had been working on a transatlantic telephone cable.',
        '**What happened:** At the surface a towline fouled the hatch of the rear machinery sphere, it flooded, and the sub sank to 1,575 feet (480 m). The men lay still and barely spoke to save oxygen while ships and vehicles from Britain, Canada and the United States worked above them; early attempts failed before the US Navy robot CURV-III attached a line.',
        '**Numbers:** They were brought up after about 76 hours (some reports say 84) with about 12 minutes of oxygen left. It is still listed as the deepest successful submarine rescue.'],
 sources=[('NPR', 'https://www.npr.org/2023/06/20/1183249112/missing-titanic-submarine-rescue-pisces-iii'), ('RTÉ Archives', 'https://www.rte.ie/archives/2018/0820/986337-submarine-rescue-off-cork-coast'), ('The War Zone', 'https://www.twz.com/recalling-the-deepest-ever-submarine-rescue-after-after-the-loss-of-the-titan'), ('Global News', 'https://globalnews.ca/news/9784477/sub-rescue-mission-survivor-titanicsearch')],
 caution='Both men survived. The comedy is only about the rope and the waiting, never about being trapped.',
 beats=[
  ('Two men are stuck on the seabed. One thousand five hundred feet down.', 'Black water. A small yellow sub standing on its tail in the mud. SMASH zoom to the porthole: two `worried` faces. FREEZE.', '`1,575 FEET DOWN.`', 'Cold open: deep underwater drone, one metallic "tonk".'),
  ('Off Ireland, 1973. Ten minutes earlier, the shift is over.', 'WHIP up to the sunny surface: the sub bobbing beside a ship, crane hook swinging, a crewman waving. MAP DIVE from the Atlantic first.', 'LABEL `OFF IRELAND · 1973` · `10 MIN EARLIER`', 'WHOOSH. Gulls, waves, easy sea-shanty pluck.'),
  ('Roger and Roger are waiting to be lifted out.', 'Inside the tiny sphere: two men shoulder to shoulder, relaxed, one yawning, one checking his watch.', 'Name tags `ROGER` `ALSO ROGER`', 'Radio chatter murmur, creaks.'),
  ('Then a tow rope snags a hatch on the back. And pulls it off.', 'Exterior: a rope loops around a round hatch on the rear ball… tightens… POP. SMASH on the hatch spinning away.', 'Arrow `HATCH` → `GONE` · STAMP `BAD LUCK 1`', 'Rope creak, pop, THUD.'),
  ('The back floods. The sub drops, tail first.', 'Side view: the sub tips upright and falls through the frame; the camera DROPS with it past fish, then darkness. Inside: everything loose flies upward.', 'Depth counter racing `100 … 800 … 1,575 ft`', 'Rushing water, falling whistle, RISER.'),
  ('It hits the bottom. Both men are fine. That is the good news.', 'SHAKE. Mud cloud. Inside: two men upside down in a heap, tools raining on them. One gives a slow thumbs-up.', '`GOOD NEWS:` ✓ `ALIVE`', 'Heavy thump, tin clatter, STING.'),
  ('The bad news. They have about three days of air.', 'One yellow lamp. CU of a real-looking dial. Both look at it, then at each other.', 'CLOCK appears `AIR: 72 h` · `BAD NEWS:`', 'TICK starts. Music gone, only a low hum.'),
  ('So they decide to do almost nothing. No talking. No moving.', 'They lie curled on opposite sides, eyes open. A drop of condensation falls. Time-lapse: the lamp dims, breath fogs.', 'STAMP `DECISION 1` (silently, no thud) · CLOCK `48 h`', 'Almost silent: one drip, slow breathing. TICK faint.'),
  ('Up top, three countries send ships. The first attempts fail.', 'SPLIT in three: a British ship, a Canadian ship, a US plane. Then: a line snaps; another rescue sub surfaces with a broken arm, shrugging.', 'Flags `UK` `CANADA` `USA` · `ATTEMPT 1` ✕ `ATTEMPT 2` ✕', 'Radio static, cable snap, storm wind. TICK faster.'),
  ('Day three. A robot finally gets a line hooked on.', 'A boxy underwater robot with a claw noses through the dark, fumbles, clips a hook to the sub. The two men feel the bump and look up.', 'LABEL `CURV-III` · CLOCK `AIR: 1 h`', 'Servo whirr, solid "clank". RISER builds.'),
  ('They come up after seventy-six hours.', 'Near-monochrome: the sub rising through black, then green, then blue water. Hold on the hatch… it opens to white daylight.', '(nothing) then `76 HOURS`', 'SILENCE DROP 0.6 s → hatch squeal → sea air and gulls.'),
  ('Air left in the tank: twelve minutes.', 'CU of the dial, needle almost on zero. SMASH zoom. Then both men flat on the deck, blinking at the sky.', 'CLOCK `AIR: 0 h 12 min` flashing · RECEIPT `1973 · rescue report`', 'One last TICK. PAPER. Soft relieved chord.'),
  ('Still the deepest sub rescue ever. All from one loose rope, and—', 'CRANE up from the deck, then DROP back down through the water to the dark seabed and the little yellow sub.', '`DEEPEST RESCUE EVER`', 'WHOOSH down. Sound cuts to the deep drone on the last frame.')],
 loop='The last line stops at "…one loose rope, and—" as the camera lands on the opening seabed shot; frame 1 picks up with "Two men are stuck on the seabed."',
 fork='"Three days in the dark. Lie still. Do not talk. Could you do it, and who would you want in there with you?"'))

S.append(dict(num='005', slug='the_spear_stork', name='The Stork With the Spear', cat='5 · Wild Animal & Pet Exploits',
 clock='YEARS UNSOLVED — a counter over the question "WHERE DO BIRDS GO IN WINTER?" that sits at about 2,000 and snaps to SOLVED.',
 colour='pale northern spring greens → dusty parchment for the old theories → hot African orange on the reveal.',
 titles=['This Stork Solved a 2,000-Year Mystery', 'People Thought Birds Flew to the Moon', 'The Bird That Showed Up With Evidence in Its Neck'],
 open='THAT IS A SPEAR.', thumb='MOON? LAKE? AFRICA.', frame1='A calm white stork standing on a roof with a long spear straight through its neck; villagers below pointing.',
 facts=['**What/when/where:** In 1822 a white stork turned up near the village of Klütz in Mecklenburg, Germany, with a spear about 30 inches long through its neck. The spear was of a kind used in central Africa. The bird had flown to Europe with it. (Accounts differ on whether it was then shot or found; the script does not say.)',
        '**Why it mattered:** Before reliable evidence of migration, serious writers proposed that birds changed into other species (Aristotle), slept through winter underwater, or flew to the moon (the scholar Charles Morton, late 1600s). The stork was hard physical evidence that European birds winter in Africa. Historians note it was a big piece of the puzzle, not a single overnight "aha".',
        '**Still here:** The bird was stuffed and is displayed at the University of Rostock. About 25 such "arrow storks" (Pfeilstörche) have been recorded in Germany.'],
 sources=[('Wikipedia: Pfeilstorch', 'https://en.wikipedia.org/wiki/Pfeilstorch'), ('Audubon Magazine', 'https://www.audubon.org/magazine/what-gruesome-stork-taught-us-about-bird-migration'), ('Country Life', 'https://www.countrylife.co.uk/nature/curious-questions-stork-spear-neck-solve-mystery-migration-birds-210144'), ('IFLScience', 'https://iflscience.com/in-1822-a-stork-with-a-spear-through-its-neck-landed-in-the-village-of-klutz-in-germany-and-changed-ornithology-forever-83788')],
 caution='The stork is drawn calm and unbothered, no blood. This story uses THEORY stamps instead of DECISION stamps.',
 beats=[
  ('A stork lands in Germany with a spear through its neck.', 'A stork glides in and lands on a thatched roof. SMASH zoom: a long spear straight through its neck. It blinks. Villagers below `shocked`. FREEZE.', '`THAT IS A SPEAR.`', 'Cold open: wing flaps, a soft landing "pat", one villager gasp.'),
  ('It is 1822. The bird flew here like that.', 'Wide village, spring. The stork turns its head; the spear sweeps round and knocks a chimney pot off. A man ducks.', 'LABEL `GERMANY · 1822`', 'Chimney pot smash, STING. Light pizzicato bed.'),
  ('The spear is thirty inches long. And it is not from around here.', 'CU on the spear: carved wood, iron tip. A professor with a magnifying glass climbs a ladder to look. BLUEPRINT ruler measures it.', 'Ruler `30 in` · `NOT LOCAL`', 'Ladder creak, "hmm".'),
  ('It is from central Africa.', 'MAP DIVE: a dotted line shoots from the village, over the Alps and the sea, across the Sahara, to a pin in central Africa. Colours flash warm orange.', 'Route draws on · `AFRICA` · RECEIPT `1822 · specimen, Rostock`', 'WHOOSH, a drum hit on the pin. PAPER.'),
  ('This is awkward. For two thousand years, nobody knew where birds went in winter.', 'WHIP to a dusty library. Scholars in wigs around a table with an empty birdcage, all shrugging. Parchment colours.', 'CLOCK appears: `WHERE DO BIRDS GO?` · `UNSOLVED: ≈ 2,000 YEARS`', 'WHOOSH. Clock TICK, page rustle.'),
  ('Theory one. They turn into other birds.', 'Diagram on parchment: a small bird goes behind a bush and comes out as a different bird wearing the same hat.', 'STAMP `THEORY 1` · `ARISTOTLE`', 'THUD, magic "poof".'),
  ('Theory two. They spend winter asleep at the bottom of lakes.', 'Cutaway of a frozen pond: swallows tucked in tiny beds on the mud, one snoring a bubble. A fish stares.', 'STAMP `THEORY 2` · `zzz`', 'THUD, bubbles, muffled snore.'),
  ('Theory three, from a respected scholar. They fly to the moon.', 'A serious man in a wig points a long stick at a chart: a flock flapping upward past the clouds to a moon with a nest on it.', 'STAMP `THEORY 3` · `THE MOON` · RECEIPT `1600s · Charles Morton`', 'THUD, slide-whistle up. PAPER. STING.'),
  ('Then this bird shows up. Carrying evidence. In its neck.', 'CUT back: the stork walks into the library doorway. The spear knocks the moon chart off the wall. Every scholar turns slowly.', '`EVIDENCE` with an arrow to the spear', 'Door creak, chart clatter. RISER begins.'),
  ('Storks fly to Africa. And back.', 'Near-monochrome hold on the scholars\' faces… then full colour: a huge flock streaming south over the map along the dotted route.', '(nothing) then CLOCK snaps to `SOLVED`', 'SILENCE DROP 0.5 s → one wingbeat → warm rising chord.'),
  ('About twenty-five more spear storks have turned up since.', 'A museum shelf: storks in a row, each with a different spear or arrow, each with a little number tag. Camera slides along them.', 'Counter `1 … 25`', 'Tag "tick" per stork, speeding up.'),
  ('The first one is still on display in Rostock.', 'Glass case, brass plaque. A child presses her nose to the glass. The stork\'s glass eye glints.', 'LABEL `UNIVERSITY OF ROSTOCK` · `SINCE 1822`', 'Quiet museum air, a small "ting".'),
  ('A two-thousand-year mystery, solved by a hunter who missed. The day a stork—', 'WHIP out through the museum window into the sky; a single stork with a spear glides toward the village roof from frame 1.', '`THANKS, HUNTER.`', 'WHOOSH, wing flaps. Music cuts as it is about to land.')],
 loop='The last words "The day a stork—" lead straight into frame 1 ("A stork lands in Germany…"). The final image is the stork gliding in to land on the same roof.',
 fork='"Be honest: in the year 1700, with no maps and no cameras, which would you have believed? Shape-shifting, lake-bottom, or the moon?"'))

S.append(dict(num='006', slug='sce_to_aux', name='Five Words That Saved Apollo 12', cat='6 · Space & Cosmic Close Calls',
 clock='MISSION TIME — the real launch timer in seconds (T+0:36, T+0:52 …) with a second read-out, `ABORT?`, that fills up red.',
 colour='grey rainy launch day → alarm red and amber in the cabin → cool green data on the screens → clean lunar white.',
 titles=['Lightning Hit a Moon Rocket. Twice.', 'A 26-Year-Old Said 5 Words and Saved Apollo 12', '"Try SCE to Aux": The Switch Nobody Knew'],
 open='STRUCK BY LIGHTNING. T+36s', thumb='SCE TO AUX?', frame1='A Saturn V climbing through rain cloud with a lightning bolt running straight down through it to the ground.',
 facts=['**What/when:** Apollo 12 launched from Kennedy Space Center on 14 November 1969 in rain. Lightning struck the vehicle about 36.5 seconds after liftoff and again at about 52 seconds, knocking the fuel cells offline and scrambling the telemetry in Houston.',
        '**The call:** Flight controller John Aaron (EECOM), aged 26, recognised the odd data pattern from a test about a year earlier and recommended "Try SCE to Aux". Flight director Gerry Griffin and commander Pete Conrad did not know the switch ("What the hell is that?" is on the record); lunar module pilot Alan Bean did, and flipped it. Telemetry came back.',
        '**Outcome:** The crew reset the fuel cells, reached orbit, and Conrad and Bean landed on the Moon on 19 November 1969.'],
 sources=[('NASA Apollo Flight Journal', 'https://www.nasa.gov/history/afj/ap12fj/a12-lightningstrike.html'), ('NASA APPEL', 'https://appel.nasa.gov/?p=353607'), ('Astronomy Magazine', 'https://www.astronomy.com/space-exploration/apollo-12-50-years-later/'), ('Universe Today', 'https://www.universetoday.com/articles/this-day-in-space-history-apollo-12-and-sce-to-aux')],
 beats=[
  ('Thirty-six seconds after launch, lightning hits the Moon rocket.', 'Low angle: the rocket punching into grey cloud. A bolt runs down its whole length. SMASH zoom, FREEZE on the white flash.', '`STRUCK BY LIGHTNING.` · CLOCK `T+0:36`', 'Cold open: engine roar already going, one enormous crack of thunder.'),
  ('Apollo 12, November 1969. It is raining. They launch anyway.', 'WHIP back two minutes: the pad in drizzle, umbrellas in the crowd, a man in a suit looking at the sky, then at his watch, then shrugging.', 'LABEL `APOLLO 12 · 1969` · STAMP `DECISION 1` · grade `LESS SO.`', 'WHOOSH. Rain patter. THUD. STING.'),
  ('At fifty-two seconds, lightning hits it again.', 'Same low angle, second bolt. SHAKE. Inside the cabin three astronauts jolt in their seats.', 'CLOCK `T+0:52` · `AGAIN.`', 'Second thunder crack, shorter. RISER starts.'),
  ('In the cabin, nearly every warning light comes on at once.', 'POV of the panel: lamps popping on row by row until the whole board glows red and amber. Conrad `shocked`, eyes reflecting lights.', 'Name tag `PETE CONRAD` · `EVERYTHING: ON`', 'Stacked alarm tones, a master-alarm buzz.'),
  ('In Houston, the data turns to nonsense. Abort is on the table.', 'WHIP to mission control: rows of screens showing garbage numbers; controllers frozen mid-coffee. A big red handle labelled ABORT in the foreground.', 'CLOCK second line `ABORT?` filling red · `DATA: ???`', 'WHOOSH. Room murmur dies. TICK fast.'),
  ('One controller has seen this nonsense before. John Aaron. He is twenty-six.', 'Push in on a young man with thick glasses, squinting at his screen, the only calm face in the room.', 'Name tag `JOHN AARON · 26`', 'Everything muffles except a soft TICK.'),
  ('A year ago. In a test. By accident.', 'Quick memory flash in blue tint: the same man, late at night, the same garbage numbers on a screen, a note scribbled on a pad.', 'RECEIPT `1968 · ground test` · `SAME PATTERN`', 'PAPER. A tape-rewind blip.'),
  ('He says five words. Try S-C-E to Aux.', 'CU of his mouth at the headset mic (visemes on: this is a documented quote). SMASH zoom to the words leaving as text down the wire.', 'STAMP `DECISION 2` · big `"TRY SCE TO AUX"`', 'THUD. His line is dry, no music.'),
  ('His boss has never heard of it. Neither has the commander.', 'SPLIT: flight director turning round, eyebrow up / Conrad in the shaking cabin, same eyebrow. Both get a speech bubble: `?`', 'Two `?` bubbles · RECEIPT `transcript: "What the hell is that?"`', 'PAPER. Rumble continues. RISER peaks.'),
  ('Alan Bean knows the switch. Click.', 'Near-monochrome cabin. Bean\'s glove travels along a wall of identical switches… stops… flips one small switch. Hold.', 'Name tag `ALAN BEAN` · tiny label `SCE → AUX`', 'SILENCE DROP 0.6 s → one clean "click".'),
  ('The data comes back. The rocket keeps going.', 'Houston: screens snap from garbage to neat green numbers in a wave across the room. Aaron leans back. Someone drops his coffee anyway.', '`DATA: ✓` · the `ABORT?` bar drains to empty', 'Bright chord, room exhale, mug smash.'),
  ('Five days later, they are walking on the Moon.', 'DROP to the lunar surface: two astronauts bouncing, one doing a little hop. Earth small in a black sky.', 'LABEL `THE MOON · 5 DAYS LATER`', 'Radio beep, soft wonder pad.'),
  ('All because one man remembered an obscure switch. Thirty-six seconds after launch—', 'CRANE from the Moon back to Earth, DROP through the clouds onto the climbing rocket; the sky starts to flash.', 'CLOCK rewinds to `T+0:36`', 'WHOOSH, engine roar swells, cut on the first flicker of light.')],
 loop='The line ends "Thirty-six seconds after launch—" and frame 1 completes it ("…lightning hits the Moon rocket."). The Clock rewinds to T+0:36 to match.',
 fork='"You are the flight director. Two lightning strikes, every alarm on, and a 26-year-old suggests a switch you have never heard of. Abort, or trust him?"'))

S.append(dict(num='007', slug='city_behind_the_wall', name='The City Behind the Wall', cat='7 · Forgotten Empires & Ancient Cities',
 clock='LEVELS FOUND — a depth counter that starts at 0 and steps down to 18, like a lift indicator going the wrong way.',
 colour='warm house-renovation yellows → torch-orange tunnels → cold blue-black at the deepest level → daylight again.',
 titles=['He Knocked Down a Wall and Found a City', '18 Floors Under a Man\'s Basement', 'The Underground City Nobody Remembered'],
 open='THERE IS A TUNNEL.', thumb='BEHIND THE WALL', frame1='A man with a sledgehammer, dust in the air, staring into a black hole in his own wall; a chicken walking into it.',
 facts=['**What/when/where:** In 1963 a resident of Derinkuyu, in Cappadocia, Turkey, opened a wall while renovating his home and found a passage into a vast underground city. The story that his chickens kept vanishing through a gap is told in several accounts (traced to BBC reporting) but not all, so the script says "by one account".',
        '**Size:** The city has 18 levels reaching about 280 feet (85 m) down (some sources say about 250 feet) and could shelter up to roughly 20,000 people with livestock. It has stables, kitchens, chapels, wells and ventilation shafts, and round stone doors that seal from inside (often described as weighing up to half a ton).',
        '**History:** It was used over many centuries as a refuge from invading armies. The last residents left in 1923, and the city was forgotten until 1963. Only 8 of the 18 levels are open to visitors.'],
 sources=[('History.com', 'https://www.history.com/articles/derinkuyu-turkey-underground-city'), ('Atlas Obscura / Big Think', 'https://bigthink.com/strange-maps/derinkuyu-underground-city/'), ('IFLScience', 'https://www.iflscience.com/in-1963-a-man-found-an-ancient-underground-cave-city-while-renovating-his-house-82395'), ('Engineers Ireland', 'https://www.engineersireland.ie/Engineers-Journal/Civil/worlds-largest-underground-city-at-derinkuyu-shows-off-genius-of-ancient-urban-planning')],
 beats=[
  ('A man knocks down a wall in his house. There is a tunnel behind it.', 'CU: sledgehammer through plaster, SHAKE, dust. SMASH zoom into the black hole. The man `shocked`, hammer still raised. FREEZE.', '`THERE IS A TUNNEL.`', 'Cold open: hammer crunch, falling rubble, then a hollow echo.'),
  ('Turkey, 1963. He is just renovating.', 'WHIP back: MAP DIVE to a pin, then a sunny stone house, the man whistling with a paint bucket and a plan drawn on paper.', 'LABEL `TURKEY · 1963` · his plan: `NEW ROOM`', 'WHOOSH. Cheerful plucked-string bed, whistling.'),
  ('By one account, his chickens keep vanishing into a crack in the wall.', 'Three chickens in a row walk up to a crack and squeeze in one by one. He counts on his mittens, puzzled.', 'Counter `CHICKENS: 3 … 2 … 1` · RECEIPT `as the story is told`', 'Cluck, pop, cluck, pop. PAPER.'),
  ('So he swings the hammer.', 'Anticipation: big wind-up, tongue out in concentration. Impact. The same hole as frame 1 from a NEW side angle.', 'STAMP `DECISION 1`', 'THUD and crash together.'),
  ('Behind the wall, a passage. He goes in.', 'POV with a lantern: a narrow rock corridor sloping down. His `curious` face lit from below. A chicken walks ahead like a guide.', 'STAMP `DECISION 2` · CLOCK appears `LEVEL: 0`', 'THUD. Footsteps, drip, distant cluck. Music thins.'),
  ('It goes down. One level. Then another.', 'BLUEPRINT cutaway of the ground: a tiny lantern dot descending stair after stair. The camera DROPS with it.', 'CLOCK `LEVEL: 1 … 2 … 5`', 'A soft "ding" per level like a lift. RISER starts very low.'),
  ('Stables. Kitchens. A chapel. Wells. Air shafts.', 'Five fast cuts, one room each, lantern swinging in: stone troughs / soot-black ovens / a cross-shaped room / a deep well / a shaft with a dot of sky.', 'One LABEL per cut: `STABLE` `KITCHEN` `CHAPEL` `WELL` `AIR`', 'One distinct echo per room (hoof, pot, hum, splash, wind).'),
  ('Eighteen levels. About two hundred and eighty feet down.', 'CRANE back on the cutaway to show the whole ant-nest of rooms under the little house. A tower-block silhouette beside it for scale.', 'CLOCK `LEVEL: 18` · `≈ 280 ft` · `= 25-STOREY BUILDING` (scale bar)', 'Deep boom. Dings stop.'),
  ('Room for roughly twenty thousand people. And their animals.', 'The empty cutaway fills with tiny stick families, goats and donkeys, lamps lighting room by room.', 'Counter races to `≈ 20,000`', 'Crowd murmur and goat bleats swell.'),
  ('Each level seals from the inside. With a stone door weighing half a ton.', 'Low angle: four stick people roll a huge round stone across a doorway; it thunks into place. From outside: no handle at all. An invader pushes, shrugs.', 'LABEL `≈ 500 kg` · `LOCKS FROM INSIDE`', 'Stone grind, heavy THUD. RISER peaks.'),
  ('People hid down here from invading armies. For centuries.', 'Near-monochrome: above, the shadows of soldiers and horses pass over the ground; below, a family sits perfectly still around one lamp.', '(nothing) then `FOR CENTURIES`', 'SILENCE DROP 0.6 s → muffled hooves overhead → one held low note.'),
  ('The last families leave in 1923. The city is forgotten.', 'Lamps go out level by level, bottom to top. Dust settles. A cobweb grows across a doorway in time-lapse.', 'LABEL `1923` · CLOCK fades to `LEVEL: ?`', 'Lamp "puff" sounds rising in pitch, then wind.'),
  ('Forty years go by. Then a man decides to redo his house, and—', 'CRANE up through all 18 levels to the surface, into the sunny house; the man picks up his sledgehammer and winds up.', '`40 YEARS LATER`', 'WHOOSH up, whistling returns, cut on the top of the swing.')],
 loop='The last line stops at "…redo his house, and—" on the top of the hammer swing; frame 1 is the hammer landing ("A man knocks down a wall…").',
 fork='"You find a tunnel behind your wall. Do you tell the authorities straight away, or explore it yourself first?"'))

S.append(dict(num='008', slug='the_man_who_ordered_real_money', name='The Man Who Ordered Real Money', cat='8 · Unbelievable Heists, Cons & Hoaxes',
 clock='NOTES PRINTED — a banknote counter that climbs to 200,000, with a second line `CAUGHT?` that stays on NO until the hinge.',
 colour='dusty 1920s sepia + cream → rich champagne gold as the money flows → cold bank-vault grey at the hinge.',
 titles=['He Didn\'t Forge Money. He Ordered It.', 'The Con Man Who Tried to Buy the Central Bank', 'Fake Contract. Real Banknotes.'],
 open='BUYING THE CENTRAL BANK.', thumb='REAL FAKE MONEY', frame1='A grinning man in a 1920s suit sliding a wheelbarrow of banknotes across a counter labelled BANK OF PORTUGAL · SHARES.',
 facts=['**Who/when/where:** Artur Alves dos Reis, Lisbon, 1925. He forged a contract in the name of the Banco de Portugal and used it to get the bank\'s real printer, Waterlow & Sons of London, to print 200,000 notes of 500 escudos (the Vasco da Gama design), with a face value of 100 million escudos.',
        '**The plan:** In June 1925 he founded the Bank of Angola and Metropole to put the notes into circulation, and began buying shares in the Banco de Portugal itself; by the end of 1925 he held about 10,000 of the 45,000 shares needed for control.',
        '**The end:** The scheme collapsed on 5 December 1925 after a newspaper investigation and the discovery of notes with duplicate serial numbers. He was sentenced to 20 years. Portugal withdrew the 500-escudo notes and the bank won damages from Waterlow in the House of Lords.'],
 sources=[('Wikipedia: Alves dos Reis', 'https://en.wikipedia.org/wiki/Alves_dos_Reis'), ('PMG Notes', 'https://www.pmgnotes.com/news/article/7138/The-Portuguese-Bank-Note-Crisis-of-1925/'), ('Portugal Resident', 'https://www.portugalresident.com/alves-reis-and-the-banknote-crisis-of-1925/'), ('LSE working paper', 'https://www.lse.ac.uk/asset-library/information/wp8204.pdf')],
 beats=[
  ('A man is buying his country\'s central bank. With money he had it print.', 'Low angle: Reis (slick hair, thin moustache, `smug`) tips a wheelbarrow of notes onto a marble counter. SMASH zoom to the brass sign. FREEZE.', '`BUYING THE CENTRAL BANK.`', 'Cold open: paper avalanche, a cash-register "ching".'),
  ('Lisbon, 1925. Alves dos Reis is broke.', 'WHIP back: a tiny rented room, empty pockets turned out, a moth. MAP DIVE to Portugal first.', 'LABEL `LISBON · 1925` · name tag `ALVES DOS REIS` · `BALANCE: 0`', 'WHOOSH. Sad single tuba note, then a sly café-jazz bed.'),
  ('He decides not to forge money. Forgers get caught.', 'He picks up a paintbrush and a blank note… looks at a WANTED poster of a forger behind bars… puts the brush down.', 'STAMP `DECISION 1` · `FORGE MONEY` ✕', 'THUD. Jail-door clank from the poster.'),
  ('He forges a contract instead. From the Bank of Portugal.', 'Insert: his hands with a fountain pen copying signatures, tongue out; a rubber stamp he carved from a potato. He blows on the ink.', '`FORGE PAPERWORK` ✓ · document header `BANK OF PORTUGAL`', 'Pen scratch, stamp "thock".'),
  ('He sends it to the London company that prints Portugal\'s real banknotes.', 'MAP: a dotted line Lisbon → London. A grand print works; a director in a top hat reads the contract with a monocle and nods.', 'STAMP `DECISION 2` · LABEL `LONDON` · RECEIPT `1925 · Waterlow & Sons`', 'THUD. Steamship horn. PAPER.'),
  ('They check nothing. They print two hundred thousand notes.', 'Giant presses thumping, sheets flying, workers stacking bricks of cash higher than themselves. Reis in the corner trying to look bored.', 'CLOCK appears `PRINTED: 0 → 200,000` · `CAUGHT? NO`', 'Rhythmic press thump becomes the beat. TICK.'),
  ('Real paper. Real plates. Real ink. Real money. Sort of.', 'Four quick ECUs (paper, plate, ink, finished note with Vasco da Gama), then a bank teller holds one to the light and shrugs: fine.', '`REAL` `REAL` `REAL` `REAL…?` (one per cut)', 'Four ticks then a doubtful "hmm". STING.'),
  ('One hundred million escudos arrive in suitcases.', 'A train platform: Reis and a porter wobbling under a tower of suitcases; one pops open, he sits on it.', 'Counter `100,000,000 ESCUDOS`', 'Train steam, latch pop. Jazz gets richer; colours go gold.'),
  ('He opens his own bank to spend it.', 'A shopfront; workmen hang a sign as he cuts a ribbon. Behind the counter: just more suitcases.', 'Sign `BANK OF ANGOLA & METROPOLE` · STAMP `DECISION 3`', 'THUD. Ribbon snip, tiny fanfare.'),
  ('Then he starts buying the Bank of Portugal. If he owns it, who is going to complain?', 'BLUEPRINT pie chart of the bank\'s shares; a gold slice with his face grows. He walks his fingers up the chart toward the 50% line. RISER.', 'Pie chart `10,000 of 45,000 NEEDED` · `CAUGHT? NO`', 'Coins dropping faster and faster. RISER peaks.'),
  ('December. Someone finds two notes with the same serial number.', 'Near-monochrome vault. A clerk lays two notes side by side under a lamp. Hold on the matching numbers.', '(nothing) then the two numbers circle red · `CAUGHT? YES`', 'SILENCE DROP 0.7 s → one clock chime.'),
  ('He gets twenty years.', 'Hard cut: cell door slams; Reis in stripes, still adjusting his moustache. SHAKE on the slam.', 'STAMP `20 YEARS`', 'Cell door THUD, echo.'),
  ('Portugal pulls every five-hundred-escudo note it has. All because a man is buying his country\'s—', 'Citizens in a long queue handing in notes at a window; the pile grows into the frame-1 wheelbarrow as the camera pushes in on the brass sign.', '`RECALLED` across a note', 'Paper rustle swells, cash-register "ching" cut short.')],
 loop='The last words "…a man is buying his country\'s—" hand over to frame 1 ("…central bank."). The pile of recalled notes becomes the opening wheelbarrow.',
 fork='"The notes came from the real printer, on the real paper, from the real plates. So were they counterfeit money, or real money?"'))

S.append(dict(num='009', slug='133_days_on_a_raft', name='133 Days on a Raft', cat='9 · Extreme Survival & Human Endurance',
 clock='DAY — a day counter that climbs from 1 to 133 (the one Clock in this batch that counts UP).',
 colour='wartime steel grey → endless hot blue and white glare → sickly green in the hungry weeks → warm coast colours at the end.',
 titles=['133 Days Alone on a Wooden Raft', 'He Turned a Flashlight Into a Fishing Rod', 'The Record Nobody Wants to Break'],
 open='DAY 100. ALONE.', thumb='DAY 133', frame1='A tiny square raft in a huge empty ocean, one thin man fishing with a string, a day counter reading 100.',
 facts=['**Who/when/where:** Poon Lim, second steward on the British cargo ship SS Benlomond, torpedoed by U-172 on 23 November 1942 in the Atlantic, about 750 miles east of the Amazon. The ship sank in about two minutes.',
        '**How he lived:** After about two hours in the water he reached an 8-foot wooden raft with some biscuits, water, chocolate, flares and a flashlight. When supplies ran low he made a hook from the flashlight spring and a larger one from a nail, caught fish and seabirds, and collected rain.',
        '**Rescue:** Brazilian fishermen picked him up on 5 April 1943 after 133 days (one 1943 newspaper says 131). Guinness lists it as the longest survival alone on a raft. He received the British Empire Medal.'],
 sources=[('Guinness World Records', 'https://www.guinnessworldrecords.com/world-records/longest-time-adrift-at-sea-alone'), ('Wikipedia: Poon Lim', 'https://en.wikipedia.org/wiki/Poon_Lim'), ('Wikipedia: SS Benlomond', 'https://en.wikipedia.org/wiki/SS_Benlomond_(1922)'), ('Today I Found Out', 'https://www.todayifoundout.com/?p=38039')],
 caution='Most of the Benlomond\'s crew died in the sinking. The sinking beat is played straight (no gag, no stamp). The humour is only in his inventions and stubbornness.',
 beats=[
  ('A man is alone on a wooden raft. It is day one hundred.', 'CRANE down from a vast empty sea to a tiny raft. SMASH zoom: a thin stick man (`tired`, ragged shorts) holding a string in the water. FREEZE.', '`DAY 100. ALONE.` · CLOCK `DAY 100`', 'Cold open: water lapping, one gull, wind. No music.'),
  ('November 1942. A torpedo sinks his ship in about two minutes.', 'WHIP back. Steel-grey: a cargo ship silhouette, a flash at the waterline, the ship sliding under. Played straight, wide and distant.', 'LABEL `ATLANTIC · 1942` · CLOCK resets `DAY 1`', 'WHOOSH. A dull boom, then silence. Low cello note.'),
  ('Poon Lim, a steward, grabs a life jacket and jumps.', 'CU: a young man in a white jacket, `scared` then `determined`, leaps from the rail. Splash fills the frame.', 'Name tag `POON LIM`', 'Splash, underwater muffle.'),
  ('Two hours later, he finds a raft. Eight feet across.', 'His head in the swell; a square shape on a wave crest. He hauls himself on and lies flat. BLUEPRINT outline measures the raft against his body.', 'Ruler `8 ft` · `2 HOURS LATER`', 'Heavy breathing, wood creak.'),
  ('On it: biscuits, water, some chocolate, a flashlight.', 'Top-down inventory: each item slides out of a locker and gets a label, like a game menu. He holds up the chocolate, pleased.', 'Checklist: `BISCUITS` `WATER` `CHOCOLATE` `FLASHLIGHT`', 'One soft "tick" per item. Light plucked bed starts.'),
  ('He is a poor swimmer. So he ties his wrist to the raft.', 'Insert: he knots a rope from his wrist to a post, tugs it twice. A wave tips the raft; the rope holds; he gives it a respectful nod.', 'STAMP `DECISION 1` · grade `SENSIBLE.`', 'THUD. Rope creak. STING.'),
  ('Days pass. Then weeks. The food runs out.', 'Time-lapse: sun and moon flip overhead, tally scratches spread across the planks, the locker empties to crumbs. Colours go sickly green.', 'CLOCK `DAY 9 … 20 … 30` · `FOOD: 0`', 'TICK per day, speeding up. Stomach growl.'),
  ('So he takes the flashlight apart. The spring becomes a fish hook.', 'Insert: mittens unscrewing the flashlight, a spring pinging out, bent with his teeth into a hook. SMASH on the finished hook glinting.', 'STAMP `DECISION 2` · BLUEPRINT `SPRING → HOOK`', 'THUD. Spring "boing", RISER (small).'),
  ('A nail becomes a bigger hook. Rope becomes line.', 'Quick cuts: prising a nail from a plank / unpicking rope strands / biscuit crumbs pressed on as bait. Then a fish flies out of the water into his lap.', '`NAIL → HOOK` `ROPE → LINE` · RECEIPT `1943 · his own account`', 'Three tool sounds, a wet slap, PAPER.'),
  ('Ships pass. Planes pass. Nobody stops.', 'SPLIT: a freighter on the horizon / a plane overhead. He waves with both arms, jumping. Both shrink away. He sits back down and picks up the line.', 'CLOCK `DAY 60 … 90 … 120` · `PASSED BY:` tally', 'Distant engine fading, twice. Music drains away.'),
  ('Day one hundred thirty-three. A sail.', 'Near-monochrome: the sea changes colour (river mouth). A small fishing boat with three men. He does not wave; he just stares. Hold.', '(nothing) then CLOCK `DAY 133`', 'SILENCE DROP 0.7 s → a sail flap → voices over water.'),
  ('Brazilian fishermen pull him aboard. About seven hundred fifty miles from the wreck.', 'MAP: a dotted line creeps across the Atlantic to the coast of Brazil. Then warm colour: hands reaching down, him being lifted.', 'Route draws on · `≈ 750 MILES` · LABEL `BRAZIL`', 'Warm guitar chord, gulls, harbour sounds.'),
  ('Still the record for one person on a raft. Nobody is rushing to beat it. A man is alone—', 'CRANE up from the fishing boat, out over open sea, and back down toward a tiny square raft in the distance.', 'RECEIPT `Guinness: 133 days` · `RECORD (PLEASE DON\'T)`', 'PAPER. Wind returns; music cuts on the push-in.')],
 loop='The last words "A man is alone—" are the first words of the video; the final crane shot lands on the same tiny raft.',
 fork='"Which would break you first: the hunger, the thirst, or 133 days with nobody to talk to?"'))

S.append(dict(num='010', slug='tube_to_his_own_heart', name='The Doctor Who Reached His Own Heart', cat='10 · Medical & Scientific Rabbit Holes',
 clock='CATHETER — a ruler-style gauge in centimetres that slides from 0 to 65.',
 colour='clinical mint + cream → shadowy teal in the locked instrument room → X-ray black and white at the hinge → Nobel gold.',
 titles=['He Pushed a Tube Into His Own Heart, Then Took the Stairs', 'Fired for It. Nobel Prize for It.', 'The Experiment His Boss Said No To'],
 open='A TUBE. IN HIS HEART.', thumb='HIS OWN HEART', frame1='A young doctor walking calmly down a hospital staircase with a thin tube running out of his arm, nurses flattening themselves against the wall.',
 facts=['**Who/when/where:** Werner Forssmann, a young surgical trainee at the Auguste-Viktoria hospital in Eberswalde, Germany, 1929. He wanted to prove a catheter could be passed safely through a vein into the heart; his chief refused permission.',
        '**What he did:** Nurse Gerda Ditzen, who held the keys to the sterile supplies, agreed to help and volunteered to be the subject. By Forssmann\'s own account he restrained her on the table as if preparing her arm, then put the catheter into his own arm vein, advanced it 65 cm, and walked to the X-ray department, where the film showed the tip in his right atrium.',
        '**After:** Senior doctors dismissed it as a circus stunt and he left cardiology, working from 1950 as a urologist in Bad Kreuznach. In 1956 he shared the Nobel Prize in Physiology or Medicine with André Cournand and Dickinson Richards, who had built on his method.'],
 sources=[('NobelPrize.org biography', 'https://nobelprize.org/prizes/medicine/1956/forssmann/biographical'), ('PubMed: Forssmann and catheterization, 1929', 'https://pubmed.ncbi.nlm.nih.gov/2178572/'), ('Britannica', 'https://www.britannica.com/biography/Werner-Forssmann'), ('Wikipedia: Werner Forssmann', 'https://en.wikipedia.org/wiki/Werner_Forssmann')],
 caution='No blood or needles in close-up: the tube is a simple line and the arm is a stick arm. Add "Do not try this" as small on-screen text at 0:12. The nurse detail is his own account and the script says so.',
 beats=[
  ('A doctor is walking down the stairs. With a tube in his heart.', 'Low angle on a staircase: a young doctor strolls down, a thin line running from his arm into his coat. SMASH zoom, FREEZE. Two nurses pressed against the wall, `shocked`.', '`A TUBE. IN HIS HEART.`', 'Cold open: calm footsteps on stone, one dropped metal tray.'),
  ('Germany, 1929. Werner Forssmann is a trainee with an idea.', 'WHIP back: MAP DIVE to a pin, then a small hospital. Forssmann (round glasses, too-big white coat) sketching at a desk, `determined`.', 'LABEL `GERMANY · 1929` · name tag `WERNER`', 'WHOOSH. Curious clarinet bed.'),
  ('Push a thin tube up an arm vein. All the way to the heart.', 'BLUEPRINT of a body: a dotted line travels from the elbow, up the arm, across the chest, into a heart outline, which blinks.', 'CLOCK appears as a ruler `0 cm` · `ARM → HEART`', 'Pencil-draw sound, soft heartbeat.'),
  ('Everyone believes that would kill a person. His boss says no.', 'A huge senior doctor behind a huge desk shakes his head; a wall of other doctors behind him shake theirs in sync. Forssmann shrinks.', 'Giant `NEIN.` · `EVERYONE: BAD IDEA`', 'Desk thump, a row of "tut" sounds. STING.'),
  ('So he decides to do it to himself.', 'Corridor, night. He stops walking, looks at his own arm, then slowly at the camera. Push in.', 'STAMP `DECISION 1` · small text `do not try this`', 'THUD. Music drops to a single ticking clock.'),
  ('The tubes are locked away. Nurse Gerda Ditzen has the keys.', 'A locked cabinet glowing like treasure. A sharp-eyed nurse with a ring of keys on her belt, arms folded, one eyebrow up.', 'Name tag `NURSE GERDA` · arrow `KEYS`', 'Key jingle. TICK.'),
  ('She agrees to help. On one condition. He does it to her.', 'She unlocks the cabinet, then points firmly at herself and lies down on the table. Forssmann `worried`, then a very small `smug`.', 'STAMP `DECISION 2 (HERS)` · grade `BRAVE.`', 'THUD. Cabinet creak. STING.'),
  ('By his own account, he straps her down. Then quietly does his own arm.', 'SPLIT: left, the nurse strapped in, staring at the ceiling, waiting. Right, behind her head, Forssmann tiptoeing with the tube toward his own elbow.', 'STAMP `DECISION 3` · RECEIPT `his own account, 1929`', 'THUD (soft). Tiptoe pizzicato. PAPER. RISER starts.'),
  ('Sixty-five centimetres of tube. In.', 'Side view of his stick arm and chest as a simple diagram: the line slides in and along. The nurse turns her head, sees, `furious`.', 'CLOCK ruler slides `10 … 30 … 65 cm`', 'A rising slide-whistle held very quiet, RISER builds.'),
  ('Then he walks to the X-ray room. For proof.', 'The frame-1 staircase from a NEW high angle: him going down, the nurse (now untied) marching behind him. A colleague tries to grab the tube; he shoos him off.', 'Arrow signs `X-RAY ↓` · `PROOF NEEDED`', 'Footsteps, a scuffle, a slapped hand.'),
  ('The picture shows the tube inside his heart.', 'Black screen. An X-ray plate lights up: ribs, the thin line, its tip resting in the heart. Hold. His reflection grins in the glass.', '(nothing) then RECEIPT `X-ray, 1929` with an arrow to the tip', 'SILENCE DROP 0.7 s → X-ray machine "clunk" → one heartbeat.'),
  ('His seniors call it a circus stunt. He ends up a small-town urologist.', 'A doctor points at a circus poster, the room laughs. CUT: years later, grey-haired Forssmann in a quiet office under a sign with a kidney on it, a tumbleweed outside.', '`"CIRCUS STUNT"` · LABEL `UROLOGIST · SMALL TOWN`', 'Circus horn, laughter, then a lonely wind. PAPER.'),
  ('Twenty-seven years later: the Nobel Prize. For the day a doctor is walking down—', 'A gold medal slides onto his desk; he stares at it, `shocked`. WHIP back to the staircase, low angle, his foot on the first step.', 'LABEL `1956 · NOBEL PRIZE`', 'Gold shimmer, WHOOSH; cut on the first footstep.')],
 loop='The last words "…the day a doctor is walking down—" hand over to frame 1 ("A doctor is walking down the stairs."). Final image: his foot on the top step, same low angle.',
 fork='"He broke the rules, tricked a nurse, and changed heart medicine for ever. Hero, or just reckless and lucky?"'))

for s in S:
    print(s['num'], s['slug'], build(s), 'words')
