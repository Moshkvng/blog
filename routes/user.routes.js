import express from "express";
import { getMyProfile, updateBannerPicture, updateMyProfile, updateProfilePicture } from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { uploadBannerPicture, uploadProfilePicture } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/me", protect, getMyProfile);
router.patch("/me", protect, updateMyProfile);
router.patch("/me/profile-picture", protect, uploadProfilePicture.single("profilePicture"), updateProfilePicture);
router.patch("/me/banner-picture", protect, uploadBannerPicture.single("profilePicture"), updateBannerPicture);

export default router;

