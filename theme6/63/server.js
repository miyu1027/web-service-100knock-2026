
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
