// 1日の中で行える「ロード行動」。groups はその行動でロードされる（=周期が1つ進む）グループ。
// type: warp=ワープ / walk=歩き / boat=ボート / pocket=ポケットワープ

/** @typedef {'warp'|'walk'|'boat'|'pocket'} ActionType */
/** @typedef {{id:number,name:string,type:ActionType,groups:string[],note:string,images:string[],video:string|null}} LoadAction */

/**
 * 手間の重み。日数が同じプランの中から、より楽なものを選ぶために使う。
 * ワープは押すだけ、歩き・ポケワはルート取りに注意が要る、ボートは移動が長く誤ロードの危険もある。
 */
export const EFFORT = { warp: 1, pocket: 2, walk: 2, boat: 3 };

/** 周期ホールドを使う日の追加コスト（2人での段取り分） */
export const HOLD_DAY_EFFORT = 4;

export const TYPE_LABEL = { warp: 'ワープ', walk: '歩き', boat: 'ボート', pocket: 'ポケワ' };

/** @type {LoadAction[]} */
export const ACTIONS = [
  {
    "id": 2,
    "name": "ワープ②",
    "type": "warp",
    "groups": [
      "A",
      "D"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-02.webp"
    ],
    "video": null
  },
  {
    "id": 3,
    "name": "ワープ③",
    "type": "warp",
    "groups": [
      "A",
      "B",
      "C",
      "D",
      "E",
      "J"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-03.webp"
    ],
    "video": null
  },
  {
    "id": 4,
    "name": "ワープ④",
    "type": "warp",
    "groups": [
      "B",
      "C",
      "D",
      "E",
      "F"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-04.webp"
    ],
    "video": null
  },
  {
    "id": 5,
    "name": "ワープ⑤",
    "type": "warp",
    "groups": [
      "B",
      "E",
      "F",
      "G",
      "H",
      "I"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-05.webp"
    ],
    "video": null
  },
  {
    "id": 6,
    "name": "ワープ⑥",
    "type": "warp",
    "groups": [
      "A",
      "B",
      "C",
      "E",
      "F",
      "G",
      "H",
      "I"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-06.webp"
    ],
    "video": null
  },
  {
    "id": 7,
    "name": "ワープ⑦",
    "type": "warp",
    "groups": [
      "A",
      "J"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-07.webp"
    ],
    "video": null
  },
  {
    "id": 8,
    "name": "ワープ⑧",
    "type": "warp",
    "groups": [
      "J"
    ],
    "note": "ワープポイントに移動するだけの操作です。ロードが完了したら、影響範囲を広げないよう、一切移動はせずに他の場所に移動してください。",
    "images": [
      "assets/images/warps/warp-08.webp"
    ],
    "video": null
  },
  {
    "id": 9,
    "name": "ボート⑨",
    "type": "boat",
    "groups": [
      "A"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\n鶴観の七天神像の近くのボートポイントから向かってください",
    "images": [
      "https://assets.st-note.com/img/1740718483-AhlXqnUk7BWjzOoeZcR6D9Y4.jpg?width=1200"
    ],
    "video": null
  },
  {
    "id": 10,
    "name": "ボート⑩",
    "type": "boat",
    "groups": [
      "C",
      "D"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\n鶴観の七天神像の近くのボートポイントから向かってください",
    "images": [
      "https://assets.st-note.com/img/1740972735-fGwYadHbXy3MxPjqiACBrN0h.jpg?width=1200"
    ],
    "video": null
  },
  {
    "id": 11,
    "name": "ボート⑪",
    "type": "boat",
    "groups": [
      "B",
      "C",
      "D"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\n鶴観の七天神像の近くのボートポイントから向かってください",
    "images": [
      "https://assets.st-note.com/img/1741059429-fjJvq8DHOs5kcYNUmzW2dKrn.jpg?width=1200"
    ],
    "video": null
  },
  {
    "id": 12,
    "name": "ボート⑫",
    "type": "boat",
    "groups": [
      "D"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\n鶴観の七天神像の近くのボートポイントから向かってください",
    "images": [
      "https://assets.st-note.com/img/1740718519-C5t0WKmVepqoji19Rc2GZduf.jpg?width=1200"
    ],
    "video": null
  },
  {
    "id": 13,
    "name": "歩き⑬",
    "type": "walk",
    "groups": [
      "A",
      "B",
      "C",
      "J"
    ],
    "note": "ワープ8にワープした段階でワクカウもロードされます。\nその後、移動し、モシリ炎アビスとモシリ雷アビスとモシリ暴徒もロードします。\n目印は草です。\n※ワープ7からだと、アウタケ東とモシリ雷アビスのロード境界付近になり誤ロードのリスクが上がるため、8から向かってます\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1740019544-fjJrv5VwbpUgatR0FLMODEPG.png?width=1200",
      "https://assets.st-note.com/img/1740019502-2BkCqL4znrixluRm7FpjvhOQ.png?width=1200"
    ],
    "video": "https://youtu.be/2_xN2PYjrO4?si=0K03Yr1tl74NQ0MF"
  },
  {
    "id": 14,
    "name": "歩き⑭",
    "type": "walk",
    "groups": [
      "A",
      "B",
      "J"
    ],
    "note": "ワープ8にワープした段階でワクカウもロードされます。その後、移動し、モシリ炎アビスとモシリ雷アビスもロードします。目印は杭です。\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1739947858-im8E9AtCjsr501YZnHWuKxNJ.png?width=1200",
      "https://assets.st-note.com/img/1739947867-yxzY23VinFgkLKrCtmXqvG0B.png?width=1200"
    ],
    "video": "https://youtu.be/fDn-IKfIL-A?si=92PmIUWw-Vgvg34m"
  },
  {
    "id": 15,
    "name": "歩き⑮",
    "type": "walk",
    "groups": [
      "E",
      "G"
    ],
    "note": "他の精鋭をロードしないようにボートポイントから向かってください。（ポケワを置くかヤシオリ島から海を渡る）\n目印はミントです。\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1738380135-LlcU0487Xtbjduk9KzqT6sDa.png?width=1200",
      "https://assets.st-note.com/img/1740114869-zBxEZO2v3dAeQusnTYJ0WkNb.png?width=1200"
    ],
    "video": "https://youtu.be/FRZu8bq3SEY?si=Ra81bAbgAKu_DGqb"
  },
  {
    "id": 16,
    "name": "歩き⑯",
    "type": "walk",
    "groups": [
      "E",
      "F",
      "G"
    ],
    "note": "他の精鋭をロードしないようにボートポイントから向かってください。（ポケワを置くかヤシオリ島から海を渡る）目印はスイートフワラーと崖の隙間です。\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1743737811-wB7bQ5n9SjWA04tyDLsJROVf.png?width=1200",
      "https://assets.st-note.com/img/1743737778-7VAa6i9QBv2HjXslczhdKoTg.png?width=1200"
    ],
    "video": "https://youtu.be/2Ev8hvTaVgo?si=nR242nzcypbrcmbF"
  },
  {
    "id": 17,
    "name": "歩き⑰",
    "type": "walk",
    "groups": [
      "A",
      "H",
      "J"
    ],
    "note": "ワープ7にワープした段階でモシリ炎アビスとワクカウもロードされます。その後、移動し、アウタケ東もロードします。目標は雷石です。\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1738916671-ORDvWIt8zi692QxAJVKb1rlS.png?width=1200",
      "https://assets.st-note.com/img/1738916711-VnxAvW1qJdrGXlOzoHe8Mshk.png?width=1200"
    ],
    "video": "https://youtu.be/x8Zcoz0VjzY?si=42_j7YWlgBPT_zR3"
  },
  {
    "id": 18,
    "name": "ポケワ⑱",
    "type": "pocket",
    "groups": [
      "E"
    ],
    "note": "シリコロのボートポイントです。ポケワを置くのがおすすめですが、セイライ島やヤシオリ島から海を渡って来ても大丈夫です。",
    "images": [
      "https://assets.st-note.com/img/1738401375-T9NnmahGdqv30Ije4tbpZ6y5.jpg?width=1200",
      "https://assets.st-note.com/img/1738374779-0BuAKsWRnoTiSNbltd2qIv4H.png?width=1200"
    ],
    "video": null
  },
  {
    "id": 19,
    "name": "歩き⑲",
    "type": "walk",
    "groups": [
      "E",
      "F",
      "G",
      "I"
    ],
    "note": "オイナ機兵 + シリコロ暴徒 + オイナ暴徒 + アウタケ西 ロード位置\n目印はミントです。\n極力動画と同じように移動してください。",
    "images": [
      "https://assets.st-note.com/img/1741392581-OlQNcjt2W14iaRJymhSG0VdI.png?width=1200",
      "https://assets.st-note.com/img/1741392586-2SUxeY4fBXj7z918Tok0nqHu.png?width=1200"
    ],
    "video": "https://youtu.be/XbqcgyuE0vw?si=Xf3wZ57Y_nxWjBW8"
  },
  {
    "id": 20,
    "name": "ボート⑳",
    "type": "boat",
    "groups": [
      "H",
      "I"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\nヤシオリ島からボートで向かいます。\nシリコロ山付近の精鋭をロードしないように大回りしてください。",
    "images": [
      "https://assets.st-note.com/img/1740887637-KEB38rW94bPpH2YI6whCcQ7x.jpg?width=1200"
    ],
    "video": null
  },
  {
    "id": 21,
    "name": "ボート㉑",
    "type": "boat",
    "groups": [
      "I"
    ],
    "note": "意図せぬ精鋭をロードしないよう、目的までの移動ルートに気をつけてください。\nヤシオリ島からボートで向かいます。\nシリコロ山付近の精鋭をロードしないように大回りしてください。",
    "images": [
      "https://assets.st-note.com/img/1740464299-tWJOErwCv4B1cnPI57XmoMY3.jpg?width=1200"
    ],
    "video": null
  }
];
