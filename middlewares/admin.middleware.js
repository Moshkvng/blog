export const authorizAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
                success: false,
                message: "Authorization required. Please log in.",
            });
    }

    if (req.user.role !== "admin") {
        return res.status(403).json({
                success: false,
                message: "Access denied. Admin privilege is required.",
            });
    }
    next();
}

function countDown (number) {
    if (number === 0) {
        console.log ("finished counting");
        return
    }

    console.log(number);

    countDown(number - 1)
};

countDown(20)