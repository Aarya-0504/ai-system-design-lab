# AI System Design Lab

**[Open the interactive learning guide](https://ai-system-design-lab-aarya.wanderingheather64.chatgpt.site/)**

An interactive companion to Amit Shekhar's [AI System Design guide](https://github.com/amitshekhariitbhu/ai-system-design). The complete source text is included as `dist/source.md` under its Apache 2.0 license. The lab adds a staged curriculum, search, browser-local progress and notes, knowledge checks, a design sandbox, and an illustrative token-cost calculator.

Each lesson now opens with a concrete practice scenario and a revealable design decision. The 225 Outcome School articles linked from the source were checked for working pages and indexed by title and cover image. Related article links and their images appear in the matching lessons. The examples in `dist/examples.js` are original teaching scenarios; the linked article images remain hosted by Outcome School and are attributed in the interface.

Open `dist/index.html` in a browser, or serve `dist/` with any static HTTP server. No build or dependencies are required. Progress and notes are stored only in the current browser's local storage.

To refresh the article index later, run `node research-articles.cjs` with internet access, then `node build-content.cjs`. This updates `dist/articles.js`.

