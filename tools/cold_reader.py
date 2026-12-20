#!/usr/bin/env python3
"""COLD-READER TEST (Ultra T27): does a stranger get the script on ONE hearing?

A script can score 100 on structure and still lose people, because its writer already knows the answer. This test
gives the script to a fresh reader who knows nothing about the topic (a new subagent with no other context), once, at
speaking pace, and compares what the reader took away with what the script MEANT to say.

  python tools/cold_reader.py template <script.txt>            > docs/<video>/intent.json   (fill it in BEFORE the test)
  python tools/cold_reader.py prompt   <script.txt> [--wpm 157] > out/qa/<video>_cold_prompt.txt
        give that text, and nothing else, to a fresh subagent (a small model is fine); save its JSON answer
  python tools/cold_reader.py score    docs/<video>/intent.json <answers.json> [--say]

The intent file says, as groups of words (any word of a group counts as that idea being there):
  message_ideas      the ideas the one-sentence message must hold
  hook_answer_ideas  the ideas of the answer to the opening question
  steps              each thing the script shows, with the ideas of its WHY
  open_questions     questions the script MEANS to leave open (the comment question), as idea groups
  known_terms        words a stranger may not know that the script explains or that do not matter

Result:
  MESSAGE   an idea of the message is missing from the reader's sentence            FAIL
  ANSWER    the reader could not say the answer to the opening question             FAIL
  WHY       the reader could not say why a step happened                            FAIL
  LOST      the reader lost the thread at a sentence                                FAIL
  QUESTION  the reader was left with a question the script did not mean to leave    WARN (a reader asked for every
            question always finds some: read them, answer the ones about WHO, WHAT and WHY; sources go in the pinned comment)
  TERM      a word the reader did not know (and the intent does not list)           WARN
  STOP      the sentence where the reader would have swiped away                    WARN
Score out of 100 (a FAIL costs 12, a question or a stop 4, a term 2); pass = 80 or more and no FAIL. Exit 1 otherwise.

In the intent file every idea is a list of ALTERNATIVES: ["later", "put off"] means "later" OR "put off". A phrase
of several words needs all its words. So ["what", "later"] lets through every question with "what" in it: do not.

The match is by words, so it is strict on purpose: a miss means LOOK at the reader's own sentence (printed with --say)
and decide. If the reader plainly did get it in other words, add those words to the idea group. If not, fix the script.
Never fix the intent to make a confused reader pass."""
import json, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

def sentences(text):
    raw = re.sub(r'\s+', ' ', text).strip()
    parts = re.findall(r'[^.!?…]+(?:[.!?…]+["”’\']?|$)', raw)
    return [s.strip() for s in parts if s.strip() and re.search(r'[A-Za-z0-9]', s)]

def stem(w):
    w = re.sub(r"[^a-z0-9]", '', w.lower())
    for suf in ('ing', 'ed', 'es', 's', "'s"):
        if len(w) > len(suf) + 3 and w.endswith(suf): return w[:-len(suf)]
    return w

def toks(s): return [stem(w) for w in re.findall(r"[A-Za-z0-9’']+", s or '')]

def has_idea(group, text_toks):
    """group = list of alternative words or short phrases; a phrase needs all its words"""
    for alt in group:
        need = [stem(w) for w in alt.split()]
        if need and all(any(t == n or (len(n) >= 4 and t.startswith(n)) or (len(t) >= 4 and n.startswith(t)) for t in text_toks) for n in need): return True
    return False

def cmd_template(path):
    sents = sentences(open(path, encoding='utf-8').read())
    out = {
        '_how': 'Fill this in BEFORE the cold read. Each idea is a list of words that would show the idea is there; any one counts.',
        'script': path,
        'message': 'the ONE thing a viewer should be able to say afterwards, in one plain sentence',
        'message_ideas': [['word', 'other word for the same idea'], ['second idea']],
        'hook_question': sents[0] if sents else '',
        'hook_answer_ideas': [['idea of the answer']],
        'steps': [{'id': f's{i + 1}', 'says': s, 'why_ideas': []} for i, s in enumerate(sents)],
        'open_questions': [['the comment question, as words']],
        'known_terms': [],
    }
    out['_steps_how'] = 'Keep only the steps where something HAPPENS or is CLAIMED and a viewer could ask "why?". Delete the rest. An empty why_ideas means: no why needed.'
    print(json.dumps(out, indent=1, ensure_ascii=False))

def cmd_prompt(path, wpm):
    sents = sentences(open(path, encoding='utf-8').read())
    t, lines = 0.15, []
    for s in sents:
        lines.append(f'[{t:4.1f} s] {s}')
        t += len(re.findall(r"[A-Za-z0-9’'\-]+", s)) * 60.0 / wpm + (0.55 if '...' in s or '…' in s else 0)
    print(f"""You are an ordinary viewer scrolling short videos on a phone. You are NOT an expert on the subject. You know only
what most people know. You will HEAR the narration below exactly once, at speaking pace ({wpm:.0f} words a minute, about
{t:.0f} seconds). You cannot pause, go back or look anything up. Read it ONE time from top to bottom, at a steady pace,
then answer from memory. Do not re-read it to improve your answers: the point is to find out what a first hearing leaves.
Do not be polite. If something was unclear, say so. If you would have swiped away, say where.

THE NARRATION (the times show when each sentence is heard):

""" + '\n'.join(lines) + """

Now answer with ONE JSON object and nothing else:

{
 "message": "the main point of this video in ONE plain sentence, in your own words",
 "hook_answer": "the opening raised a question. What is the answer, in your own words? If you cannot say, write: I could not tell",
 "steps": [ {"what": "one thing that happened or was claimed, in order", "why": "why it happened or why it is true, as the narration gave it. If no reason was given, write: no reason given"} ],
 "questions": ["every question you are left with that the video did not answer"],
 "lost_at": ["the exact words of any sentence where you lost the thread or had to guess what it meant"],
 "terms": ["any word or name you did not know and that was not explained"],
 "would_stop_at": "the exact words of the sentence where you would have swiped away, or an empty string",
 "felt": "one sentence: how the ending left you"
}""")

def cmd_score(intent_path, answers_path, say):
    I = json.load(open(intent_path, encoding='utf-8'))
    raw = open(answers_path, encoding='utf-8').read()
    m = re.search(r'\{.*\}', raw, re.S)
    A = json.loads(m.group(0) if m else raw)
    fails, warns = [], []
    msg = toks(A.get('message', '')); everything = msg + toks(A.get('hook_answer', '')) + [t for s in A.get('steps', []) for t in toks(s.get('what', '') + ' ' + s.get('why', ''))] + toks(A.get('felt', ''))
    ideas = I.get('message_ideas', []); miss = [g for g in ideas if not has_idea(g, msg)]
    for g in miss:
        (fails if not has_idea(g, everything) else warns).append(f'MESSAGE  the reader\'s one sentence does not hold the idea "{g[0]}"' + (' (it is in their other answers, so they got it but would not SAY it: make the message line plainer)' if has_idea(g, everything) else ''))
    ans = toks(A.get('hook_answer', ''))
    could_not = bool(re.search(r'could not tell|not sure|unclear|don.t know', A.get('hook_answer', ''), re.I))
    amiss = [g for g in I.get('hook_answer_ideas', []) if not has_idea(g, ans + msg)]
    if could_not: fails.append('ANSWER   the reader could not say the answer to the opening question')
    for g in amiss:
        if not could_not: fails.append(f'ANSWER   the reader\'s answer to the opening question lacks the idea "{g[0]}"')
    whys = [toks(s.get('why', '') + ' ' + s.get('what', '')) for s in A.get('steps', [])]
    n_why = 0
    for st in I.get('steps', []):
        groups = st.get('why_ideas') or []
        if not groups: continue
        n_why += 1
        got = any(all(has_idea(g, w) for g in groups) for w in whys) or all(has_idea(g, msg + ans) for g in groups)
        if not got: fails.append(f'WHY      the reader could not say why: "{st.get("says", st.get("id", ""))[:70]}" (needs: {", ".join(g[0] for g in groups)})')
    allowed = I.get('open_questions', [])
    for q in A.get('questions', []):
        if not q.strip(): continue
        if not any(has_idea(g, toks(q)) for g in allowed): warns.append(f'QUESTION the reader was left asking: "{q[:110]}"')
    for l in A.get('lost_at', []):
        if l.strip(): fails.append(f'LOST     the reader lost the thread at: "{l[:110]}"')
    known = [stem(k) for k in I.get('known_terms', [])]
    for term in A.get('terms', []):
        if term.strip() and not any(stem(w) in known for w in term.split()): warns.append(f'TERM     the reader did not know: "{term[:60]}"')
    if (A.get('would_stop_at') or '').strip(): warns.append(f'STOP     the reader would have swiped away at: "{A["would_stop_at"][:110]}"')
    score = max(0, 100 - 12 * len(fails) - sum(2 if w.startswith('TERM') else 4 for w in warns))
    if say:
        print('the reader\'s message:  ' + A.get('message', ''))
        print('the intended message:  ' + I.get('message', ''))
        print('the reader\'s answer:   ' + A.get('hook_answer', ''))
        for s in A.get('steps', []): print(f'   step: {s.get("what", "")[:80]}  <-  {s.get("why", "")[:80]}')
        print('how the ending felt:   ' + A.get('felt', ''))
    for x in fails: print('FAIL  ' + x)
    for x in warns: print('WARN  ' + x)
    ok = not fails and score >= 80
    print(f'COLD READER: {"PASS" if ok else "FAIL"}  score {score}/100 · message ideas {len(ideas) - len(miss)}/{len(ideas)} · whys {n_why - sum(1 for f in fails if f.startswith("WHY"))}/{n_why} · lost at {sum(1 for f in fails if f.startswith("LOST"))} line(s) · left with {sum(1 for w in warns if w.startswith("QUESTION"))} unintended question(s)')
    return 0 if ok else 1

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('template', 'prompt', 'score'): print(__doc__); sys.exit(2)
    if a[0] == 'template': cmd_template(a[1])
    elif a[0] == 'prompt': cmd_prompt(a[1], float(a[a.index('--wpm') + 1]) if '--wpm' in a else 157.0)
    else: sys.exit(cmd_score(a[1], a[2], '--say' in a))
