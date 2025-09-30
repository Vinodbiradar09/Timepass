import { prisma } from "../utils/prisma.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import type { NextFunction, Request, Response } from "express";

const createProfile = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {firstName , lastName , bio } = req.body;
        if(!firstName || !lastName || !bio){
            return res.status(401).json({
                message : "all the fields are required",
                success : false,
            })
        }
        const id = req.user?.id;
        if(!id){
            return res.status(400).json({
                message : "unauthorized access , please login",
                success : false,
            })
        }
        const user = await prisma.user.findUnique({
            where : {
                id,
            }
        })
        if(!user || !user.isActive){
            return res.status(404).json({
                message : "user not found",
                success : true,
            })
        }
        const existingProfile = await prisma.profile.findUnique({
            where : {
                userID : id,
            }
        })
        if(existingProfile){
            return res.status(403).json({
                message : "you have created a profile once you can update the profile but can't create another profile",
                success : false,
            })
        }
        const image = req.file?.path;
        if(!image){
            console.log("image path" , image);
            return res.status(400).json({
                message : "image is required",
                success : true,
            })
        }
        const imageUrl = await uploadOnCloudinary(image);
        if(!imageUrl?.secure_url){
            return res.status(409).json({
                message : "failed to upload image on the cloudinary",
                success : false
            })
        }
        const userProfile = await prisma.profile.create({
            data : {
                firstName,
                lastName,
                bio,
                image : imageUrl.secure_url,
                user : {
                    connect : {
                        id
                    }
                }
            }
        })
        if(!userProfile){
            return res.status(400).json({
                message : "failed to create the user profile",
                success : false,
            })
        }
        return res.status(200).json({
            message : "profile created successfully",
            success : true,
            userProfile,
        })
    } catch (error : any) {
        console.log("server error while creating the profile" , error.message);
        return res.status(500).json({
            message : "server error while creating the profile",
            success : false,
        })
    }
}

const updateProfile = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const { pid } = req.params;
        if(!pid){
            return res.status(402).json({
                message : "slug is required to update the profile",
                success : false
            })
        }
        const user = req.user;
        if(!user?.email || !user.id || !user.isActive){
            return res.status(400).json({
                message : "unauthorized user , please login",
                success : false,
            })
        }
        const {firstName , lastName , bio} = req.body;
        const details : {firstName?: string , lastName?: string , bio?: string} = {};
        if(firstName) details.firstName = firstName;
        if(lastName) details.lastName = lastName;
        if(bio) details.bio = bio;

        if(Object.keys(details).length === 0){
            return res.status(400).json({
                message : "atleast one field is required to update the profile",
                success : false,
            })
        }
        const profile = await prisma.profile.update({
            where : {
                id : pid,
                userID : user.id,
            },
            data : {
                ...details
            }
        })
        if(!profile){
            return res.status(404).json({
                message : "failed to update the profile",
                success : false,
            })
        }
        return res.status(200).json({
            message : "user profile updated",
            success : true,
            profile
        })
    } catch (error : any) {
        console.log("server error while updating the profile" , error.message)
        return res.status(500).json({
            message : "server error while updating the profile",
            success : false,
        })
    }
}

const updateImage = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {pid} = req.params;
        if(!pid){
            return res.status(400).json({
                message : "profile slug is required to update the image",
                success : false,
            })
        }
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        const image = req.file?.path;
        if(!image){
            return res.status(409).json({
                message : "image is required to update the image",
                success : false,
            })
        }
        const imageUrl = await uploadOnCloudinary(image);
        if(!imageUrl?.secure_url){
            return res.status(405).json({
                message : "failed to upload the image on cloudinary",
                success : false,
            })
        }
        const profile = await prisma.profile.update({
            where : {
                id : pid,
                userID : user.id,
            },
            data : {
                image : imageUrl.secure_url,
            }
        })
        if(!profile){
            return res.status(404).json({
                message : "failed to update the image",
                success : false,
            })
        }
        return res.status(200).json({
            message : "updated the image successfully",
            success : true,
            profile
        })
    } catch (error) {
        console.log("server error in updating the user image" , error);
        return res.status(500).json({
            message : "server error in updating the user image",
            success : false,
        })
    }
}

export {createProfile , updateProfile , updateImage};