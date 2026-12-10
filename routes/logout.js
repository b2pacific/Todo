var express = require('express');
var router = express.Router();
const Users = require("../models/users")
var auth = require("../authenticate");

router.get('/', auth, async function (req, res, next) {
    try {
        await Users.findOneAndUpdate({
            _id: req.user._id
        }, {
            token: "", logged: ""
        });
    } catch (err) {
        console.error(err);
    }
    res.clearCookie("your_auth")
        .redirect("/login");
});

module.exports = router;
