const Users = require("./models/users");

let auth = async function (req, res, next) {
    const token = req.cookies.your_auth;

    try {
        const user = await Users.findByToken(token);
        if (!user) {
            return res.clearCookie("your_auth").redirect("/login");
        }
        req.token = token;
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
};

module.exports = auth;
