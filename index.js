import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "permalist",
  password: "2589",
  port: 5433,
})
db.connect();

async function baseData() {
  const TodoData = await db.query("SELECT * FROM items");
  let itemtodo = [];
  TodoData.rows.forEach((todolist) => {
    itemtodo.push(todolist);
  });
  return itemtodo;
}

app.get("/", async (req, res) => {
  const items_todo = await baseData();
  res.render("index.ejs", {
    listTitle: "Today",
    listItems: items_todo,
  });
});

app.post("/add", async (req, res) => {
  const item_add = req.body.newItem;
  try {
    await db.query(
      "INSERT INTO items (title) VALUES ($1)",
      [item_add]
    );
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.post("/edit", async (req, res) => {
  const edit_item_text = req.body.updatedItemTitle;
  const edit_item_id = req.body.updatedItemId;
  try {
    await db.query('UPDATE items SET title = $1 WHERE id = $2', [edit_item_text, edit_item_id]);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});

app.post("/delete", async (req, res) => {
  const delete_item_id = req.body.deleteItemId;
  try {
    await db.query('DELETE FROM items WHERE id = $1', [delete_item_id]);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).send('Internal Server Error');
  }
});
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
