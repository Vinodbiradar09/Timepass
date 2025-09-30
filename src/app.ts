import express, { type Response } from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config()

const app = express()

app.use(express.json())
app.use(express.urlencoded({extended : true}))
app.use(helmet());
app.use(morgan("dev"));
app.use(cors({
    origin : "*",
    credentials : true,
}))
app.use(cookieParser())
app.use(express.static("public"))


app.get("/health-check" , (_ , res : Response)=>{
    res.json({
        message : "health check ok",
        success : true,
    })
})

import userRoutes from "./routes/user.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import listRoutes from "./routes/list.routes.js";
import todoRoutes from "./routes/todo.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import tagRoutes from "./routes/tag.routes.js";
app.use("/api/v1/users" , userRoutes);

app.use("/api/v1/profiles" , profileRoutes);

app.use("/api/v1/lists" , listRoutes);

app.use("/api/v1/todos" , todoRoutes);

app.use("/api/v1/comments" , commentRoutes);

app.use("/api/v1/tags" , tagRoutes);

export {app};
