import { prisma } from "../utils/prisma.js";
import type { NextFunction, Request, Response } from "express";

const createList = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {title} = req.body;
        if(!title){
            return res.status(402).json({
                message : "title is required",
                success : false
            })
        }
        const user = req.user;
        if(!user?.email || !user.id || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const list = await prisma.list.create({
            data : {
                title,
                user : {
                    connect : {
                        id : user.id,
                    }
                }
            }
        })
        if(!list){
            return res.status(408).json({
                message : "failed to create the list",
                success : false,
            })
        }
        return res.status(200).json({
            message : "list has been created successfully",
            success : true,
            list,
        })
    } catch (error) {
        console.log("server error while creating the list" , error);
        return res.status(500).json({
            message : "server error in creating a new list",
            success : false,
        })
    }
}

const updateListTitle = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {title} = req.body;
        const user = req.user;
        const {lid} = req.params;
        if(!lid){
            return res.status(400).json({
                message : "list slug is required to update the list",
                success : false,
            })
        }
        if(!title){
           return res.status(407).json({
                message : "title is required to update the list title",
                success : false,
            })
        }
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const list = await prisma.list.update({
            where : {
                id : lid,
            },
            data : {
                title,
            }
        })
        if(!list){
            return res.status(404).json({
                message : "failed to update the list title",
                success : false,
            })
        }
        return res.status(200).json({
            message : "list title updated successfully",
            success : true,
            list
        })
    } catch (error) {
        console.log("server error while updating the list title" , error);
        return res.status(500).json({
            message : "server error while updating the list title",
            success : false,
        })
    }
}

const getAllListsOfUser = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const user = req.user;
        if(!user?.id || !user.email || !user.isActive){
            return res.status(404).json({
                message : "user not found , please login",
                success : false,
            })
        }
        const lists = await prisma.list.findMany({
            where : {
                userID : user.id,
            },
            select : {
                id : true,
                title : true,
            },
        })
        if(!lists){
            return res.status(400).json({
                message : "you have zero list",
                success : false
            })
        }
        return res.status(200).json({
            message : "successfully got all the list",
            success : true,
            lists,
        })
    } catch (error) {
        console.log("server error while accessing all the list of the user" , error);
        return res.status(500).json({
            message : "server error while accessing all the list of the user",
            success : false,
        })
    }
}

const singleListAndItsTodos = async(req: Request , res : Response , next : NextFunction)=>{
    try {
        const {lid} = req.params;
        if(!lid){
            return res.status(400).json({
                message : "list slug is required to get the details of it",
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
        const ownerOfList = await prisma.list.findUnique({
            where : {
                id : lid,
                userID : user.id,
            },
            select : {
                id : true,
                title : true,
                user : {
                    select : {
                        id : true,
                        email : true,
                        isActive : true,
                        profile : {
                            select : {
                                firstName : true,
                                lastName : true,
                                bio : true,
                                image: true,
                                id : true,
                            }
                        }
                    }
                },
                todos : {
                    select : {
                        id : true,
                        title : true,
                        description : true,
                        status : true,
                        priority : true,
                        dueDate : true,
                        completedAt : true,
                        tags : {
                            select : {
                                tag : {
                                    select : {
                                        id : true,
                                        name : true,
                                    }
                                },
                                tagID : true,
                                todoID : true,
                            },
                            
                        },
                        comments : {
                            select : {
                                id : true,
                                content : true,
                                User : {
                                    select : {
                                        email : true,
                                    }
                                }
                            }
                        }
                    },
                
                },

            }
        })
        if(!ownerOfList){
            return res.status(404).json({
                message : "list not found",
                success : false,
            })
        }
        return res.status(200).json({
            message : "list details",
            success : true,
            ownerOfList
        })
    } catch (error) {
        console.log("server error while accessing the details of the list and it's todo's" , error);
        return res.status(500).json({
            message : "server error while accessing the list's detail",
            success : false,
        })
    }
}

const deleteListAndItsTodos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { lid } = req.params;
    const user = req.user;

    if (!user?.id || !user.email || !user.isActive) {
      return res.status(401).json({
        message: "User not authenticated. Please login.",
        success: false,
      });
    }

    if (!lid) {
      return res.status(400).json({
        message: "List ID is required.",
        success: false,
      });
    }

    const deleted = await prisma.$transaction([
      prisma.todo.deleteMany({
        where: { listID: lid, List: { userID: user.id } },
      }),
      prisma.list.deleteMany({
        where: { id: lid, userID: user.id },
      }),
    ]);

    if (deleted[1].count === 0) {
      return res.status(403).json({
        message: "You cannot delete this list or it does not exist.",
        success: false,
      });
    }
    console.log("deleted" , deleted);
    return res.status(200).json({
      message: `Successfully deleted list and ${deleted[0].count} todos.`,
      success: true,
    });
  } catch (error: any) {
    console.error("Error deleting list and todos:", error);
    return res.status(500).json({
      message: "Server error while deleting the list and its todos.",
      success: false,
    });
  }
};

export {createList , updateListTitle , getAllListsOfUser , singleListAndItsTodos , deleteListAndItsTodos};