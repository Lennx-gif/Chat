import { Routes,Route, useLocation } from "react-router-dom";
import AppHeader from "./components/AppHeader.jsx";
import HomePage from "./pages/HomePage.jsx";
import SignUpPage from "./pages/SignUpPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import { useAuthStore } from "./store/useAuthStore.js";
import { useChatStore } from "./store/useChatStore.js";
import BottomNav from "./components/BottomNav.jsx";
import { useEffect } from "react";
import { Loader } from "lucide-react";
import { Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { applyTheme, useThemeStore } from "./store/useThemeStore.js";


const App = () => {
  const { pathname } = useLocation();
  const {authUser,checkAuth,isCheckingAuth} = useAuthStore();
  const {selectedUser, selectedGroup} = useChatStore();

  const {theme} = useThemeStore();
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
  useEffect(() => {
    checkAuth();
  },[checkAuth]);
  if(isCheckingAuth && !authUser) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader className="size-11 animate-spin"/>
      </div>
    );
  }

  const isChatOpen = pathname === "/" && (selectedUser || selectedGroup);

  return (
    <div data-theme={theme} className="min-h-screen bg-background flex flex-col">
      <div className={`${isChatOpen ? "hidden md:block" : "block"}`}>
        <AppHeader />
      </div>
      <div className={`flex-1 flex flex-col min-h-0 ${authUser && !isChatOpen ? "pb-20 md:pb-0" : "md:pb-0"}`}>
        <Routes>
        <Route path="/" element={ authUser ? <HomePage/> : <Navigate to="/login"/>}/>
        <Route path="/signup" element={!authUser ? <SignUpPage/>: <Navigate to="/"/>}/>
        <Route path="/login" element={!authUser ? <LoginPage/> : <Navigate to="/"/>}/>
        <Route path="/settings" element={<SettingsPage/>}/>
        <Route path="/profile" element={authUser ? <ProfilePage/> : <Navigate to="/login"/>}/>

      </Routes>
      </div>
      {authUser && <BottomNav />}
      <Toaster
        toastOptions={{
          style: {
            background: "var(--popover)",
            color: "var(--popover-foreground)",
            border: "1px solid var(--border)",
          },
        }}
      />
    </div>
    
  )
};

export default App;
