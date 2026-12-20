/* 動画で学ぼう！法定研修 ― 動画と研修項目のデータ（このファイルだけ直せば、ページの数字・一覧・絞り込みが変わる）

   ■ 研修項目（topics）
     req … サービスごとの区分。出典は国の資料（2026-12-19 に原本で確認）。
       "◎" 義務 … 厚生労働省令（各サービスの「人員、設備及び運営に関する基準」）と解釈通知で、研修の実施が決まっているもの。
                  虐待防止・感染症・BCP は全サービス／身体的拘束等は GH・特定施設・施設3種／事故防止は施設3種。
                  回数（解釈通知）：訪問・通所は年1回以上（虐待防止は新規採用時にも必ず）、GH・特定施設・施設3種は年2回以上＋新規採用時。
                  例：居宅基準 第37条の2、解釈通知の改正通知（令和3年 www.mhlw.go.jp/content/12404000/000772386.pdf ほか）
       "○" 情報公表 … 厚生労働省「『介護サービス情報の公表』制度の施行について」別添2「運営情報調査票」（令和8年度版。
                  介護保険最新情報 Vol.1535・令和8年8月14日。www.mhlw.go.jp/content/12300000/001738996.zip）で、
                  「〇〇に関する研修の実施記録がある」と確認・公表される項目（◎のものを除く）。
     plan … 令和9年度から研修を義務にする案が出ているサービスに "案"（介護保険最新情報 Vol.1560・令和8年12月15日、パブコメ中）。
             決まったら req を "◎" にし、plan から消す。
     認知症介護基礎研修（資格のない職員。訪問介護は対象外）は別の制度の受講義務なので、◎ には入れず注記にする。

   ■ 動画（videos）
     題名は、いまの VIDEO ページのサンプル動画（YouTube の題名「動画で法定研修を学ぼう！！＜〇〇編＞」）から。
     長さ（min・sec）は全編の長さ。確かめられたものだけ入れる。
     分からないものは null（画面では「確認中」と出る）。
     lecturer … 講師の id（下の lecturers）。分からなければ空欄。
     sample … サンプル動画の YouTube ID（公開中の短い動画）。ページで流すのは、下の samples に入れたものだけ。
     全編の動画の ID は公式LINEの受講者向けなので、このページには書かない。
     img … サムネ（YouTube のサムネを写したもの）。about … 動画の特徴。YouTube の説明欄の章立てから書いた。
     skill: true … 法定研修ではなく「スキルアップ研修」の動画（公式LINEの一覧の区分。一覧に札が付く）。
     confirm: true … 載せるかどうか協会に確認中（一覧に「確認中」の札が付き、冒頭の数には入れない）。
*/
window.ZV_DATA = {
  updated: "2026-12-19",

  services: [
    { id: "houmon",  short: "訪問介護",       name: "訪問介護" },
    { id: "tsusho",  short: "通所介護",       name: "通所介護（デイサービス）" },
    { id: "gh",      short: "グループホーム", name: "認知症対応型共同生活介護（グループホーム）" },
    { id: "tokutei", short: "特定施設",       name: "特定施設入居者生活介護" },
    { id: "tokuyo",  short: "特養",           name: "介護老人福祉施設（特別養護老人ホーム）" },
    { id: "roken",   short: "老健",           name: "介護老人保健施設" },
    { id: "iryoin",  short: "介護医療院",     name: "介護医療院" }
  ],

  topics: [
    { id: "ninchi",   short: "認知症ケア",     name: "認知症及び認知症ケアに関する研修",
      req: { houmon: "○", tsusho: "○", gh: "○", tokutei: "○", tokuyo: "○", roken: "○", iryoin: "○" } },
    { id: "privacy",  short: "プライバシー保護", name: "利用者のプライバシーの保護の取組に関する研修",
      req: { houmon: "○", tsusho: "○", gh: "○", tokutei: "○", tokuyo: "○", roken: "○", iryoin: "○" } },
    { id: "kosoku",   short: "身体拘束の適正化", name: "身体的拘束等の適正化のための研修",
      req: { houmon: "○", tsusho: "○", gh: "◎", tokutei: "◎", tokuyo: "◎", roken: "◎", iryoin: "◎" }, plan: { tsusho: "案" } },
    { id: "gyakutai", short: "虐待防止",       name: "高齢者虐待防止のための研修",
      req: { houmon: "◎", tsusho: "◎", gh: "◎", tokutei: "◎", tokuyo: "◎", roken: "◎", iryoin: "◎" } },
    { id: "rinri",    short: "倫理・法令遵守", name: "倫理及び法令遵守に関する研修",
      req: { houmon: "○", tsusho: "○", gh: "○", tokutei: "○", tokuyo: "○", roken: "○", iryoin: "○" } },
    { id: "jiko",     short: "事故の予防",     name: "事故の発生予防又はその再発の防止に関する研修",
      req: { houmon: "○", tsusho: "○", gh: "○", tokutei: "○", tokuyo: "◎", roken: "◎", iryoin: "◎" }, plan: { houmon: "案", tsusho: "案", gh: "案", tokutei: "案" } },
    { id: "kinkyu",   short: "緊急時の対応",   name: "事故の発生等緊急時の対応に関する研修",
      req: { houmon: "○", tsusho: "○", gh: "○", tokutei: "○", tokuyo: "○", roken: "○", iryoin: "○" } },
    { id: "kansen",   short: "感染症・食中毒", name: "感染症及び食中毒の発生の予防及びまん延の防止に関する研修",
      req: { houmon: "◎", tsusho: "◎", gh: "◎", tokutei: "◎", tokuyo: "◎", roken: "◎", iryoin: "◎" } },
    { id: "bcp",      short: "BCP",            name: "業務継続計画（BCP）に関する研修",
      req: { houmon: "◎", tsusho: "◎", gh: "◎", tokutei: "◎", tokuyo: "◎", roken: "◎", iryoin: "◎" } },
    { id: "iryo",     short: "医療",           name: "医療に関する教育、研修",
      req: { tokuyo: "○" } },
    { id: "terminal", short: "ターミナルケア", name: "ターミナルケアに関する研修",
      req: { tokuyo: "○", iryoin: "○" } },
    { id: "seishin",  short: "精神的ケア",     name: "精神的ケアに関する研修",
      req: { tokuyo: "○" } },
    { id: "saigai",   short: "非常災害",       name: "非常災害時の対応に関する研修",
      req: { tsusho: "○", gh: "○", tokutei: "○", tokuyo: "○", roken: "○", iryoin: "○" } },
    { id: "yobo",     short: "介護予防",       name: "介護予防及び要介護度進行予防に関する研修",
      req: { tokutei: "○" } },
    { id: "setsugu",  short: "接遇",           name: "接遇に関する研修",
      req: { houmon: "○" } },
    /* ここから下は、◎・○ のどちらの資料にも項目がないテーマ（req は空。対応表には出さない）。
       duty … 事業所ごとの研修ではなく、法律で法人（事業主）に義務があるテーマ。一覧に札で出る。
              ハラスメント：義務は「防止の措置」（方針の周知・相談窓口など）で、研修の回数の決まりはない（2026-12-20 国の資料で確認） */
    { id: "harass",   short: "ハラスメント防止", name: "ハラスメント防止に関する研修", req: {}, duty: "法人（事業主）の義務に対応" },
    { id: "ict",      short: "ICT機器",        name: "ICT機器に関する研修", req: {} },
    { id: "nyuyoku",  short: "入浴介助",       name: "入浴介助の基礎研修", req: {} }
  ],

  /* 講師。
     肩書きは、いまのもの（令和8年4月からの体制）。動画の収録時とちがうことがある。
     check … まだ確かめられていないこと。講師紹介のページに「確認中」の印で出る。確かめたら空欄にする。
     photo は img/ に置いた写真のパス（3:4 の縦長）。空欄なら「写真準備中」の枠が出る。
     動画の lecturer にこの id を入れると、講師紹介のページに「担当している動画」として自動で並ぶ。 */
  lecturers: [
    { id: "t1", name: "上本 純也", kana: "うえもと じゅんや",
      role: "社会福祉法人フラワー園 施設ゼネラルマネージャー（特別養護老人ホームフラワー園・特別養護老人ホームあんのん 事業所長）",
      photo: "img/teacher-t1.jpg", license: "", career: "", message: "", check: "" },
    { id: "t2", name: "三浦 有貴", kana: "みうら ゆき",
      role: "社会福祉法人フラワー園 在宅ゼネラルマネージャー（デイサービスセンター西日置フラワー園・まちあい処〜おかってDAY〜 事業所長）",
      photo: "img/teacher-t2.jpg", license: "", career: "", message: "", check: "" },
    { id: "t3", name: "服部 聖", kana: "はっとり さとし",
      role: "社会福祉法人フラワー園 特別養護老人ホームフラワー園 介護リーダー",
      photo: "img/teacher-t3.jpg", license: "介護福祉士", career: "", message: "", check: "ふりがなを確認中" },
    { id: "t4", name: "鯉江 礼子", kana: "こいえ あやこ",
      role: "社会福祉法人フラワー園 デイサービスセンター西日置フラワー園 主任生活相談員",
      photo: "img/teacher-t4.jpg", license: "", career: "", message: "", check: "" },
    { id: "t5", name: "大道 陽介", kana: "おおみち ようすけ",
      role: "社会福祉法人フラワー園 特別養護老人ホームあんのん（動画の収録時）",
      photo: "img/teacher-t5.jpg", license: "", career: "", message: "", check: "いまの所属・肩書きを確認中" },
    { id: "t6", name: "山﨑 朱美", kana: "やまざき あけみ",
      role: "社会福祉法人フラワー園 まちあい処〜おかってDAY〜 介護職員",
      photo: "img/teacher-t6.jpg", license: "介護福祉士", career: "", message: "", check: "" },
    { id: "t7", name: "菅谷 由布子", kana: "すがや ゆうこ",
      role: "社会福祉法人フラワー園 特別養護老人ホームあんのん",
      photo: "img/teacher-t7.jpg", license: "", career: "", message: "", check: "肩書きを確認中" },
    { id: "t8", name: "高岡 里帆", kana: "たかおか りほ",
      role: "社会福祉法人フラワー園 ケアハウスほっとはっと 生活相談員",
      photo: "img/teacher-t8.jpg", license: "作業療法士", career: "", message: "", check: "" },
    { id: "t9", name: "丸山 隼人", kana: "まるやま はやと",
      role: "株式会社結の樹 代表取締役",
      photo: "img/teacher-t9.jpg", license: "", career: "", message: "", check: "" },
    { id: "t10", name: "大関 美里", kana: "おおぜき みさと",
      role: "DASUケアLAB® 代表",
      photo: "img/teacher-t10.jpg", license: "", career: "", message: "", check: "いまの肩書きを確認中" },
    { id: "t11", name: "吉田 貴宏", kana: "よしだ たかひろ",
      role: "社会福祉法人フラワー園 業務執行理事・統括",
      photo: "img/teacher-t11.jpg", license: "", career: "", message: "", check: "" },
    { id: "t12", name: "山本 有厳", kana: "",
      role: "山本医院 院長",
      photo: "img/teacher-t12.jpg", license: "医師", career: "", message: "", check: "ふりがな・もう1つの所属の正式名を確認中" },
    { id: "t13", name: "曲 敏彰", kana: "まがり としあき",
      role: "株式会社結の樹 地域福祉推進室 室長",
      photo: "img/teacher-t13.jpg", license: "介護福祉士", career: "", message: "", check: "" }
  ],

  /* 「まずは、見てみる」に並べるサンプル（この順に並ぶ）。
     sample … videos の sample と同じ ID ／ img … サムネイル（16:9・640×360） */
  samples: [
    { sample: "qK1CwSIiizw", img: "img/sample-privacy.jpg" },
    { sample: "j4o-AwV-Xd0", img: "img/sample-harass.jpg" },
    { sample: "Bs55S1BHfUc", img: "img/sample-seishin.jpg" },
    { sample: "-PQARpTcI64", img: "img/sample-kosoku1.jpg" },
    { sample: "98xXJgRKjhQ", img: "img/sample-ninchi.jpg" },
    { sample: "UcYJ7ecy8Lc", img: "img/sample-rinri.jpg" }
  ],

  /* 公式LINEの動画一覧（19本・2026-12-19）と同じ順。長さは全編の動画で1本ずつ確認した。 */
  videos: [
    /* サンプルがある動画（サンプルの題名は YouTube で照合済み 2026-12-18） */
    { topic: "ninchi",   title: "認知症の理解編",               min: 28, sec: 51, lecturer: "t1", sample: "98xXJgRKjhQ",
      img: "img/video-ninchi.jpg", about: "4大認知症と症状の基本、パーソンセンタードケアの考え方。演習の振り返りつき。" },
    { topic: "privacy",  title: "プライバシー編",               min: 15, sec: 18, lecturer: "t10", sample: "qK1CwSIiizw",
      img: "img/video-privacy.jpg", about: "個人情報とプライバシーの違い、起こりやすいプライバシーの侵害、個人情報の取り扱いルール。" },
    { topic: "setsugu",  title: "接遇編",                       min: 22, sec: 46, lecturer: "t1", sample: "hulAdo10upg",
      img: "img/video-setsugu.jpg", about: "接遇に必要な関係性と、傾聴・共感のスキルを、3つのステップで。" },
    { topic: "kosoku",   title: "身体拘束編 その1",             min: 8,  sec: 49, lecturer: "t2", sample: "-PQARpTcI64",
      img: "img/video-kosoku1.jpg", about: "身体拘束とは何か、なぜしてはいけないのか、例外3原則とは。" },
    { topic: "kosoku",   title: "身体拘束編 その2",             min: 10, sec: 3,  lecturer: "t2", sample: "F7aVCr2IZwg",
      img: "img/video-kosoku2.jpg", about: "身体拘束をしてしまう理由と、ゼロに向けて具体的にできること。" },
    { topic: "jiko",     title: "事故防止編",                   min: 13, sec: 23, lecturer: "t5", sample: "I0rJxeotk8c",
      img: "img/video-jiko1.jpg", about: "転倒の要因をワークで考えます。防げない事故との仕分け、予防策と発生時の対策。" },
    { topic: "saigai",   title: "非常災害時の対応編",           min: 18, sec: 3,  lecturer: "t5", sample: "DNIoZkiCj6I",
      img: "img/video-saigai.jpg", about: "災害の種類、火災の煙、避難したあとに命を守る行動、BCPとは何か。" },
    { topic: "rinri",    title: "倫理・法令遵守編",             min: 15, sec: 37, lecturer: "t9", sample: "UcYJ7ecy8Lc",
      img: "img/video-rinri.jpg", about: "倫理とは何か、法令遵守の基礎、介護保険との関わり。ワークと例題つき。" },
    { topic: "seishin",  title: "精神的ケア編",                 min: 13, sec: 12, lecturer: "t8", sample: "Bs55S1BHfUc",
      img: "img/video-seishin.jpg", about: "介護の仕事とストレスの関わり、ストレスコーピング、アンガーマネジメント。" },
    { topic: "kansen",   title: "感染症と食中毒編",             min: 7,  sec: 25, lecturer: "t7", sample: "Z7u-w-To7sQ",
      img: "img/video-kansen.jpg", about: "食中毒の種類と予防の3原則、スタンダードプリコーション、正しい手洗いの方法。" },
    { topic: "yobo",     title: "介護予防と要介護度進行予防編", min: 7,  sec: 44, lecturer: "t8", sample: "Q2tBY-zRSds",
      img: "img/video-yobo.jpg", about: "介護予防とは何か、生活リハビリの考え方と実践。" },

    /* サンプルがない動画 */
    { topic: "harass",   title: "ハラスメント防止編",           min: 18, sec: 19, lecturer: "t11", sample: "j4o-AwV-Xd0",
      img: "img/video-harass.jpg", about: "ハラスメントの種類、セクハラの事例、防止に必要なこと、介護現場での対応。" },
    { topic: "terminal", title: "ターミナルケア編",             min: 14, sec: 4,  lecturer: "t12", sample: "",
      img: "img/video-terminal.jpg", about: "ターミナルケアの意義、終末期の身体的・精神的ケアの課題、アドバンスケアプランニング。" },
    { topic: "iryo",     title: "医療編",                       min: 18, sec: 10, lecturer: "t12", sample: "",
      img: "img/video-iryo.jpg", about: "身体の基本的な構造と機能、高齢者に多い疾患、介護職ができる医療的ケア。" },
    { topic: "gyakutai", title: "虐待防止編",                   min: 11, sec: 41, lecturer: "t3", sample: "",
      img: "img/video-gyakutai1.jpg", about: "高齢者虐待の定義と種別、スリーロック、身体拘束の廃止、不適切ケアを考えます。" },
    { topic: "ict",      title: "ICT機器編",                    min: 11, sec: 32, lecturer: "t3", sample: "", skill: true,
      img: "img/video-ict.jpg", about: "ICTとは何か、介護現場での導入事例、メリットとデメリット。" },
    { topic: "nyuyoku",  title: "入浴介助の基礎編",             min: 14, sec: 41, lecturer: "t13", sample: "", skill: true,
      img: "img/video-nyuyoku.jpg", about: "ケア技術の向上と安全なケア、入浴拒否が起こる理由、実際にあった困難事例。" },
    { topic: "jiko",     title: "事故防止編 part2",             min: 8,  sec: 47, lecturer: "t6", sample: "",
      img: "img/video-jiko2.jpg", about: "転倒の事例をもとに、4つの視点で要因を整理し、再発防止策を考えるワーク。" },
    { topic: "gyakutai", title: "虐待防止編 part2",             min: 12, sec: 53, lecturer: "t4", sample: "",
      img: "img/video-gyakutai2.jpg", about: "虐待が起きてしまう理由とグレーゾーン。事例のワークで、自分の判断の癖に気づく。" }
  ]
};
