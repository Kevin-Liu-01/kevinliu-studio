My laptop was crawling, so I looked. Seven dev servers were running. I had asked for each of them, or an agent had, and nobody had closed a single one.

Closing them was the easy part. What bothered me was that neither of us could see they were still there.

## See what is running

On a Mac, this lists everything listening on a port:

```bash
lsof -nP -iTCP -sTCP:LISTEN
```

You get a program name, a process ID and a port. For one port, ask for it by number:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

Then find out whose it is before you touch it. This prints when it started and the full command:

```bash
ps -o pid,lstart,command -p 12345
```

## Why they pile up

Starting a dev server starts a family. The package manager opens a shell, the shell opens Vite, Vite opens file watchers. Close the terminal tab and some of the children can live on.

Vite is also polite to a fault. If port 5173 is taken, it moves to 5174 and says so in a line nobody reads. The new one works, so you never notice the old one. Set [`strictPort`](https://vite.dev/config/server-options) to `true` and it stops with an error instead.

Agents make this much worse. They start servers all day and they do not get annoyed by a hot laptop.

## Stop exactly one thing

Press **Stop all of node** on the toy and watch your open tab go with it. That is what `pkill node` does. It matches a name, and your work has the same name as the mess.

Use the ID:

```bash
kill 12345
```

That sends `SIGTERM`, which asks. The process gets to save, close its files and leave. If it is still there a few seconds later, then insist:

```bash
kill -9 12345
```

Do the looking and the stopping close together. Once a process exits, the system can hand its number to something else.

## Check that it worked

`kill` tells you the signal was sent. It does not tell you anything stopped. Node has the same trap: [`subprocess.killed`](https://nodejs.org/api/child_process.html) turns true when the signal goes out, whether or not the process listened.

So ask again:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

No output means the port is free. Now it is done.

## Write it down when it starts

Hunting for strays is the backup plan. The better plan is to note who started a process, for what, on which port and how long it may live, at the moment it starts. Then cleaning up is reading a list.

I turned that into [Agent Broom](https://x.com/kevskgs/status/2070554268550258768), a small tool that shows an agent what is running, lets it pick exact targets, and checks afterward that they are gone. I start my own servers with a deadline now. When I forget one, it closes itself.

## Sources

- [Vite server options](https://vite.dev/config/server-options)
- [Node.js child processes](https://nodejs.org/api/child_process.html) and [signals](https://nodejs.org/api/process.html)
- [POSIX kill](https://man7.org/linux/man-pages/man1/kill.1p.html)
