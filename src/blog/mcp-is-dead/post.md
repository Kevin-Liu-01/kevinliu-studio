"MCP is dead" was going around [my timeline in the spring](https://x.com/kevskgs/status/2040586981894402517), and at a meetup in a park with about thirty people. MCP is [a shared way for AI models to find and use tools](https://modelcontextprotocol.io/specification/2025-06-18/architecture). It was less than a year and a half old.

Skills were supposed to have replaced it. A skill is a page of instructions that tells a model how to do something. They're easy to write and easy to change, and I like them a lot, so I could see why people thought so.

A couple of weeks later I visited Anthropic, where MCP came from, and got a small look at how some of the engineers there work. They were using both. What was performing best for them was [a skill that points at MCP tools](https://x.com/kevskgs/status/2040586984876634439). The skill says which tool to use and when. MCP still supplies the tools, and the rules about who is allowed to use them.

It was one visit, and they may well have changed it since. But I've kept thinking about how wrong a picture I'd have had without it. People really had stopped talking about MCP. From my timeline, that looked exactly like people no longer using it.

RSS is the other case I can think of. I've read many times that it's dead, and it's still how most podcasts reach the apps that people play them in. I don't know what the equivalent of visiting would be for RSS. Maybe it's asking a podcast app where its episodes come from.

So when I read that something has been replaced, I now try to work out what would break if I took it away. You can do that with the stack below. Pull out **Protocol** and the tools are all still there, but the agent can't find them. Pull out **Skill** and it uses a tool once and says that everything looks fine, because nothing told it to check. I drew those four layers myself, and one of them may be gone in a year.

<!-- toy -->
