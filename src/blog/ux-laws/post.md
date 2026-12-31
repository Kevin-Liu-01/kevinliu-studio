Tap **1** and then follow the numbers. The circles get smaller and farther apart, and your times climb with them. The line through your dots is Fitts's law, one of the few UX laws you can feel in your own hand.

It says the time to hit something grows with how far away it is and how small it is. Go twice as far, or make the target half as wide, and you pay about the same extra time.

[Paul Fitts](https://doi.org/10.1037/h0055392) measured it in 1954. If your dots miss the line, that is fine. You did seven taps, and a real study does a lot more.

## Twenty laws in one screenshot

Someone sent me a list called 20 "UX laws" to tell Claude for better design. I went and read where they come from. There are nineteen, because one is on the list twice. And "law" means four different things.

| What it really is | Examples |
| --- | --- |
| Movement and choice, timed in a lab | Fitts, Hick |
| How the eye groups things | Proximity, similarity |
| How memory did on one kind of test | Miller, peak-end, serial position |
| Advice that got called a law | Jakob, Tesler, Pareto, Parkinson |

Parkinson's law began as a joke. Pareto does not promise that your product splits 80 to 20.

## Where the famous ones break

**Fitts does not mean make every button huge.** The delete button should not be the easiest thing to hit. On a keyboard, distance hardly matters, and the order of the Tab key does.

**Hick does not mean hide it all in a menu.** Choosing takes longer with more options, but twelve commands you know can beat three vague groups you have to open one by one.

**Miller's seven is not a limit on menu items.** His [1956 paper](https://psychclassics.yorku.ca/Miller/) is careful about that number himself. The useful part is simpler: show things so nobody has to remember them.

**Unfinished tasks are not extra memorable.** That is the Zeigarnik effect, and a [2025 review](https://www.nature.com/articles/s41599-025-05000-w) found no general memory boost. It did find that people tend to go back and finish. Save their drafts for that reason.

**Accepting any input is not always kind.** Postel's law says to be generous with what you take in. That works for a phone number with spaces. Never guess about money, permissions or a delete.

## They also fight each other

A bigger button covers what is next to it. A familiar layout can add one more choice. A box around a group makes it clear, and ten boxes make a mess. When every button stands out, none of them does.

A list cannot settle that. You have to know who is stuck, and on what.

## What to tell Claude instead

"Follow Fitts's law and Hick's law, make it intuitive" gives a model nothing to work with. It knows the definitions. It does not know your user. I send this:

1. The exact task, and who is doing it.
2. What I saw them do.
3. What should happen instead.
4. What cannot change.
5. Two or three laws that might apply, and why.
6. A request for a few options, with the cost of each.
7. What we would see if an option is wrong.

```text
On phones, people tap Delete
when they want Archive.
The two sit side by side, 32 px tall.
Both must stay on this screen.
Fitts may explain it: the targets
are small and close together.
Give me three layouts, the cost of each,
and what a test would show
if one did not help.
```

Now the law is a lens. You look through it, see if it shows you something, and then check with a real person.

## Sources

- [The information capacity of the human motor system](https://doi.org/10.1037/h0055392), Paul Fitts, 1954
- [On the rate of gain of information](https://doi.org/10.1080/17470215208416600), W. E. Hick, 1952, and [Ray Hyman's follow-up](https://pubmed.ncbi.nlm.nih.gov/13052851/), 1953
- [The magical number seven](https://psychclassics.yorku.ca/Miller/), George Miller, 1956
- [Laws of organization in perceptual forms](https://www.yorku.ca/pclassic/Wertheimer/Forms/forms.htm), Max Wertheimer, 1923
- [Interruption, recall and resumption](https://www.nature.com/articles/s41599-025-05000-w), Ghibellini and Meier, 2025
- [RFC 9413](https://www.rfc-editor.org/info/rfc9413/), on where Postel's law goes wrong
- [Laws of UX](https://lawsofux.com/), the popular list
