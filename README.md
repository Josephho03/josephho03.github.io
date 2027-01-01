# My portfolio

### Open it: https://josephho03.github.io

[![The opening screen: my name beside a glowing fingerprint](assets/share.jpg)](https://josephho03.github.io)

The website of Ho Feng Sheng (Joseph), a cybersecurity graduate from APU, Kuala Lumpur.

## Things to try

- **Scan the fingerprint** on the first screen.
- **Do my job for five minutes:** find the flaws in a made-up app, report them and test the fix.
- **Defend the network** from twelve attacks around the globe.
- **Press `/`** to open the terminal. Seven flags are hidden in the site.

## How it's made

Plain HTML, CSS and JavaScript, with no framework and no build step. The fingerprint, portrait, globe, piano strings and paper plane are one set of points, drawn with WebGL2, that rearranges as you scroll.

| File | What is in it |
|---|---|
| `index.html` | The page |
| `style.css` | The design, including the phone layout |
| `main.js` | The practice tasks, terminal, piano, globe game and hiring page |
| `points.js` | The moving points |
| `shapes.js` | Data for the portrait and the maps |

To run it, serve the folder and open http://localhost:4173:

```bash
python -m http.server 4173
```
