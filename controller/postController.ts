import * as db from "../fake-db";
import { TPostChanges } from "../types";

// Make calls to your db from this file!
async function getPosts(n = 5, sub?:string ) {
  return db.getPosts(n, sub);
}

async function getPost(id:number) {
  return db.getPost(id) 
}

async function getSubs() {
    return db.getSubs()
}

async function addPost(title:string, link: string, creator: number, description: string, subgroup: string ) {
  const addPost = db.addPost(title, link, creator, description, subgroup);
  return addPost
}

async function editPost(post_id: number, changes: TPostChanges) {
  const updatedPost = db.editPost(post_id, changes);
  return updatedPost;
}

async function deletePost(post_id:number) {
 const deleted = db.deletePost(post_id);
 return deleted; 
}

export { getPosts, getPost, getSubs, addPost , editPost, deletePost};

