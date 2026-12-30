import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import { encryptText, decryptText, getDirectChatSecret, getGroupChatSecret } from "../lib/encryption";

let messageRequestToken = 0;
let usersRequestToken = 0;
let groupsRequestToken = 0;

const mergeMessages = (current, incoming, limit = Number.POSITIVE_INFINITY) => {
    const byId = new Map();
    [...current, ...incoming].forEach((message) => byId.set(message._id, message));
    return [...byId.values()]
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .slice(-limit);
};

export const useChatStore = create((set, get) => ({
    messages: [],
    users: [],
    groups: [],
    selectedUser: null,
    selectedGroup: null,
    isLoadingMessages: false,
    isLoadingUsers: false,
    isLoadingGroups: false,
    usersPagination: null,
    groupsPagination: null,
    messagesPage: 1,
    messagesPagination: null,
    messageConversationKey: null,
    unreadMessageCount: 0,
    filter: "",
    setFilter: (value) => set({ filter: value }),
    activeTab: "chats",
    isDiscoverMode: false,
    setActiveTab: (activeTab) => set({ activeTab }),
    setIsDiscoverMode: (isDiscoverMode) => set({ isDiscoverMode }),

    getUsers: async ({ page = 1, search = "", onlineOnly = false } = {}) => {
        const requestToken = ++usersRequestToken;
        set({ isLoadingUsers: true });
        try {
            const response = await axiosInstance.get("/messages/users", { params: { page, limit: 20, search, onlineOnly } });
            const users = response.data.data || response.data;
            if (!Array.isArray(users)) {
                throw new Error("Invalid users data format from server");
            }
            if (requestToken === usersRequestToken) set({ users, usersPagination: response.data.pagination || null });
        } catch (error) {
            if (requestToken !== usersRequestToken) return;
            toast.error(error?.response?.data?.message || "Failed to load users");
            set({ users: [], usersPagination: null });
            console.log("Error in getUsers", error);
        } finally {
            if (requestToken === usersRequestToken) set({ isLoadingUsers: false });
        }
    },

    getGroups: async ({ page = 1, search = "" } = {}) => {
        const requestToken = ++groupsRequestToken;
        set({ isLoadingGroups: true });
        try {
            const response = await axiosInstance.get("/groups", { params: { page, limit: 20, search } });
            const groups = response.data.data || [];
            if (requestToken === groupsRequestToken) set({ groups, groupsPagination: response.data.pagination || null });
        } catch (error) {
            if (requestToken !== groupsRequestToken) return;
            console.error("Error in getGroups:", error);
            toast.error("Failed to load groups");
            set({ groups: [], groupsPagination: null });
        } finally {
            if (requestToken === groupsRequestToken) set({ isLoadingGroups: false });
        }
    },

    getMessages: async (userToChatId, page = 1) => {
        const requestToken = ++messageRequestToken;
        const conversationKey = `user:${userToChatId}`;
        const previousPage = get().messagesPage;
        const changedConversation = get().messageConversationKey !== conversationKey;
        set({ isLoadingMessages: true, messagesPage: page });
        if (changedConversation) {
            set({ messages: [], messagesPage: 1, messagesPagination: null, unreadMessageCount: 0, messageConversationKey: conversationKey });
        }
        try {
            if (!userToChatId) throw new Error("Invalid user ID");
            
            const response = await axiosInstance.get(`/messages/users/${userToChatId}`, { params: { page, limit: 30 } });
            const rawMessages = response.data.data || response.data;
            
            const myId = useAuthStore.getState().authUser._id;
            const secret = getDirectChatSecret(myId, userToChatId);
            
            const decryptedMessages = await Promise.all(
                (Array.isArray(rawMessages) ? rawMessages : []).map(async (msg) => ({
                    ...msg,
                    text: await decryptText(msg.text, secret),
                }))
            );
            
            if (requestToken !== messageRequestToken) return;
            set({ messages: page === 1 ? mergeMessages(get().messages, decryptedMessages, 30) : decryptedMessages, messagesPage: page, messagesPagination: response.data.pagination || null, unreadMessageCount: page === 1 ? 0 : get().unreadMessageCount });
        } catch (error) {
            if (requestToken !== messageRequestToken) return;
            toast.error(error?.response?.data?.message || "Failed to load messages");
            set(changedConversation
                ? { messages: [], messagesPage: 1, messagesPagination: null, unreadMessageCount: 0, messageConversationKey: conversationKey }
                : { messagesPage: previousPage });
            console.log("Error in getMessages", error);
        } finally {
            if (requestToken === messageRequestToken) set({ isLoadingMessages: false });
        }
    },

    getGroupMessages: async (groupId, page = 1) => {
        const requestToken = ++messageRequestToken;
        const conversationKey = `group:${groupId}`;
        const previousPage = get().messagesPage;
        const changedConversation = get().messageConversationKey !== conversationKey;
        set({ isLoadingMessages: true, messagesPage: page });
        if (changedConversation) {
            set({ messages: [], messagesPage: 1, messagesPagination: null, unreadMessageCount: 0, messageConversationKey: conversationKey });
        }
        try {
            if (!groupId) throw new Error("Invalid group ID");
            
            const response = await axiosInstance.get(`/groups/${groupId}/messages`, { params: { page, limit: 30 } });
            const rawMessages = response.data.data || response.data;
            
            const secret = getGroupChatSecret(groupId);
            
            const decryptedMessages = await Promise.all(
                (Array.isArray(rawMessages) ? rawMessages : []).map(async (msg) => ({
                    ...msg,
                    text: await decryptText(msg.text, secret),
                }))
            );
            
            if (requestToken !== messageRequestToken) return;
            set({ messages: page === 1 ? mergeMessages(get().messages, decryptedMessages, 30) : decryptedMessages, messagesPage: page, messagesPagination: response.data.pagination || null, unreadMessageCount: page === 1 ? 0 : get().unreadMessageCount });
        } catch (error) {
            if (requestToken !== messageRequestToken) return;
            console.error("Error in getGroupMessages:", error);
            toast.error("Failed to load group messages");
            set(changedConversation
                ? { messages: [], messagesPage: 1, messagesPagination: null, unreadMessageCount: 0, messageConversationKey: conversationKey }
                : { messagesPage: previousPage });
        } finally {
            if (requestToken === messageRequestToken) set({ isLoadingMessages: false });
        }
    },

    sendMessage: async (msgdata) => {
        const { selectedUser } = get();
        const myId = useAuthStore.getState().authUser._id;
        
        if (!selectedUser) {
            toast.error("Please select a user to message");
            return;
        }
        
        try {
            // Client-side E2E Encryption
            const secret = getDirectChatSecret(myId, selectedUser._id);
            const encryptedText = await encryptText(msgdata.text, secret);
            
            const payload = {
                ...msgdata,
                text: encryptedText
            };

            const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, payload);
            const newMessage = res.data.data || res.data;
            
            if (!newMessage || !newMessage._id) {
                throw new Error("Invalid message received from server");
            }
            
            const decryptedNewMsg = {
                ...newMessage,
                text: msgdata.text // Show original unencrypted text locally
            };
            
            const currentState = get();
            if (currentState.messageConversationKey === `user:${selectedUser._id}`) {
                if (currentState.messagesPage === 1) {
                    set((state) => ({ messages: mergeMessages(state.messages, [decryptedNewMsg], 30) }));
                } else {
                    await get().getMessages(selectedUser._id, 1);
                }
            }
            return decryptedNewMsg;
        } catch (error) {
            const errorMsg = error?.response?.data?.message || "Failed to send message";
            toast.error(errorMsg);
            console.log("Error in sendMessage", error);
            throw error;
        }
    },

    sendGroupMessage: async (msgdata) => {
        const { selectedGroup } = get();
        
        if (!selectedGroup) {
            toast.error("Please select a group to message");
            return;
        }
        
        try {
            // Client-side E2E Encryption
            const secret = getGroupChatSecret(selectedGroup._id);
            const encryptedText = await encryptText(msgdata.text, secret);
            
            const payload = {
                ...msgdata,
                text: encryptedText
            };

            const res = await axiosInstance.post(`/groups/${selectedGroup._id}/send`, payload);
            const newMessage = res.data.data;
            
            const decryptedNewMsg = {
                ...newMessage,
                text: msgdata.text // Show original unencrypted text locally
            };
            
            const currentState = get();
            if (currentState.messageConversationKey === `group:${selectedGroup._id}`) {
                if (currentState.messagesPage === 1) {
                    set((state) => ({ messages: mergeMessages(state.messages, [decryptedNewMsg], 30) }));
                } else {
                    await get().getGroupMessages(selectedGroup._id, 1);
                }
            }
            return decryptedNewMsg;
        } catch (error) {
            console.error("Error in sendGroupMessage:", error);
            toast.error("Failed to send group message");
            throw error;
        }
    },

    createGroup: async (groupData) => {
        try {
            const res = await axiosInstance.post("/groups", groupData);
            const newGroup = res.data.data;
            set({ groups: [newGroup, ...get().groups] });
            toast.success("Group created successfully!");
            return newGroup;
        } catch (error) {
            console.error("Error in createGroup:", error);
            toast.error(error?.response?.data?.message || "Failed to create group");
            return null;
        }
    },

    searchUsersOnPlatform: async (query) => {
        try {
            const res = await axiosInstance.get(`/users/search?query=${encodeURIComponent(query)}`);
            return res.data.data || [];
        } catch (error) {
            console.error("Error in searchUsersOnPlatform:", error);
            toast.error("Failed to search users");
            return [];
        }
    },

    connectUser: async (userId) => {
        try {
            const res = await axiosInstance.post("/users/chatlist/add", { userId });
            if (res.data.success) {
                toast.success(res.data.message || "Connected successfully!");
                await get().getUsers(); // Refresh contacts
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error in connectUser:", error);
            toast.error(error?.response?.data?.message || "Failed to connect");
            return false;
        }
    },

    disconnectUser: async (userId) => {
        try {
            const res = await axiosInstance.delete(`/users/chatlist/remove/${userId}`);
            if (res.data.success) {
                toast.success(res.data.message || "Disconnected successfully!");
                if (get().selectedUser?._id === userId) {
                    set({ selectedUser: null });
                }
                await get().getUsers(); // Refresh contacts
                return true;
            }
            return false;
        } catch (error) {
            console.error("Error in disconnectUser:", error);
            toast.error(error?.response?.data?.message || "Failed to disconnect");
            return false;
        }
    },

    subscribeToMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (!socket) return;

        socket.off("newMessage");
        socket.off("newGroupMessage");

        socket.on("newMessage", async (newMessage) => {
            const currentSelectedUser = get().selectedUser;
            if (!currentSelectedUser) return;
            if (newMessage.senderId !== currentSelectedUser._id && newMessage.receiverId !== currentSelectedUser._id) return;
            
            const myId = useAuthStore.getState().authUser._id;
            const secret = getDirectChatSecret(myId, currentSelectedUser._id);
            const decryptedMsg = {
                ...newMessage,
                text: await decryptText(newMessage.text, secret),
            };
            
            const state = get();
            if (state.messageConversationKey !== `user:${currentSelectedUser._id}`) return;
            if (state.messagesPage === 1) {
                set({ messages: mergeMessages(state.messages, [decryptedMsg], 30) });
            } else {
                const total = (state.messagesPagination?.total || 0) + 1;
                const totalPages = Math.ceil(total / (state.messagesPagination?.limit || 30));
                set({
                    unreadMessageCount: state.unreadMessageCount + 1,
                    messagesPagination: state.messagesPagination ? {
                        ...state.messagesPagination,
                        total,
                        totalPages,
                        hasNextPage: state.messagesPage < totalPages,
                    } : null,
                });
            }
        });

        socket.on("newGroupMessage", async (newGroupMessage) => {
            const currentSelectedGroup = get().selectedGroup;
            if (!currentSelectedGroup) return;
            if (newGroupMessage.groupId !== currentSelectedGroup._id) return;
            
            const secret = getGroupChatSecret(currentSelectedGroup._id);
            const decryptedMsg = {
                ...newGroupMessage,
                text: await decryptText(newGroupMessage.text, secret),
            };
            
            const state = get();
            if (state.messageConversationKey !== `group:${currentSelectedGroup._id}`) return;
            if (state.messagesPage === 1) {
                set({ messages: mergeMessages(state.messages, [decryptedMsg], 30) });
            } else {
                const total = (state.messagesPagination?.total || 0) + 1;
                const totalPages = Math.ceil(total / (state.messagesPagination?.limit || 30));
                set({
                    unreadMessageCount: state.unreadMessageCount + 1,
                    messagesPagination: state.messagesPagination ? {
                        ...state.messagesPagination,
                        total,
                        totalPages,
                        hasNextPage: state.messagesPage < totalPages,
                    } : null,
                });
            }
        });
    },

    unsubscribeFromMessages: () => {
        const socket = useAuthStore.getState().socket;
        if (socket) {
            socket.off("newMessage");
            socket.off("newGroupMessage");
        }
    },

    setSelectedUser: (userOrId) => {
        if (!userOrId) {
            set({ selectedUser: null });
            return;
        }
        const { users } = get();
        const userId = typeof userOrId === "object" ? userOrId._id : userOrId;
        const userObj = typeof userOrId === "object" ? userOrId : users.find(u => u._id === userId);
        if (!userObj) {
            console.warn(`User ${userId} not found in users list`);
            return;
        }
        set({ selectedUser: userObj, selectedGroup: null });
    },

    setSelectedGroup: (group) => {
        set({ selectedGroup: group, selectedUser: null });
    },
    
    getFilteredUsers: () => {
        const { users, filter, selectedUser } = get();
        const q = (filter || '').trim().toLowerCase();

        return users.filter((u) => {
            if (!u) return false;
            if (selectedUser && u._id === selectedUser._id) return false;
            if (!q) return true;
            const hay = `${u.fullName || ''} ${u.email || ''}`.toLowerCase();
            return hay.includes(q);
        });
    },
}));
