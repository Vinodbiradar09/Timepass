import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.js";
import { createComment, deleteComment, getDetailsOfComment, getTodoComments, updateComment } from "../controllers/comment.js";

const router = Router();

router.route("/new-comment/:tid").post(verifyJwt , createComment);

router.route("/todos-comments/:tid").get(verifyJwt , getTodoComments);

router.route("/update-comment/:cid").put(verifyJwt , updateComment);

router.route("/delete-comment/:cid").delete(verifyJwt , deleteComment);

router.route("/details-comment/:cid").get(verifyJwt , getDetailsOfComment);
export default router;