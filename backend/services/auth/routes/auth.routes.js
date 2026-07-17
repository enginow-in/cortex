import express from "express";

import {
    deductCredits,
 login,
 logout,
 updatePlan
}
from "../controllers/auth.controllers.js";

import { internalAuth } from "../middlewares/internalAuth.js";

const router =
express.Router();

router.post("/login",login);
router.get("/logout",logout);

// Internal, service-to-service only. Protected by a shared secret so they
// cannot be invoked by end users even if reachable over the network.
router.patch(
    "/internal/update-plan",
    internalAuth,
    updatePlan
);
router.patch(

"/internal/deduct-credits",

internalAuth,

deductCredits

);


export default router;