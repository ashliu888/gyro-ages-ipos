# Gyrochronology age-axis plot (AAS iPoster)

Interactive plot of 70 nearby planet hosts on one age axis, with four lanes
(archival, gyro-interp, GyroNet, GPgyro). Hover for details, click to pin a host
across all lanes.

## Preview while you edit (VS Code)
1. Install the **Live Server** extension (Ritwick Dey).
2. Open this folder in VS Code, right-click `index.html`, choose **Open with Live Server**.
3. Save any file and the browser refreshes by itself.

## Which file changes what
| I want to change...                         | Edit this file      | Where |
|---------------------------------------------|---------------------|-------|
| Title, paragraph, footnote, legend wording, header label | `index.html` | comments mark each block |
| Default theme (periwinkle / paper / teal)   | `index.html`        | `data-theme` on the first line |
| Colors of a theme, dot colors, lane colors  | `css/styles.css`    | section 1 |
| Fonts (script, serif, sans, mono)           | `css/styles.css` + font link in `index.html` | section 2 |
| Background clouds, frosted glass strength, card roundness | `css/styles.css` | section 3 |
| Header row, big script title, paragraph, footnote | `css/styles.css` | section 4 |
| Font sizes inside the plot                  | `css/styles.css`    | section 5 |
| Dot look, range bars, grid lines            | `css/styles.css`    | section 6 |
| Pinned-star ring and age labels             | `css/styles.css`    | section 7 |
| Hover box look                              | `css/styles.css`    | section 8 |
| Hint pill, theme dots, legend               | `css/styles.css`    | section 9 |
| Calibrated age ranges, lane order, lane names | `js/config.js`    | A. METHODS |
| The 20% precision cut                       | `js/config.js`      | B |
| Axis length / tick spacing                  | `js/config.js`      | C |
| Plot height, lane spacing, dot size, scatter | `js/config.js`     | D |
| Hover-box and hint wording                  | `js/config.js` (E) and `js/chart.js` (section 4) | |
| How the plot behaves                        | `js/chart.js`       | sections 5 and 6 |
| Theme dots                                  | `js/theme.js` + `<div class="themes">` in `index.html` | delete both to remove |
| The data                                    | `data/hosts.js` (regenerate with `tools/make_hosts.py`) | |

Tip: to try a color quickly, open the browser's inspector (F12), change a `--variable`
under `:root[data-theme=...]`, then copy the value you like into `css/styles.css`.

## Update the data
    pip install pandas
    python tools/make_hosts.py path/to/Renamed_list.csv

## Put it on GitHub Pages
1. Create a new public repository on github.com (for example `gyro-ages-ipos`).
2. Upload everything in this folder (keep the folder structure), or use git:
       git init
       git add .
       git commit -m "iPoster plot"
       git branch -M main
       git remote add origin https://github.com/YOUR-NAME/gyro-ages-ipos.git
       git push -u origin main
3. On GitHub: **Settings -> Pages -> Build and deployment**: Source = *Deploy from a branch*,
   Branch = `main`, folder = `/ (root)`, then Save.
4. After a minute the plot is live at `https://YOUR-NAME.github.io/gyro-ages-ipos/`.

## Add it to the iPoster
- In the iPoster editor, use **Insert iFrame**. Only approved domains work there, so
  email iPoster support first with your GitHub Pages URL and ask them to approve it.
- Until approved, use **Insert Web Link** on a screenshot of the plot; the live page opens
  in a window inside the iPoster.
- Test hover and click on a touchscreen and with a mouse in the iPoster preview.
