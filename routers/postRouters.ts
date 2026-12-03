// @ts-nocheck
import express from "express";
import * as database from "../controller/postController";
const router = express.Router();
import { ensureAuthenticated } from "../middleware/checkAuth";
import { use } from "passport";

router.get("/", async (req, res) => {
  const posts = await database.getPosts(20);
  const user = await req.user;
  res.render("posts", { posts, user });
});

router.get("/create", ensureAuthenticated, (req, res) => {
  res.render("createPosts");
});



router.post("/create", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const { title, link, description, subgroup } = req.body;
  const user = await req.user;


  if (!user) {
    res.redirect("/auth/login");
    return;
  }
  if (
    typeof title !== "string" ||
    typeof link !== "string" ||
    typeof description !== "string" ||
    typeof subgroup !== "string"
  ) {
    res.status(400).send("Invalid input data");
    return;
  }
  // Remove unnecessary whitespace
  const cleanTitle = title.trim();
  const cleanLink = link.trim();
  const cleanDescription = description.trim();
  const cleanSubgroup = subgroup.trim();

  if (!cleanTitle) {
    res.status(400).send("Title is Required");
    return;
  }
  // Validate subgroup
  if (!cleanSubgroup) {
    res.status(400).send("Subgroup is required");
    return;
  }

  // Validate link and description
  if (!cleanLink && !cleanDescription) {
    res.status(400).send("A link or description is required");
    return;
  }

  // Validate URL if provided
  if (cleanLink) {
    try {
      const url = new URL(cleanLink);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        res.status(400).send("Invalid URL protocol");
        return;
      }
    } catch {
      res.status(400).send("Invalid URL");
      return;
    }
  }

  const post = await database.addPost(cleanTitle, cleanLink, user.id, cleanDescription, cleanSubgroup);
  res.redirect(`/posts/show/${post.id}`)
});

router.get("/show/:postid", async (req, res) => {
  const post_id = Number(req.params.postid)
  const post = await database.getPost(post_id)
  const user = await req.user
  if (!post) {
    res.status(404).send("Page Not Found")
    return;
  }
  res.render("individualPost", { post, user });
});


//Edit Post
router.get("/edit/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const post_id = Number(req.params.postid);
  // Validate post ID
  if (!Number.isInteger(post_id) || post_id <= 0) {
    res.status(400).send("Invalid Post ID");
    return;
  }
  const post = await database.getPost(post_id);
  const user = await req.user;

  if (!user) {
    res.redirect("/auth/login");
    return;
  }

  if (!post) {
    res.status(404).send("Post Not Found");
    return;
  }
  if (post.creator.id !== user.id) {
    res.status(403).send("You are not authorized to edit this post");
    return;
  }
  res.render("editPost", { post, user });
});


// Update
router.post("/edit/:postid", ensureAuthenticated, async (req, res) => {
  const post_id = Number(req.params.postid);

  // Validate post ID
  if (!Number.isInteger(post_id) || post_id <= 0) {
    res.status(400).send("Invalid Post ID");
    return;
  }

  // Retrieve authenticated user
  const user = await req.user;

  if (!user) {
    res.redirect("/auth/login");
    return;
  }

  // Retrieve existing post
  const post = await database.getPost(post_id);

  if (!post) {
    res.status(404).send("Post Not Found");
    return;
  }

  // Verify post ownership
  if (post.creator.id !== user.id) {
    res.status(403).send("You are not authorized to edit this post");
    return;
  }

  // Extract submitted form data
  const { title, link, description, subgroup } = req.body;

  // Validate input types
  if (
    typeof title !== "string" ||
    typeof link !== "string" ||
    typeof description !== "string" ||
    typeof subgroup !== "string"
  ) {
    res.status(400).send("Invalid input data");
    return;
  }

  // Remove unnecessary whitespace
  const cleanTitle = title.trim();
  const cleanLink = link.trim();
  const cleanDescription = description.trim();
  const cleanSubgroup = subgroup.trim();

  // Validate title
  if (!cleanTitle) {
    res.status(400).send("Title is required");
    return;
  }

  // Validate subgroup
  if (!cleanSubgroup) {
    res.status(400).send("Subgroup is required");
    return;
  }

  // Validate link and description
  if (!cleanLink && !cleanDescription) {
    res.status(400).send("A link or description is required");
    return;
  }

  // Validate URL if provided
  if (cleanLink) {
    try {
      const url = new URL(cleanLink);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        res.status(400).send("Invalid URL protocol");
        return;
      }
    } catch {
      res.status(400).send("Invalid URL");
      return;
    }
  }

  // Update existing post
  const updatedPost = await database.editPost(post_id, {
    title: cleanTitle,
    link: cleanLink,
    description: cleanDescription,
    subgroup: cleanSubgroup
  });

  // Verify successful update
  if (!updatedPost) {
    res.status(404).send("Post Not Found");
    return;
  }

  // Redirect to updated post
  res.redirect(`/posts/show/${updatedPost.id}`);
});

//Delete confirmation
router.get("/deleteconfirm/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const post_id = Number(req.params.postid);

  if (!Number.isInteger(post_id) || post_id <= 0) {
    res.status(400).send("Invalid Post ID");
    return;
  }
  const user = await req.user
  if (!user) {
    res.redirect("/auth/login");
    return;
  }
  const post = await database.getPost(post_id);
  if (!post) {
    res.status(404).send("Page Not Found")
    return;
  }

  if (post.creator.id !== user.id) {
    res.status(403).send("Not owner");
    return;
  }

  res.render('deleteConfirm', { post, user })
});


router.post("/delete/:postid", ensureAuthenticated, async (req, res) => {
  // ⭐ TODO
  const post_id = Number(req.params.postid);

  if (!Number.isInteger(post_id) || post_id <= 0) {
    res.status(400).send("Invalid Post ID");
    return;
  }
  const user = await req.user
  if (!user) {
    res.redirect("/auth/login");
    return;
  }
  const post = await database.getPost(post_id);
  if (!post) {
    res.status(404).send("Page Not Found")
    return;
  }
  if (post.creator.id !== user.id) {
    res.status(403).send("Not owner");
    return;
  }
  const action = req.body.action;
  if (action === "cancel") {
    res.redirect(`/posts/show/${post_id}`);
    return;
  } else if (action === "delete") {
    const deleted = await database.deletePost(post_id);
    console.log("Deletion result:", deleted);
    if (deleted) {
      res.redirect(`/subs/show/${encodeURIComponent(post.subgroup)}`);
      return;
    } else if (!deleted) {
      res.status(404).send("Not Found")
      return;
    }
  } else {
    res.status(400).send("Invalid action");
    return;
  }
});

router.post(
  "/comment-create/:postid",
  ensureAuthenticated,
  async (req, res) => {
    // ⭐ TODO
    const post_id = Number(req.params.postid);

    if (!Number.isInteger(post_id) || post_id <= 0) {
      res.status(400).send("Invalid Post ID");
      return;
    }
    const user = await req.user
    if (!user) {
      res.redirect("/auth/login");
      return;
    }
    const post = await database.getPost(post_id);
    if (!post) {
      res.status(404).send("Page Not Found");
      return;
    }
    const description = req.body.description;
    if (typeof description !== "string") {
      res.status(400).send("Invalid comment input");
      return;
    }
    const cleanComment = description.trim();
    if (!cleanComment) {
      res.status(400).send("Comment cannot be empty");
      return;
    }
    const newComment = await database.addComment(post_id, user.id, cleanComment);
    if (!newComment) {
      res.status(500).send("Failed to create comment");
      return;
    }
    res.redirect(`/posts/show/${post_id}`)
  }
);

export default router;
