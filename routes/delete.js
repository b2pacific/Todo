var express = require('express');
var router = express.Router();
const Users = require("../models/users");
var auth = require("../authenticate");

router.post('/', auth, async function (req, res, next) {
    const taskID = req.body.checkbox;

    try {
        await Users.findOneAndUpdate({"_id": req.user._id}, {$pull: {task: {_id: taskID}}});
        res.redirect("/todo");
    } catch (err) {
        next(err);
    }
});

module.exports = router;
