const crypto = require("crypto");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Tasks = require("./tasks");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const saltRounds = 10;

// Sign session tokens with JWT_SECRET. Without it, fall back to a random
// per-process secret: sessions then end on restart, but tokens can't be forged.
const jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
if (!process.env.JWT_SECRET) {
    console.warn("JWT_SECRET is not set; using a random secret, so logins will not survive a restart.");
}

const usersSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        minlength: 5
    },
    task: [Tasks.taskSchem],
    token: {
        type: String
    },
    logged: {
        type: String,
        default: ""
    }
});

usersSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, saltRounds);
    }
});

usersSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

usersSchema.methods.generateToken = async function () {
    // A random token id makes every session token unique, even for the same user.
    this.token = jwt.sign({ sub: this._id.toHexString(), jti: crypto.randomUUID() }, jwtSecret, { expiresIn: "7d" });
    return this.save();
};

usersSchema.statics.findByToken = async function (token) {
    if (typeof token !== "string" || token === "") {
        return null;
    }

    let decoded;
    try {
        decoded = jwt.verify(token, jwtSecret);
    } catch (err) {
        return null;
    }

    if (!decoded || typeof decoded.sub !== "string") {
        return null;
    }

    return this.findOne({ _id: decoded.sub, token: token });
};

const Users = mongoose.model("Users", usersSchema);
module.exports = Users;
