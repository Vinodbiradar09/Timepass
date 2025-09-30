import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.js";
import { createTag , attachTagToTodo, deleteTagFromTodo, allTagsOfTodo, allTags } from "../controllers/tag.js";

const router = Router();

router.route("/new-tag").post(verifyJwt , createTag);

router.route("/attachtag/:tid/:tagId").post(verifyJwt , attachTagToTodo);

router.route("/delete-tag/:tid/:tagId").delete(verifyJwt , deleteTagFromTodo);

router.route("/tags-todo/:tid").get(verifyJwt , allTagsOfTodo);

router.route("/alltags").get(allTags);

export default router;