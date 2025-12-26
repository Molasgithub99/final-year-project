import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Navigation from "./components/Navigation";
// import AuthForm from "./components/AuthForm";
import ChatView from "./components/ChatView";
import FAQView from "./components/FAQView";
import ResourcesView from "./components/ResourcesView";
import ChatHistory from "./components/ChatHistory";
import NearHealthCareView from "./components/NearHealthCareView";
import Login from "./components/pages/Login";
import Register from "./components/pages/Register";
import ResetPassword from "./components/pages/ResetPassword";

import {
  loginUser,
  registerUser,
  verifyToken,
} from "./components/service/auth";

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
  const [user, setUser] = useState(null); // holds user object

  // This useEffect manages authentication and user data
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsLoggedIn(false);
        setUser(null);
        return;
      }

      try {
        const data = await verifyToken(token);
        setIsLoggedIn(true);
        setUser(data.user); // Store the full user object
        console.log("User authenticated:", data.user);
      } catch (err) {
        console.error("Auth verification failed:", err);
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        setUser(null);
      }
    };

    checkAuth();
  }, []);

  const handleLogin = async (formData) => {
    try {
      const data = await loginUser(formData); // Returns { token, user }
      localStorage.setItem("token", data.token); // Store the token
      localStorage.setItem("userId", data.user.id); // Store the userId
      setUser(data.user); // Update state with user data
      setIsLoggedIn(true); // Set logged-in status
    } catch (err) {
      console.error("Login error:", err);
      alert("Login failed");
    }
  };

  const handleRegister = async (formData) => {
  try {
    const data = await registerUser(formData);
    
    // Store the token and update auth state
    localStorage.setItem("token", data.token);
    setIsLoggedIn(true);
    setUser(data.user);
    
    alert("Registration successful!");
    // Don't redirect here - let Register.jsx handle navigation
    return data; // Return data for Register.jsx to use
  } catch (err) {
    console.error("Registration error:", err);
    throw err; // Re-throw so Register.jsx can handle the error
  }
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUser(null);
  };

  return (
    <Router>
          <div className="flex flex-col min-h-screen bg-gray-100">
            {isLoggedIn && (
              <Navigation 
                isLoggedIn={isLoggedIn} 
                setIsLoggedIn={setIsLoggedIn}
                onLogout={handleLogout}
                userName={user?.name}
              />
            )}
            <main className="flex-1">
              <Routes>
                {/* Auth Routes */}
                <Route path="/" element={
                    isLoggedIn ? (
                      <Navigate to="/chat" replace />
                    ) : (
                      <Register onSubmit={handleRegister} />
                    )
                  }
                />
                <Route
                  path="/login"
                  element={
                    isLoggedIn ? (
                      <Navigate to="/chat" replace />
                    ) : (
                      <Login onSubmit={handleLogin} />
                    )
                  }
                />
                {/* Reset Password Route - Available to ALL users (logged in or out) */}
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                {/* Protected Routes */}
                {isLoggedIn ? (
                  <>
                    <Route path="/chat" element={<ChatView userId={user?._id} />} />
                    <Route path="/faq" element={<FAQView />} />
                    <Route path="/resources" element={<ResourcesView />} />
                    <Route path="/history" element={<ChatHistory userId={user?._id} />} />
                    <Route path="/hospital" element={<NearHealthCareView />} />
                  </>
                ) : (
                  // redirects all other paths to home 
                  <Route path="*" element={<Navigate to="/" />} /> 
                )}
              </Routes>
            </main>
          </div>
        </Router>
  );
};

export default App;
// import React, { useState, useEffect } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Navigate,
// } from "react-router-dom";

// import Navigation from "./components/Navigation";
// import AuthForm from "./components/AuthForm";
// import ChatView from "./components/ChatView";
// import FAQView from "./components/FAQView";
// import ResourcesView from "./components/ResourcesView";
// import ChatHistory from "./components/ChatHistory";
// import NearHealthCareView from "./components/NearHealthCareView";

// import {
//   loginUser,
//   registerUser,
//   verifyToken,
// } from "./components/service/auth";

// const App = () => {
//   const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"));
//   const [user, setUser] = useState(null); // holds user object

//   // manage authentication and user data
//   useEffect(() => {
//     const checkAuth = async () => {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         setIsLoggedIn(false);
//         setUser(null);
//         return;
//       }

//       try {
//         const data = await verifyToken(token);
//         setIsLoggedIn(true);
//         setUser(data.user); // Store the full user object
//         console.log("User authenticated:", data.user);
//       } catch (err) {
//         console.error("Auth verification failed:", err);
//         localStorage.removeItem("token");
//         setIsLoggedIn(false);
//         setUser(null);
//       }
//     };

//     checkAuth();
//   }, []);

//   // handle login and registration
//   const handleLogin = async (formData) => {
//     try {
//       const { token } = await loginUser(formData);
//       localStorage.setItem("token", token);
//       setIsLoggedIn(true);
//     } catch (err) {
//       alert("Login failed");
//     }
//   };

//   const handleRegister = async (formData) => {
//     try {
//       await registerUser(formData);
//       alert("Registration successful! Please login.");
//       // Redirect to login after register
//       window.location.href = "/login";
//     } catch (err) {
//       alert("Registration failed");
//     }
//   };

//   useEffect(() => {
//     const checkAuth = async () => {
//       const token = localStorage.getItem("token");
//       if (!token) return setIsLoggedIn(false);

//       try {
//         const data = await verifyToken(token);
//         setIsLoggedIn(true);
//         setUser((prev) => ({ ...prev, name: data.user.name })); // Optional
//       } catch (err) {
//         localStorage.removeItem("token");
//         setIsLoggedIn(false);
//       }
//     };

//     checkAuth();
//   }, []);

//   return (
//     <Router>
//       <div className="flex flex-col min-h-screen bg-gray-100">
//         {isLoggedIn && (
//           <Navigation isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
//         )}
//         <main className="flex-1 container mx-auto px-2 py-6">
//           <div
//             className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col"
//             style={{ height: "calc(100vh - 12rem)" }}
//           >
//             <Routes>
//               {/* Auth Routes */}
//               <Route
//                 path="/"
//                 element={
//                   isLoggedIn ? (
//                     <Navigate to="/chat" replace />
//                   ) : (
//                     <AuthForm
//                       title="Register"
//                       buttonText="Register"
//                       onSubmit={handleRegister}
//                     />
//                   )
//                 }
//               />
//               <Route
//                 path="/login"
//                 element={
//                   isLoggedIn ? (
//                     <Navigate to="/chat" replace />
//                   ) : (
//                     <AuthForm
//                       title="Login"
//                       buttonText="Login"
//                       onSubmit={handleLogin}
//                     />
//                   )
//                 }
//               />

//               {/* Protected Routes */}
//               {isLoggedIn ? (
//                 <>
//                   <Route path="/chat" element={<ChatView />} />
//                   <Route path="/faq" element={<FAQView />} />
//                   <Route path="/resources" element={<ResourcesView />} />
//                   <Route
//                     path="/history"
//                     element={<ChatHistory userId={user?._id} />}
//                   />
//                   <Route path="/hospital" element={<NearHealthCareView />} />
//                 </>
//               ) : (
//                 <Route path="*" element={<Navigate to="/" />} />
//               )}
//             </Routes>
//           </div>
//         </main>
//       </div>
//     </Router>
//   );
// };

// export default App;

// // import React, { useState } from 'react';
// // import {
// //   BrowserRouter as Router,
// //   Routes,
// //   Route,
// //   Navigate,
// // } from 'react-router-dom';
// // // Import components
// // import Navigation from './components/Navigation';
// // import AuthForm from './components/AuthForm';
// // import ChatView from './components/ChatView';
// // import FAQView from './components/FAQView';
// // import ResourcesView from './components/ResourcesView';
// // import NearHealthCareView from './components/NearHealthCareView';

// // import { loginUser, registerUser } from './services/auth';

// // // import ProfileView from './components/ProfileView';
// // // import Footer from './components/Footer';
// // // import VoiceRecoder from './components/VoiceRecorder';
// // const App = () => {
// //   // User profile state
// //   const [isLoggedIn, setIsLoggedIn] = useState(false);
// //   const [user, setUser] = useState({
// //     name: 'Modou Lamin',
// //     avatar: null,
// //     location: 'Bakau, Gambia',
// //     riskLevel: 'Medium',
// //   });

// //   const handleLogin = async (formData) => {
// //     try {
// //       const { token } = await loginUser(formData);
// //       localStorage.setItem('token', token);
// //       setIsLoggedIn(true);
// //     } catch (err) {
// //       alert('Login failed');
// //     }
// //   };

// //   const handleRegister = async (formData) => {
// //     try {
// //       await registerUser(formData);
// //       alert('Registration successful! Please login.');
// //       // Redirect to login after register
// //       window.location.href = '/login';
// //     } catch (err) {
// //       alert('Registration failed');
// //     }
// //   };

// //   return (
// //     <Router>
// //       <div className="flex flex-col min-h-screen bg-gray-100">
// //         <Navigation isLoggedIn={isLoggedIn} />

// //         <main className="flex-1 container mx-auto px-2 py-6">
// //           <div
// //             className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col"
// //             style={{ height: 'calc(100vh - 12rem)' }}
// //           >
// //             <Routes>
// //               {/* Authentication Routes */}
// //               <Route path="/" element={<AuthForm to="/login" replace />} />
// //               <Route path="/nav" element={<Navigate to="/chat" replace />} />
// //               <Route path="/chat" element={<ChatView />} />
// //               <Route path="/faq" element={<FAQView />} />
// //               <Route path="/resources" element={<ResourcesView />} />
// //               <Route path="/hospital" element={<NearHealthCareView />} />
// //               {/* <Route path="/voice" element={<VoiceRecoder />} /> */}

// //               {/* Redirect to profile if logged in */}
// //               {/* <Route
// //                 path="/profile"
// //                 element={
// //                   <ProfileView
// //                     user={user}
// //                     setUser={setUser}
// //                     isLoggedIn={isLoggedIn}
// //                     setIsLoggedIn={setIsLoggedIn}
// //                   />
// //                 }
// //               /> */}
// //             </Routes>
// //           </div>
// //         </main>
// //         {/* <Footer /> */}
// //       </div>
// //     </Router>
// //   );
// // };

// // export default App;
