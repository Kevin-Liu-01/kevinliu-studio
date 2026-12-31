One day in June my laptop slowed down until it was basically a slideshow. I looked at what was running and found [seven local web servers](https://x.com/kevskgs/status/2070554268550258768). Coding agents had started them while they were doing jobs for me. The jobs were finished and the servers were still going.

I was annoyed at the agents for a minute. But I was the one sitting at the laptop, and it took a slideshow for me to look. Each of those servers had a good reason to exist when it started. Nothing had ever been told when to stop.

So I made [Agent Broom](https://github.com/Kevin-Liu-01/Agent-Broom), a small skill with a few scripts behind it. It writes down what an agent starts, on which port and what for, so that stopping it later doesn't depend on anyone's memory. I also give servers a deadline now when I start them, and a forgotten one closes itself.

Both of those are only easy at the beginning. When I start a server I know exactly what it's for. By the time it's a problem I'm looking at a list of ports and guessing. The laptop below is kinder than mine was, because it tells you which two are in use. **Stop all of node** is the tempting button, and it also takes down the page you had open.

<!-- toy -->

The number seven puzzled me for a while. Why not find out at two? It turns out that when a server finds its usual port taken, it often [moves to the next one](https://vite.dev/config/server-options) and says so in a line of text that I don't read. That's polite, and most days I'm glad of it. But a server that refused to start would have told me about the first one that same minute.

I suspect I have other things like this, that went on quietly because each new one made room for itself. Browser tabs, certainly. There are probably subscriptions I'm still paying for because I once had a good reason.
