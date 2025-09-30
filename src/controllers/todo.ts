import type { Details } from "../utils/cookies.js";
import { prisma } from "../utils/prisma.js";
import type { NextFunction, Request, Response } from "express";

const createTodo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    // const details: Details = {};
    // if (title !== undefined && title !== null) {
    //   if (!title || title.trim().length === 0 || typeof title !== "string") {
    //     return res.status(400).json({
    //       message: "title is required",
    //       success: false,
    //     });
    //   }
    //   details.title = title;
    // }

    // if (description !== undefined && description !== null) {
    //   if (
    //     !description ||
    //     description.trim().length === 0 ||
    //     typeof description !== "string"
    //   ) {
    //     return res.status(400).json({
    //       message: "title is required",
    //       success: false,
    //     });
    //   }

    //   details.descriptions = description;
    // }

    if (
      [title, description, status, priority, dueDate].some(
        (field) => field.trim() === ""
      )
    ) {
      return res.status(400).json({
        message: "All the fields are required",
        success: false,
      });
    }
    const { lid } = req.params;
    const user = req.user;

    if (!user?.id || !user.email || !user.isActive) {
      return res.status(409).json({
        message: "user not found , please login",
        success: false,
      });
    }
    if (!lid) {
      return res.status(405).json({
        message: "list slug is required",
        success: false,
      });
    }

    if (!["PENDING", "IN_PROGRESS", "DONE"].includes(status)) {
      return res.status(408).json({
        message: "status must be either PENDING , IN_PROGRESS , DONE",
        success: false,
      });
    }

    if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
      return res.status(408).json({
        message: "priority must be either LOW , MEDIUM , HIGH",
        success: false,
      });
    }

    const list = await prisma.list.findUnique({
      where: {
        id: lid,
      },
    });
    if (!list || list.userID !== user.id) {
      return res.status(404).json({
        message: "You are not allowed to create the list",
        success: false,
      });
    }
    const formattedDate = new Date(dueDate);
    const todo = await prisma.todo.create({
      data: {
        title,
        description,
        status,
        priority,
        dueDate: formattedDate,
        List: {
          connect: {
            id: lid,
          },
        },
      },
    });

    if (!todo) {
      return res.status(404).json({
        message: "failed to create the todo",
        success: false,
      });
    }

    return res.status(200).json({
      message: "successfully created todo",
      success: true,
      todo,
    });
  } catch (error) {
    console.log("server error while creating the todo", error);
    return res.status(500).json({
      message: "server error while creating the todo",
      success: false,
    });
  }
};

const updateTodo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, status, priority, dueDate, completedAt } = req.body;

    const details:any= {};

    if (title) details.title = title;
    if (description) details.description = description;

    if (status) {
      if (!["PENDING", "IN_PROGRESS", "DONE"].includes(status)) {
        return res.status(400).json({
          message: "status must be either PENDING, IN_PROGRESS, or DONE",
          success: false,
        });
      }
      details.status = status;
    }

    if (priority) {
      if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
        return res.status(400).json({
          message: "priority must be either LOW, MEDIUM, or HIGH",
          success: false,
        });
      }
      details.priority = priority;
    }

    if (dueDate) details.dueDate = new Date(dueDate);
    if (completedAt) details.completedAt = new Date(completedAt);

    if (Object.keys(details).length === 0) {
      return res.status(409).json({
        message: "At least one field is required to update the todo",
        success: false,
      });
    }

    const { tid } = req.params;
    if (!tid) {
      return res.status(400).json({
        message: "list slug and todo slug are required to update the todo",
        success: false,
      });
    }

    const user = req.user;
    if (!user?.id || !user.email) {
      return res.status(404).json({
        message: "User not found, please login",
        success: false,
      });
    }
    const todo = await prisma.todo.update({
      where: { id: tid },
      data: {
        ...details,
      }
    });

    if(!todo){
      return res.status(400).json({
        message : "failed to create the todo",
        success : false,
      })
    }

    return res.status(200).json({
      message: "Todo updated successfully",
      success: true,
      todo,
    });
  } catch (error) {
    console.error("Server error while updating the todo", error);
    return res.status(500).json({
      message: "Server error while updating the todo",
      success: false,
    });
  }
};

const getTodosDetails = async(req : Request , res : Response , next : NextFunction)=>{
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
                message : "user not found",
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
                description : true,
                status : true,
                priority : true,
                dueDate : true,
                completedAt : true,
                comments : {
                    select : {
                        id : true,
                        content : true,
                    }
                },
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
        if(!todo){
            return res.status(404).json({
                message : "todo not found",
                success : false,
            })
        }
        return res.status(200).json({
            message : "todo found",
            success : true,
            todo,
        })
    } catch (error) {
        console.log("server error while accessing the todo's details" , error);
        return res.status(500).json({
            message : "server error while accessing the todo's details",
            success : false,
        })
    }
}

const deleteTodo = async(req : Request , res : Response , next : NextFunction)=>{
    try {
        const {tid} = req.params;
        if(!tid){
            return res.status(400).json({
                message : "todo slug is required to delete the todo",
                success : false,
            })
        }
        const user = req.user;
        if(!user?.id || !user.email){
            return res.status(404).json({
                message : "user not found , please login",
                success : false
            })
        }
        const deleted = await prisma.todo.delete({
            where : {
                id : tid,
            }
        })
        if(!deleted){
            return res.status(404).json({
                message : "failed to delete the todo",
                success : false,
            })
        }
        return res.status(200).json({
            message : "successfully deleted the todo",
            success : true,
            deleted,
        })
    } catch (error) {
        console.log("server error in deleting the todo" , error);
        return res.status(500).json({
            message : "server error while deleting the todo",
            success : false,
        })
    }
}

export { createTodo , updateTodo , getTodosDetails , deleteTodo};
