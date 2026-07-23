import express from "express";

import {
    deductCredits,
 login,
 logout,
 updatePlan
}
from "../controllers/auth.controllers.js";

const router =
express.Router();

const verifyInternalToken = (req, res, next) => {
  const token = req.headers["x-internal-token"];
  const secret = process.env.INTERNAL_SERVICE_SECRET || "fallback_cortex_internal_secret_key";
  if (!token || token !== secret) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or missing internal signature token"
    });
  }
  next();
};

router.post("/login",login);
router.get("/logout",logout);
router.patch(
    "/internal/update-plan",
    verifyInternalToken,
    updatePlan
);
router.patch(

"/internal/deduct-credits",
verifyInternalToken,

deductCredits

);


export default router;