import { prisma } from "../utils/prisma.js";
import type { NextFunction, Request, Response } from "express";

const createTag = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {name} = req.body;
        if(!name){
            return res.status(400).json({
                message : "name of the tag is required",
                success : false
            })
        }
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const tag = await prisma.tag.create({
            data : {
                name,
            }
        })
        if(!tag){
            return res.status(400).json({
                message : "tag not created",
                success : false,
            })
        }
        return res.status(200).json({
            message : "tag created successfully",
            success : true,
            tag
        })
    } catch (error) {
        console.log("server error in creating the tag" , error);
        return res.status(500).json({
            message : "server error in creating the tags",
            success : false
        })
    }
}

const attachTagToTodo = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid , tagId} = req.params;
        if(!tid || !tagId){
            return res.status(400).json({
                message : "todo slug and tag slug is required",
                success : false,
            })
        }
        const user = req.user;

        if(!user?.isActive || !user.id || !user.email){
            return res.status(404).json({
                message : "user not found , please login",
                success : false
            })
        }
        const attach = await prisma.tag.update({
            where : {
                id : tagId,
            },
            data : {
                todos : {
                    connect : {
                        todoID_tagID : {
                            todoID : tid,
                            tagID : tagId,
                        }
                    }
                }
            }
        })

        if(!attach){
            return res.status(400).json({
                message : "failed to attach the tag to todo",
                success : false,
            })
        }
        return res.status(200).json({
            message : "successfully attached tag to todo",
            success : true,
            attach
        })
    } catch (error) {
        console.log("server error in attaching the tag to todo" , error);
        return res.status(500).json({
            message : "server error in attaching the tag to todo",
            success : false
        })
    }
}

export {createTag , attachTagToTodo};
