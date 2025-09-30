import { prisma } from "../utils/prisma.js";
import type { NextFunction, Request, Response } from "express";


const createComment = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid} = req.params;
        if(!tid){
            return res.status(400).json({
                message : "todo slug is required",
                success : false,
            })
        }
        const {content} = req.body;
        if(!content){
            return res.status(400).json({
                message : "content is required",
                success : false,
            })
        }
        const user = req.user;
        if(!user?.id || !user.email){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const comment = await prisma.comment.create({
            data : {
                content,
                todo : {
                    connect : {
                        id : tid,
                    }
                },
                User : {
                    connect : {
                        id : user.id,
                    }
                }
            }
        })
        if(!comment){
            return res.status(404).json({
                message : "failed to create the comment",
                success : false,
            })
        }
        return res.status(200).json({
            message : "successfully created the comment",
            success : true,
            comment,
        })
    } catch (error) {
        console.log("server error while creating the comment for todo")
        return res.status(500).json({
            message : "server error in creating the comment for todo",
            success : false
        })
    }
}

const getTodoComments = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid} = req.params;
        if(!tid){
            return res.status(400).json({
                message : "todo slug is required",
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
        const todo = await prisma.todo.findUnique({
            where : {
                id : tid,
            },
            select : {
                id : true,
                title : true,
                comments : {
                    select : {
                        id : true,
                        content : true,
                        User : {
                            select : {
                                id : true,
                                email : true,
                                isActive : true,
                                profile : {
                                    select : {
                                        firstName : true,
                                        lastName : true,
                                    }
                                }
                            }
                        }
                    }
                }
            }
        })
        if(!todo){
            return res.status(404).json({
                message : "todo not found",
                success : false
            })
        }

        return res.status(200).json({
            message : "todo found with all comments",
            success : true,
            todo
        })
    } catch (error) {
        console.log("server error while fetching the comments for the todo" , error);
        return res.status(500).json({
            message : "server while fetching the comments of todo",
            success : false,
        })
    }
}

const updateComment = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {cid} = req.params;
        if(!cid){
            return res.status(400).json({
                message : "comment slug is required",
                success : false,
            })
        }
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(400).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const {content} = req.body;
        if(!content){
            return res.status(404).json({
                message : "content is required to update the comment content",
                success : false,
            })
        }
        const comment = await prisma.comment.update({
            where : {
               id_userID : {
                id : cid,
                userID : user.id
               }
            },
            data : {
                content,
            },
        })
        if(!comment){
            return res.status(403).json({
            message: "comment not found or you are not authorized to update this comment",
            success: false,
            });
        }
        return res.status(200).json({
            message : "content updated successfully",
            success : true,
            comment,
        })
    } catch (error) {
        console.log("server error in updating the comment for todo" , error);
        return res.status(500).json({
            message : "server error in updating the content of comment",
            success : false
        })
    }
}

const deleteComment = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {cid} = req.params;
        const user = req.user;
        if(!cid){
            return res.status(400).json({
                message : "comment slug is required to delete the comment",
                success : false,
            })
        }
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const deleted = await prisma.comment.delete({
            where : {
                id_userID : {
                    id : cid,
                    userID : user.id,
                }
            }
        })

        if(!deleted){
            return res.status(400).json({
                message : "failed to delete comment ",
                success : false
            })
        }

        return res.status(200).json({
            message : "successfully comment deleted",
            success : true,
            deleted
        })
    } catch (error) {
        console.log("server error while deleting the comment");
        return res.status(500).json({
            message : "server error while deleting the comment",
            success : false,
        })
    }
}

const getDetailsOfComment = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {cid} = req.params;
        const user = req.user;
        if(!cid){
            return res.status(400).json({
                message : "comment slug is required",
                success : false,
            })
        }
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found",
                success : false,
            })
        }
        const comment = await prisma.comment.findUnique({
            where : {
                id_userID : {
                    id : cid,
                    userID : user.id,
                }
            },
            select : {
                id : true,
                content : true,
                todo : {
                    select : {
                        id : true,
                        title : true,
                        description : true,
                        status : true,
                        priority : true,
                        dueDate : true,
                        completedAt : true,
                    }
                }
            }
        })

        if(!comment){
            return res.status(404).json({
                message : "failed to get the details of comments",
                success : false,
            })
        }
        return res.status(200).json({
            message : "successfully got the details of the comment",
            success : true,
            comment
        })
    } catch (error) {
       console.log("server error while fetching the comment details" , error);
       return res.status(500).json({
        message : "server error while fetching the details of the comments",
        success : false,
       }) 
    }
}
export {createComment , getTodoComments , updateComment , deleteComment , getDetailsOfComment};