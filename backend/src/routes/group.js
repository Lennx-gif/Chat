import express from "express";
import { protectRoute } from "../middleware/protect.js";
import {
    createGroup,
    getGroups,
    getGroupMessages,
    sendGroupMessage,
    addGroupMembers,
    removeGroupMember,
    leaveGroup
} from "../controllers/group.controller.js";

const router = express.Router();

router.post("/", protectRoute, createGroup);
router.get("/", protectRoute, getGroups);
router.get("/:id/messages", protectRoute, getGroupMessages);
router.post("/:id/send", protectRoute, sendGroupMessage);
router.post("/:id/members/add", protectRoute, addGroupMembers);
router.post("/:id/members/remove", protectRoute, removeGroupMember);
router.post("/:id/leave", protectRoute, leaveGroup);

export default router;
