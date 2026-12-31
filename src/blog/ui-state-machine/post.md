That Save button is broken. It says it is saving and it says it is saved. Flip the switches and you can find three more buttons that make no sense.

Then pick **1 state** and try to break it again. You can't. When one switch goes on, the others let go.

## Three switches, eight buttons

A lot of Save buttons start out like this:

```js
const [isSaving, setIsSaving] = useState(false);
const [hasError, setHasError] = useState(false);
const [isSaved, setIsSaved] = useState(false);
```

Three switches make eight combinations. Only four of them mean anything: ready, saving, failed and saved. The other four are bugs waiting for a slow network. You forget to turn one off, and the button tells two stories.

Say it with one value and the bad four are gone:

```js
const [state, setState] = useState('draft');
// 'draft', 'saving', 'saved' or 'error'
```

React's own docs [say the same](https://react.dev/learn/choosing-the-state-structure): do not keep state that can contradict itself.

## Start with what must stay true

Before I draw a screen, I write down one thing it must never get wrong. For a Save button it is this:

> Saved appears only after the server says so.

That sentence is worth more than a mood board. It tells you which states exist, when the button can be pressed, what the message says and what to test.

A few more like it:

- A project can't say it is finished until someone has checked it.
- A delete button names what it will delete, and whether you can get it back.
- A selected row stays selected when the list is sorted again.

I learned this from a game. In my Princeton tower defense game, each part of the code did its own math to turn the map into the screen. Each one was almost right, so they disagreed at the edges. It got solid once they all shared one set of math.

## Write down the moves

List the states, then list what can move you between them.

| Now | What happened | Next |
| --- | --- | --- |
| Draft | You pressed save | Saving |
| Saving | The server said yes | Saved |
| Saving | It failed | Error |
| Error | You tried again | Saving |
| Saved | You edited it | Draft |

Anything missing from the table can't happen. There is no row from Draft to Saved, so no code path should get you there.

Name the event for what happened. `SAVE_FAILED` is a good name. `SHOW_RED_BADGE` is a decision about paint, and it should follow from the state.

Two saves can be in the air at once, so give each one a number. If an old answer comes back late, ignore it.

## Draw the bad days early

The calm screen is the easy one. I like to design these first:

- **Loading.** What can you still do, and can you cancel?
- **Empty.** Is there nothing here, nothing found, or are you not allowed to see it?
- **Error.** What failed, and is your work safe?
- **Half done.** Which part worked?
- **Coming back.** What do you see tomorrow?

When a save fails, keep what the person typed. An error is annoying. An error that eats your work is why people write in a different app and paste it over.

## Say it out loud

A color change tells nothing to someone who can't see it. Put the message in an element with `role="status"` and a screen reader will read it without moving the person away from the button. The toy does this too.

Keep it to changes that matter. A page that announces everything is as hard to use as one that says nothing.

## Then make it pretty

Tests can prove that Saved never shows up early. They can't tell you a screen looks wrong. While I was building Claude of Tanks, rules and tests made the code correct, but bad proportions and bad camera angles only showed up when I looked at a screenshot. So I do both: run the tests, then look.

Motion and color come last, and they have to follow the state. A party animation that fires before the server answers is a lie with confetti.

## Sources

- [Choosing the state structure](https://react.dev/learn/choosing-the-state-structure), React
- [State Chart XML](https://www.w3.org/TR/scxml/), W3C, for when one list of states is too small
- [Status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification), W3C
- My notes on [the shared map math](https://x.com/kevskgs/status/2039787155510428047) and on [tests plus looking](https://x.com/kevskgs/status/2094193515081400649)
