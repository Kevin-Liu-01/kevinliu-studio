An agent goes round and round. It makes a plan, calls a tool, looks at what came back and decides what to do next. Press **Next** and walk it round.

Then press **Break the tool** and keep going. With saves on, it picks up from the last one and tries again. Switch to **No saves**, break it again, and watch the number.

## The files are the small part

People describe their agents by the files around them: prompts, skills, memory notes, tool lists. I do it too. Those files help, and they are only instructions.

The loop is the code that runs the thing. It hands the model each result, says whether it may go on, writes down where it got to, and picks what happens after an error. More instructions can't fix a missing save. They can't fix an error the model never saw.

Anthropic makes a [useful split](https://www.anthropic.com/engineering/building-effective-agents). In a workflow, your code decides the steps. In an agent, the model does. An agent costs more and surprises you more, so use one when the job needs it.

## Make it look

The step people leave out is the third one. The tool ran, so the agent says it is done.

A tool can run fine and the job can still be wrong. The file didn't save. The page looks broken in a real browser. The command said success and the button still does nothing.

So the agent has to look at something it did not write itself:

- for code, a test, a screenshot or a diff
- for research, the original source
- for a change in some system, read the record back

The [ReAct paper](https://react-lm.github.io/) made this pattern famous: think, act, look, repeat. The looking is what keeps the thinking honest.

## Save where the next one can find it

Long jobs outlive the chat. The context fills up, the process restarts, or a new session starts with no memory of the last one.

Anthropic [wrote about this](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) after testing agents on long jobs. They said the project was finished too early, marked things done without testing them, and spent new sessions working out how to start the app. What helped was plain: a list of features with their state, a progress file, git and real tests.

I keep both a note and a record. The note is for getting your bearings. The record is what the next run picks up from.

## Before you let it run free

Decide what happens when a step fails. There are only a few good answers:

1. Try again, if doing it twice does no harm.
2. Pick up a long job by its ID.
3. Go back to the last good save.
4. Ask a person.
5. Stop, if the next step is risky or not allowed.

Permission works the same way. Reading can be automatic. Writing inside one project can be fine. Sending a message to someone should ask first, and it should show the exact message and who gets it. If it asks about every little read, you will stop reading the question.

## Put it where you can see it

At GDC we put a Dedalus agent into Minecraft and gave it one job: hunt pigs. Anyone could see what it was trying to do, how slow it was and when it got it wrong.

Most products hide all of that behind a chat. I want to see the goal, the last few actions, what changed, the last save and why it stopped.

## More agents, more tries

Ten agents are no smarter than the best one of them. You get ten tries. That helps when the work splits cleanly and something outside the agents can say which try was good.

I used Claude Code and Codex together on Claude of Tanks. It worked because each agent had its own files and its own copy of the project, and the checks could turn down a bad result. Two agents in the same file will undo each other all day.

## What I check

- Did it look after every step that mattered?
- Did it stay inside what it was allowed to do?
- Could a new session pick up from what it saved?
- Could I see what changed, and step in?
- Does the proof match what a person would see?

## Sources

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [long-running harnesses](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents), [agent evals](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) and [trustworthy agents](https://www.anthropic.com/research/trustworthy-agents), Anthropic
- [ReAct](https://react-lm.github.io/), the paper
- [Model Context Protocol architecture](https://modelcontextprotocol.io/specification/2025-06-18/architecture)
- My notes on [files and agents](https://www.linkedin.com/posts/kevin-liu-princeton_md-files-dont-make-the-agent-neither-activity-7440468768830623744-IHQI), [the pig hunt](https://www.linkedin.com/posts/kevin-liu-princeton_ai-agents-gdc-activity-7438396712634953728-G7GJ), [splitting the work](https://x.com/kevskgs/status/2094193507904934026) and [what agent pools buy](https://x.com/kevskgs/status/2069826286038782262)
