import mongoose from "mongoose";

const accounts =new mongoose.Schema({
    instagramUserId:{
        type : String,
        required : true,
    },

    username:{
        type: String,
        required: true,
    },

    profile_picture: {
        type: String,
        required: true,
    },

    access_token :{
        type: String,
        required: true,
    },

    connectedAt :{
        type: Date,
        default : Date.now(),
    },
},
{_id: true,});


const userAccount = new mongoose.Schema({
    clerkUserId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },

    email:{
        type: String,
        required: true,
        unique: true,
    },
    
    instagramAccounts:{
        type: [accounts],
        validate: {
            validator: function(accounts){
                return accounts.length<=5;
            },
            message: "A user can connect at most 5 Instagram accounts.",
        }
    }  
},{timestamps: true}
);


export const User = mongoose.models.User || mongoose.model("User",userAccount);