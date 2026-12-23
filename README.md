# Fachwerk Deutsch

German from A1 to C2: 78 lessons with 4,480 tasks, 60 stories, 60 articles, 1,374 sentences to translate, 1,251 flashcards with audio, and games.
Plain HTML, CSS and JavaScript. Nothing to install.

The name: *Fachwerk* is the timber frame of old German houses. Grammar is the frame of a language, words fill it.

## Put it online with GitHub Pages

1. Create a new public repository on GitHub, for example `deutsch`, or open the one you already have.
2. Unzip this package first. In the repository choose **Add file**, then **Upload files**. GitHub takes up to 100 files at a time in the browser, so do it in three rounds. **Drag** the folders into the page: the "choose your files" link cannot pick folders. Wait until all files are listed, then click **Commit changes**.
   - Round 1: the folder `lessons` (84 files)
   - Round 2: the folder `stories`, the folder `assets` and all the single files next to them (80 files)
   - Round 3: the folder `articles` (60 files)
3. `index.html` must be at the top level of the repository, not inside another folder. Your saved progress stays as long as the address of the site stays the same. If an older version of this site without folders is already there, its old lesson and story files are no longer used. They do no harm, and you can delete them.
4. Open **Settings**, then **Pages**. Under **Source** choose **Deploy from a branch**, pick the branch `main` and the folder `/ (root)`, then click **Save**.
5. After a minute or two the site is at `https://YOUR-NAME.github.io/deutsch/`.

## What is where

- Top level: home, the six level pages, stories, articles, flashcards, translate, games, tables, my mistakes
- `lessons`: all lessons and level tests
- `stories` and `articles`: one file per text
- `assets`: the program (`app.js`), the design (`style.css`) and the fonts

## Change something

- Text: open the lesson's `.html` file and edit it. The explanations are normal HTML.
- Exercises, flashcards and sentences: they are in the block `<script type="application/json" id="data">` near the end of each page. In `choose` tasks the first option in `o` is the right one; the page shuffles them. In `translate.html`, `a` lists all accepted translations.
- Stories: each word is a `<span class="w">`. `data-m` is the meaning, `data-a` the Artikel, `data-l` the basic form, `data-p` the plural.
- Colours, day and night: `assets/style.css`, first two blocks.

## Good to know

- Progress, streak and saved words stay in the visitor's own browser. The site itself sets no cookies and uses no tracking.
- **Download**, **Upload** and **Reset** at the bottom of every page: save your progress as a file, load it on another device, or start again.
- The study timer at the top keeps running from page to page. If the site is closed for more than five minutes, it stops at the moment you closed it.
- The audio uses the German voice built into the browser or device. If there is none, the flashcard page says so.
- Lessons, stories, articles and drawings were written and drawn for this site. Proverbs and set phrases are common property of the language.
- The gender and plural of the nouns in the stories were checked against the open word list `german-nouns` (data from Wiktionary, CC BY-SA 4.0).
- The two fonts are under the SIL Open Font License, see `assets/FONT-LICENSES.txt`. Keep that file.
