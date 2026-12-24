"""Cut CLAUDE.md into rules/*.md by line ranges. Nothing is reworded: each file is a short header, then the lines as they are.

  python docs/proposals/short_claude/split_rules.py [path of the long CLAUDE.md]

Run it again only if CLAUDE.md changed after 2026-12-24 (then check the ranges first). verify_split.py proves the result."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
MARK = '<!-- verbatim text starts on the next line -->'
DATE = '2026-12-24'

# file, first line, last line, what it is, how it stands against newer rules
PARTS = [
    ('UPGRADES_2026-12.md', 9, 656, 'The December 2026 upgrades: skills, tools and the Ultra kits',
     'Current unless `docs/RULES_CURRENT.md` or a later date says otherwise.'),
    ('CHANNELS_AND_STANDARDS.md', 657, 960, 'Channels, accounts and git, skills by subject, ideas, the 3D standard',
     'Part current, part beaten: `docs/RULES_CURRENT.md` wins.'),
    ('ANIMATION_STANDARDS_V2.md', 961, 1099, 'Animation standards v2, sections 1 to 13 (section 7 = light and skin colour, section 11 = Orthodox visual rules)',
     'Section 11 and the skin colour rule are current. Much of the rest is beaten by newer rules: `docs/RULES_CURRENT.md` wins.'),
    ('FORMAT_VOICE_STYLE.md', 1100, 1179, 'Format, voice, pronunciations, historical accuracy, the Episode 1 style and its corrections',
     'Voice and historical accuracy are current. Style, captions and reusable pieces are beaten: `docs/RULES_CURRENT.md` wins.'),
    ('STYLE_BIBLE_OLD.md', 1180, 1337, 'The old Style Bible',
     'MOSTLY SUPERSEDED, also its "UNRESOLVED" list (all settled since). Still good: section 2 (reverence) and the Church Fathers list in section 3 (without the halos).'),
    ('CORRECTIONS_LOG.md', 1338, 1533, 'Every correction the owner has given, by date. Add new ones at the end',
     'The newest date wins. Old entries on captions, samples, music and the look of hair and eyes are beaten: `docs/RULES_CURRENT.md`.'),
    ('TOOLKIT_FORMAT_PERIOD_LOOK.md', 1534, 1644, 'The Jonah toolkit, the old production format, period notes, the signature look, image generation, Blender rendering',
     'Period notes, the image generation decision and the Blender rules are current. The toolkit and the production format are beaten by the build checklist.'),
    ('STICKMAN_MASTER_SPEC.md', 1645, 1696, 'The Stickman animation specification (that channel is PAUSED)',
     'Only for a Stickman video, only when the owner names it. This is its only full copy.'),
]


def read_lines(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n').split('\n')


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'CLAUDE.md')
    lines = read_lines(src)
    os.makedirs(os.path.join(HERE, 'rules'), exist_ok=True)
    for name, a, b, what, stands in PARTS:
        head = [f'> **{what}.** Verbatim from CLAUDE.md lines {a} to {b} as of {DATE}.', f'> {stands}', MARK]
        with open(os.path.join(HERE, 'rules', name), 'w', encoding='utf-8', newline='\n') as f:
            f.write('\n'.join(head + lines[a - 1:b]) + '\n')
        print(f'{name}: lines {a} to {b}')


if __name__ == '__main__':
    main()
