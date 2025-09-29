import { Router } from "express";
const router = Router();
import { currentUser, login, logout, refreshAccessToken, signUp } from "../controllers/user.js";
import { verifyJwt } from "../middlewares/auth.js";

router.route("/signup").post(signUp);

router.route("/login").post(login);

router.route("/logout").post(verifyJwt , logout);

router.route("/newtokens").post(verifyJwt , refreshAccessToken);

router.route("/currentuser").get(verifyJwt , currentUser);

export default router;