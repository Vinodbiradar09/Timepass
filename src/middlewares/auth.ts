import jwt, { type JwtPayload } from "jsonwebtoken";
import { prisma } from "../utils/prisma.js";
import dotenv from "dotenv";
import type { NextFunction, Request, Response } from "express";
dotenv.config();


const verifyJwt = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
        if(!token){
            return res.status(401).json({
                message : "Token not found , unauthorized access",
                success : false,
            })
        }
        const decoded = jwt.verify(token , process.env.ACCESS_TOKEN_SECRET!) as JwtPayload;
        if(!decoded){
            return res.status(402).json({
                message : "Token Decode Failed",
                success : false,
            })
        }
        const user = await prisma.user.findUnique({
            where : {
                id : decoded.id,
            }
        });
        if(!user){
            return res.status(404).json({
                message : "User not found while decoding Token",
                success : false,
            })
        }
        req.user = user;
        next();
    } catch (error) {
        console.error("JWT error in auth file" , error);
        return res.status(500).json({
            message : "Jwt error in auth",
            success : false,
        })
    }
}

export { verifyJwt };