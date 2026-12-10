var express = require('express');
var router = express.Router();
const Users = require("../models/users")
const Tasks = require("../models/tasks")


router.get('/', function (req, res, next) {
  if(req.cookies.your_auth)
    res.redirect("/todo");
  else
    res.render("index");
});

router.post('/', async function (req, res, next) {

  if(req.body.pass1 !== req.body.pass2)
    return res.redirect("/");

  const tasks = new Tasks.Tasks({
    item: "Add Your tasks."
  });

  var user = new Users({
    email: req.body.email,
    password: req.body.pass1,
    task: [tasks]
  })

  try {
    await user.save();
    res.redirect("/login");
  } catch (err) {
    // Don't send the raw error back: it can include the submitted data.
    console.error(err);
    res.status(400).json({
      error: "Could not create the account."
    });
  }
});

module.exports = router;
