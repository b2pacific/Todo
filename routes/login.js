var express = require('express');
var router = express.Router();
const Users = require("../models/users")
var cookieParser = require('cookie-parser');


router.use(cookieParser());


router.get('/', function (req, res, next) {

  if(req.cookies.your_auth)
    res.redirect("/todo");
  else
    res.render("login");

});

router.post('/', async function (req, res, next) {
  try {
    // Cast to a string so a JSON body can't send a query operator such as {"$ne": null}.
    const user = await Users.findOne({
      email: String(req.body.email)
    });
    if (!user) {
      return res.redirect("/");
    }

    const isMatch = await user.comparePassword(String(req.body.pass1));
    if (!isMatch) {
      return res.redirect("/login");
    }

    var today = new Date();
    user.logged = today.getFullYear()+'-'+(today.getMonth()+1)+'-'+today.getDate() + " " + today.getHours() + ":" + today.getMinutes() + ":" + today.getSeconds();
    await user.generateToken();
    return res.cookie("your_auth", user.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: req.app.get("env") === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000
    }).redirect("/todo");
  } catch (err) {
    next(err);
  }
});

module.exports = router;
