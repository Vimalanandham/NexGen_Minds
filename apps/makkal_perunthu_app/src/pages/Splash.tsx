import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/auth");
    }, 6000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 overflow-hidden relative">

      {/* Soft animated background glow */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-96 h-96 bg-black/5 rounded-full blur-3xl -top-48 -left-48 animate-pulse"></div>
        <div className="absolute w-96 h-96 bg-black/10 rounded-full blur-3xl -bottom-48 -right-48 animate-pulse delay-700"></div>
      </div>

      {/* Main splash content */}
      <div className="relative z-10 flex flex-col items-center gap-8 animate-slide-up">

        {/* Logo with animation */}
        <div className="relative">
          <div className="absolute inset-0 bg-black/10 rounded-3xl blur-2xl animate-pulse"></div>
          <img
            src={logo}
            alt="Makkal Perunthu Logo"
            className="w-48 h-48 object-contain relative z-10 animate-float drop-shadow-xl"
          />
        </div>

        {/* App Text */}
        <div className="text-center space-y-3">
          <h1
            className="text-5xl md:text-6xl font-bold text-black drop-shadow"
            style={{ fontFamily: "Fredoka One, cursive" }}
          >
            MAKKAL PERUNTHU
          </h1>

          <p
            className="text-xl text-black font-semibold drop-shadow"
            style={{ fontFamily: "Fredoka One, cursive" }}
          >
            "No Fear When I Am Here"
          </p>
        </div>

        {/* Loading dots */}
        <div className="flex gap-2 mt-6">
          <div className="w-3 h-3 bg-black rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-black rounded-full animate-bounce delay-100"></div>
          <div className="w-3 h-3 bg-black rounded-full animate-bounce delay-200"></div>
        </div>

      </div>
    </div>
  );
};

export default Splash;