
import { TComment, TPost, TUser, TVote, TPublicUser, TDecoratedPost, TDecoratedComment, TPostChanges } from "./types"
const users: Record<number, TUser> = {
  1: {
    id: 1,
    uname: "alice",
    password: "alpha",
  },
  2: {
    id: 2,
    uname: "theo",
    password: "123",
  },
  3: {
    id: 3,
    uname: "prime",
    password: "123",
  },
  4: {
    id: 4,
    uname: "leerob",
    password: "123",
  },
};

const posts: Record<number, TPost> = {
  101: {
    id: 101,
    title: "Mochido opens its new location in Coquitlam this week",
    link: "https://dailyhive.com/vancouver/mochido-coquitlam-open",
    description:
      "New mochi donut shop, Mochido, is set to open later this week.",
    creator: 1,
    subgroup: "food",
    timestamp: 1643648446955,
  },
  102: {
    id: 102,
    title: "2023 State of Databases for Serverless & Edge",
    link: "https://leerob.io/blog/backend",
    description:
      "An overview of databases that pair well with modern application and compute providers.",
    creator: 4,
    subgroup: "coding",
    timestamp: 1642611742010,
  },
};

const comments: Record<number, TComment> = {
  9001: {
    id: 9001,
    post_id: 102,
    creator: 1,
    description: "Actually I learned a lot :pepega:",
    timestamp: 1642691742010,
  },
};

const votes: TVote[] = [
  { user_id: 2, post_id: 101, value: +1 },
  { user_id: 3, post_id: 101, value: +1 },
  { user_id: 4, post_id: 101, value: +1 },
  { user_id: 3, post_id: 102, value: -1 },
];

function debug() {
  console.log("==== DB DEBUGING ====");
  console.log("users", users);
  console.log("posts", posts);
  console.log("comments", comments);
  console.log("votes", votes);
  console.log("==== DB DEBUGING ====");
}

function getUser(id: number): TUser | undefined {
  return users[id];
}

function getUserByUsername(uname: string): TUser | undefined {
      return Object.values(users).find((user) => user.uname === uname)
}

function getVotesForPost(post_id: number): TVote[]{
  return votes.filter((vote) => vote.post_id === post_id);
}

function getPublicUser(id: number): TPublicUser{
  const user = getUser(id);
  if (! user){
    throw new Error("User is not available")
  }
  return {id: user.id, uname: user.uname}
}

function decoratePost(post: TPost): TDecoratedPost {
  return {
    ...post,
    creator: getPublicUser(post.creator),
    votes: getVotesForPost(post.id),
    comments: Object.values(comments)
      .filter((comment) => comment.post_id === post.id)
      .map((comment) => ({
        ...comment,
        creator: getPublicUser(comment.creator),
      })),
  };
}

/**
 * @param {*} n how many posts to get, defaults to 5
 * @param {*} sub which sub to fetch, defaults to all subs
 */
function getPosts(n:number = 5, sub?:string): TDecoratedPost [] {
  let allPosts = Object.values(posts);
  if (sub) {
    allPosts = allPosts.filter((post) => post.subgroup === sub);
  }
  allPosts.sort((a, b) => b.timestamp - a.timestamp);
  return allPosts.slice(0,n).map(decoratePost);
}

function getPost(id: number): TDecoratedPost| undefined {
  const post = posts[id];
  if (! post){
    return undefined;
  }
  return decoratePost(post);
}
let nextPostId = Math.max(0, ...Object.keys(posts).map(Number)) + 1;

function addPost(
  title: string,
  link: string,
  creator: number,
  description: string,
  subgroup: string
): TPost {
  const id = nextPostId++;

  const post: TPost = {
    id,
    title,
    link,
    description,
    creator,
    subgroup,
    timestamp: Date.now(),
  };

  posts[id] = post;
  return post;
}

function editPost(post_id: number, changes:TPostChanges = {}): TPost | undefined {
  let post = posts[post_id];

  if (!post) {
    return undefined;
  }

  if (changes.title !== undefined) {
    post.title = changes.title;
  }

  if (changes.link !== undefined) {
    post.link = changes.link;
  }

  if (changes.description !== undefined) {
    post.description = changes.description;
  }

  if (changes.subgroup !== undefined) {
    post.subgroup = changes.subgroup;
  }

  return post;
}

function deletePost(post_id:number): boolean {
  if (! posts[post_id]){
    return false;
  }
  // Delete associated comments
  for (const comment of Object.values(comments)) {
    if (comment.post_id === post_id) {
      delete comments[comment.id];
    }
  }
    // Delete associated votes
  for (let i = votes.length - 1; i >= 0; i--) {
    if (votes[i].post_id === post_id) {
      votes.splice(i, 1);
    }
  }
    // Delete the post
  delete posts[post_id];

  return true;
}

function getSubs(): string[] {
  return Array.from(
    new Set(Object.values(posts).map((post) => post.subgroup))
  ).sort();
}

let nextCommentId = Math.max(0, ...Object.keys(comments).map(Number)) + 1;

function addComment(
  post_id: number,
  creator: number,
  description: string
): TComment | undefined {
  if (!posts[post_id] || !users[creator]) {
    return undefined;
  }

  const id = nextCommentId++;

  const comment: TComment = {
    id,
    post_id,
    creator,
    description,
    timestamp: Date.now(),
  };

  comments[id] = comment;

  return comment;
}

export {
  debug,
  getUser,
  getUserByUsername,
  getPosts,
  getPost,
  addPost,
  editPost,
  deletePost,
  getSubs,
  addComment,
  decoratePost,
};
