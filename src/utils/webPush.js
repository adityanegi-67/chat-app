import * as webpush from "web-push"
import "dotenv/config"

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:negiaditya190906@gmail.com",
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
)

export default webpush