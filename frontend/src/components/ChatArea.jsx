import { useState } from "react";
import AIBanner from "./AiBanner";
import ChatInput from "./ChatInput";
import MessageList from "./MessageList";
import Navbar from "./Navbar";


function ChatArea() {
  const [draft,setDraft]=useState("");
  const [banner,setBanner]=useState({
    open:false,
    title:"",
    message:""
});
  return (
    <div className="flex-1 flex flex-col min-w-0">

      <Navbar />

      <MessageList onSelectSuggestion={setDraft} />
      <AIBanner

   open={banner.open}

   title={banner.title}

   message={banner.message}

   onClose={()=>

      setBanner({
         ...banner,
         open:false
      })

   }

/>

     <ChatInput
  setBanner={setBanner}
  value={draft}
  setValue={setDraft}
/>

    </div>
  );
}

export default ChatArea;
