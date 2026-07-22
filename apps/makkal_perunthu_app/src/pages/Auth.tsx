import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import logo from "@/assets/logo.png";

const Auth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [resolvedStop, setResolvedStop] = useState<string | null>(null);

  /* 🔴 RESOLVE STOP ON PAGE LOAD */
  useEffect(() => {
    const stopFromURL = searchParams.get("stop");
    const stopFromStorage = localStorage.getItem("pendingStopId");

    if (stopFromURL) {
      setResolvedStop(stopFromURL);
      localStorage.setItem("pendingStopId", stopFromURL);
    } else if (stopFromStorage) {
      setResolvedStop(stopFromStorage);
    }
  }, [searchParams]);

  const handleContinue = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (!emailOrPhone.trim() || !password.trim()) {
      alert("Please fill both fields");
      return;
    }

    if (!resolvedStop) {
      alert("Location not detected. Please open the app from the mini world.");
      return;
    }

    localStorage.removeItem("pendingStopId");
    navigate(`/map?stop=${resolvedStop}`, { replace: true });
  };

  return (
    <div className="relative min-h-screen w-full bg-white flex items-center justify-center">
      <img
        src={logo}
        alt="background-bus"
        className="absolute w-[60%] opacity-10 pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-md px-6 text-center">
        <h1 className="text-3xl font-bold mb-2">MAKKAL PERUNTHU</h1>
        <p className="text-gray-600 mb-8">Log in or sign up</p>

        <input
          type="text"
          placeholder="Email address or Phone number"
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          className="w-full px-4 py-3 bg-gray-200 rounded-full mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-4 py-3 bg-gray-200 rounded-full mb-6"
        />

        <button
          type="button"
          onClick={handleContinue}
          className="w-full py-3 bg-gray-300 rounded-full font-semibold hover:bg-gray-400"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default Auth;
