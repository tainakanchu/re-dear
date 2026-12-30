/** The words on the image. Nothing here counts what a person has been to: fans are not to be compared. */
export const letterText = {
  greeting: "Dear Sweet John,",
  closing: "Yours truly,",
  /** Signs the letter when no nickname is given. */
  someone: "台下的我",
  // Thanks and two years alone would read as a farewell.
  thanks: ["有你們的晚上，", "我都好好收著。", "謝謝，下次見。"],
  /** What the pale prints are, before the last line of the thanks; the second form is for a single one. */
  missed: {
    nights: ["沒去到的那幾晚，", "也留了位子。"],
    night: ["沒去到的那一晚，", "也留了位子。"],
  },
  letter: {
    opening: ["十年前的那封信，我收到了。", "這是我的回信。"],
    /** Leads into the list of nights; the second form is for a single one. */
    nights: ["謝謝你們一直唱到現在。", "這些晚上，我都好好收著。"],
    night: ["謝謝你們一直唱到現在。", "這個晚上，我一直好好收著。"],
    ending: "下次見。",
  },
  cover: {
    choosePhoto: "選一張你的照片",
    photoStays: "照片不會離開這台裝置",
  },
  /** On the envelope at the beginning of the film: the title of the page. */
  film: { title: "回信", byHand: "Re: Dear" },
  footer: { page: "回信：最初的十年", unofficial: "歌迷自製，非官方" },
} as const;
