const mongoose=require("mongoose");
// async function Mconnect(){
//    try{
//     mongoose.connect("mongodb+srv://shortasapz_db_user:bC2UiLBg2CpRQh6d@cluster0.42desb3.mongodb.net/todo_2");
//     console.log("mongodb connected successfully!!")
//    }catch(e){
//     console.error("MongoDB connection failed:", e);
//     process.exit(1);
//    }
// }
mongoose.connect("mongodb+srv://shortasapz_db_user:bC2UiLBg2CpR6d@cluster0.42desb3.mongodb.net/todo_2");

const express = require("express");
const {UserModel, TodoModel} = require("./db");
const app = express();
const jwt = require('jsonwebtoken');
const JWT_SECRET = "babubaby@123";
app.use(express.json());
const bcrypt = require("bcrypt");
const { z } = require("zod");

app.post("/signup",async function(req, res){
    const requiredBody = z.object({
        email:z.string().min(3).max(50),
        password:z.string().min(3).max(20).regex(/[A-Z]/).regex(/[a-z]/)/regex(/[^A-Za-z0-9]/),
        name:z.string()
    })
    const parsedDatawithSuccess = requiredBody.safeParse(req.body);

    if(!parsedDatawithSuccess.success){
        res.json({message:"Input validation failed",
            error:parsedDatawithSuccess.error
        });
        return
    }
    const email = req.body.email;
    const password = req.body.password;
    const name = req.body.name;
    const hashedPassword = await bcrypt.hash(password, 10);

    await UserModel.create({
        email:email,
        password:hashedPassword,
        name:name
    });

    res.json({
        message:"You are signed up!"
    })
});

app.post("/signin",async function(req, res){
    const email=req.body.email;
    const password = req.body.password;
    
    const user = await UserModel.findOne({
        email:email
    })
    if(!user){
        res.status(403).json("User does not exist!");
    }
    const isMatch = await bcrypt.compare(password, user.password);

    if(!isMatch){
        res.status(403).json({
            message:"wrong password!"
        });
    }
    const token = jwt.sign({
        userId:user._id.toString()
    },JWT_SECRET)
    res.json({token})
});

app.post("/todos", auth, function(req, res){
    const userId = req.userId;
    const title = req.body.title;

    TodoModel.create({
        title,
        userId
    })
    res.json({
        userId:userId
    })
});

app.get("/todo", auth,async function(req, res){
    const userId = req.userId;
    const todos = await TodoModel.find({
        userId:userId
    })
    res.json({
        todos
    })
}); 

function auth(req, res, next){
    const token = req.headers.token;

    const decodedData = jwt.verify(token, JWT_SECRET);
    console.log(req.headers);
    if(decodedData){
        req.userId = decodedData.userId;
        next();
    }else{
        res.status(403).json({
            message:"incorrect creds"
        });
    }
}

app.listen(3000);