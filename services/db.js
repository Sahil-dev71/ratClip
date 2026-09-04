import mongoose from "mongoose";
import dns from "dns";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const uri = process.env.MONGO_URI;
if (!uri) {
  throw new Error("MONGO_URI is not defined");
}
console.log(uri);

if (mongoose.connection.readyState === 0) {
  await mongoose
    .connect(uri)
    .catch((e) => {
      console.log("database is not connected due to : ", e);
    })
    .then((e) => {
      console.log("Database is connected");
    });
}

export const db = mongoose.connection;

db.on("error", (error) => {
  console.log("there is error on database connection : ", error);
});

db.once("open", () => {
  console.log("database is connected");
});
