const express=require("express");
const jwt=require("jsonwebtoken");
const app=express();
app.use(express.json());
const PORT=2000; 
const JWT_SECRET="mysecretkey";
const users=[];
app.post("/register",(req,res)=>{
    const{username , password}=req.body;
    if(!username||!password){
        return res.status(400).json({
            message:"Username and password are required"
        });
    }
    const existingUSer =users.find(
        user=>user.username===username
    );
    if(existingUSer){
        return res.status(409).json({
            meassage:"USer already exists"
        });
}

users.push({
    username:username,
    password:password
});
res.status(201).json({
    meassage:"USer registered successfully"
});
});

app.post("/login",(req,res)=>{
    const {username,password}=req.body;
    
    const user=users.find(
        user=>user.username===username
    );

    if(!user){
        return res.status(401).json({
            message:"Invalid username or password"
        });
    }
    if(user.password!==password){
        return res.status(401).json({
            message:"Invalid username or password"
        });
    }
    const token =jwt.sign(
        {username:username},
        JWT_SECRET,
        {expiresIn:"1h"}
    );
    res.json({
        message:"Login successful",
        token:token
    });
});
function authenticateToken(req,res,next){
    const authHeader=req.headers["authorization"];
    const token=authHeader&&authHeader.split(" ")[1];
    if(!token){
        return res.status(401).json({
            message:"Token required"
        });
    }
    jwt.verify(token,JWT_SECRET,(err,user)=>{
        if(err){
            return res.status(403).json({
                meassage:"Invalid or expired token"
            });
        }
        req.user=user;
        next();
    });
} 

app.get("/profile",authenticateToken,(req,res)=>{
    res.json({
        message:"Welcome to your profile",
        user:req.user
    });
});

app.listen(PORT,()=>{
    console.log(
        `Server running at http://localhost:${PORT}`
    );
});
