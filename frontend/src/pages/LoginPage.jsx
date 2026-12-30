import { useEffect } from "react";
import AuthImagePattern from "../components/AuthImagePattern";
import LoginForm from "../components/LoginForm";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const { authUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (authUser) {
      navigate("/");
    }
  }, [authUser, navigate]);

  return (
    <div className="grid min-h-[100dvh] bg-background lg:grid-cols-[minmax(0,1.12fr)_minmax(29rem,0.88fr)]">
      <div className="relative hidden min-h-[100dvh] lg:block">
        <AuthImagePattern
          title="Secure & Private"
          subtitle="Your conversations, your rules. Connect safely with end-to-end protection"
        />
      </div>

      <div className="flex w-full items-center justify-center overflow-y-auto bg-background px-4 pb-10 pt-16 sm:px-8 lg:min-h-[100dvh] lg:border-l lg:border-border lg:bg-muted/25 lg:px-8 lg:py-12">
        <div className="flex w-full justify-center">
          <LoginForm />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
