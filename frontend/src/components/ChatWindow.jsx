import React from 'react'
import { useChatStore } from '../store/useChatStore';
import { useEffect, useRef } from 'react';
import ChatHeader from './ChatHeader';
import MessageInput from './MessageInput';
import MessageSkeleton from './skeletons/MessageSkeleton';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from "motion/react";

const ChatWindow = () => {
  const {
    messages,
    getMessages,
    getGroupMessages,
    isLoadingMessages,
    messagesPage,
    messagesPagination,
    unreadMessageCount,
    selectedUser,
    selectedGroup,
    subscribeToMessages,
    unsubscribeFromMessages
  } = useChatStore();
  
  const { authUser } = useAuthStore();
  const scrollRef = useRef(null);

  const activeId = selectedUser?._id || selectedGroup?._id;

  useEffect(() => {
    if (!activeId) return;

    if (selectedGroup) {
      getGroupMessages(selectedGroup._id);
    } else {
      getMessages(selectedUser._id);
    }

    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [getMessages, getGroupMessages, selectedUser?._id, selectedGroup?._id, subscribeToMessages, unsubscribeFromMessages, activeId]);

  useEffect(() => {
    if (scrollRef.current && messages && messages.length > 0) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 0);
    }
  }, [messages.length, messagesPage, isLoadingMessages]);

  const loadMessagePage = (page) => {
    if (selectedGroup) {
      getGroupMessages(selectedGroup._id, page);
    } else if (selectedUser) {
      getMessages(selectedUser._id, page);
    }
  };

  if (isLoadingMessages && messages.length === 0) {
    return (
      <div className='flex-1 flex flex-col overflow-auto bg-gradient-to-b from-background/5 via-background/10 to-background/5 backdrop-blur-md pt-0 md:pt-24'>
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className='flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-background/5 via-background/10 to-background/5 backdrop-blur-xl relative pt-0 md:pt-24'>
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      
      <ChatHeader />
      
      <div 
        ref={scrollRef}
        className='flex-1 overflow-y-auto p-3 sm:p-5 md:p-6 space-y-6 md:space-y-8 scrollbar-none relative z-10'
      >
        {messagesPagination?.totalPages > 1 && (
          <div className="sticky top-0 z-20 mx-auto flex w-fit max-w-full items-center gap-2 rounded-full border border-foreground/10 bg-background/70 px-2 py-1.5 shadow-lg backdrop-blur-2xl sm:gap-3">
            <button
              type="button"
              onClick={() => loadMessagePage(messagesPage + 1)}
              disabled={!messagesPagination.hasNextPage || isLoadingMessages}
              className="rounded-full px-3 py-1.5 text-xs font-bold text-foreground/70 transition hover:bg-foreground/5 disabled:opacity-35"
            >
              Older
            </button>
            <span className="whitespace-nowrap text-[11px] font-semibold text-foreground/50">
              {isLoadingMessages ? "Loading…" : messagesPage === 1 ? "Latest" : `Page ${messagesPage} of ${messagesPagination.totalPages}`}
            </span>
            <button
              type="button"
              onClick={() => loadMessagePage(messagesPage - 1)}
              disabled={!messagesPagination.hasPreviousPage || isLoadingMessages}
              className="rounded-full px-3 py-1.5 text-xs font-bold text-foreground/70 transition hover:bg-foreground/5 disabled:opacity-35"
            >
              Newer
            </button>
            {unreadMessageCount > 0 && (
              <button
                type="button"
                onClick={() => loadMessagePage(1)}
                className="rounded-full bg-primary/15 px-3 py-1.5 text-[11px] font-bold text-primary"
              >
                {unreadMessageCount} new · Latest
              </button>
            )}
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((message) => {
            const senderIdStr = typeof message.senderId === "object" ? message.senderId._id : message.senderId;
            const isMe = senderIdStr === authUser._id;

            // Determine profile pic and name
            let messageAvatar = "/user.png";
            let messageSenderName = "";

            if (isMe) {
              messageAvatar = authUser.profilePicture || "/user.png";
              messageSenderName = "You";
            } else if (selectedGroup) {
              // Group message: extract sender object if populated
              if (typeof message.senderId === "object") {
                messageAvatar = message.senderId.profilePicture || "/user.png";
                messageSenderName = message.senderId.fullName;
              } else {
                messageSenderName = "Member";
              }
            } else {
              // Direct message
              messageAvatar = selectedUser.profilePicture || "/user.png";
              messageSenderName = selectedUser.fullName;
            }

            return (
              <motion.div
                key={message._id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-2.5 md:gap-4 max-w-[92%] md:max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className='size-9 md:size-12 rounded-2xl md:rounded-[1.25rem] overflow-hidden border border-foreground/10 flex-shrink-0 mt-auto shadow-md bg-foreground/5'>
                    <img 
                      src={messageAvatar} 
                      alt='Profile Pic' 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        e.target.src = "/user.png";
                      }}
                    />
                  </div>

                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    {/* Show sender name above bubble for group messages if not me */}
                    {selectedGroup && !isMe && (
                      <span className="text-[10px] font-bold text-foreground/50 mb-1 ml-2">
                        {messageSenderName}
                      </span>
                    )}

                    <div className={`
                      px-5 py-3.5 rounded-[2rem] shadow-xl relative overflow-hidden group
                      ${isMe 
                        ? 'bg-gradient-to-br from-primary/30 to-primary/10 backdrop-blur-xl border border-primary/20 text-foreground rounded-br-none' 
                        : 'bg-gradient-to-br from-foreground/10 to-foreground/5 backdrop-blur-xl border border-foreground/10 text-foreground rounded-bl-none'}
                    `}>
                      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                      {message.image && (
                        <motion.img 
                          layoutId={`img-${message._id}`}
                          src={message.image}
                          alt='attachment'
                          className='max-w-full sm:max-w-[400px] rounded-2xl mb-3 border border-foreground/5 shadow-2xl'
                          whileHover={{ scale: 1.02 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        />
                      )}
                      {message.text && <p className="text-sm font-bold leading-relaxed tracking-tight">{message.text}</p>}
                    </div>
                    
                    <span className='text-[9px] font-black text-foreground/30 mt-2 px-2 uppercase tracking-[0.2em]'>
                      {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <MessageInput />
    </div>
  );
};

export default ChatWindow;
