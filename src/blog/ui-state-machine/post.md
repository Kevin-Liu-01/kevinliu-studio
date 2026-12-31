Whoever built that Save button designed four versions of it: ready, saving, saved and failed. If you had asked, they would have told you there were four. There are eight.

They made it out of three switches, which is what anybody would do. Is it saving? Is it saved? Did it fail? Each one was a small, sensible decision. But three switches make eight buttons, and the other four came along for free. There's one that says it's saving and also that it has saved. There's one that failed and succeeded. Nobody drew those. They shipped anyway. Flip the switches and you can meet all four.

The number doubles every time. Ten switches make 1,024 different things, and twenty make more than a million. So a settings page with twenty checkboxes is a million products, made by a team that has looked at about six of them. I find that hard to feel, because when you add a checkbox you picture yourself adding one thing. What you've done is make a second copy of everything you had, with that box ticked.

We say that a bug "got in." I think mostly it was there from the start, in a room that nobody had ever walked into, waiting for a person with bad wifi and two tabs open.

You can find these rooms outside of software, because rules are switches, and they get added one at a time by sensible people. A school has a rule about late homework, and a rule about sick days, and a rule about group projects. Then one day there's a sick kid in a late group. Everyone who wrote those rules was careful. It's just that nobody ever pictured that kid. You can tell when you've reached one of these rooms yourself, because the person helping you stops typing, looks at the screen and says "huh."

The fix, for the button, is to throw away the switches and keep a list. The button is in one state, and the state is ready, saving, saved or failed. Choose **1 state** and try to break it. There's nowhere for the bad ones to be. [React's own documentation](https://react.dev/learn/choosing-the-state-structure) gives the same advice, a bit more drily.

It seems odd that a list should work so well, when it's only four words. I think it works because it makes you name things, and it's hard to name something without picturing it. "Failed and also saved" doesn't have a name. If you tried to add it to the list, you'd have to ask when that would ever be. The switches never make you ask. They let you build things without noticing, and names don't.

On Facebook you can pick your relationship status from a list, and one of the choices is "It's complicated." I think whoever added that was being very honest. They'd written down all the names they knew, and could see that people were living in rooms without a name on the door, so they put up a sign. I've come to think that every list should have that entry, and that somebody should keep an eye on who turns up in it. That's where you'll find the state you forgot.

You can overdo lists as well. If two things have nothing to do with each other, like dark mode and being signed in, then a list makes you write down all four pairs, and eight of them once a third setting turns up, and you'll miss the switches. What I ask is whether the two could ever have an argument. Dark mode and signed in never will. Saving and saved will have one the first time the train goes into a tunnel.
