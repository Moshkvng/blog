import User from "../models/user.model.js";

import { deleteCloudinaryImage } from "../utils/cloudinary.util.js";

// Help function to clean our DB incase of failed operation.
const cleanUpNewUpload = async (file) => {
    if (!file?.filename) return
    try {
        await deleteCloudinaryImage(file.filename);
    } catch (error) {
        console.error("Failed to clean up nearly uploaded image:", error.message);
    }
};

// Clean up previous image after DB upload

const cleanOldImage = async (publicId) => {
    if (!publicId) return;

    try{
        if (result?.result !== "ok" && result?.result !== "not found"){
            console.warn(
                "Cloudinary did not confirm the deletion",
                publicId,
                result
            );
        }
    } catch(error){
        console.error ("Failed to delete old cloudinary image:",
             error.message
        )
       
    }
};

// Get user profile

export const getMyProfile = async (req, res, next ) => {
    try {
        const profile = await User.findOne ({
            auth: req.user._id,
        }).populate("auth", "email role");

        if(!profile) {
            return res.status(404).json({
                seccess: false,
                message: "User profile not found"
            })
        }

        return res.status(200).json({
                seccess: true,
                message: "User profile retrieved successfully",
                data: profile
            });
    } catch (error) {
        next(error)
    }
}

// Update my profile

export const updateMyProfile = async (req, res, next ) => {
    try {
        const allowedFields = ["fullName", "username", "bio", "website", "location"]

        const updates = {};

        for ( const field of allowedFields ){
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }
        
        if (Object.keys(updates).length === 0){
            return res.status(400).json({
                success: false,
                message: "Provide at least one profile field to update"
            })
        }

        if(updates.fullName !== undefined && (typeof updates.fullName !== "string" || !updates.fullName.trim())) {
            return res.status(400).json({
                success: false,
                message: "Full name cannot be empty."
            })
        }

        if(updates.username !== undefined) {
            if(typeof updates.username !== "string"){

                return res.status(400).json({
                success: false,
                message: "Username must be a string.",
                });
            }

            updates.username = updates.username.trim().toLowerCase();

            if (!/^[a-z0-9_]{3,30}$/.test(updates.username)){
                return res.status(400).json({
                success: false,
                message: "Username must contain 3 - 30 characters and only letters, numbers, or underscores"
            })
            }

        }

        const profile = await User.findOne({ auth: req.user._id});
        if (!profile){
            return res.status(404).json({
                success: false,
                message: "User profile not found."
            })
        }

        Object.assign(profile, updates);
        await profile.save()

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            data: profile
            })

    } catch (error) {
        if(error.code === 11000){
            return res.status(400).json({
                success: false,
                message: "This username is already taken",
            })
        }

        if (error.name === "validationError"){
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        next(error)
    }
};


export const updateProfilePicture = async(req, res, next) => {
    let newFile = req.file;
    try {
        if(!newFile) {
            return res.status(400).json({
                success: false,
                message: "Please upload a profile picture",
            });
        }

        const profile = await User.findOne({ auth: req.user._id});
        if (!profile){
            await cleanUpNewUpload(newFile);

            return res.status(404).json({
                success: false,
                message: "User profile not found."
            });
        }

        const oldPublicId = profile.profilePicture?.publicId;
        profile.profilePicture = {
            url: newFile.path,
            publicId: newFile.filename,
        }

        await profile.save();

        await cleanOldImage(oldPublicId)

        res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            data: { profilePicture: profile.profilePicture},
        });
        
    } catch (error) {

        await cleanUpNewUpload(newFile),
        next(error)

    }
}


export const updateBannerPicture = async(req, res, next) => {
    let newFile = req.file;
    try {
        if(!newFile) {
            return res.status(400).json({
                success: false,
                message: "Please upload a Banner picture",
            });
        }

        const profile = await User.findOne({ auth: req.user._id});
        if (!profile){
            await cleanUpNewUpload(newFile);

            return res.status(404).json({
                success: false,
                message: "User profile not found."
            });
        }

        const oldPublicId = profile.bannerPicture?.publicId;
        profile.bannerPicture = {
            url: newFile.path,
            publicId: newFile.filename,
        }

        await profile.save();

        await cleanOldImage(oldPublicId)

        res.status(200).json({
            success: true,
            message: "Banner picture updated successfully",
            data: { profilePicture: profile.bannerPicture},
        });
        
    } catch (error) {

        await cleanUpNewUpload(newFile),
        next(error)

    }
}