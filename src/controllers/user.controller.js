import { User } from "../models/user.model.js"
import { ApiError } from "../utils/api-error.js"
import { ApiResponse } from "../utils/api-response.js"
import { asyncHandler } from "../utils/async-handler.js"

const setUsername = asyncHandler(async (req, res) => {
    const {username} = req.body
    const userExists = await User.findOne({ username , _id: {$ne: req.user.id}}) //username: username --> dono same hai toh aise bhi chalega
    if(userExists){
        return res
            .status(409)
            .json(
                new ApiResponse(
                    409,
                    null,
                    "Username already taken. Try another."
                )
            )
    }

    const user = await User.findByIdAndUpdate(
        req.user.id,
        {username: username},
        {new: true}
    )

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                user,
                "Username set successfully."
            )
        )
})

const getAllUsers = asyncHandler(async (req, res) => {
    const users = await User.find({
        _id: {$ne: req.user.id},
        username: {$ne: null},
    }).select("username avatar publicKey")

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                users,
                "All users fetched successfully."
            )
        )
})

const updatePublicKey = asyncHandler(async(req, res) => {
    const {publicKey} = req.body
    if(!publicKey){
        throw new ApiError(400, "Public key is required.")
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, {publicKey}, {new: true})
    if(!updatedUser){
        throw new ApiError(500, "Failed to save public key.")
    }
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {publicKey: updatedUser.publicKey},
                "Public Key updated successfuly."
            )
        )
})

const savePushSubscription = asyncHandler(async(req, res) => {
    const subscription = req.body
    if(!subscription?.endpoint){
        throw new ApiError(400, "Invalid subscription object for web-push")
    }

    const updateduser = await User.findByIdAndUpdate(
        req.user._id,
        {
            $addToSet: {pushSubscriptions: subscription}
        }
    )
    if(!updateduser){
        throw new ApiError(500, "Failed to save subscription.")
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Subscription object saved successfully."
        )
    )
})

export {
    setUsername,
    getAllUsers,
    updatePublicKey,
    savePushSubscription
}