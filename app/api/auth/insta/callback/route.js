import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { User } from "../../../../../services/schemas/account";
import { clerkClient } from "@clerk/nextjs/server";
import { successAttempt } from "./helper";
import db from "../../../../../services/db"



async function errorAttempt(userId, email) {
  const user = await User.findOneAndUpdate(
    { clerkUserId: userId },
    {
      $setOnInsert: {
        clerkUserId: userId,
        email: email,
        instagramAccounts: [
          {
            instagramUserId: "1",
            username: "attempt failed",
            profile_picture: "404",
            access_token: "none",
          },
        ],
      },
    },
    {
      // new: true,
      upsert: true,
      returnDocument: true,
    },
  );
  const length = user.instagramAccounts.length;
  if (0 < length && length <= 5) {
    // There is a bug, which i have to fix that maybe in future
    // And the bug is that if i consider the length greater than 1 then if it fails on first attempt and try on second then it iterates on next account instead of filling the first spot

    const doc = user.instagramAccounts[length - 1];
    const cond = doc.username === "attempt failed";
    if (cond) {
      let value = Number(user.instagramAccounts.instagramUserId);
      user.instagramAccounts[length - 1] = {
        instagramUserId: `${value+1}`,
        ...doc,
      };
    } else {
      user.instagramAccounts[length] = {
        instagramUserId: "1",
        username: "attempt failed",
        profile_picture: "404",
        access_token: "none",
      };
    }
  }

  const newUser = await user.save();
  // console.log(
  //   "api/auth/insta/callback in the errorAttempt function user data is :",
  //   newUser,
  // );
}

export async function GET(request) {
  try {
    const { userId } = await auth();
    const dashboard = process.env.APP_URL;
    if (!userId) {
      // console.log("api/auth/insta/callback authenitcation needed");
      return NextResponse.redirect(new URL(dashboard));
    }
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const primaryEmail = user.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId,
    )?.emailAddress;
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    if (!code) {
      // console.log("api/auth/insta/callback error is 80: ", searchParams.error);
      errorAttempt(userId, primaryEmail);
      return NextResponse.redirect(dashboard);
    }

    // Code Exchange for access token
    const formData = new FormData();
    formData.append("client_id", process.env.INSTA_APP_ID);
    formData.append("client_secret", process.env.INSTA_APP_SECRET);
    formData.append("grant_type", "authorization_code");
    formData.append("redirect_uri", process.env.REDIRECT_URI);
    formData.append("code", code);
    const res = await fetch(" https://api.instagram.com/oauth/access_token", {
      method: "POST",
      body: formData,
    });
    const response = await res.json();
    // const data = response.data;
    
    if (!response) {
      errorAttempt(userId, primaryEmail);
      console.log(
        "Code Exchange method in api/auth/insta/callback 102: ",
        response,
      );
      return NextResponse.redirect(dashboard);
    }
    // const { access_token } = data[0];
    const {access_token} = response;
       if (!access_token) {
      errorAttempt(userId, primaryEmail);
      console.log(
        "There is no access code in /api/auth/insta/callback : ",
        response,
      );
      return NextResponse.redirect(dashboard);
    }

    // access token is exchanged for long lived access token
    const url = new URL("https://graph.instagram.com/access_token");
    url.searchParams.append("grant_type", "ig_exchange_token");
    url.searchParams.append("client_secret", process.env.INSTA_APP_SECRET);
    url.searchParams.append("access_token", access_token);
    const resLLAT = await fetch(url, {
      method: "GET",
    });

    // llat = long lived access token
    const responseLLAT = await resLLAT.json();
    const llat = responseLLAT.access_token;
    if(!llat){
      console.log("There is error in llat of api/insta/callback 130 ");
      return NextResponse.redirect(dashboard);
    }
    // console.log("api/auth/insta/callback 125 : ",responseLLAT);

    // user Data to store in the database
    const userUrl = new URL("https://graph.instagram.com/v26.0/me");
    userUrl.searchParams.append(
      "fields",
      "user_id,username,profile_picture_url",
    );
    userUrl.searchParams.append("access_token", llat);
    const userRes = await fetch(userUrl, {
      method: "GET",
    });

    const userData = await userRes.json();
    // console.log("api/auth/insta/callback the 142: ",userData);
    if (!userData) {
      const userDoc = await User.findOneAndUpdate(
        { clerkUserId: userId },
        {
          $setOnInsert: {
            clerkUserId: userId,
            email: primaryEmail,
            instagramAccounts: [
              {
                instagramUserId: "1",
                username: "attempt failed",
                profile_picture: "error in fetching the /me endpoint userData",
                access_token: llat,
              },
            ],
          },
        },
        {
          // new: true,
          upsert: true,
          returnDocument: true,
        },
      );


      // console.log("api/auth/insta/callback 169 : ",userDoc);
      const length = userDoc.instagramAccounts.length;
      if (0 < length && length <= 5) {
        const cond = userDoc.instagramAccounts[length-1].username === "attempt failed";
        let num;
        if(cond){
          num = Number(userDoc.instagramAccounts[length-1].instagramUserId);
          num= num+1;
        }
        cond
          ? (userDoc.instagramAccounts[length - 1] = {
              instagramUserId: `${num}`,
              username: "attempt failed",
              profile_picture: "error in fetching the /me endpoint userData",
              access_token: llat,
            })
          : (userDoc.instagramAccounts[length] = {
              instagramUserId: "1",
              username: "attempt failed",
              profile_picture: "error in fetching the /me endpoint userData",
              access_token: llat,
            });
      }
      await userDoc.save();
      return NextResponse.redirect(dashboard);
    }
    // now i have to just add the userData in the instagramAccounts array
    // const {user_id,username,profile_picture_url} = userData.data[0];
    const {user_id,username,profile_picture_url} = userData;


    await successAttempt(userId, primaryEmail,user_id,username,profile_picture_url,llat);
    return NextResponse.redirect(dashboard);
   
  } catch (error) {
    console.log("api/auth/insta/callback error is : ", error);
    return NextResponse.json({
      status: 500,
      message: "Internal server Error",
    });
  }
}
