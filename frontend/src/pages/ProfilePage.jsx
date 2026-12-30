import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, User, Mail, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const [selectedImg, setSelectedImg] = useState(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  if (!authUser) {
    return (
      <div className="flex justify-center items-center h-screen bg-muted">
        <Loader2 className="size-9 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/50 backdrop-blur-xl relative overflow-y-auto pb-24 md:pb-10 pt-16 md:pt-28">
      <div className="max-w-2xl mx-auto p-4">
        <Card className="border border-foreground/5 mb-8">
          <CardHeader className="text-center md:text-left">
            <CardTitle className="text-2xl font-black">Profile</CardTitle>
            <CardDescription>Your personal profile details and settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Avatar Upload Functionality */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative group">
                <img
                  src={selectedImg || authUser.profilePicture || "/user.png"}
                  alt="Profile"
                  className="size-32 rounded-3xl object-cover border-2 border-primary/20 shadow-xl group-hover:border-primary/40 transition-colors"
                />
                <label
                  htmlFor="avatar-upload"
                  className={`absolute -bottom-2 -right-2 
                             bg-primary hover:scale-115 
                             p-3 rounded-2xl cursor-pointer 
                             transition-all duration-200 shadow-lg shadow-primary/20
                             ${isUpdatingProfile ? "animate-pulse pointer-events-none" : ""}
                          `}
                >
                  <Camera className="w-5 h-5 text-primary-foreground"/>
                  <input
                    type="file"
                    id="avatar-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUpdatingProfile}
                  />
                </label>
              </div>
              <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest text-center max-w-[200px]">
                {isUpdatingProfile ? "Uploading..." : "Click camera badge to update profile picture"}
              </p>
            </div>

            {/* Inputs list */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-foreground/50 flex items-center gap-2">
                  <User className="w-4 h-4 text-primary/60"/>
                  Full Name
                </div>
                <div className="w-full bg-foreground/5 border border-foreground/5 rounded-2xl py-3.5 px-4 text-sm font-semibold text-foreground">
                  {authUser?.fullName}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-foreground/50 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary/60"/>
                  Email Address
                </div>
                <div className="w-full bg-foreground/5 border border-foreground/5 rounded-2xl py-3.5 px-4 text-sm font-semibold text-foreground">
                  {authUser?.email}
                </div>
              </div> 
            </div>
          </CardContent>
        </Card>

        {/* Account Info Card */}
        <Card className="border border-foreground/5">
          <CardHeader>
            <CardTitle className="text-lg font-black">Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between py-3 border-b border-foreground/5 font-semibold text-foreground/70">
              <span>Member Since</span>
              <span className="font-bold text-foreground">{authUser.createdAt?.split("T")[0]}</span>
            </div>
            <div className="flex items-center justify-between py-3 font-semibold text-foreground/70">
              <span>Account Status</span>
              <span className="font-bold text-success flex items-center gap-1.5">
                <span className="size-2 bg-success rounded-full animate-pulse" />
                Active
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;