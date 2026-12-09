// const mongoose = require("mongoose");



// /*
// |--------------------------------------------------------------------------
// | USER SCHEMA
// |--------------------------------------------------------------------------
// | This schema defines the structure of users stored in MongoDB.
// |
// | Important:
// | - username must be unique
// | - email must be unique
// | - password MUST NOT be unique
// | - password is stored as a bcrypt hash, never as plain text
// |--------------------------------------------------------------------------
// */

// const userSchema = new mongoose.Schema(
//     {
//         username: {
//             type: String,
//             required: [true, "Username is required"],
//             unique: true,
//             trim: true,
//             minlength: [3, "Username must contain at least 3 characters"],
//             maxlength: [30, "Username cannot exceed 30 characters"]
//         },

//         email: {
//             type: String,
//             required: [true, "Email is required"],
//             unique: true,
//             trim: true,
//             lowercase: true
//         },

//         password: {
//             type: String,
//             required: [true, "Password is required"],

//             /*
//              * DO NOT use unique:true here.
//              *
//              * Different users can have the same password.
//              * The password is already hashed using bcrypt.
//              */
//             select: false
//         }
//     },
//     {
//         timestamps: true
//     }
// );

// /*
// |--------------------------------------------------------------------------
// | USER MODEL
// |--------------------------------------------------------------------------
// */

// const userModel = mongoose.model("User", userSchema);

// module.exports = userModel;












const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 30,
    },

    email: {
        type: String,
        unique: true,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
    },

    password: {
        type: String,
        required: true,
        select: false
    }
}, { timestamps: true })

const userModel = mongoose.model("users", userSchema)

module.exports = userModel
