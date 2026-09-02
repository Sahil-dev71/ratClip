import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET(request) {
   try {
     const {userId} =  await auth();
    if(!userId){
        return NextResponse.json({
            status:400,
            message: "You should have to authenticate yourself",
        })
    }

    const url = process.env.META_USER_LOGIN;
    return NextResponse.json({
        status: 200,
        url: url,
        message : "user is logged-in",
    })
   } catch (error) {
    console.log("Error in api/auth/insta : ",error);
    return NextResponse.json({
        status: 500,
        message: `Internal Server Error`,
    })
   }

}