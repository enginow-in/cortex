import { useDispatch, useSelector } from "react-redux";
import ArtifactPanel from "../components/ArtifactPanel";
import ChatArea from "../components/ChatArea";
import Sidebar from "../components/Sidebar";
import AuthModal from "../components/AuthModal";
import api from "../utils/axios";
import { setUserData } from "../redux/user.slice";

function Home() {
  const { userData } = useSelector(state => state.user);
  const dispatch = useDispatch();

  // Exchanges a Firebase ID token (from Google, GitHub, or email/password)
  // for a Cortex session cookie and loads the user.
  const login = async (token) => {
    const { data } = await api.post(`/api/auth/login`, { token });
    dispatch(setUserData(data.user));
  };

  return (
    <div className="h-screen flex bg-[#0d0f14] text-white overflow-hidden">
      <Sidebar />
      <ChatArea />
      <ArtifactPanel />

      {!userData && <AuthModal onAuthenticated={login} />}
    </div>
  );
}

export default Home;
