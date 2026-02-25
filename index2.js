const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

try{
    mongoose.connect(uri);
}catch(e){
    console.error("Mongo connection failed :", e);
    process.exit(1);
}
const {UserModel, TodoModel} = require("./db");
app.listen(3000);
const Jwt_secret="gandfaad";

app.post("/signup",async function(req, res){
    const email = req.body.email;
    const password = req.body.password;
    const name = req.body.name;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await UserModel.create({
        email:email,
        password:password,
        name:name
    })
    res.json({
        message:"signup successful!"
    });
})

app.post("/signin", async function(req, res){
    const email = req.body.email;
    const password = req.body.password;

    const user = await UserModel.findOne({
        email:email,
        password:password
    });
    console.log(user);
    if(user){
        const token = jwt.sign({
            userId:user._id.toString()
        },Jwt_secret)
        res.json({
            token
        })
    }else{
        res.json({
            message:"wrong creds baby"
        })
    }
});