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
        const attach = await prisma.todo.update({
            where : {
                id : tid,
            },
            data : {
               tags : {
                create : {
                    tagID : tagId,
                }
               }
            },
            include : {
                tags : {
                    include : {
                        tag : true,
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

const deleteTagFromTodo = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid , tagId} = req.params;
        if(!tid || !tagId){
            return res.status(400).json({
                message : "todo slug and tag slug are required",
                success : false,
            })
        }
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        await prisma.$transaction(async (tx)=>{
           
            await tx.todoTag.delete({
                where : {
                    todoID_tagID : {
                        todoID : tid,
                        tagID : tagId,
                    }
                }
            })

          await tx.tag.delete({
                where : {
                    id : tagId
                }
            })
        })
        return res.status(200).json({
        message: "Tag successfully disconnected and deleted",
        success: true,
        });
    } catch (error) {
        console.log("server error while deleting the tag from the todo" , error);
        return res.status(500).json({
            message : "server error while deleting the tag from the todo",
            success : false,
        })
    }
}

const allTagsOfTodo = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid} = req.params;
        if(!tid){
            return res.status(400).json({
                message : "todo slug is not available",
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
        const allTags = await prisma.todo.findUnique({
            where : {
                id : tid,
            },
            select : {
                tags : {
                    select : {
                        tag : {
                            select : {
                                id : true,
                                name : true,
                            }
                        }
                    }
                }
            }
        })
        if(!allTags) {
            return res.status(400).json({
                message : "failed to get all the tag's of todo",
                success : false,
            })
        }
        return res.status(200).json({
            message : "successfully got all the tags of todo",
            success : true,
            allTags
        })
    } catch (error) {
        console.log("server error while accessing all the tags" , error);
        return res.status(500).json({
            message : "server error while accessing all the tags",
            success : false
        })
    }
}

const allTags = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const tags = await prisma.tag.findMany({
            select : {
                id : true,
                name : true,
                todos : {
                    select : {
                        todo : {
                            select : {
                                id : true,
                                title : true,
                            }
                        }
                    }
                }
            }
        })

        return res.status(200).json({
            message : "all tags",
            success : true,
            tags
        })
    } catch (error) {
        console.log("server error while fetching all the tags")
        return res.status(500).json({
            message : "server error while accessing all the tags",
            success : false
        })
    }
}

export {createTag , attachTagToTodo , deleteTagFromTodo , allTagsOfTodo , allTags};
