"use client";
import { useAuth, useUser } from "@clerk/nextjs";
import React from "react";

export default function Test() {
  // const {userId} =  useAuth();
  const { isSignedIn } = useAuth();
  // if(!isSignedIn){
  //   return (
  //     <div>
  //       <h1>go to sign in page</h1>
  //     </div>
  //   )
  // }
  console.log(isSignedIn);
  const userId = useUser();
  // if(userId){
  const keys = Object.keys(userId);
  const values = Object.values(userId);
  // }

  const isFunction = (ele) => {
    if (typeof ele === "function") {
      return "function";
    } else if (typeof ele === "object") {
      const user = ele.user ? ele.user : "obj";
      if (user === "obj") return "object";
      const fullname = user.fullName;
      return fullname ? fullname : "object";
    }
    return ele;
  };
  console.log(userId);
  return isSignedIn ? (
    userId ? (
      <div>
        {values.map((ele, index) => {
          return (
            <div key={index}>
              <h1 className="bg-amber-700">{String(isFunction(ele))}</h1>
              <h2 className="mx-12 bg-green-600">{keys[index]}</h2>
            </div>
          );
        })}
      </div>
    ) : (
      <div>
        <h1>there is no useAuth object in the code</h1>
      </div>
    )
  ) : (
    <div>
      <h1>go to sign in page</h1>
    </div>
  );
}

// export default Test;
