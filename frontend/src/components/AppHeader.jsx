import { useAuthStore } from "../store/useAuthStore";
import { Link } from "react-router-dom";
import { LogOut, Settings } from "lucide-react";

const AppHeader = () => {
  const { logout, authUser } = useAuthStore();

  return (
    <header
      className="bg-background/80 border-b border-border fixed w-full top-0 z-40 backdrop-blur-xl h-12 flex items-center shadow-sm"
    >
      <div className="container mx-auto px-4 w-full">
        <div className="flex items-center justify-between h-full w-full">
          <Link to="/" className="flex items-center gap-2.5 hover:opacity-85 transition-opacity group">
            <img
              src="/can-favicon.svg"
              alt="CAN logo"
              className="size-8 rounded-lg shadow-sm"
            />
            <div className="flex flex-col">
              <h1 className="text-sm font-black text-foreground leading-none">
                CAN
              </h1>
              <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">Chat & Connect</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={"/settings"}
              className="inline-flex items-center justify-center gap-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors h-8 px-2.5"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-bold text-[10px] uppercase tracking-wider">Settings</span>
            </Link>

            {authUser && (
              <div className="flex items-center gap-2.5 relative pl-2.5 border-l border-border">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors h-8 px-2 cursor-pointer"
                  onClick={logout}
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="size-3.5" />
                </button>

                <Link to="/profile" className="relative group flex-shrink-0" title="Profile" aria-label="Profile">
                  <div className="size-9 rounded-full border border-primary/40 p-[1.5px] group-hover:border-primary transition-colors flex items-center justify-center">
                    <div className="size-[30px] rounded-full border border-info/40 p-[1px] group-hover:border-info transition-colors flex items-center justify-center overflow-hidden bg-muted">
                      <img
                        src={authUser.profilePicture || "/user.png"}
                        alt="profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
