const ChatSidebar = () => {
  return (
    <div className="w-72 bg-gray-100 h-screen p-4 flex flex-col">
      <button className="mb-4 text-left">←</button>

      <h2 className="text-xl font-bold mb-4">Any Help?</h2>

      <button className="bg-gray-300 rounded-full py-2 mb-6">
        New chat
      </button>

      <div>
        <h3 className="text-sm font-semibold mb-2">Recent Chats</h3>
        <p className="text-sm text-gray-500">No recent chats</p>
      </div>
    </div>
  );
};

export default ChatSidebar;
