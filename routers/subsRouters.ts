// const { ensureAuthenticated } = require("../middleware/checkAuth");
import express from "express";
import * as database from "../controller/postController";
const router = express.Router();

router.get("/list", async (req, res) => {
  // ⭐ TODO
  const subs = await database.getSubs()
  res.render("subs", {subs});
});

router.get("/show/:subname", async (req, res) => {
  // ⭐ TODO
  const subName = req.params.subname
  const posts = await database.getPosts(20, subName)
  const user = await req.user
  res.render("sub", {user, subName, posts});
});

export default router;
