Pull out **Skill** and the agent still works. It opens the page, takes one picture, says it looks fine and stops. Everything it needs is connected. Nobody told it what a good check looks like.

That is the whole difference between MCP and skills. MCP lets an agent reach a tool. A skill tells it when to use the tool, in what order, and what counts as done.

You do not have to pick one. I build with both, and each is weak without the other.

## What each layer does

**Protocol.** The [Model Context Protocol](https://modelcontextprotocol.io/specification/2025-06-18/architecture) is a shared way for an app and a server to talk. The app asks what is there. The server answers with its tools, what each one takes and what it gives back. Pull this layer out and the tools still exist, but the agent has no way to find them.

**Tools.** Each one does a single thing, like take a screenshot. Pull them out and the agent can only talk about the work.

**Skill.** A folder with a `SKILL.md` file in it, and scripts or notes if it needs them. It holds the steps you would tell a new teammate.

**Agent.** It reads the task and makes the calls. Without it, everything is ready and nothing starts.

## A skill is short until it is needed

The agent first sees only the skill's name and one description. If the task matches, it loads the full page. If the page points to a script or a longer note, it opens that when it gets there.

```md
---
name: check-a-page
description: Use after changing a web page, before calling it done.
---

1. Take a screenshot at phone and desktop width.
2. Use every control from the keyboard.
3. Check that nothing scrolls sideways.
4. Read the changed code once more.
5. Show the pictures. No pictures means it is not done.
```

The screenshot tool knows none of this, and it should not. It only says how to pick a page and where the picture goes. That is why the same tool can also serve a bug hunt or an accessibility check.

## Which layer to fix

When an agent gets something wrong, I ask which layer failed.

| What went wrong | Fix this |
| --- | --- |
| It cannot connect, or the data comes back in odd shapes | The protocol server or the tool |
| It skips a step, does things out of order, or stops too soon | The skill |
| It can touch something it should not | The app that runs it |
| It has clear tools and clear steps and still fails | Write a test for it first |

My most useful skills came from this. An agent used the wrong package manager, or loaded a whole folder of notes, or said it was done without opening the browser. I wrote down the correction once.

## Test when it wakes up

A skill that never loads cannot help. One that loads for everything wastes room and brings the wrong steps. So I try three kinds of task: ones that should load it, close ones that should not, and unclear ones where the agent ought to look around first.

## A skill is not a lock

A skill can say "ask before you delete". It cannot make that happen. The app around the agent has to hold the real permission, and the tool has to refuse what is out of bounds.

Treat a skill from a stranger like software from a stranger. Read its files and scripts before you install it.

## Sources

- [Agent Skills specification](https://agentskills.io/specification)
- [Equipping agents for the real world with Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills), Anthropic
- [What an MCP server can offer](https://modelcontextprotocol.io/specification/2025-06-18/server/index), Model Context Protocol
- [Writing effective tools for AI agents](https://www.anthropic.com/engineering/writing-tools-for-agents) and [Demystifying evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents), Anthropic
- My first notes on this, on [LinkedIn](https://www.linkedin.com/posts/kevin-liu-princeton_its-important-to-form-opinions-based-on-activity-7446349127074033664-PVCl) and [X](https://x.com/kevskgs/status/2040586984876634439)
