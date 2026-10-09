import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { downloadQueue } from "../../../lib/queues.js";

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      console.log("User is not authenticated api/post");
      return NextResponse.json({
        status: 404,
        message: "User must logged-in",
        error: "User is not Logged-in",
      });
    }

    const body= await request.json();
    const Links = body.Links;
    // console.log(Links)
    const instagramId = body.instagramId;
    if (!Links) {
      console.log("There is no link provided by user api/post");
      return NextResponse.json({
        status: 400,
        message: "Links are not provided",
        error: "There is no link in request body",
      });
    }
    function name() {
      const id = Math.floor(Math.random() * 100 + 1);
      return `link:${id}`;
    }
    // let i =0;

    {
      /**
      There is a bug that if User submit single then there is duplicacy in the job Name
      */
    }
    function queueObject(link) {
      return {
        userId: userId,
        instagramId: instagramId,
        link: link,
      };
    }
    for (const link of Links) {
      if(!(/^https?:\/\//i.test(link))){
        console.log("This is no a valid link : ",link)
        continue;
      }
      const job = await downloadQueue.add(name(), queueObject(link), {
        attempts: 3,
        removeOnFail: true,
        removeOnComplete: true,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
      });
      // console.log("The job of every Download Link is : ", job);
      return NextResponse.json({
        status: 200,
        message: "Link is queued for further processes"
      })
      // i++;
    }
  } catch (error) {
    return NextResponse.json({
      status: 500,
      message: "api/post request is failed due to : ",
      error: error,
    });
  }
}

{
  /**
  response architecture is :
  {
  message:
  ...,In case of error 
  error along with message}
  */
}
