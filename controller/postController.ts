import * as db from "../fake-db";

// Make calls to your db from this file!
async function getPosts(n = 5, sub = undefined) {
  return db.getPosts(n, sub);
}

async function getPost(id:number) {
  return db.getPost(id) 
}

async function getSubs() {
    return db.getSubs()
}


export { getPosts, getPost, getSubs };

