import React from 'react';
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useEffect, useRef, useState } from "react";
import SideBarSkeleton from './skeletons/SideBarSkeleton';
import { Users, Search, ChevronLeft, Plus, Compass, UserPlus, UserMinus, X, Globe, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { Input } from "./ui/Input";
import { Button } from "./ui/Button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from "./ui/Dialog";

const SideBar = () => {
  const {
    getUsers,
    users,
    groups,
    getGroups,
    selectedUser,
    setSelectedUser,
    selectedGroup,
    setSelectedGroup,
    isLoadingUsers,
    isLoadingGroups,
    usersPagination,
    groupsPagination,
    searchUsersOnPlatform,
    connectUser,
    disconnectUser,
    createGroup,
    activeTab,
    setActiveTab,
    isDiscoverMode,
    setIsDiscoverMode
  } = useChatStore();

  const { onlineUsers, authUser } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [listPage, setListPage] = useState(1);
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  // Discover mode states
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [discoverResults, setDiscoverResults] = useState([]);
  const [isSearchingPlatform, setIsSearchingPlatform] = useState(false);

  // Group creation states
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]); // Array of user IDs

  const searchTimeoutRef = useRef(null);

  useEffect(() => {
    const savedCollapsedState = localStorage.getItem('sidebarCollapsed');
    if (savedCollapsedState !== null) {
      setIsCollapsed(JSON.parse(savedCollapsedState));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeTab === "chats") {
        getUsers({ page: listPage, search: searchQuery, onlineOnly: showOnlineOnly });
      } else {
        getGroups({ page: listPage, search: searchQuery });
      }
    }, searchQuery ? 220 : 0);
    return () => clearTimeout(timer);
  }, [activeTab, getGroups, getUsers, listPage, searchQuery, showOnlineOnly]);

  useEffect(() => {
    setListPage(1);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  // Handle platform-wide user search
  const handlePlatformSearch = async (val) => {
    setDiscoverQuery(val);
    if (!val.trim()) {
      setDiscoverResults([]);
      return;
    }
    
    setIsSearchingPlatform(true);
    clearTimeout(searchTimeoutRef.current);
    
    searchTimeoutRef.current = setTimeout(async () => {
      const results = await searchUsersOnPlatform(val);
      setDiscoverResults(results);
      setIsSearchingPlatform(false);
    }, 400);
  };

  const handleCreateGroupSubmit = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    const newGroup = await createGroup({
      name: groupName,
      description: groupDesc,
      members: selectedMembers
    });

    if (newGroup) {
      setGroupName("");
      setGroupDesc("");
      setSelectedMembers([]);
      setShowCreateGroupModal(false);
      getGroups(); // Refresh
    }
  };

  const toggleMemberSelection = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const filteredUsers = (users ?? []).filter((user) => {
    if (user?._id === authUser?._id) return false;
    if (showOnlineOnly && !onlineUsers.includes(user?._id)) return false;
    return true;
  });

  const filteredGroups = groups ?? [];

  const activePagination = activeTab === "chats" ? usersPagination : groupsPagination;
  const changeListPage = (page) => {
    setListPage(Math.max(1, page));
  };

  if (isLoadingUsers && users.length === 0) {
    return <SideBarSkeleton />;
  }

  return (
    <aside className={`h-full flex flex-col transition-all duration-500 bg-background/10 backdrop-blur-2xl border-r border-foreground/5 relative z-20 pt-16 md:pt-16 w-full ${isCollapsed ? 'md:w-20' : 'md:w-80'} pb-20 md:pb-6`}>
      {/* Collapse Toggle - hidden on mobile */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="hidden md:flex absolute -right-3 top-16 size-6 rounded-full bg-primary text-primary-foreground items-center justify-center shadow-lg shadow-primary/20 z-30 hover:scale-110 transition-transform"
      >
        <motion.div animate={{ rotate: isCollapsed ? 180 : 0 }}>
          <ChevronLeft size={14} />
        </motion.div>
      </button>

      {/* Sidebar Header & Control Area */}
      {!isCollapsed && (
        <div className="p-4 pb-2">
          {/* Desktop Tabs - hidden on mobile */}
          {!isDiscoverMode && (
            <div className="hidden md:flex bg-foreground/5 p-1 rounded-full mb-4">
              <button 
                onClick={() => {
                  setActiveTab("chats");
                  setSelectedGroup(null);
                }}
                className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${activeTab === "chats" ? 'bg-background text-foreground shadow-sm' : 'text-foreground/50 hover:text-foreground'}`}
              >
                <Users className="size-3.5" />
                Chats
              </button>
              <button 
                onClick={() => {
                  setActiveTab("groups");
                  setSelectedUser(null);
                }}
                className={`flex-1 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${activeTab === "groups" ? 'bg-background text-foreground shadow-sm' : 'text-foreground/50 hover:text-foreground'}`}
              >
                <Globe className="size-3.5" />
                Groups
              </button>
            </div>
          )}

          {/* Local Filter/Search with Add icon next to it */}
          {!isDiscoverMode && (
            <div className="flex items-center gap-3 mb-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder={activeTab === "chats" ? "Search contacts..." : "Search groups..."}
                  className="pl-10 h-11"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setListPage(1);
                  }}
                />
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-foreground/30" />
              </div>

              {activeTab === "chats" ? (
                <button 
                  onClick={() => {
                    setIsDiscoverMode(true);
                    setDiscoverQuery("");
                    setDiscoverResults([]);
                  }}
                  className="size-11 rounded-2xl flex items-center justify-center bg-foreground/5 border border-transparent hover:bg-foreground/10 transition-all text-foreground/65 hover:text-primary active:scale-95 cursor-pointer"
                  title="Discover / Add Contacts"
                >
                  <Compass className="size-5" />
                </button>
              ) : (
                <button 
                  onClick={() => setShowCreateGroupModal(true)}
                  className="size-11 rounded-2xl flex items-center justify-center bg-primary text-primary-foreground hover:opacity-90 shadow-lg shadow-primary/10 transition-all active:scale-95 cursor-pointer"
                  title="Create New Group"
                >
                  <Plus className="size-5" />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Discover Mode View */}
      {isDiscoverMode && !isCollapsed ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-6 mb-4 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-primary">Discover People</span>
            <button 
              onClick={() => {
                setIsDiscoverMode(false);
                setDiscoverQuery("");
                setDiscoverResults([]);
              }}
              className="text-xs text-foreground/40 hover:text-foreground font-bold uppercase tracking-wider flex items-center gap-0.5"
            >
              <X className="size-3" /> Close
            </button>
          </div>
          <div className="px-6 mb-4 relative">
            <Input
              type="text"
              placeholder="Search platform email or name..."
              className="pl-10 h-11"
              value={discoverQuery}
              onChange={(e) => handlePlatformSearch(e.target.value)}
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-foreground/30" />
          </div>

          <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-3 scrollbar-none">
            {isSearchingPlatform ? (
              <div className="flex justify-center py-10">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : discoverResults.length > 0 ? (
              discoverResults.map((result) => {
                const isConnected = users.some(u => u._id === result._id);
                return (
                  <div key={result._id} className="p-3 bg-foreground/5 rounded-2xl flex items-center justify-between border border-foreground/5">
                    <div className="flex items-center gap-3 min-w-0">
                      <img 
                        src={result.profilePicture || "/user.png"} 
                        alt={result.fullName} 
                        className="size-10 object-cover rounded-xl"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm truncate">{result.fullName}</div>
                        <div className="text-[10px] text-foreground/40 truncate">{result.email}</div>
                      </div>
                    </div>
                    
                    {isConnected ? (
                      <button 
                        onClick={() => disconnectUser(result._id)}
                        className="size-8 rounded-xl bg-destructive/10 hover:bg-destructive/20 text-destructive flex items-center justify-center border border-destructive/10 transition-colors"
                        title="Disconnect Contact"
                      >
                        <UserMinus className="size-4" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => connectUser(result._id)}
                        className="size-8 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center border border-primary/10 transition-colors"
                        title="Connect / Add Contact"
                      >
                        <UserPlus className="size-4" />
                      </button>
                    )}
                  </div>
                );
              })
            ) : discoverQuery.trim() ? (
              <div className="text-center text-foreground/30 py-10 font-bold uppercase tracking-wider text-xs">
                No users found
              </div>
            ) : (
              <div className="text-center text-foreground/30 py-10 text-xs font-bold leading-relaxed max-w-[200px] mx-auto uppercase tracking-widest opacity-60">
                Type an email or name to find connections
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Normal Chat / Group View */
        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Active filter for Chats */}
          {activeTab === "chats" && !isCollapsed && (
            <div className="px-6 mb-4 flex items-center justify-between">
              <label className="cursor-pointer flex items-center gap-2 group">
                <input
                  type="checkbox"
                  checked={showOnlineOnly}
                  onChange={(e) => {
                    setShowOnlineOnly(e.target.checked);
                    setListPage(1);
                  }}
                  className="size-3.5 rounded border border-border bg-background accent-primary cursor-pointer"
                />
                <span className="text-[10px] font-black text-foreground/40 uppercase tracking-widest group-hover:text-foreground/60 transition-colors">Active Only</span>
              </label>
              <div title="Online contacts on this page" className="flex items-center gap-1.5 bg-success/10 px-2 py-1 rounded-full border border-success/20">
                <span className="size-1.5 bg-success rounded-full animate-pulse" />
                <span className="text-[9px] font-black text-success uppercase">
                  {filteredUsers.filter((user) => onlineUsers.includes(user._id)).length}
                </span>
              </div>
            </div>
          )}

          {/* List Section */}
          <div className="overflow-y-auto w-full py-2 space-y-2 px-3 flex-1 scrollbar-none">
            {activeTab === "chats" ? (
              /* Contacts List */
              <AnimatePresence mode="popLayout">
                {filteredUsers.map((user, index) => (
                  <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(index, 6) * 0.025 }}
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    className={`
                      w-full p-3 flex items-center gap-4 rounded-3xl
                      transition-all duration-300 group relative overflow-hidden
                      ${selectedUser?._id === user._id 
                        ? "bg-gradient-to-r from-primary/15 to-transparent border border-primary/20 shadow-lg shadow-primary/5" 
                        : "hover:bg-foreground/5 border border-transparent"}
                    `}
                  >
                    {selectedUser?._id === user._id && (
                      <motion.div 
                        layoutId="active-pill"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-full"
                      />
                    )}

                    <div className="relative flex-shrink-0">
                      <div className={`p-0.5 rounded-2xl border-2 transition-all duration-300 ${onlineUsers.includes(user._id) ? "border-success animate-glow" : "border-transparent"}`}>
                        <img
                          src={user.profilePicture || "/user.png"}
                          alt={user.fullName}
                          className={`size-11 object-cover rounded-2xl transition-all duration-500 ${selectedUser?._id === user._id ? 'scale-105 shadow-md shadow-primary/10' : 'group-hover:scale-105'}`}
                        />
                      </div>
                      {onlineUsers.includes(user._id) && (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 size-3 bg-success 
                          rounded-full ring-2 ring-background shadow-sm"
                        />
                      )}
                    </div>

                    {!isCollapsed && (
                      <div className="text-left min-w-0 flex-1">
                        <div className={`font-black text-sm truncate tracking-tight ${selectedUser?._id === user._id ? 'text-primary' : 'text-foreground'}`}>
                          {user.fullName}
                        </div>
                        <div className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider mt-0.5">
                          {onlineUsers.includes(user._id) ? (
                            <span className="text-success/80 flex items-center gap-1">
                              Online
                            </span>
                          ) : (
                            "Offline"
                          )}
                        </div>
                      </div>
                    )}
                  </motion.button>
                ))}
              </AnimatePresence>
            ) : (
              /* Groups List */
              <AnimatePresence mode="popLayout">
                {isLoadingGroups ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="size-6 animate-spin text-primary" />
                  </div>
                ) : filteredGroups.map((group, index) => (
                  <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(index, 6) * 0.025 }}
                    key={group._id}
                    onClick={() => setSelectedGroup(group)}
                    className={`
                      w-full p-3 flex items-center gap-4 rounded-3xl
                      transition-all duration-300 group relative overflow-hidden
                      ${selectedGroup?._id === group._id 
                        ? "bg-gradient-to-r from-primary/15 to-transparent border border-primary/20 shadow-lg shadow-primary/5" 
                        : "hover:bg-foreground/5 border border-transparent"}
                    `}
                  >
                    {selectedGroup?._id === group._id && (
                      <motion.div 
                        layoutId="active-pill-group"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-full"
                      />
                    )}

                    <div className="relative flex-shrink-0">
                      <img
                        src={group.avatar || "/group-avatar.png"}
                        alt={group.name}
                        className={`size-11 object-cover rounded-2xl transition-all duration-500 bg-primary/10 ${selectedGroup?._id === group._id ? 'scale-110 shadow-lg shadow-primary/20' : 'group-hover:scale-105'}`}
                        onError={(e) => {
                          e.target.src = "https://cdn-icons-png.flaticon.com/512/166/166258.png";
                        }}
                      />
                    </div>

                    {!isCollapsed && (
                      <div className="text-left min-w-0 flex-1">
                        <div className={`font-black text-sm truncate tracking-tight ${selectedGroup?._id === group._id ? 'text-primary' : 'text-foreground'}`}>
                          {group.name}
                        </div>
                        <div className="text-[10px] text-foreground/40 font-bold uppercase tracking-wider mt-0.5 truncate">
                          {group.members.length} Members | {group.description || "No description"}
                        </div>
                      </div>
                    )}
                  </motion.button>
                ))}
              </AnimatePresence>
            )}

            {/* Empty States */}
            {activeTab === "chats" && filteredUsers.length === 0 && !isCollapsed && (
              <div className="text-center text-foreground/25 py-20 px-6">
                <Compass className="size-8 mx-auto mb-3 opacity-20" />
                <p className="text-xs font-black uppercase tracking-[0.2em]">No contacts</p>
                <button 
                  onClick={() => setIsDiscoverMode(true)}
                  className="mt-4 text-[10px] bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-xl font-bold uppercase tracking-widest hover:bg-primary/20 transition-all"
                >
                  Find Connections
                </button>
              </div>
            )}

            {activeTab === "groups" && filteredGroups.length === 0 && !isCollapsed && (
              <div className="text-center text-foreground/25 py-20 px-6">
                <Globe className="size-8 mx-auto mb-3 opacity-20" />
                <p className="text-xs font-black uppercase tracking-[0.2em]">No groups</p>
                <button 
                  onClick={() => setShowCreateGroupModal(true)}
                  className="mt-4 text-[10px] bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-xl font-bold uppercase tracking-widest hover:bg-primary/20 transition-all"
                >
                  Create Group
                </button>
              </div>
            )}
          </div>

          {!isCollapsed && activePagination && activePagination.totalPages > 1 && (
            <div className="mx-4 mb-2 mt-1 flex items-center justify-between rounded-2xl border border-foreground/10 bg-background/35 px-3 py-2 text-xs backdrop-blur-xl">
              <button
                type="button"
                onClick={() => changeListPage(activePagination.page - 1)}
                disabled={!activePagination.hasPreviousPage || (activeTab === "chats" ? isLoadingUsers : isLoadingGroups)}
                className="rounded-xl px-2.5 py-1.5 font-bold text-foreground/70 transition hover:bg-foreground/5 disabled:opacity-35"
              >
                Previous
              </button>
              <span className="font-semibold text-foreground/55">{activePagination.page} / {activePagination.totalPages}</span>
              <button
                type="button"
                onClick={() => changeListPage(activePagination.page + 1)}
                disabled={!activePagination.hasNextPage || (activeTab === "chats" ? isLoadingUsers : isLoadingGroups)}
                className="rounded-xl px-2.5 py-1.5 font-bold text-foreground/70 transition hover:bg-foreground/5 disabled:opacity-35"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Group Dialog Modal */}
      <Dialog open={showCreateGroupModal} onOpenChange={setShowCreateGroupModal}>
        <DialogContent>
          <DialogClose onClick={() => setShowCreateGroupModal(false)} />
          <DialogHeader>
            <DialogTitle>Create New Group</DialogTitle>
            <DialogDescription>Coordinate chats and project details with multiple contacts</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateGroupSubmit} className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/50 block mb-1">Group Name</label>
              <Input 
                type="text"
                placeholder="e.g. Project Collaborators"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/50 block mb-1">Description</label>
              <textarea 
                placeholder="What is this group for?"
                className="w-full bg-foreground/5 border border-foreground/5 rounded-[1.75rem] py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-semibold h-20 resize-none placeholder:text-foreground/30"
                value={groupDesc}
                onChange={(e) => setGroupDesc(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-foreground/50 block mb-1">Select Members</label>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-2 scrollbar-thin">
                {users.length > 0 ? (
                  users.filter(u => u._id !== authUser._id).map((contact) => (
                    <label 
                      key={contact._id}
                      className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer hover:bg-foreground/5 transition-colors border ${selectedMembers.includes(contact._id) ? 'border-primary/30 bg-primary/5' : 'border-transparent'}`}
                    >
                      <div className="flex items-center gap-3">
                        <img src={contact.profilePicture || "/user.png"} alt={contact.fullName} className="size-8 object-cover rounded-xl" />
                        <span className="font-bold text-sm">{contact.fullName}</span>
                      </div>
                      <input 
                        type="checkbox"
                        checked={selectedMembers.includes(contact._id)}
                        onChange={() => toggleMemberSelection(contact._id)}
                        className="size-4 rounded border border-border bg-background accent-primary cursor-pointer"
                      />
                    </label>
                  ))
                ) : (
                  <div className="text-xs text-foreground/30 italic py-2">
                    Connect with contacts first to add them to a group
                  </div>
                )}
              </div>
            </div>

            <Button 
              type="submit"
              disabled={!groupName.trim()}
              className="w-full h-12 mt-4"
            >
              Create Group ({selectedMembers.length + 1} members)
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </aside>
  );
};

export default SideBar;
