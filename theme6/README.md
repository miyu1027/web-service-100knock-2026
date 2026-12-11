# テーマ6：ユーザ認証とセッション管理



### 60. 認証と認可の違い

- 「認証（Authentication）」と「認可（Authorization）」の違い，およびWebサービスでどのように使い分けるかを調査し，200字程度でまとめよ．


「認証（Authentication）」とは、「あなたは誰ですか？」とユーザが本人であることを識別・検証するプロセスである。 IDやメールアドレスの確認、パスワードの確認、顔指紋認証といった、ユーザの特徴・持っていること・知っていることについての確認を行う。

「認可（Authorization）」とは、「（認証された）あなたは何ができますか？」と、認証されたユーザに権限があるかを確認して、アクセスできるリソースや操作範囲を決定するプロセスである。 例として管理者メニューへのアクセス許可などがある。

認証が通った後、認可によって利用範囲が決まるため、webサービスでは認証→認可の順で実施される。



### 61. セッションとクッキーの仕組み

- セッションとクッキーの違い，Webサービスでの役割・仕組みを調査し，分かりやすく整理せよ．

- あわせて，トークン方式（JWT等）との違いにも簡単に触れること．


HTTPはステートレスな(状態を保持しない)プロトコルであり、そのままでは同一ユーザの1つ目のリクエストから2つ目のリクエストへ情報を引き継げないため、セッションという仕組みを使って同一ブラウザからの一連のリクエスト間で「状態」を共有する。 そのセッションIDを管理する方法の1つとして挙げられるのがクッキー。

クッキーは、サーバがユーザのブラウザに小さなデータ(重要性は低め)を保存させる仕組みで、そのデータはユーザのブラウザ(クライアント側)に保存される。 ここでいう小さいデータとはユーザID、ログイン状態を示すトークン、言語設定、テーマ設定、トラッキング用ID（広告など）などである。 クッキーの保存期間は、期限設定（永続的）またはブラウザ終了時（セッションクッキー）である。

一方で、セッションは、サーバ側でユーザの属性や状態(より機密性の高い情報)を一時的に管理する仕組みであり、サーバ側のメモリやデータベースに保存される。 具体的には、ログイン中かどうか、ログインユーザのID、カートの中身、一時的な操作状態を管理する(セッション管理)。 セッションの保存期間はブラウザを閉じたり、一定時間（タイムアウト）で終了する。

セッション自体はサーバにあるが、「どのセッションか」を識別するための セッションID が必要で、そのセッションIDをクッキーに入れて管理する。 クッキーはブラウザに保存されるデータ入れであり、セッションはサーバに保存されるユーザの状態そのものである。クッキーにセッションIDを入れて、セッション管理を行うのがwebの標準的な手法。



### 62. パスワードの安全な保存

- 生パスワード保存の危険性と，ハッシュ化・ソルトの意義を調査・整理せよ．

- パスワード保存に適したアルゴリズム（Argon2id，scrypt，bcrypt等）と，SHA-256などの汎用ハッシュをそのまま使ってはいけない理由を説明すること．


生パスワード保存とは、ユーザが入力したパスワードをそのままの平文でデータベースに保存すること。 これをすると、攻撃者がDBを入手するとすべてのユーザのパスワードが即座に分かってしまい、同じパスワードを使っている別サービスにまで二次被害が発生する。 また管理者がユーザパスワードをそのまま見ることができ、プライバシー侵害が発生する。 その他にも、パスワード流出に関してSQLインジェクション、設定ミス、バックアップ流出などの自己想定ができ、その被害を最小限にする工夫が必要になる。

ハッシュ化とは、ハッシュ関数という特殊な計算方法を用いて、元のデータを不可逆的に（元に戻せないように）固定長のランダムな文字列（ハッシュ値）に変換する処理である。 ハッシュ関数の大きな特徴は、一方向性（元に戻せない）、同じ入力からは必ず同じ出力になること、少し変えると全く違う出力になることである。

似たもので暗号化があるが、暗号化がデータを復号できる「可逆的」な処理であるのに対し、ハッシュ化は「不可逆的」であることが大きな違いである。

ハッシュ化を用いてパスワードそのままではなく、ハッシュ化したハッシュ値のみ保存することで、パスワードが生のまま漏れて悪用されることを防ぐことができる。 パスワードの安全な保管やデータの改ざん検知に応用できる。





### 63. ユーザ登録API



- ユーザ名とパスワードを受け取り，パスワードをハッシュ化してデータベースに登録するAPIを実装せよ．

- ハッシュ化にはNode.js標準の`crypto.scrypt`，または`bcrypt`／`argon2`パッケージを用いること．

- 既に存在するユーザ名の場合はエラーを返すこと．


提出物

- サーバサイドコード（Node.js＋Express＋DB連携）
- 動作確認（登録リクエスト例とDB登録例）のスクリーンショット

コードは63のフォルダ内にあります。

今回の実装では、Node.js標準の crypto モジュールにある scrypt を使用。

scrypt はパスワードの保存に適したハッシュ化アルゴリズム。

一般的なハッシュ関数であるSHA-256などと異なり、計算に時間とメモリを必要とするよう設計されている。


```

const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const crypto = require("crypto");
const { promisify } = require("util");

const app = express();
const PORT = 3000;

// JSON形式のリクエストを受け取る
app.use(express.json());

// scryptをPromise形式で使えるようにする
const scryptAsync = promisify(crypto.scrypt);

// データベースに接続
const db = new sqlite3.Database("./database.db");

// usersテーブルを作成
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL
    )
`, (err) => {
    if (err) {
        console.error("テーブル作成エラー:", err.message);
        process.exit(1);
    }

    console.log("データベースの準備ができました。");

    // ユーザ登録API
    app.post("/api/register", async (req, res) => {
        try {
            const { username, password } = req.body;

            // 入力チェック
            if (
                typeof username !== "string" ||
                typeof password !== "string" ||
                username.trim() === "" ||
                password === ""
            ) {
                return res.status(400).json({
                    error: "ユーザ名とパスワードを入力してください"
                });
            }

            // ユーザ名の前後の空白を除去
            const cleanUsername = username.trim();

            // ユーザ名の重複を確認
            const salt = crypto.randomBytes(16).toString("hex");

            // パスワードをハッシュ化
            const hash = await scryptAsync(password, salt, 64);

            const passwordHash = hash.toString("hex");

            // データベースに登録
            db.run(
                `INSERT INTO users (username, salt, password_hash)
                 VALUES (?, ?, ?)`,
                [cleanUsername, salt, passwordHash],
                function (err) {
                    if (err) {
                        // ユーザ名が重複している場合
                        if (err.code === "SQLITE_CONSTRAINT") {
                            return res.status(409).json({
                                error: "このユーザ名は既に使用されています"
                            });
                        }

                        console.error(err.message);
                        return res.status(500).json({
                            error: "登録に失敗しました"
                        });
                    }

                    res.status(201).json({
                        message: "ユーザ登録に成功しました",
                        userId: this.lastID
                    });
                }
            );

        } catch (err) {
            console.error(err);
            res.status(500).json({
                error: "サーバエラーが発生しました"
            });
        }
    });

    // サーバ起動
    app.listen(PORT, () => {
        console.log(`サーバが起動しました：http://localhost:${PORT}`);
    });
});

```

上：成功。下：失敗(名前がすでに登録されているから重複不可)

<img width="587" height="444" alt="image" src="https://github.com/user-attachments/assets/2eb33794-1245-469d-9a01-751617125958" />

データベースに登録されているか確認

<img width="569" height="209" alt="image" src="https://github.com/user-attachments/assets/5c478a05-35f8-4460-a6eb-2ce2d428b6a2" />




### 64. ログインAPI

- ユーザ名とパスワードでログインを受け付け，パスワードの照合（ハッシュ値の検証）を行い，結果を返すAPIを実装せよ．

- 失敗時のメッセージは「ユーザ名が存在しない」「パスワードが違う」を区別しないこと（理由も説明）．




### 65. セッション管理



- express-session等のミドルウェアを使い，ログイン後にセッション情報を保持すること．

- ログイン成功時にセッションIDを再生成（`req.session.regenerate`）し，その理由（セッション固定攻撃）を説明すること．




### 66. クッキー属性の設定と確認

- セッションIDを保持するクッキーに `HttpOnly`，`Secure`，`SameSite` 属性を設定し，デベロッパーツール（Applicationタブ）で確認せよ．

- 各属性が何を防ぐためのものかをまとめること．



### 67. ログアウト処理

- ログアウト時にセッションを破棄し，ユーザが認証済みでなくなる処理を実装せよ．



### 68. 認証が必要なページ／API



- ログインしていないと閲覧できないページまたはAPIエンドポイントを，ミドルウェア関数として実装せよ．

- 未認証の場合は401と適切なエラーメッセージを返すこと．




### 69. CSRF・XSS対策

- CSRF（クロスサイトリクエストフォージェリ）とXSS（クロスサイトスクリプティング）の脆弱性・対策法を調査し，概要をまとめること．

- 66で設定した`SameSite`属性や，テーマ3で扱った`textContent`がどの対策に当たるかも整理すること．

