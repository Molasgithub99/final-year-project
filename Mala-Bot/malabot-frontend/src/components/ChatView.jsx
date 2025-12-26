import { useState, useRef, useEffect } from "react";
import {
  Bot,
  User,
  Mic,
  Send,
  Check,
  CheckCheck,
  MicOff,
  Play,
  Pause,
  Square,
} from "lucide-react";

const ChatView = () => {
  // Chat state
  const [messages, setMessages] = useState([
    {
      text: "Welcome to the MalaBot! I'm your AI-powered assistant for malaria awareness and health education. How can I help you today?",
      sender: "bot",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Banjul",
      }),
      status: "read",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const token = localStorage.getItem("token");

  // Speech Recognition state
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingTimerId, setRecordingTimerId] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const recognitionRef = useRef(null);

  // Text-to-Speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState(null);

  // Check browser support
  const [speechSupport, setSpeechSupport] = useState({
    recognition: false,
    synthesis: false,
  });

  useEffect(() => {
    // Check for speech recognition support
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const speechSynthesis = window.speechSynthesis;

    setSpeechSupport({
      recognition: !!SpeechRecognition,
      synthesis: !!speechSynthesis,
    });

    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser");
    }
  }, []);

  // Initialize Speech Recognition
  const initializeSpeechRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Speech recognition is not supported in this browser. Please try Chrome or Edge."
      );
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setRecording(true);
      console.log("Speech recognition started");
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      setInterimTranscript(interim);

      if (final) {
        console.log("Final transcript:", final);
        setInterimTranscript("");
        stopRecording();
        // Send voice message with voice indicator
        sendMessage(final.trim(), true);
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setRecording(false);
      setIsListening(false);
      setInterimTranscript("");

      if (event.error === "not-allowed") {
        alert(
          "Microphone access denied. Please allow microphone access and try again."
        );
      } else if (event.error === "no-speech") {
        alert("No speech detected. Please try again.");
      } else {
        alert(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setRecording(false);
      setInterimTranscript("");
      console.log("Speech recognition ended");
    };

    return recognition;
  };

  const startRecording = async () => {
    if (!speechSupport.recognition) {
      alert(
        "Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari."
      );
      return;
    }

    // Stop any currently playing audio when starting voice input
    if (isSpeaking) {
      stopSpeaking();
    }

    try {
      // Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const recognition = initializeSpeechRecognition();
      if (recognition) {
        recognitionRef.current = recognition;
        recognition.start();
      }
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert(
        "Could not access your microphone. Please check your permissions and try again."
      );
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    setRecording(false);
    setIsListening(false);
    setInterimTranscript("");
  };

  // Function to log voice interaction to database
  const logVoiceInteraction = async (transcript, response, userId = null) => {
    try {
      await fetch("http://localhost:5000/api/voice/log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          transcript: transcript,
          response: response,
          userId: userId,
        }),
      });
      console.log("Voice interaction logged successfully");
    } catch (error) {
      console.error("Error logging voice interaction:", error);
    }
  };

  // Text-to-Speech functionality
  const speakText = (text, messageIndex) => {
    if (!speechSupport.synthesis) {
      console.warn("Speech synthesis not supported");
      return;
    }

    // If currently paused, resume instead of starting fresh
    if (isPaused && currentlyPlayingIndex === messageIndex) {
      speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    utterance.lang = "en-US";

    // Choose a voice (preferably female for healthcare assistant)
    const voices = speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(
        (voice) =>
          voice.lang.includes("en") &&
          (voice.name.toLowerCase().includes("female") ||
            voice.name.toLowerCase().includes("zira") ||
            voice.name.toLowerCase().includes("samantha"))
      ) ||
      voices.find((voice) => voice.lang.includes("en")) ||
      voices[0];

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setCurrentlyPlayingIndex(messageIndex);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setCurrentlyPlayingIndex(null);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setCurrentlyPlayingIndex(null);
    };

    speechSynthesis.speak(utterance);
  };

  const pauseSpeaking = () => {
    speechSynthesis.pause();
    setIsPaused(true);
    setIsSpeaking(false);
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
    isPaused(false);
    setCurrentlyPlayingIndex(null);
  };

  // Load voices when they become available
  useEffect(() => {
    if (speechSupport.synthesis) {
      const loadVoices = () => {
        speechSynthesis.getVoices();
      };

      speechSynthesis.onvoiceschanged = loadVoices;
      loadVoices();
    }
  }, [speechSupport.synthesis]);

  // Update recording timer
  useEffect(() => {
    if (recording) {
      const timerId = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
      setRecordingTimerId(timerId);
      return () => clearInterval(timerId);
    } else {
      clearInterval(recordingTimerId);
      setRecordingTime(0);
    }
  }, [recording]);

  const formatRecordingTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Unified send message function
  const sendMessage = async (
    messageText = inputMessage,
    isVoiceInput = false
  ) => {
    const textToSend = messageText || inputMessage;
    if (!textToSend.trim()) return;

    // Clear input if it's from text input
    if (!isVoiceInput) {
      setInputMessage("");
    }

    // Add user message
    const newUserMessage = {
      text: textToSend,
      sender: "user",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Banjul",
      }),
      status: "sent",
      isVoiceMessage: isVoiceInput,
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: textToSend,
        }),
      });

      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }

      const data = await response.json();
      const botResponseText = data.answer || data.response;

      // Update user message status to delivered
      setMessages((prevMessages) =>
        prevMessages.map((msg, idx) =>
          idx === prevMessages.length - 1
            ? { ...msg, status: "delivered" }
            : msg
        )
      );

      // Add bot response with a slight delay
      setTimeout(() => {
        const botResponse = {
          text: botResponseText,
          sender: "bot",
          timestamp: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Africa/Banjul",
          }),
          hasAudio: true,
        };

        setMessages((prevMessages) => [...prevMessages, botResponse]);

        // Log voice interaction to database if it was a voice input
        if (isVoiceInput) {
          // Extract userId from token if available (you might need to decode JWT)
          const userId = null; // You can decode the token to get userId if needed
          logVoiceInteraction(textToSend, botResponseText, userId);
        }

        // Update user message status to read
        setTimeout(() => {
          setMessages((prevMessages) =>
            prevMessages.map((msg, idx) =>
              idx === prevMessages.length - 2 ? { ...msg, status: "read" } : msg
            )
          );
        }, 500);
      }, 1000);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage =
        "Sorry, I'm having trouble connecting to the malaria database right now. Please try again later or check our resources section for information.";

      setMessages((prevMessages) => [
        ...prevMessages,
        {
          text: errorMessage,
          sender: "bot",
          timestamp: new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Africa/Banjul",
          }),
          hasAudio: true,
        },
      ]);

      // Log voice interaction even on error if it was a voice input
      if (isVoiceInput) {
        const userId = null; // You can decode the token to get userId if needed
        logVoiceInteraction(textToSend, errorMessage, userId);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Topic categories for quick access
  const topicCategories = [
    { id: "symptoms", label: "Symptoms", icon: "🤒" },
    { id: "prevention", label: "Prevention", icon: "🛡️" },
    { id: "treatment", label: "Treatment", icon: "💊" },
    { id: "risk", label: "Risk Factors", icon: "⚠️" },
    { id: "mosquito", label: "Mosquito Control", icon: "🦟" },
    { id: "medication", label: "Medications", icon: "💉" },
    { id: "travel", label: "Travel Advices", icon: "✈️" },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "sent":
        return <Check size={12} className="text-gray-400" />;
      case "delivered":
        return <Check size={12} className="text-gray-400" />;
      case "read":
        return <CheckCheck size={12} className="text-blue-500" />;
      case "failed":
        return <span className="text-red-500 text-xs">!</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full h-[90vh] bg-gray-100">
      {/* Speech Settings Bar */}
      {/* <div className="bg-white border-b p-2 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-4">
          <span className="text-gray-600">Speech Features:</span>
          <span
            className={`px-2 py-1 rounded ${
              speechSupport.recognition
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            Voice Input:{" "}
            {speechSupport.recognition ? "Enabled" : "Not Supported"}
          </span>
          <span
            className={`px-2 py-1 rounded ${
              speechSupport.synthesis
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            Voice Output:{" "}
            {speechSupport.synthesis ? "Enabled" : "Not Supported"}
          </span>
        </div>
        {speechSupport.synthesis && isSpeaking && (
          <div className="flex items-center space-x-2">
            <span className="text-green-600">Playing audio...</span>
            <button
              onClick={stopSpeaking}
              className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs"
            >
              Stop Speaking
            </button>
          </div>
        )}
      </div> */}

      {/* Chat messages area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-100 min-h-0">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            {msg.sender === "bot" && (
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                <Bot className="h-5 w-5 text-green-600" />
              </div>
            )}
            <div className="max-w-[50%] flex flex-col">
              <div
                className={`
        p-3 rounded-lg text-sm relative
        ${
          msg.sender === "user"
            ? "bg-green-100 text-gray-800 rounded-br-none"
            : "bg-white text-gray-800 rounded-bl-none shadow-sm"
        }
      `}
              >
                {msg.text}
                {msg.isVoiceMessage && (
                  <div className="mt-1">
                    <span className="inline-flex items-center text-xs text-green-600">
                      <Mic className="w-3 h-3 mr-1" />
                      Voice message
                    </span>
                  </div>
                )}
                {msg.hasAudio &&
                  msg.sender === "bot" &&
                  speechSupport.synthesis && (
                    <div className="mt-2 flex items-center space-x-1">
                      <button
                        onClick={() => {
                          if (isSpeaking && currentlyPlayingIndex === index) {
                            pauseSpeaking();
                          } else if (
                            isPaused &&
                            currentlyPlayingIndex === index
                          ) {
                            speakText(msg.text, index);
                          } else {
                            speakText(msg.text, index);
                          }
                        }}
                        className="inline-flex items-center px-2 py-1 bg-green-50 text-green-700 rounded text-xs hover:bg-green-100"
                      >
                        {isSpeaking && currentlyPlayingIndex === index ? (
                          <>
                            <Pause className="w-3 h-3 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 mr-1" />
                            {isPaused && currentlyPlayingIndex === index
                              ? "Resume"
                              : "Play"}
                          </>
                        )}
                      </button>
                      {(isSpeaking || isPaused) &&
                        currentlyPlayingIndex === index && (
                          <button
                            onClick={stopSpeaking}
                            className="inline-flex items-center px-2 py-1 bg-red-50 text-red-700 rounded text-xs hover:bg-red-100"
                          >
                            <Square className="w-3 h-3 mr-1" />
                            Stop
                          </button>
                        )}
                    </div>
                  )}
                {/* Show timestamp only for bot messages */}
                {msg.sender === "bot" && msg.timestamp && (
                  <span className="text-[10px] text-gray-500 absolute bottom-1 right-2">
                    {msg.timestamp}
                  </span>
                )}
              </div>

              {msg.sender === "user" && (
                <div className="flex justify-end items-center mt-1 mr-1">
                  {getStatusIcon(msg.status)}
                </div>
              )}
            </div>
            {msg.sender === "user" && (
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center ml-2 flex-shrink-0 mt-1">
                <User className="h-5 w-5 text-blue-600" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
              <Bot className="h-5 w-5 text-green-600" />
            </div>
            <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                <div
                  className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
                <div
                  className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
                  style={{ animationDelay: "0.4s" }}
                ></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom section */}
      <div className="flex-shrink-0">
        {/* Voice recording indicator */}
        {recording && (
          <div className="p-3 bg-red-50 border-t flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
              <div className="flex flex-col">
                <span className="text-red-500 font-medium text-sm">
                  {isListening ? "Listening..." : "Processing..."}
                </span>
                {interimTranscript && (
                  <span className="text-gray-600 text-xs italic">
                    "{interimTranscript}"
                  </span>
                )}
                <span className="text-red-400 text-xs">
                  {formatRecordingTime(recordingTime)}
                </span>
              </div>
            </div>
            <button
              onClick={stopRecording}
              className="px-3 py-1 bg-red-600 text-white rounded-full text-xs hover:bg-red-700"
            >
              <MicOff className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Malaria Topics Quick Access */}
        <div className="flex overflow-x-auto p-2 bg-white border-t space-x-2 scrollbar-thin scrollbar-thumb-gray-300">
          {topicCategories.map((category) => (
            <button
              key={category.id}
              onClick={() =>
                setInputMessage(
                  `What are malaria ${category.label.toLowerCase()}`
                )
              }
              className="whitespace-nowrap px-3 py-1 bg-gray-50 border rounded-full hover:bg-green-50 hover:border-green-200 transition-colors flex-shrink-0 text-sm flex items-center"
            >
              <span className="mr-1">{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>

        {/* Input Area */}
        {!recording && (
          <div className="p-2 bg-gray-50 border-t flex items-center space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask about malaria or use voice..."
              className="flex-grow p-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-green-300 bg-white transition-all text-sm"
            />
            {inputMessage.trim() ? (
              <button
                onClick={() => sendMessage()}
                disabled={isLoading}
                className="
                bg-green-600 text-white p-2 rounded-full 
                hover:bg-green-700 transition-colors
                disabled:opacity-50 disabled:cursor-not-allowed
                flex items-center justify-center"
              >
                <Send className="h-5 w-5 text-white" />
              </button>
            ) : (
              <button
                onClick={startRecording}
                disabled={isLoading || !speechSupport.recognition}
                className={`
                p-2 rounded-full transition-colors
                flex items-center justify-center
                disabled:opacity-50 disabled:cursor-not-allowed
                ${
                  speechSupport.recognition
                    ? "bg-green-600 text-white hover:bg-green-700"
                    : "bg-gray-400 text-white cursor-not-allowed"
                }`}
                title={
                  !speechSupport.recognition
                    ? "Speech recognition not supported in this browser"
                    : "Click to start voice input"
                }
              >
                <Mic className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatView;

// import { useState, useRef, useEffect } from "react";
// import { Bot, User, Mic, Send, Check, CheckCheck, MicOff, Volume2 } from "lucide-react";

// const ChatView = () => {
//   // Chat state
//   const [messages, setMessages] = useState([
//     {
//       text: "Welcome to the MalaBot! I'm your AI-powered assistant for malaria awareness and health education. How can I help you today?",
//       sender: "bot",
//       timestamp: new Date().toLocaleTimeString("en-US", {
//         hour: "2-digit",
//         minute: "2-digit",
//         timeZone: "Africa/Banjul",
//       }),
//       status: "read",
//     },
//   ]);
//   const [inputMessage, setInputMessage] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const messagesEndRef = useRef(null);

//   const token = localStorage.getItem("token");

//   // Speech Recognition state
//   const [recording, setRecording] = useState(false);
//   const [recordingTime, setRecordingTime] = useState(0);
//   const [recordingTimerId, setRecordingTimerId] = useState(null);
//   const [isListening, setIsListening] = useState(false);
//   const [interimTranscript, setInterimTranscript] = useState("");
//   const recognitionRef = useRef(null);

//   // Text-to-Speech state
//   const [isSpeaking, setIsSpeaking] = useState(false);
//   const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState(null);

//   // Check browser support
//   const [speechSupport, setSpeechSupport] = useState({
//     recognition: false,
//     synthesis: false
//   });

//   useEffect(() => {
//     // Check for speech recognition support
//     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
//     const speechSynthesis = window.speechSynthesis;

//     setSpeechSupport({
//       recognition: !!SpeechRecognition,
//       synthesis: !!speechSynthesis
//     });

//     if (!SpeechRecognition) {
//       console.warn("Speech Recognition not supported in this browser");
//     }
//   }, []);

//   // Initialize Speech Recognition
//   const initializeSpeechRecognition = () => {
//     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

//     if (!SpeechRecognition) {
//       alert("Speech recognition is not supported in this browser. Please try Chrome or Edge.");
//       return null;
//     }

//     const recognition = new SpeechRecognition();
//     recognition.continuous = true;
//     recognition.interimResults = true;
//     recognition.lang = 'en-US';
//     recognition.maxAlternatives = 1;

//     recognition.onstart = () => {
//       setIsListening(true);
//       setRecording(true);
//       console.log("Speech recognition started");
//     };

//     recognition.onresult = (event) => {
//       let interim = '';
//       let final = '';

//       for (let i = event.resultIndex; i < event.results.length; i++) {
//         const transcript = event.results[i][0].transcript;
//         if (event.results[i].isFinal) {
//           final += transcript;
//         } else {
//           interim += transcript;
//         }
//       }

//       setInterimTranscript(interim);

//       if (final) {
//         console.log("Final transcript:", final);
//         setInterimTranscript("");
//         stopRecording();
//         // Send voice message with voice indicator
//         sendMessage(final.trim(), true);
//       }
//     };

//     recognition.onerror = (event) => {
//       console.error('Speech recognition error:', event.error);
//       setRecording(false);
//       setIsListening(false);
//       setInterimTranscript("");

//       if (event.error === 'not-allowed') {
//         alert("Microphone access denied. Please allow microphone access and try again.");
//       } else if (event.error === 'no-speech') {
//         alert("No speech detected. Please try again.");
//       } else {
//         alert(`Speech recognition error: ${event.error}`);
//       }
//     };

//     recognition.onend = () => {
//       setIsListening(false);
//       setRecording(false);
//       setInterimTranscript("");
//       console.log("Speech recognition ended");
//     };

//     return recognition;
//   };

//   const startRecording = async () => {
//     if (!speechSupport.recognition) {
//       alert("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
//       return;
//     }

//     try {
//       // Request microphone permission first
//       await navigator.mediaDevices.getUserMedia({ audio: true });

//       const recognition = initializeSpeechRecognition();
//       if (recognition) {
//         recognitionRef.current = recognition;
//         recognition.start();
//       }
//     } catch (error) {
//       console.error("Error accessing microphone:", error);
//       alert("Could not access your microphone. Please check your permissions and try again.");
//     }
//   };

//   const stopRecording = () => {
//     if (recognitionRef.current && isListening) {
//       recognitionRef.current.stop();
//     }
//     setRecording(false);
//     setIsListening(false);
//     setInterimTranscript("");
//   };

//   // Text-to-Speech functionality
//   const speakText = (text, messageIndex) => {
//     if (!speechSupport.synthesis) {
//       console.warn("Speech synthesis not supported");
//       return;
//     }

//     // Stop any current speech
//     speechSynthesis.cancel();

//     const utterance = new SpeechSynthesisUtterance(text);
//     utterance.rate = 0.9;
//     utterance.pitch = 1;
//     utterance.volume = 0.8;
//     utterance.lang = 'en-US';

//     // Choose a voice (preferably female for healthcare assistant)
//     const voices = speechSynthesis.getVoices();
//     const preferredVoice = voices.find(voice =>
//       voice.lang.includes('en') &&
//       (voice.name.toLowerCase().includes('female') ||
//        voice.name.toLowerCase().includes('zira') ||
//        voice.name.toLowerCase().includes('samantha'))
//     ) || voices.find(voice => voice.lang.includes('en')) || voices[0];

//     if (preferredVoice) {
//       utterance.voice = preferredVoice;
//     }

//     utterance.onstart = () => {
//       setIsSpeaking(true);
//       setCurrentlyPlayingIndex(messageIndex);
//     };

//     utterance.onend = () => {
//       setIsSpeaking(false);
//       setCurrentlyPlayingIndex(null);
//     };

//     utterance.onerror = () => {
//       setIsSpeaking(false);
//       setCurrentlyPlayingIndex(null);
//     };

//     speechSynthesis.speak(utterance);
//   };

//   const stopSpeaking = () => {
//     speechSynthesis.cancel();
//     setIsSpeaking(false);
//     setCurrentlyPlayingIndex(null);
//   };

//   // Load voices when they become available
//   useEffect(() => {
//     if (speechSupport.synthesis) {
//       const loadVoices = () => {
//         speechSynthesis.getVoices();
//       };

//       speechSynthesis.onvoiceschanged = loadVoices;
//       loadVoices();
//     }
//   }, [speechSupport.synthesis]);

//   // Update recording timer
//   useEffect(() => {
//     if (recording) {
//       const timerId = setInterval(() => {
//         setRecordingTime((prev) => prev + 1);
//       }, 1000);
//       setRecordingTimerId(timerId);
//       return () => clearInterval(timerId);
//     } else {
//       clearInterval(recordingTimerId);
//       setRecordingTime(0);
//     }
//   }, [recording]);

//   const formatRecordingTime = (seconds) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins.toString().padStart(2, "0")}:${secs
//       .toString()
//       .padStart(2, "0")}`;
//   };

//   // Scroll to bottom when messages change
//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };
//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   // Unified send message function
//   const sendMessage = async (messageText = inputMessage, isVoiceInput = false) => {
//     const textToSend = messageText || inputMessage;
//     if (!textToSend.trim()) return;

//     // Clear input if it's from text input
//     if (!isVoiceInput) {
//       setInputMessage("");
//     }

//     // Add user message
//     const newUserMessage = {
//       text: textToSend,
//       sender: "user",
//       timestamp: new Date().toLocaleTimeString("en-US", {
//         hour: "2-digit",
//         minute: "2-digit",
//         timeZone: "Africa/Banjul",
//       }),
//       status: "sent",
//       isVoiceMessage: isVoiceInput,
//     };

//     setMessages((prev) => [...prev, newUserMessage]);
//     setIsLoading(true);

//     try {
//       const response = await fetch("http://localhost:5000/api/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           question: textToSend,
//         }),
//       });

//       if (!response.ok) {
//         throw new Error(`Network response was not ok: ${response.status}`);
//       }

//       const data = await response.json();

//       // Update user message status to delivered
//       setMessages((prevMessages) =>
//         prevMessages.map((msg, idx) =>
//           idx === prevMessages.length - 1
//             ? { ...msg, status: "delivered" }
//             : msg
//         )
//       );

//       // Add bot response with a slight delay
//       setTimeout(() => {
//         const botResponse = {
//           text: data.answer || data.response,
//           sender: "bot",
//           timestamp: new Date().toLocaleTimeString("en-US", {
//             hour: "2-digit",
//             minute: "2-digit",
//             timeZone: "Africa/Banjul",
//           }),
//           hasAudio: true,
//         };

//         setMessages((prevMessages) => [
//           ...prevMessages,
//           botResponse,
//         ]);

//         // Update user message status to read
//         setTimeout(() => {
//           setMessages((prevMessages) =>
//             prevMessages.map((msg, idx) =>
//               idx === prevMessages.length - 2 ? { ...msg, status: "read" } : msg
//             )
//           );
//         }, 500);
//       }, 1000);
//     } catch (error) {
//       console.error("Error sending message:", error);
//       setMessages((prevMessages) => [
//         ...prevMessages,
//         {
//           text: "Sorry, I'm having trouble connecting to the malaria database right now. Please try again later or check our resources section for information.",
//           sender: "bot",
//           timestamp: new Date().toLocaleTimeString("en-US", {
//             hour: "2-digit",
//             minute: "2-digit",
//             timeZone: "Africa/Banjul",
//           }),
//           hasAudio: true,
//         },
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Topic categories for quick access
//   const topicCategories = [
//     { id: "overview", label: "Overview", icon: "📋" },
//     { id: "symptoms", label: "Symptoms", icon: "🤒" },
//     { id: "prevention", label: "Prevention", icon: "🛡️" },
//     { id: "treatment", label: "Treatment", icon: "💊" },
//     { id: "risk", label: "Risk Factors", icon: "⚠️" },
//     { id: "mosquito", label: "Mosquito Control", icon: "🦟" },
//     { id: "medication", label: "Medication", icon: "💉" },
//     { id: "travel", label: "Travel Advice", icon: "✈️" },
//   ];

//   const getStatusIcon = (status) => {
//     switch (status) {
//       case "sent":
//         return <Check size={12} className="text-gray-400" />;
//       case "delivered":
//         return <Check size={12} className="text-gray-400" />;
//       case "read":
//         return <CheckCheck size={12} className="text-blue-500" />;
//       case "failed":
//         return <span className="text-red-500 text-xs">!</span>;
//       default:
//         return null;
//     }
//   };

//   return (
//     <div className="flex-1 flex flex-col w-full h-[90vh] bg-gray-100">

//       {/* Speech Settings Bar */}
//       <div className="bg-white border-b p-2 flex items-center justify-between text-xs">
//         <div className="flex items-center space-x-4">
//           <span className="text-gray-600">Speech Features:</span>
//           <span className={`px-2 py-1 rounded ${speechSupport.recognition ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//             Voice Input: {speechSupport.recognition ? 'Enabled' : 'Not Supported'}
//           </span>
//           <span className={`px-2 py-1 rounded ${speechSupport.synthesis ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//             Voice Output: {speechSupport.synthesis ? 'Enabled' : 'Not Supported'}
//           </span>
//         </div>
//         {speechSupport.synthesis && isSpeaking && (
//           <div className="flex items-center space-x-2">
//             <span className="text-green-600">Playing audio...</span>
//             <button
//               onClick={stopSpeaking}
//               className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs"
//             >
//               Stop Speaking
//             </button>
//           </div>
//         )}
//       </div>

//       {/* Chat messages area */}
//       <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-100 min-h-0">
//         {messages.map((msg, index) => (
//           <div
//             key={index}
//             className={`flex ${
//               msg.sender === "user" ? "justify-end" : "justify-start"
//             }`}
//           >
//             {msg.sender === "bot" && (
//               <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1">
//                 <Bot className="h-5 w-5 text-green-600" />
//               </div>
//             )}
//             <div className="max-w-[50%] flex flex-col">
//               <div
//                 className={`
//                 p-3 rounded-lg text-sm relative
//                 ${
//                   msg.sender === "user"
//                     ? "bg-green-100 text-gray-800 rounded-br-none"
//                     : "bg-white text-gray-800 rounded-bl-none shadow-sm"
//                 }
//               `}
//               >
//                 {msg.text}
//                 {msg.isVoiceMessage && (
//                   <div className="mt-1">
//                     <span className="inline-flex items-center text-xs text-green-600">
//                       <Mic className="w-3 h-3 mr-1" />
//                       Voice message
//                     </span>
//                   </div>
//                 )}
//                 {msg.hasAudio && msg.sender === "bot" && speechSupport.synthesis && (
//                   <div className="mt-2">
//                     <button
//                       onClick={() => speakText(msg.text, index)}
//                       disabled={isSpeaking && currentlyPlayingIndex === index}
//                       className="inline-flex items-center px-2 py-1 bg-green-50 text-green-700 rounded text-xs hover:bg-green-100 disabled:opacity-50"
//                     >
//                       <Volume2 className="w-3 h-3 mr-1" />
//                       {isSpeaking && currentlyPlayingIndex === index ? 'Playing...' : 'Play Audio'}
//                     </button>
//                   </div>
//                 )}
//                 <span className="text-[10px] text-gray-500 absolute bottom-1 right-2">
//                   {msg.timestamp}
//                 </span>
//               </div>
//               {msg.sender === "user" && (
//                 <div className="flex justify-end items-center mt-1 mr-1">
//                   {getStatusIcon(msg.status)}
//                 </div>
//               )}
//             </div>
//             {msg.sender === "user" && (
//               <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center ml-2 flex-shrink-0 mt-1">
//                 <User className="h-5 w-5 text-blue-600" />
//               </div>
//             )}
//           </div>
//         ))}
//         {isLoading && (
//           <div className="flex justify-start">
//             <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
//               <Bot className="h-5 w-5 text-green-600" />
//             </div>
//             <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm">
//               <div className="flex space-x-1">
//                 <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
//                 <div
//                   className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
//                   style={{ animationDelay: "0.2s" }}
//                 ></div>
//                 <div
//                   className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
//                   style={{ animationDelay: "0.4s" }}
//                 ></div>
//               </div>
//             </div>
//           </div>
//         )}
//         <div ref={messagesEndRef} />
//       </div>

//       {/* Bottom section */}
//       <div className="flex-shrink-0">

//         {/* Voice recording indicator */}
//         {recording && (
//           <div className="p-3 bg-red-50 border-t flex items-center justify-between">
//             <div className="flex items-center">
//               <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
//               <div className="flex flex-col">
//                 <span className="text-red-500 font-medium text-sm">
//                   {isListening ? 'Listening...' : 'Processing...'}
//                 </span>
//                 {interimTranscript && (
//                   <span className="text-gray-600 text-xs italic">
//                     "{interimTranscript}"
//                   </span>
//                 )}
//                 <span className="text-red-400 text-xs">
//                   {formatRecordingTime(recordingTime)}
//                 </span>
//               </div>
//             </div>
//             <button
//               onClick={stopRecording}
//               className="px-3 py-1 bg-red-600 text-white rounded-full text-xs hover:bg-red-700"
//             >
//               <MicOff className="w-4 h-4" />
//             </button>
//           </div>
//         )}

//         {/* Malaria Topics Quick Access */}
//         <div className="flex overflow-x-auto p-2 bg-white border-t space-x-2 scrollbar-thin scrollbar-thumb-gray-300">
//           {topicCategories.map((category) => (
//             <button
//               key={category.id}
//               onClick={() =>
//                 setInputMessage(
//                   `Tell me about malaria ${category.label.toLowerCase()}`
//                 )
//               }
//               className="whitespace-nowrap px-3 py-1 bg-gray-50 border rounded-full hover:bg-green-50 hover:border-green-200 transition-colors flex-shrink-0 text-sm flex items-center"
//             >
//               <span className="mr-1">{category.icon}</span>
//               {category.label}
//             </button>
//           ))}
//         </div>

//         {/* Input Area */}
//         {!recording && (
//           <div className="p-2 bg-gray-50 border-t flex items-center space-x-2">
//             <input
//               type="text"
//               value={inputMessage}
//               onChange={(e) => setInputMessage(e.target.value)}
//               onKeyDown={(e) => e.key === "Enter" && sendMessage()}
//               placeholder="Ask about malaria or use voice..."
//               className="flex-grow p-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-green-300 bg-white transition-all text-sm"
//             />
//             {inputMessage.trim() ? (
//               <button
//                 onClick={() => sendMessage()}
//                 disabled={isLoading}
//                 className="
//                 bg-green-600 text-white p-2 rounded-full
//                 hover:bg-green-700 transition-colors
//                 disabled:opacity-50 disabled:cursor-not-allowed
//                 flex items-center justify-center"
//               >
//                 <Send className="h-5 w-5 text-white" />
//               </button>
//             ) : (
//               <button
//                 onClick={startRecording}
//                 disabled={isLoading || !speechSupport.recognition}
//                 className={`
//                 p-2 rounded-full transition-colors
//                 flex items-center justify-center
//                 disabled:opacity-50 disabled:cursor-not-allowed
//                 ${speechSupport.recognition
//                   ? 'bg-green-600 text-white hover:bg-green-700'
//                   : 'bg-gray-400 text-white cursor-not-allowed'
//                 }`}
//                 title={!speechSupport.recognition ? "Speech recognition not supported in this browser" : "Click to start voice input"}
//               >
//                 <Mic className="h-5 w-5" />
//               </button>
//             )}
//           </div>
//         )}

//       </div>
//     </div>
//   );
// };

// export default ChatView;

// import { useState, useRef, useEffect } from "react";
// import { Bot, User, Mic, Send, Check, CheckCheck, FileText, Thermometer, ShieldCheck, Pill, AlertTriangle, Bug, Syringe, Plane } from "lucide-react";

// const ChatView = () => {
//   // Chat state
//   const [messages, setMessages] = useState([
//     {
//       text: "Welcome to the MalaBot! I'm your AI-powered assistant for malaria awareness and health education. How can I help you today?",
//       sender: "bot",
//       timestamp: new Date().toLocaleTimeString("en-US", {
//         hour: "2-digit",
//         minute: "2-digit",
//         timeZone: "Africa/Banjul", // or your actual time zone
//       }),
//       status: "read",
//     },
//   ]);
//   const [inputMessage, setInputMessage] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const messagesEndRef = useRef(null);

//   const token = localStorage.getItem("token"); // Assuming you have a token stored in localStorage

//   // Voice recording state
//   const [recording, setRecording] = useState(false);
//   const [recordingTime, setRecordingTime] = useState(0);
//   const [recordingTimerId, setRecordingTimerId] = useState(null);
//   const mediaRecorderRef = useRef(null);
//   const [audioURL, setAudioURL] = useState(null);
//   const [showAudioPlayer, setShowAudioPlayer] = useState(false);
//   const [isAudioPlaying, setIsAudioPlaying] = useState(false);
//   const audioRef = useRef(null);

//   const stopRecording = () => {
//     if (mediaRecorderRef.current && recording) {
//       mediaRecorderRef.current.stop();
//       setRecording(false);

//       // Stop all tracks to release the microphone
//       mediaRecorderRef.current.stream
//         .getTracks()
//         .forEach((track) => track.stop());
//     }
//   };

//   // Scroll to bottom when messages change
//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };
//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   // Update recording timer
//   useEffect(() => {
//     if (recording) {
//       const timerId = setInterval(() => {
//         setRecordingTime((prev) => prev + 1);
//       }, 1000);
//       setRecordingTimerId(timerId);
//       return () => clearInterval(timerId);
//     } else {
//       clearInterval(recordingTimerId);
//       setRecordingTime(0);
//     }
//   }, [recording]);

//   const formatRecordingTime = (seconds) => {
//     const mins = Math.floor(seconds / 60);
//     const secs = seconds % 60;
//     return `${mins.toString().padStart(2, "0")}:${secs
//       .toString()
//       .padStart(2, "0")}`;
//   };

//   const startRecording = async () => {
//     try {
//       const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//       mediaRecorderRef.current = new MediaRecorder(stream);
//       const chunks = [];

//       mediaRecorderRef.current.ondataavailable = (e) => chunks.push(e.data);
//       mediaRecorderRef.current.onstop = () => {
//         const blob = new Blob(chunks, { type: "audio/webm" });
//         const url = URL.createObjectURL(blob);
//         setAudioURL(url);
//         // Show audio player for review
//         setShowAudioPlayer(true);
//       };

//       mediaRecorderRef.current.start();
//       setRecording(true);
//     } catch (error) {
//       console.error("Error accessing microphone:", error);
//       alert("Could not access your microphone. Please check your permissions.");
//     }
//   };

//   const sendAudioMessage = async () => {
//     if (!audioURL) return;

//     try {
//       // Convert audio URL back to blob
//       const response = await fetch(audioURL);
//       const audioBlob = await response.blob();

//       setIsLoading(true);
//       setShowAudioPlayer(false);

//       // Upload the audio
//       uploadAudio(audioBlob);
//     } catch (error) {
//       console.error("Error sending audio:", error);
//       setShowAudioPlayer(false);
//     }
//   };

//   const cancelRecording = () => {
//     if (mediaRecorderRef.current && recording) {
//       mediaRecorderRef.current.stop();
//       setRecording(false);

//       // Stop all tracks to release the microphone
//       mediaRecorderRef.current.stream
//         .getTracks()
//         .forEach((track) => track.stop());

//       // Do not process the recording
//       setAudioURL(null);
//       setShowAudioPlayer(false);
//     }
//   };

//   const toggleAudioPlayback = () => {
//     if (audioRef.current) {
//       if (isAudioPlaying) {
//         audioRef.current.pause();
//       } else {
//         audioRef.current.play();
//       }
//       setIsAudioPlaying(!isAudioPlaying);
//     }
//   };

//   // Handle audio playback end
//   useEffect(() => {
//     const audioElement = audioRef.current;

//     const handleEnded = () => {
//       setIsAudioPlaying(false);
//     };

//     if (audioElement) {
//       audioElement.addEventListener("ended", handleEnded);

//       return () => {
//         audioElement.removeEventListener("ended", handleEnded);
//       };
//     }
//   }, [showAudioPlayer]);

//   const deleteRecording = () => {
//     if (audioURL) {
//       URL.revokeObjectURL(audioURL);
//       setAudioURL(null);
//       setShowAudioPlayer(false);
//     }
//   };

//   const uploadAudio = async (audioBlob) => {
//     try {
//       const formData = new FormData();
//       formData.append("audio", audioBlob, "recording.webm");

//       setIsLoading(true);

//       const token = localStorage.getItem("token");

//       // Assuming you have a voice transcription endpoint
//       const response = await fetch("http://localhost:5000/api/voice", {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//         body: formData,
//       });

//       const data = await response.json();

//       // Add user message with audio
//       setMessages((prev) => [
//         ...prev,
//         {
//           text: data.transcription,
//           sender: "user",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           status: "sent",
//           hasAudio: true,
//           audioUrl: audioURL,
//         },
//       ]);

//       // Process the transcribed message
//       processMessage(data.transcription);
//     } catch (error) {
//       console.error("Error uploading audio:", error);
//       setIsLoading(false);
//       setMessages((prev) => [
//         ...prev,
//         {
//           text: "Audio message failed to send",
//           sender: "user",
//           timestamp: new Date().toLocaleTimeString([], {
//             hour: "2-digit",
//             minute: "2-digit",
//           }),
//           status: "failed",
//         },
//       ]);
//     } finally {
//       setShowAudioPlayer(false);
//     }
//   };

//   // ProcessMessage function to correctly connect to your Express backend
//   const processMessage = async (messageText) => {
//     try {
//       // Send request to Express backend
//       const response = await fetch("http://localhost:5000/api/chat", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({
//           question: messageText, // This matches the property name in my Express controller
//         }),
//       });

//       if (!response.ok) {
//         throw new Error(`Network response was not ok: ${response.status}`);
//       }

//       const data = await response.json();

//       // Update user message status to delivered
//       setMessages((prevMessages) =>
//         prevMessages.map((msg, idx) =>
//           idx === prevMessages.length - 1
//             ? { ...msg, status: "delivered" }
//             : msg
//         )
//       );

//       // Add bot response with a slight delay for natural feel
//       setTimeout(() => {
//         setMessages((prevMessages) => [
//           ...prevMessages,
//           {
//             text: data.answer || data.response, // Handle both potential response formats
//             sender: "bot",
//             timestamp: new Date().toLocaleTimeString("en-US", {
//               hour: "2-digit",
//               minute: "2-digit",
//               timeZone: "Africa/Banjul", // or your actual time zone
//             }),
//           },
//         ]);

//         // Update user message status to read
//         setMessages((prevMessages) =>
//           prevMessages.map((msg, idx) =>
//             idx === prevMessages.length - 2 ? { ...msg, status: "read" } : msg
//           )
//         );
//       }, 1000);
//     } catch (error) {
//       console.error("Error sending message:", error);
//       setMessages((prevMessages) => [
//         ...prevMessages,
//         {
//           text: "Sorry, I'm having trouble connecting to the malaria database right now. Please try again later or check our resources section for information.",
//           sender: "bot",
//           timestamp: new Date().toLocaleTimeString("en-US", {
//             hour: "2-digit",
//             minute: "2-digit",
//             timeZone: "Africa/Banjul", // or your actual time zone
//           }),
//         },
//       ]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const sendMessage = async () => {
//     if (!inputMessage.trim()) return;

//     const newUserMessage = {
//       text: inputMessage,
//       sender: "user",
//       timestamp: new Date().toLocaleTimeString("en-US", {
//         hour: "2-digit",
//         minute: "2-digit",
//         timeZone: "Africa/Banjul", // or your actual time zone
//       }),
//       status: "sent",
//     };

//     setMessages((prev) => [...prev, newUserMessage]);
//     setInputMessage("");
//     setIsLoading(true);

//     // Process the message
//     processMessage(inputMessage);
//   };

//   // Topic categories for quick access
//   const topicCategories = [
//     { id: "overview", label: "Overview", icon: "📋" },
//     { id: "symptoms", label: "Symptoms", icon: "🤒" },
//     { id: "prevention", label: "Prevention", icon: "🛡️" },
//     { id: "treatment", label: "Treatment", icon: "💊" },
//     { id: "risk", label: "Risk Factors", icon: "⚠️" },
//     { id: "mosquito", label: "Mosquito Control", icon: "🦟" },
//     { id: "medication", label: "Medication", icon: "💉" },
//     { id: "travel", label: "Travel Advice", icon: "✈️" },
//   ];

//   const getStatusIcon = (status) => {
//     switch (status) {
//       case "sent":
//         return <Check size={12} className="text-gray-400" />;
//       case "delivered":
//         return <Check size={12} className="text-gray-400" />;
//       case "read":
//         return <CheckCheck size={12} className="text-blue-500" />;
//       case "failed":
//         return <span className="text-red-500 text-xs">!</span>;
//       default:
//         return null;
//     }
//   };

//   return (
//     <div className="flex-1 flex flex-col w-full h-[90vh] bg-gray-100">

//     {/* Chat messages area - takes remaining space */}
//   <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-100 min-h-0">
//     {messages.map((msg, index) => (
//       <div
//         key={index}
//         className={`flex ${
//           msg.sender === "user" ? "justify-end" : "justify-start"
//         }`}
//       >
//         {msg.sender === "bot" && (
//           <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 mt-1">
//             <Bot className="h-5 w-5 text-green-600" />
//           </div>
//         )}
//         <div className="max-w-[50%] flex flex-col">
//           <div
//             className={`
//             p-3 rounded-lg text-sm relative
//             ${
//               msg.sender === "user"
//                 ? "bg-green-100 text-gray-800 rounded-br-none"
//                 : "bg-white text-gray-800 rounded-bl-none shadow-sm"
//             }
//           `}
//           >
//             {msg.text}
//             {msg.hasAudio && (
//               <div className="mt-2">
//                 <audio src={msg.audioUrl} controls className="w-full h-8" />
//               </div>
//             )}
//             <span className="text-[10px] text-gray-500 absolute bottom-1 right-2">
//               {msg.timestamp}
//             </span>
//           </div>
//           {msg.sender === "user" && (
//             <div className="flex justify-end items-center mt-1 mr-1">
//               {getStatusIcon(msg.status)}
//             </div>
//           )}
//         </div>
//         {msg.sender === "user" && (
//           <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center ml-2 flex-shrink-0 mt-1">
//             <User className="h-5 w-5 text-blue-600" />
//           </div>
//         )}
//       </div>
//     ))}
//     {isLoading && (
//       <div className="flex justify-start">
//         <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0">
//           <Bot className="h-5 w-5 text-green-600" />
//         </div>
//         <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm">
//           <div className="flex space-x-1">
//             <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
//             <div
//               className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
//               style={{ animationDelay: "0.2s" }}
//             ></div>
//             <div
//               className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
//               style={{ animationDelay: "0.4s" }}
//             ></div>
//           </div>
//         </div>
//       </div>
//     )}
//     <div ref={messagesEndRef} />
//   </div>

//   {/* Bottom section - fixed height, stacked vertically */}
//   <div className="flex-shrink-0">

//     {/* Audio player when recording is finished - WhatsApp style */}
//     {showAudioPlayer && (
//       <div className="p-2 bg-gray-100 border-t flex items-center">
//         <div className="flex-grow flex items-center space-x-3 bg-white rounded-full p-1 pl-3 border">
//           {/* Play/Pause Button */}
//           <button
//             onClick={toggleAudioPlayback}
//             className="w-8 h-8 flex items-center justify-center rounded-full bg-green-600 text-white"
//           >
//             {isAudioPlaying ? (
//               <span className="w-3 h-3 bg-white rounded-sm"></span> // Pause icon
//             ) : (
//               <svg
//                 className="w-3 h-3 text-white"
//                 viewBox="0 0 24 24"
//                 fill="currentColor"
//               >
//                 <path d="M8 5v14l11-7z" />
//               </svg> // Play icon
//             )}
//           </button>

//           {/* Waveform visualization - static for demo */}
//           <div className="flex-grow flex items-center space-x-0.5">
//             {[...Array(30)].map((_, i) => (
//               <div
//                 key={i}
//                 className="w-1 bg-green-400"
//                 style={{
//                   height: `${4 + Math.sin(i / 3) * 12}px`,
//                   opacity: isAudioPlaying ? 1 : 0.5,
//                 }}
//               ></div>
//             ))}
//           </div>

//           {/* Duration */}
//           <span className="text-xs text-gray-500 font-mono mr-2">
//             {formatRecordingTime(recordingTime)}
//           </span>

//           {/* Hidden audio element */}
//           <audio ref={audioRef} src={audioURL} className="hidden" />
//         </div>

//         <div className="flex space-x-2 ml-2">
//           {/* Delete Button */}
//           <button
//             onClick={deleteRecording}
//             className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 text-red-500"
//           >
//             <svg
//               className="w-4 h-4"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
//               />
//             </svg>
//           </button>

//           {/* Send Button */}
//           <button
//             onClick={sendAudioMessage}
//             className="w-8 h-8 flex items-center justify-center rounded-full bg-green-600 text-white"
//           >
//             <Send className="h-4 w-4" />
//           </button>
//         </div>
//       </div>
//     )}

//     {/* Recording indicator */}
//     {recording && (
//       <div className="p-2 bg-red-50 border-t flex items-center justify-between">
//         <div className="flex items-center">
//           <div className="w-3 h-3 bg-red-500 rounded-full mr-2 animate-pulse"></div>
//           <span className="text-red-500 font-medium text-sm">
//             Recording: {formatRecordingTime(recordingTime)}
//           </span>
//         </div>
//         <div className="flex space-x-2">
//           <button
//             onClick={cancelRecording}
//             className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-xs"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={stopRecording}
//             className="px-3 py-1 bg-green-600 text-white rounded-full text-xs"
//           >
//             Done
//           </button>
//         </div>
//       </div>
//     )}

//     {/* Malaria Topics Quick Access */}
//     <div className="flex overflow-x-auto p-2 bg-white border-t space-x-2 scrollbar-thin scrollbar-thumb-gray-300">
//       {topicCategories.map((category) => (
//         <button
//           key={category.id}
//           onClick={() =>
//             setInputMessage(
//               `Tell me about malaria ${category.label.toLowerCase()}`
//             )
//           }
//           className="whitespace-nowrap px-3 py-1 bg-gray-50 border rounded-full hover:bg-green-50 hover:border-green-200 transition-colors flex-shrink-0 text-sm flex items-center"
//         >
//           <span className="mr-1">{category.icon}</span>
//           {category.label}
//         </button>
//       ))}
//     </div>

//     {/* Input Area */}
//     {!recording && (
//       <div className="p-2 bg-gray-50 border-t flex items-center space-x-2">
//         <input
//           type="text"
//           value={inputMessage}
//           onChange={(e) => setInputMessage(e.target.value)}
//           onKeyDown={(e) => e.key === "Enter" && sendMessage()}
//           placeholder="Ask about malaria..."
//           className="flex-grow p-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-green-300 bg-white transition-all text-sm"
//         />
//         {inputMessage.trim() ? (
//           <button
//             onClick={sendMessage}
//             disabled={isLoading}
//             className="
//             bg-green-600 text-white p-2 rounded-full
//             hover:bg-green-700 transition-colors
//             disabled:opacity-50 disabled:cursor-not-allowed
//             flex items-center justify-center"
//           >
//             <Send className="h-5 w-5 text-white" />
//           </button>
//         ) : (
//           <button
//             onClick={startRecording}
//             disabled={isLoading}
//             className="
//             bg-green-600 text-white p-2 rounded-full
//             hover:bg-green-700 transition-colors
//             disabled:opacity-50 disabled:cursor-not-allowed
//             flex items-center justify-center"
//           >
//             <Mic className="h-5 w-5 text-white" />
//           </button>
//         )}
//       </div>
//     )}

//   </div>
//     </div>
//   );
// };

// export default ChatView;
