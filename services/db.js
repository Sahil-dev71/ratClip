import mongoose from "mongoose";

const uri = process.env.MONGO_URI;

if(mongoose.connection.readyState===0){
    mongoose.connect(uri).catch(e=>{
        console.log("database is not connected due to : ",e)
    })
}

export const db = mongoose.connection;

db.on('error',error=>{
    console.log("there is error on database connection : ",error);
});

db.once("open",()=>{
    console.log("database is connected");
});