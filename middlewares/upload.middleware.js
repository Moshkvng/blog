import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";

import cloudinary from "../config/cloudinary.js";


// Supported image format

const allowedMimeTypes = new Set ([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
])

// Reuseable file validation

const imageFileFilter = (req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
        return callback(
            new Error ("Only JPEG, PNG, webp, and JPG are allowed!")
        );
    }
    callback(null, true);
}

// Create a separate cloudinary storage instance

const createImageStorage = (folder, transformation) => {
    return new CloudinaryStorage({
        cloudinary,
        params: {
            folder,
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
            transformation,
        },
    });
};

// Profile picture upload

const ProfileStorage = createImageStorage (
    "blog/profiles",
    [{width: 600, height: 600, crop: "limit"}]
);

export const uploadProfilePicture = multer ({
    storage: ProfileStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
});


// Banner picture upload

const bannerStorage = createImageStorage (
    "blog/banners",
    [{width: 600, height: 600, crop: "limit"}]
);

export const uploadBannerPicture = multer ({
    storage: bannerStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 8 * 1024 * 1024,
        files: 1,
    },
});


// Post image upload

const PostStorage = createImageStorage (
    "blog/post",
    [{width: 600, height: 600, crop: "limit"}]
);

export const uploadPostImage = multer ({
    storage: PostStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 2,
    },
});