import Group from "../models/group.model.js";
import Message from "../models/message.model.js";
import { uploadImage } from "../lib/cloudinary.js";
import { io, joinUserToGroupRoom, removeUserFromGroupRoom } from "../lib/socket.js";
import mongoose from "mongoose";
import { buildPagination, escapeRegex, parsePagination } from "../lib/pagination.js";

// Create a new group
export const createGroup = async (req, res) => {
    try {
        const { name, description, members: memberIds, avatar } = req.body;
        const creatorId = req.user._id;

        if (!name || name.trim() === "") {
            return res.status(400).json({ success: false, message: "Group name is required" });
        }

        // Initialize members list with creator
        const uniqueMembers = new Set([creatorId.toString()]);

        if (Array.isArray(memberIds)) {
            memberIds.forEach(id => {
                if (mongoose.Types.ObjectId.isValid(id)) {
                    uniqueMembers.add(id.toString());
                }
            });
        }

        let avatarUrl = "";
        if (avatar) {
            avatarUrl = await uploadImage(avatar, "group_avatars");
        }

        const newGroup = new Group({
            name,
            description: description || "",
            creator: creatorId,
            members: Array.from(uniqueMembers),
            admins: [creatorId],
            avatar: avatarUrl,
        });

        await newGroup.save();

        const populatedGroup = await Group.findById(newGroup._id).populate("members", "-password -__v");

        // Make all online members' sockets join the new group room
        populatedGroup.members.forEach(member => {
            joinUserToGroupRoom(member._id, newGroup._id);
        });

        // Broadcast to all members that a new group has been created
        // We do this by sending a message to each online member's private room
        populatedGroup.members.forEach(member => {
            io.to(member._id.toString()).emit("groupCreated", populatedGroup);
        });

        res.status(201).json({
            success: true,
            message: "Group created successfully",
            data: populatedGroup
        });
    } catch (error) {
        console.error("Error in createGroup:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Get all groups for the logged-in user
export const getGroups = async (req, res) => {
    try {
        const pagination = parsePagination(req.query, 20);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }
        const myId = req.user._id;
        const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
        const query = { members: myId };
        if (search) query.name = new RegExp(escapeRegex(search), "i");
        const [groups, total] = await Promise.all([
            Group.find(query)
                .populate("members", "-password -__v")
                .populate("admins", "-password -__v")
                .sort({ updatedAt: -1, _id: -1 })
                .skip(pagination.skip)
                .limit(pagination.limit),
            Group.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            message: "Groups fetched successfully",
            data: groups,
            pagination: buildPagination(pagination.page, pagination.limit, total),
        });
    } catch (error) {
        console.error("Error in getGroups:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Get messages for a specific group
export const getGroupMessages = async (req, res) => {
    try {
        const pagination = parsePagination(req.query, 30);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }
        const { id: groupId } = req.params;
        const myId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({ success: false, message: "Invalid group ID" });
        }

        // Verify user is a member of the group
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ success: false, message: "Group not found" });
        }

        if (!group.members.includes(myId)) {
            return res.status(403).json({ success: false, message: "Access denied. You are not a member of this group." });
        }

        const [newestFirst, total] = await Promise.all([
            Message.find({ groupId })
                .populate("senderId", "fullName profilePicture email")
                .sort({ createdAt: -1, _id: -1 })
                .skip(pagination.skip)
                .limit(pagination.limit),
            Message.countDocuments({ groupId }),
        ]);
        const messages = newestFirst.reverse();

        res.status(200).json({
            success: true,
            data: messages,
            pagination: buildPagination(pagination.page, pagination.limit, total),
        });
    } catch (error) {
        console.error("Error in getGroupMessages:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Send a message to a group
export const sendGroupMessage = async (req, res) => {
    try {
        const { id: groupId } = req.params;
        const { text, image } = req.body;
        const senderId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({ success: false, message: "Invalid group ID" });
        }

        // Verify group exists and user is member
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ success: false, message: "Group not found" });
        }

        if (!group.members.includes(senderId)) {
            return res.status(403).json({ success: false, message: "Access denied. You are not a member of this group." });
        }

        let imageUrl = "";
        if (image) {
            imageUrl = await uploadImage(image, "group_messages");
        }

        const newMessage = new Message({
            senderId,
            groupId,
            text,
            image: imageUrl || undefined,
        });

        await newMessage.save();

        const populatedMessage = await Message.findById(newMessage._id)
            .populate("senderId", "fullName profilePicture email");

        // Broadcast message to group room
        io.to(groupId.toString()).emit("newGroupMessage", populatedMessage);

        // Update group updatedAt timestamp to bubble it to top of list
        group.updatedAt = new Date();
        await group.save();

        res.status(201).json({
            success: true,
            data: populatedMessage
        });
    } catch (error) {
        console.error("Error in sendGroupMessage:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Add members to group
export const addGroupMembers = async (req, res) => {
    try {
        const { id: groupId } = req.params;
        const { members: newMemberIds } = req.body;
        const myId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({ success: false, message: "Invalid group ID" });
        }

        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ success: false, message: "Group not found" });
        }

        // Check if requester is admin
        if (!group.admins.includes(myId)) {
            return res.status(403).json({ success: false, message: "Only admins can add members" });
        }

        const addedIds = [];
        if (Array.isArray(newMemberIds)) {
            newMemberIds.forEach(id => {
                if (mongoose.Types.ObjectId.isValid(id) && !group.members.includes(id)) {
                    group.members.push(id);
                    addedIds.push(id);
                }
            });
        }

        if (addedIds.length > 0) {
            await group.save();
            
            // Join sockets for new members
            addedIds.forEach(memberId => {
                joinUserToGroupRoom(memberId, groupId);
            });

            const updatedGroup = await Group.findById(groupId).populate("members", "-password -__v");

            // Notify newly added users and existing users
            io.to(groupId.toString()).emit("groupUpdated", updatedGroup);
            addedIds.forEach(memberId => {
                io.to(memberId.toString()).emit("groupCreated", updatedGroup);
            });
        }

        res.status(200).json({
            success: true,
            message: `${addedIds.length} members added successfully`,
            data: await Group.findById(groupId).populate("members", "-password -__v")
        });
    } catch (error) {
        console.error("Error in addGroupMembers:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Remove member from group
export const removeGroupMember = async (req, res) => {
    try {
        const { id: groupId } = req.params;
        const { memberId } = req.body;
        const myId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(groupId) || !mongoose.Types.ObjectId.isValid(memberId)) {
            return res.status(400).json({ success: false, message: "Invalid group or member ID" });
        }

        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ success: false, message: "Group not found" });
        }

        // Check if requester is admin
        if (!group.admins.includes(myId)) {
            return res.status(403).json({ success: false, message: "Only admins can remove members" });
        }

        if (myId.toString() === memberId.toString()) {
            return res.status(400).json({ success: false, message: "You cannot remove yourself. Use leave group endpoint." });
        }

        if (!group.members.includes(memberId)) {
            return res.status(400).json({ success: false, message: "User is not a member of this group" });
        }

        group.members = group.members.filter(m => m.toString() !== memberId.toString());
        group.admins = group.admins.filter(a => a.toString() !== memberId.toString());

        await group.save();

        // Dynamically make user's sockets leave group room
        removeUserFromGroupRoom(memberId, groupId);

        const updatedGroup = await Group.findById(groupId).populate("members", "-password -__v");

        // Notify member they were removed
        io.to(memberId.toString()).emit("groupRemoved", { groupId });

        // Notify group room
        io.to(groupId.toString()).emit("groupUpdated", updatedGroup);

        res.status(200).json({
            success: true,
            message: "Member removed successfully",
            data: updatedGroup
        });
    } catch (error) {
        console.error("Error in removeGroupMember:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};

// Leave group
export const leaveGroup = async (req, res) => {
    try {
        const { id: groupId } = req.params;
        const myId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(groupId)) {
            return res.status(400).json({ success: false, message: "Invalid group ID" });
        }

        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ success: false, message: "Group not found" });
        }

        if (!group.members.includes(myId)) {
            return res.status(400).json({ success: false, message: "You are not a member of this group" });
        }

        group.members = group.members.filter(m => m.toString() !== myId.toString());
        group.admins = group.admins.filter(a => a.toString() !== myId.toString());

        // If creator left and there are members, reassign admins
        if (group.creator.toString() === myId.toString() && group.members.length > 0) {
            group.creator = group.members[0];
            if (group.admins.length === 0) {
                group.admins.push(group.members[0]);
            }
        }

        if (group.members.length === 0) {
            // Delete group if no members left
            await Group.findByIdAndDelete(groupId);
            // Delete associated messages
            await Message.deleteMany({ groupId });
        } else {
            await group.save();

            // Notify group room
            const updatedGroup = await Group.findById(groupId).populate("members", "-password -__v");
            io.to(groupId.toString()).emit("groupUpdated", updatedGroup);
        }

        // Dynamically leave socket room
        removeUserFromGroupRoom(myId, groupId);

        res.status(200).json({
            success: true,
            message: "Left group successfully"
        });
    } catch (error) {
        console.error("Error in leaveGroup:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
};
