var express = require('express');
var router = express.Router();
const Users = require("../models/users")
const Tasks = require("../models/tasks")
var auth = require("../authenticate");

router.get('/', auth, function (req, res, next) {
    const email=req.user.email;
    res.render('todo', {tasks: req.user.task, email: email});
});

router.post('/', auth, async function (req, res, next) {
    const task = req.body.newtask;
    var tasks = req.user.task;
    const item = new Tasks.Tasks({
        item: task
    });
    tasks.push(item);
    var user = req.user;

    try {
        await Users.findOneAndUpdate({"_id": user._id}, {"task": tasks});
        return res.redirect("/todo");
    } catch (err) {
        next(err);
    }
});

module.exports = router;