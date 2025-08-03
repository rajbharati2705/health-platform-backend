import { Router } from "express";
import { getCurrentUser, logout, refreshTokenController, signupController } from "../controllers/auth.controller";
import { login } from "../controllers/auth.controller";
import { authenticateJWT } from "../middleware/auth.middleware";
const router = Router();

router.post("/signup", signupController);
router.post("/login", login);
router.post("/token", refreshTokenController);
router.delete("/logout", logout);
router.get("/me", authenticateJWT, getCurrentUser);
router.get("/dashboard", authenticateJWT, (req, res) => {
  res.json({ message: "You are logged in", user: req.user });
});


export default router;
