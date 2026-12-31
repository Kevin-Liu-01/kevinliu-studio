The agent works in the box. Its files are there, and so is everything it knows about the job. Press **Kill the box** and see what comes back.

Now drag things out of the box first, and kill it again. The new worker carries on with whatever you kept outside. That is most of what I know about sandboxes for agents.

## The box will die

A sandbox is a computer you hand to an agent. It has files, programs, a network, some keys and a limit on how much it can use. You can start it, stop it, save it and delete it.

You can also lose it. It runs out of memory. The agent breaks its own tools. Someone deletes the wrong one. If the only record of the work lived in there, the work is over, and nobody can say what happened.

So I keep the box easy to replace, and I keep the things I cannot replace somewhere else.

## What goes outside

Anthropic splits its [managed agents](https://www.anthropic.com/engineering/managed-agents) into three parts, and I use the same three:

- **The session** is the record: every model turn, tool call and result, in order. You only ever add to it.
- **The harness** is the loop. It picks the next step, checks permission, retries and knows when to stop.
- **The sandbox** is where code runs and files change. This is the part you can throw away.

Your approvals and your rules go outside too. So does proof, like a test result. An agent that keeps your OK in its own box loses it with the box, or gets to edit it.

## A snapshot is only one kind of saved

"Persistent sandbox" can mean many things, so ask what is kept, when, and for how long.

- A **snapshot** keeps the files and the installed packages as they were. It can expire, and it can be deleted.
- A **volume** is a disk with its own life. It can outlast the box, and more than one box may use it.
- A **log** keeps what was done and in what order.
- Your **database** keeps what is true for the product.

A snapshot is not proof that anything works. If the project was broken when you took it, you now have a very well kept broken project. Save it next to a passing test or a commit, and you know which one to go back to.

## Not every job needs to be kept

A quick job, such as running a snippet or turning one file into another, can start clean, hand you the result and vanish. Coding work wants its files and packages back tomorrow. Heavy work, with GPUs or big data, needs a save point partway through, because starting over is what costs you.

Pick the smallest box that does the job. One call to an API may need no computer at all.

## Mind the holes in the box

A box is only as closed as the folders you open into it. Docker's sandboxes [share your working folder](https://docs.docker.com/ai/sandboxes/security/) by default, and the agent can write to it. A delete in there is a delete on your laptop. Its clone mode gives the agent a private copy, and you pull the changes out yourself.

Read those changes the way you would read a pull request from a stranger. Look hardest at build scripts, CI files and editor settings, since those run later, on your side.

Keys should stay outside as well. Docker sends traffic out through a proxy on the host, and the proxy can add the key on the way. The agent gets to use the key and never sees it.

## When it breaks

1. Save the log before you touch anything.
2. Find out what failed: the box, the tool, the provider or the task.
3. Stop new actions, and take back keys it no longer needs.
4. Check whether the last action worked anyway. A timeout can hide a success.
5. Go back to the last save you checked, and carry on from there.
6. Look at the real result before you call it done.

Step 4 is the one people skip. Then the email goes out twice.

## Comparing the companies that sell boxes

Everyone who sells sandboxes quotes a start time, and each one measured a different thing. I built [Sandbox Arena](https://www.sandboxarena.dev) to run the same job on each and score them the same way.

Start time is the easy number. I also want to know how long it takes to wake up, what a save costs, and what is left after a crash. [Agent Machines](https://www.agent-machines.dev/) is my longer version of the same idea: Linux machines that stay around for an agent, where you can see what they are doing.

## Sources

- [Scaling managed agents](https://www.anthropic.com/engineering/managed-agents), Anthropic
- [Sandbox duration and persistence](https://vercel.com/kb/guide/vercel-sandbox-duration-and-persistence), Vercel
- [Sandbox security model](https://docs.docker.com/ai/sandboxes/security/), [isolation](https://docs.docker.com/ai/sandboxes/security/isolation/) and [network rules](https://docs.docker.com/ai/sandboxes/governance/access-controls/network/), Docker
- My notes on [Loop](https://x.com/kevskgs/status/2049879449387049282) and on [bringing your own agent](https://x.com/kevskgs/status/2062245727988797495)
