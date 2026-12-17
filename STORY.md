# The story of Back2Move

Two people are building one bridge from two banks of a river: Sri Darshan from the left, Rahul from the right.

**Day 0: they agree where the bridge meets.** That is `CONTRACT.md`. An exercise has a body (how it moves) and a voice (what it says). Darshan makes the body. Rahul writes the voice. Both carry the same name tag, the `id`.

**So nobody waits.** Darshan does not need Rahul's words to animate a sit to stand. Rahul does not need Darshan's animation to write its steps. There is one sample of each in the app already.

**Each walks his own road.**
- Darshan: D1 movement format, D2 coach screen, D3 first 60 animations, D4 batches.
- Rahul: R1 hosting, R2 login and code, R3 first 60 word rows, R4 import and approval, R5 batches.

If Darshan reaches D3 while Rahul is still on R2, that is fine. Keep walking.

**Three meetings at the river.** Only here do they stop for each other.
1. **First app:** D2 and R2 done. A patient enters a code and the camera coach opens.
2. **Sixty exercises:** D3, R3 and R4 done. Each body finds its voice. The physio approves.
3. **Launch:** D5, R5 batch 1 and R6 done.

**The one rule that keeps the bridge standing.** Each touches only his own files. Before uploading, run `python tools/check.py`. If it does not say ALL GOOD, fix it before uploading. At every meeting, run it again on the combined copy and then try the app on a phone.

**The physio** is the gatekeeper. Nothing reaches a patient without a name and a date.
