import {useChatStore} from '../store/useChatStore';
import SideBar from '../components/SideBar.jsx';
import ChatWindow from '../components/ChatWindow.jsx';
import NoChat from '../components/NoChat';
const HomePage = () => {

  const { selectedUser, selectedGroup } = useChatStore(); 
  return (
    <div className="h-full min-h-0 bg-muted relative overflow-hidden flex flex-col">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/15 rounded-full blur-[120px] animate-pulse-subtle" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] animate-pulse-subtle animation-delay-2000" />
      </div>

      <div className="relative z-10 flex flex-1 overflow-hidden p-0 md:p-4 lg:p-6">
        <div className="flex h-full w-full overflow-hidden bg-background/25 md:rounded-[1.75rem] md:border md:border-foreground/10 md:shadow-[0_24px_80px_rgba(0,0,0,0.14)] md:backdrop-blur-2xl">
          {/* Sidebar wrapper: hidden on mobile when a conversation is selected */}
          <div className={`h-full md:block flex-shrink-0 ${ (selectedUser || selectedGroup) ? "hidden" : "w-full animate-slideInUp" } md:w-auto`}>
            <SideBar />
          </div>

          {/* Chat area wrapper: hidden on mobile when no conversation is selected */}
          <main className={`flex-1 flex flex-col overflow-hidden h-full ${ !(selectedUser || selectedGroup) ? "hidden md:flex" : "flex animate-slideInUp" }`}>
            {(!selectedUser && !selectedGroup) ? <NoChat /> : <ChatWindow />}
          </main>
        </div>
      </div>
    </div>
  )
}

export default HomePage
