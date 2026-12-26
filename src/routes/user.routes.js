import { Router } from 'express'
import { getAllUsers, setUsername, updatePublicKey, savePushSubscription } from '../controllers/user.controller.js'
import { verifyJwt } from '../middlewares/auth.middleware.js'

const router = Router()

router.route("/username").patch(verifyJwt, setUsername)
router.route("/").get(verifyJwt, getAllUsers)
router.route("/public-key").put(verifyJwt, updatePublicKey)
router.route("/push-subscribe").post(verifyJwt, savePushSubscription)

export default router