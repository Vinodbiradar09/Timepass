import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.js";
import { createTag , attachTagToTodo } from "../controllers/tag.js";

const router = Router();

router.route("/new-tag").post(verifyJwt , createTag);

router.route("/attachtag/:tid/:tagId").post(verifyJwt , attachTagToTodo);

export default router;