import { verifyJwt } from "../middlewares/auth.js";
import { createProfile, updateImage, updateProfile } from "../controllers/profile.js";
import { upload } from "../middlewares/multer.js";
import { Router } from "express";
const router = Router();

router.route("/make-profile").post( upload.single("image"),verifyJwt , createProfile);

router.route("/update-profile/:pid").put(verifyJwt , updateProfile);

router.route("/update-image/:pid").patch( upload.single("image"), verifyJwt , updateImage);

export default router;