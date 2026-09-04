import { NextResponse } from "next/server";
import { User } from "../../../../../services/schemas/account";
// import {db}  from "../../../services/db.js"
import db from "../../../../../services/db";

const dashboard = process.env.APP_URL;
export async function successAttempt(
  userId,
  primaryEmail,
  user_id,
  username,
  profile_picture_url,
  llat,
) {
  const user = await User.findOneAndUpdate(
    {
      clerkUserId: userId,
    },
    {
      $setOnInsert: {
        clerkUserId: userId,
        email: primaryEmail,
        instagramAccounts: [
          {
            instagramUserId: user_id,
            username: username,
            profile_picture: profile_picture_url,
            access_token: llat,
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  // first i have to check that the same insta account is not added again
  const accounts = user.instagramAccounts;
  const existingAccount = accounts.some((ele) => {
    return ele.instagramUserId === user_id;
  });

  if (existingAccount) {
    console.log("This account is already added");
    return NextResponse.redirect(dashboard);
  }
  if (0 < accounts.length && accounts.length < 5) {
    const index = await findPlace(accounts);
    // user.instagramAccounts = [
    //   ...accounts,
    //   {
    //     instagramUserId: user_id,
    //     username,
    //     profile_picture: profile_picture_url,
    //     access_token: llat,
    //   },
    // ];

    user.instagramAccounts[index] = {
      instagramUserId: user_id,
      username,
      profile_picture: profile_picture_url,
      access_token: llat,
    }

    // accounts[accounts.length] = {
    //   instagramUserId: user_id,
    //   username: username,
    //   profile_picture: profile_picture_url,
    //   access_token: llat,
    // };
  }
  await user.save();
  return user;
}

export async function findPlace(accounts) {
  const length = accounts.length;
  const cond = accounts[length-1].username === "attempt failed";
  if(cond){
    return (length-1);
  }
  return length;
}
