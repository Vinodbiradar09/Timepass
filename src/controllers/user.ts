import { prisma } from "../utils/prisma.js";
import { options } from "../utils/cookies.js";
import { generateAccessAndRefreshTokens, isPassworCorrect } from "../utils/methods.js";
import type { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type JwtPayload } from "jsonwebtoken";

const signUp = async(req : Request , res : Response, next : NextFunction)=>{
    try {
        const {email , password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                message : "email and password are required",
                success : false,
            })
        }
        const existedUser = await prisma.user.findUnique({
            where : {
                email,
            }
        })
        if(existedUser){
            return res.status(402).json({
                message : "user with this email already present try to use another email",
                success : false,
            })
        }
        const hashedPassword = await bcrypt.hash(password , 12);
        if(!hashedPassword){
            return res.status(500).json({
                message : "internal server error",
                success : false,
            })
        }
        const user = await prisma.user.create({
            data : {
                email,
                password : hashedPassword,
            },
            select : {
                id : true,
                email : true,
                isActive : true,
                createdAt : true,
                updatedAt : true
            }
        })
        if(!user){
            return res.status(401).json({
                message : "internal server error failed to sign up the user",
                success : false,
            })
        }
        return res.status(200).json({
            message : "user sign up successfully",
            success : false,
            user,
        })
    } catch (error) {
        console.error("error in sign up"  , error);
        return res.status(500).json({
            message : "error in sign up",
            success : false,
        })
    }
}

const login = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {email , password} = req.body;
        if(!email || !password){
            return res.status(400).json({
                message : "email and password is required to login",
                success : false,
            })
        }
        const user = await prisma.user.findUnique({
            where : {
                email,
            }
        })
        if(!user){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        const isValidPassword = await isPassworCorrect(password , user.password);
        if(!isValidPassword){
            return res.status(401).json({
                message : "invalid email or password",
                success : false,
            })
        }

        const {accessToken , refreshToken} = await generateAccessAndRefreshTokens(user.id);

        if(!accessToken || !refreshToken){
            return res.status(409).json({
                message : "internal server error while generating the tokens",
                success : false,
            })
        }

        const verifedUser = await prisma.user.update({
            where : {
                id : user.id,
            },
            data : {
                isActive : true,
            },
            select : {
                email : true,
                isActive : true,
                createdAt : true,
                updatedAt : true,
            }
        })

        if(!verifedUser){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }

        return res.status(200).cookie("accessToken" , accessToken , options).cookie("refreshToken" , refreshToken , options).json({
            message : "user login successfull",
            success : true,
            accessToken,
            refreshToken,
            verifedUser
        })

    } catch (error) {
        console.error("login error" , error)
        return res.status(500).json({
            message : "login error",
            success : false,
        })
    }
}

const logout = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const userID = req.user?.id;
        if(!userID){
            return res.status(409).json({
                message : "invalid access please login",
                success : false
            })
        }
        // const t = await prisma.user.delete({
        //     where : {
        //         id : userID,
        //     },
        //     select : {
        //         tokens : {
        //             select : {
        //                 token : true,
        //             }
        //         }
        //     }
        // })
       const clearedTokens = await prisma.refreshToken.deleteMany({
            where : {
                userID,
            }
        });
        if(!clearedTokens){
            return res.status(409).json({
                message : "failed to clear the tokens from database",
                success : false,
            })
        }
        res.status(200).clearCookie("accessToken" , options).clearCookie("refreshToken" , options).json({
            message : "user logout successfully",
            success : true,
        })
    } catch (error) {
        console.error("error in logout");
        return res.status(500).json({
            message : "error in logout",
            success : false,
        })
    }
}

const refreshAccessToken = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const incomingRefreshTokens = req.cookies.refreshToken || req.body.refreshToken;
        if(!incomingRefreshTokens){
            return res.status(409).json({
                message : "no tokens available",
                success : false,
            })
        }
        const decode = jwt.verify(incomingRefreshTokens , process.env.REFRESH_TOKEN_SECRET!) as JwtPayload;
        if(!decode){
            return res.status(408).json({
                message : "failed to decode the tokens",
                success : false
            })
        }
        const userToken = await prisma.user.findUnique({
            where : {
                id : decode.id,
            },
            select : {
                tokens : {
                    select : {
                        token : true,
                    }
                }
            }
        })
        if(!userToken){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        // if(incomingRefreshTokens !== userToken.tokens){
        //     console.log("incoming" , incomingRefreshTokens);
        //     console.log("db tokens" , userToken);
        //     return res.status(400).json({
        //         message : "No tokens matches btw incoming and db tokens",
        //         success : false,
        //     })
        // }
       const matchedToken = userToken.tokens.find(t => t.token === incomingRefreshTokens);
       if (!matchedToken) {
            return res.status(400).json({
            message: "No token matches between incoming and DB",
            success: false,
        });
    }
        const {accessToken , refreshToken} = await generateAccessAndRefreshTokens(decode.id);
        if(!accessToken || !refreshToken){
            return res.status(409).json({
                message : "Error in generating the new tokens",
                success : false,
            })
        }

        return res.status(200)
        .cookie("accessToken" , accessToken , options)
        .cookie("refreshToken" , refreshToken , options)
        .json({
            message : "successfully generated the new tokens",
            success : true,
            accessToken,
            refreshToken
        })

    } catch (error) {
        console.error("server error in can't refresh tokens")
        return res.status(500).json({
            message : "server error in can't refresh tokens",
            success : false
        })
    }
}

const currentUser =  async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        const dbUser = await prisma.user.findUnique({
            where : {
                id : user.id,
                email : user.email,
            },
            select : {
                email : true,
                isActive : true,
                profile : {
                   select : {
                    id : true,
                    firstName : true,
                    lastName : true,
                    bio : true,
                    image : true,
                    userID : true,
                   }
                },
                lists : {
                    select : {
                        id : true,
                        title : true,
                        userID : true,
                        todos : {
                            select : {
                                title : true,
                                description : true,
                                status : true,
                                priority : true,
                                dueDate : true,
                                completedAt : true,
                            }
                        }
                    }
                },
                comments : {
                    select : {
                        id : true,
                        content : true,
                        userID : true,
                    }
                }
            }
        })
        if(!dbUser){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        return res.status(200).json({
            message : "user details found successfully",
            success : true,
            dbUser,
        })
    } catch (error) {
        console.log("server error can't access current user" , error);
        return res.status(500).json({
            message : "server error can't access current user",
            success : false
        })
    }
}

export{signUp , login , logout , refreshAccessToken , currentUser};