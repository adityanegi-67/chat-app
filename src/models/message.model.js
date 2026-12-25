import { urlencoded } from "express";
import mongoose, {Schema} from 'mongoose'

const messageSchema = new Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        ciphertext: {
            type: String,
            required: true,
        },
        iv: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
)

export const Message = mongoose.model("Message", messageSchema)