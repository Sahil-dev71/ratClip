import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs";
import {User} from "../../../services/schemas/account"

export default async function GET(request) {
    try {
       const {userId} = await auth();
       if(!userId){
        console.log("error is in api/user due to unauthenticated access");
        return NextResponse.json({
            status: 401,
            message: "User is not Authenticated"
        })
       }

       const user = await User.findOne({
        clerkUserId : userId,
       })
       
       if(!user){
        console.log("there is no data about the user api/user");
        return NextResponse.json({
            status: 404,
            message: "User is new on Web",
        })
       }
       console.log("user data is found : ",user);
       return NextResponse.json({
        status : 200,
        message : "user is found",
        data : user,
       })


    } catch (error) {
        console.log("error is in api/user : ",error);
        return NextResponse.json({
            status: 500,
            message: "Internal Server Error",
        })
    }

}