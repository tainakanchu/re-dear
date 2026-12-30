# 回信 Re: Dear

寫給甜約翰 Sweet John 的一封回信。勾選 2016 到 2026 年去過的場次，做成一張圖，分享到 Instagram。

一封信放五場。去過更多的人，挑最喜歡的五場，想全部放上去也可以；不到五場的人，可以替沒去到的場次留個位子。這封信是用來道謝的，不是用來比誰去得多。

**這是歌迷的創作，不是官方內容**，和甜約翰、經紀公司都沒有關係，也沒有使用官方的照片、標誌或歌詞。

👉 <https://tainakanchu.github.io/re-dear/>

A fan-made page for the Taiwanese band Sweet John: pick the shows you were at, get one image, share it. Not affiliated with the band.

## 你的東西留在你的手機裡

沒有帳號，也沒有伺服器。選了哪些場次、署名寫了什麼，都只存在你的瀏覽器裡，換了瀏覽器就看不到。用 iPhone 的話，超過七天沒打開這一頁，紀錄可能會自動清掉，做好的圖記得存下來。照片不會上傳，也不會存起來；圖片和影片都是在你的手機上做出來的。唯一的外部連線是 Google Fonts 的字體檔。

## 場次資料

`data/shows.json` 一場一行，每一場都附上查證的來源。

- 收錄 2016 年 1 月 1 日到 2026 年 12 月 24 日的專場、聯合演出、音樂祭、校園場，以及城市、品牌、市集與節慶活動的現場演出。
- 校園場留下的公開紀錄比較少，漏掉的會比其他場次多。
- 在別人的演唱會當嘉賓、廣播和沒有演出的講座不收。清單裡沒有的場次，可以在網頁上自己加。
- 發現漏掉或寫錯的場次，歡迎開 issue 告訴我們，請附上可以查證的連結，例如售票頁、場館公告，或當天的貼文與影片。

| 欄位 | 說明 |
| --- | --- |
| `id` | 日期加城市，例如 `2018-03-17-kaohsiung`。公開後就不再更改，日期訂正時也一樣，因為大家選好的場次是用它記住的 |
| `tour` | `data/tours.json` 裡的巡演，其中 `kind` 是 `oneman` 的會列在「專場」。音樂祭與活動是 `festivals`，校園場是 `campus` |
| `title` | 音樂祭、活動與校園場的名稱 |
| `city`、`venue` | 一律用繁體中文。「地點」的選項就是 `city`，同一個地方只用一種寫法。校園場的 `venue` 是學校的正式名稱，不寫「國立」、「私立」或「臺北市立」；在校外舉辦的，寫場館 |
| `category` | `oneman` 專場、`coheadline` 聯合演出、`milestone` 特別場、`festival` 音樂祭與活動、`campus` 校園場 |
| `with` | 同台或嘉賓 |
| `confidence` | `confirmed` 已查證、`likely` 有公告或報導，但沒有當場的紀錄 |
| `sources` | 查證用的連結 |

`data/schools.json` 是學校的正式名稱和大家平常的叫法，例如政治大學和政大。清單上寫的是平常的叫法，兩種都搜尋得到。

## 開發

需要 Node.js 和 pnpm，pnpm 的版本寫在 `package.json`。

```bash
pnpm install
pnpm dev
```

```bash
pnpm typecheck
pnpm test
pnpm build
```

推送到 `master` 之後，GitHub Actions 會部署到 GitHub Pages。

| 位置 | 內容 |
| --- | --- |
| `src/art/` | 每一場的圖案，以及把信畫在 canvas 上的程式 |
| `src/lib/`、`src/state/` | 清單的分組與搜尋、瀏覽器裡的儲存 |
| `src/share/` | 分享、存圖、影片檔與貼文文字 |
| `src/ui/` | 畫面 |
| `src/text.ts` | 網頁上的所有文字 |

`pnpm dev` 之後打開 `/art.html`，可以一次看到所有圖案和三種信。

## 素材

圖案是為這個網頁重新畫的。字體來自 Google Fonts，採用 SIL Open Font License：Noto Serif TC、Noto Serif JP、芫荽 Iansui、Klee One、Nothing You Could Do。影片檔用未經修改的 [Mediabunny](https://github.com/Vanilagy/mediabunny) 寫成，採用 MPL-2.0。
