import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.js";
import { createList, deleteListAndItsTodos, getAllListsOfUser, singleListAndItsTodos, updateListTitle } from "../controllers/list.js";

const router = Router();

router.route("/new-list").post(verifyJwt , createList);

router.route("/new-title/:lid").patch(verifyJwt , updateListTitle);

router.route("/all-lists").get(verifyJwt , getAllListsOfUser);

router.route("/list-details/:lid").get(verifyJwt , singleListAndItsTodos);

router.route("/delete/list/todos/:lid").delete(verifyJwt , deleteListAndItsTodos);

export default router;