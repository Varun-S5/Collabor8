import { useQuery, useQueryClient } from '@tanstack/react-query';
import React from 'react'
import ChatSidebar from '../components/ChatSidebar';
import NoChatSelected from '../components/NoChatSelected';
import ChatContainer from '../components/ChatContainer.jsx';
import { useChatStore } from '../store/useChatStore';

const ChatPage = () => {
  const queryClient=useQueryClient();
   const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } = useChatStore();
 
  return (
    <div className="flex items-center justify-center ">
    <div className="bg-base-100 rounded-lg shadow-cl w-[calc(100vw)] h-[calc(100vh-8rem)]">
      <div className="flex h-full rounded-lg overflow-hidden ">
        <ChatSidebar />

        {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
      </div>
    </div>
  </div>
  )
}

export default ChatPage