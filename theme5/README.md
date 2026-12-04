# テーマ5：データベースとの連携


### 50. データベースとは何か

- データベースおよびRDBMSについて調査し，主要な特徴や用途を200字程度でまとめること．



### 51. SQLiteを用いたデータベースの作成

- SQLiteのコマンドラインツール（`sqlite3`コマンド）をインストールし，空のデータベースファイルを作成すること．
- `.tables`コマンドでテーブル一覧を表示すること．
- GUIで中身を確認したい場合は，DB Browser for SQLiteやVS Codeの拡張機能を使ってもよい．

解答

```
PS C:\Users\miyu_\web-service-100knock-2026\theme5> sqlite3 database.db
SQLite version 3.54.1 2026-10-16 14:45:20
Enter ".help" for usage hints.
SQLite-3.54 database.db-> .tables
SQLite-3.54 database.db-> .quit
```

中身が空っぽだからなにも返ってこない。


### 52. SQLでテーブルを作成

- 任意のデータ構造（例：ユーザ情報，商品情報等）を想定し，`CREATE TABLE`文でテーブルを作成すること．
- カラム名・型を工夫し，`PRIMARY KEY`，`NOT NULL`，`UNIQUE`などの制約を適切に設定すること．

解答

ユーザデータで作った。CREATE TABLEでテーブル作成

- id INTEGER PRIMARY KEY：整数型の主キー
- NOT NULL：空欄禁止
- UNIQUE：重複禁止

.tableで作ったテーブル名が、.scheme "テーブル名"でテーブルデータが出てくる。

<img width="406" height="239" alt="image" src="https://github.com/user-attachments/assets/01cd18f6-ac35-4377-a481-cd79bbfa2880" />


---

### 53. レコードの追加・検索

- `INSERT INTO`文でデータを追加し，`SELECT`文で検索すること．

解答
- INSERT INTO "テーブル名" (項目名)：テータ追加
- VALUEで各値を入れていく。'(シングルクオーテーション)を使わないとエラーが起きることがある。
- SELECT * FROM userdata;：usserdataというテーブルから*(全てのデータ)を選択して表示

<img width="347" height="167" alt="image" src="https://github.com/user-attachments/assets/5cb871c3-fd86-45cf-ad3d-6d2955b5b3e8" />


---

### 54. レコードの更新・削除

- `UPDATE`文でデータの一部を更新し，`DELETE`文でレコードを削除すること．
- `WHERE`句を付け忘れた場合に何が起こるかを確認し，注意点としてまとめること．

<img width="320" height="263" alt="image" src="https://github.com/user-attachments/assets/24497a2d-f363-4790-a117-7ed2b7f13df9" />

上がUPDATE, 下がDELETE

WHEREで行の場所指定を行っている。

emailをWHEREなしでやったとき

<img width="346" height="42" alt="image" src="https://github.com/user-attachments/assets/3676d2d1-a718-4953-b780-c094cdc1c462" />

このSQLには WHERE 句がないので、本来は全ユーザのメールアドレスを同じ miyu@false.com に変更しようとする。

でも、今回のテーブルには UNIQUE 制約が設定されているため、メールアドレスの重複が許されない。

ちなみにWHERE句なしでDELETEをすると全部消えるので注意。
