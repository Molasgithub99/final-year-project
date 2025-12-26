import { useEffect, useState } from "react";
import axios from "axios";

const ChatHistory = ({ userId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        // Use prop userId or fall back to localStorage
        const effectiveUserId = userId || localStorage.getItem('userId');
        if (!effectiveUserId) {
          console.warn('No userId provided to ChatHistory component');
          setLoading(false);
          return;
        }

        console.log("Fetching chat history for user:", effectiveUserId);

        const token = localStorage.getItem("token");
        if (!token) {
          throw new Error("No authentication token found. Please log in.");
        }

        const res = await axios.get(`http://localhost:5000/api/chat/history/${effectiveUserId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Chat history response:", res.data);
        // Ensure res.data is an array before reversing
        setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error("Error fetching chat history:", error);
        setError(error.response?.data?.message || "Failed to load chat history. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    // Call the fetch function
    fetchChatHistory();
  }, [userId]); // Dependency array includes userId to refetch if it changes

  // Use MUI Skeleton for loading state to prevent layout shifts
  if (loading) {
    return (
      <div className="p-4 space-y-4">
        {[...Array(3)].map((_, index) => (
          <div key={index} className="animate-pulse space-y-2">
            <div className="bg-gray-200 h-12 w-3/4 ml-auto rounded-xl" />
            <div className="bg-gray-200 h-12 w-3/4 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-center p-4 text-red-500">{error}</p>;
  }

  return (
    <div className="h-screen overflow-y-auto space-y-4 p-4 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-5">Chat History</h2>
      {history.length === 0 ? (
        <p className="text-gray-500 text-center p-4">No chat history available.</p>
      ) : (
        history.map((chat) => (
          <div key={chat._id} className="space-y-2 mb-6 border-b pb-4">
            <div className="bg-blue-100 text-blue-900 p-3 rounded-xl w-fit max-w-xl ml-auto">
              <p className="text-sm">{chat.message}</p>
              <span className="text-xs text-blue-700 block mt-1">
                {new Date(chat.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="bg-gray-100 text-gray-800 p-3 rounded-xl w-fit max-w-xl">
              <p className="text-sm whitespace-pre-line">{chat.response}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ChatHistory;