import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import {
  getUserByEmailIdAndPassword,
  getUserById,
} from "../controller/userController";
import type { TUser } from "../types";
declare global {
  namespace Express {
    interface User extends TUser {}
  }
}

// ⭐ TODO: Passport Types
const localLogin = new LocalStrategy(
  {
    usernameField: "uname",
    passwordField: "password",
  },
  async (uname: string, password: string, done) => {
    // Check if user exists in databse
    const user = await getUserByEmailIdAndPassword(uname, password);
    // console.log('passport 13: '+ user.uname);
    return user
      ? done(null, user)
      : done(null, false, {
          message: "Your login details are not valid. Please try again.",
        });
  }
);

// ⭐ TODO: Passport Types
passport.serializeUser(function (user, done ) {
  console.log("serialize: " + user.id);
  done(null, user.id);
});

// ⭐ TODO: Passport Types
passport.deserializeUser<number>(async function (id, done) {
  try {
    const user = await getUserById(id);

    if (user) {
      done(null, user);
    } else {
      done(null, false);
    }
  } catch (error) {
    done(error);
  }
});

export default passport.use(localLogin);
