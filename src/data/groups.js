// 鶴観の調整対象となる10の精鋭グループ。
// map: 全体マップ上の位置(%)、patterns: 拡大マップ上の A/B/C 位置(%) と確認用スクリーンショット。
// 画像・パターン情報の出典: ねこしたさん「【原神】鶴観の精鋭の仕組みと調整方法」(note)

/** @typedef {'A'|'B'|'C'} Pattern */
/** @typedef {{x:number,y:number,screenshot:string}} PatternSpot */
/** @typedef {{id:string,name:string,icon:string,map:{x:number,y:number},zoomMap:string,patterns:Record<Pattern,PatternSpot>}} EliteGroup */

/** @type {EliteGroup[]} */
export const GROUPS = [
  {
    "id": "A",
    "name": "モシリ炎アビス",
    "icon": "https://wiki.hoyolab.com/_ipx/f_webp/https://bbs.hoyolab.com/hoyowiki/picture/enemy/Pyro%2520Abyss%2520Mage_icon.png",
    "map": {
      "x": 61,
      "y": 52
    },
    "zoomMap": "https://assets.st-note.com/img/1738372090-i0Dg36tAbTaRjEHlpQhPr5NY.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 57,
        "y": 54,
        "screenshot": "https://assets.st-note.com/img/1738372100-wkRfaQDElqCepTY12bHVJszm.jpg?width=1200"
      },
      "B": {
        "x": 53,
        "y": 46,
        "screenshot": "https://assets.st-note.com/img/1738372108-Ozf8gFbjTZEaGJMDx7qHAoVN.jpg?width=1200"
      },
      "C": {
        "x": 49,
        "y": 60,
        "screenshot": "https://assets.st-note.com/img/1738420209-Vs9IFoQq3dJxwOGv5RM7Xh0C.jpg?width=1200"
      }
    }
  },
  {
    "id": "B",
    "name": "モシリ雷アビス",
    "icon": "https://wiki.hoyolab.com/_ipx/f_webp/https://bbs.hoyolab.com/hoyowiki/picture/enemy/Electro%2520Abyss%2520Mage_icon.png",
    "map": {
      "x": 54,
      "y": 48
    },
    "zoomMap": "https://assets.st-note.com/img/1738419313-vIRa5KkjYBwznp1OSoUMZCLG.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 43,
        "y": 38,
        "screenshot": "https://assets.st-note.com/img/1738419367-4wCdF5eOLbmtVuDAURYSaIr1.jpg?width=1200"
      },
      "B": {
        "x": 48,
        "y": 48,
        "screenshot": "https://assets.st-note.com/img/1738419379-3mOLkEy16jefW0nvGlctzK9B.jpg?width=1200"
      },
      "C": {
        "x": 52,
        "y": 39,
        "screenshot": "https://assets.st-note.com/img/1738419389-Zm5ra9xD6JU2SKfNzeBHpIl1.jpg?width=1200"
      }
    }
  },
  {
    "id": "C",
    "name": "モシリ暴徒",
    "icon": "https://wiki.hoyolab.com/_ipx/f_webp/https://bbs.hoyolab.com/hoyowiki/picture/enemy/Rock%2520Shieldwall%2520Mitachurl_icon.png",
    "map": {
      "x": 59,
      "y": 43
    },
    "zoomMap": "https://assets.st-note.com/img/1738419512-Zn6ERGTQCwgakSrmVHjWztFY.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 50,
        "y": 25,
        "screenshot": "https://assets.st-note.com/img/1738419522-lgzSU9nI2x6ZYhkNfHqiPXOo.jpg?width=1200"
      },
      "B": {
        "x": 46,
        "y": 36,
        "screenshot": "https://assets.st-note.com/img/1738419532-g9URz8f04FckmJtAseBhu7Qj.jpg?width=1200"
      },
      "C": {
        "x": 55,
        "y": 39,
        "screenshot": "https://assets.st-note.com/img/1738419541-1IgcObQjl3dH4rwy2LNM6SP9.jpg?width=1200"
      }
    }
  },
  {
    "id": "D",
    "name": "チライ機兵",
    "icon": "assets/images/icons/ruin-cruiser-icon.webp",
    "map": {
      "x": 59,
      "y": 34
    },
    "zoomMap": "https://assets.st-note.com/img/1738419554-5Vfy0paPscJjSACn4DTvY3Mr.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 71.4,
        "y": 26.5,
        "screenshot": "https://assets.st-note.com/img/1738419563-xyMQ1nkuOjbpa6Dwm3KWoYh9.jpg?width=1200"
      },
      "B": {
        "x": 68.7,
        "y": 40.1,
        "screenshot": "https://assets.st-note.com/img/1738419572-YuweId6SiyKDBAtWgOlojQGa.jpg?width=1200"
      },
      "C": {
        "x": 72.6,
        "y": 42.2,
        "screenshot": "https://assets.st-note.com/img/1738419580-quLQMGeRlbfv0wSgmh8jCINt.jpg?width=1200"
      }
    }
  },
  {
    "id": "E",
    "name": "オイナ機兵",
    "icon": "assets/images/icons/ruin-cruiser-icon.webp",
    "map": {
      "x": 44,
      "y": 34
    },
    "zoomMap": "https://assets.st-note.com/img/1738419603-5ULFDgf1RN86dZQHnMJoSX3e.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 63.3,
        "y": 45.9,
        "screenshot": "https://assets.st-note.com/img/1738419683-Y3pzloUPmn861idxQvLaMNZy.jpg?width=1200"
      },
      "B": {
        "x": 56.8,
        "y": 49,
        "screenshot": "https://assets.st-note.com/img/1738419695-t41JA6FX2CeViT9GB3UOdhlK.jpg?width=1200"
      },
      "C": {
        "x": 59.3,
        "y": 26.3,
        "screenshot": "https://assets.st-note.com/img/1738419704-xdZlTOuatBockhDLVgsN4I3w.jpg?width=1200"
      }
    }
  },
  {
    "id": "F",
    "name": "オイナ暴徒",
    "icon": "https://wiki.hoyolab.com/_ipx/f_webp/https://bbs.hoyolab.com/hoyowiki/picture/enemy/Rock%2520Shieldwall%2520Mitachurl_icon.png",
    "map": {
      "x": 38,
      "y": 41
    },
    "zoomMap": "https://assets.st-note.com/img/1738419733-GNO1jErQmFh9p5yP423WgLaH.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 50.1,
        "y": 57.1,
        "screenshot": "https://assets.st-note.com/img/1738419747-YfBn7iOzKVekQRAJ9DParxlv.jpg?width=1200"
      },
      "B": {
        "x": 55,
        "y": 63.5,
        "screenshot": "https://assets.st-note.com/img/1738419755-5CmQ8u0hGFrsfRyZojIH2kpX.jpg?width=1200"
      },
      "C": {
        "x": 54,
        "y": 51.7,
        "screenshot": "https://assets.st-note.com/img/1738419763-zFvuEZK9nYgd61OsrM5NeRAP.jpg?width=1200"
      }
    }
  },
  {
    "id": "G",
    "name": "シリコロ暴徒",
    "icon": "https://wiki.hoyolab.com/_ipx/f_webp/https://bbs.hoyolab.com/hoyowiki/picture/enemy/Rock%2520Shieldwall%2520Mitachurl_icon.png",
    "map": {
      "x": 35,
      "y": 32
    },
    "zoomMap": "https://assets.st-note.com/img/1738419775-yxGHB6uJZpdh7VDzT2n85osX.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 50.5,
        "y": 37,
        "screenshot": "https://assets.st-note.com/img/1738586151-mkVNDUfHbGTQFJ7M9opaYRK2.jpg?width=1200"
      },
      "B": {
        "x": 44.6,
        "y": 40.5,
        "screenshot": "https://assets.st-note.com/img/1738419796-1mHqF5OyP6rEAoU3YZNcuQKj.jpg?width=1200"
      },
      "C": {
        "x": 55.5,
        "y": 37,
        "screenshot": "https://assets.st-note.com/img/1738419805-MF0UpPyI6cNzqldvXADiuEwg.jpg?width=1200"
      }
    }
  },
  {
    "id": "H",
    "name": "アウタケ東",
    "icon": "https://upload-static.hoyoverse.com/hoyolab-wiki/2023/04/21/132746206/f98aad8ddb6a41ae54eb9b81c63f58da_8280051482592802504.png",
    "map": {
      "x": 32,
      "y": 50
    },
    "zoomMap": "assets/images/maps/autake-east.webp",
    "patterns": {
      "A": {
        "x": 41.3,
        "y": 58.7,
        "screenshot": "https://assets.st-note.com/img/1738419821-2VtSLA5DROoJ0wBClZIxvMTu.jpg?width=1200"
      },
      "B": {
        "x": 36.6,
        "y": 54.8,
        "screenshot": "https://assets.st-note.com/img/1738419829-4evqad8bPjYEAmBfpZH9RuT1.jpg?width=1200"
      },
      "C": {
        "x": 42.4,
        "y": 53,
        "screenshot": "https://assets.st-note.com/img/1738419837-4tSaJMW6y7BzDZQ3fRC2LXqH.jpg?width=1200"
      }
    }
  },
  {
    "id": "I",
    "name": "アウタケ西",
    "icon": "https://upload-static.hoyoverse.com/hoyolab-wiki/2023/04/21/132746206/f98aad8ddb6a41ae54eb9b81c63f58da_8280051482592802504.png",
    "map": {
      "x": 23,
      "y": 48
    },
    "zoomMap": "assets/images/maps/autake-west.webp",
    "patterns": {
      "A": {
        "x": 33.7,
        "y": 41.6,
        "screenshot": "https://assets.st-note.com/img/1738419855-V8XBf5WexFzy60psuQGvmNdY.jpg?width=1200"
      },
      "B": {
        "x": 39,
        "y": 38.9,
        "screenshot": "https://assets.st-note.com/img/1738586173-KCQXfOlVjNtUoBn37qg5Fcu0.jpg?width=1200"
      },
      "C": {
        "x": 32.5,
        "y": 49,
        "screenshot": "https://assets.st-note.com/img/1738419868-YORuncAJ3DgLoZ560WwCv4Uq.jpg?width=1200"
      }
    }
  },
  {
    "id": "J",
    "name": "ワクカウ",
    "icon": "https://upload-static.hoyoverse.com/hoyolab-wiki/2023/04/21/132746206/c0b9fccb976922890793a88cefa44525_4478418637550120506.png",
    "map": {
      "x": 43,
      "y": 69
    },
    "zoomMap": "https://assets.st-note.com/img/1738419878-oLvIuKdDGVEc3RsO6UWrZFH4.jpg?width=1200",
    "patterns": {
      "A": {
        "x": 59.2,
        "y": 42,
        "screenshot": "https://assets.st-note.com/img/1738419900-C9ZW6JqmkxnVz5vBrKbAXtDo.jpg?width=1200"
      },
      "B": {
        "x": 43.5,
        "y": 48.2,
        "screenshot": "https://assets.st-note.com/img/1738419916-pQNEJcL0dXovR7jnTfa8qzeh.jpg?width=1200"
      },
      "C": {
        "x": 47.4,
        "y": 71.5,
        "screenshot": "https://assets.st-note.com/img/1738419933-zFKX9tqVyjMilUBRdJIWNYrH.jpg?width=1200"
      }
    }
  }
];

export const GROUP_IDS = GROUPS.map((g) => g.id);

/** @type {Pattern[]} */
export const PATTERNS = ['A', 'B', 'C'];

/** 狩り効率の良い、よく使われる配置（旧版の「環境配置」） */
export const RECOMMENDED = {"A":"C","B":"B","C":"C","D":"C","E":"C","F":"B","G":"C","H":"C","I":"C","J":"B"};
