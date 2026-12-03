// import React, { useState, useEffect, useRef } from 'react';
// import '../Chatbox/ChatPopup.css';
// import image1 from '../Images/Chatbot.png';

// const ChatPopup = () => {
//   const [isChatOpen, setIsChatOpen] = useState(false);
//   const [messages, setMessages] = useState([]);
//   const [inputValue, setInputValue] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [showMainMenu, setShowMainMenu] = useState(false);
//   const [menuOptions, setMenuOptions] = useState([]);
//   const [isFullscreen, setIsFullscreen] = useState(false);
  
//   const messagesEndRef = useRef(null);
//   const inputRef = useRef(null);
//   const chatContainerRef = useRef(null);
//   const abortControllerRef = useRef(null);

//   // API Base URL
//   const API_BASE_URL = 'https://channelpay.speedpayplus.com/app-api';

//   // Get MSISDN from localStorage
//   const userMsisdn = localStorage.getItem('ctopupmsisdn');
//   const msisdn = userMsisdn ? userMsisdn.replace(/"/g, '') : '';

//   // Auto-scroll to bottom of messages
//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   // Focus input when chat opens
//   useEffect(() => {
//     if (isChatOpen) {
//       setTimeout(() => {
//         inputRef.current?.focus();
//       }, 100);
//     }
//   }, [isChatOpen]);

//   // Handle fullscreen change
//   useEffect(() => {
//     const handleFullscreenChange = () => {
//       setIsFullscreen(!!document.fullscreenElement);
//     };

//     document.addEventListener('fullscreenchange', handleFullscreenChange);
//     return () => {
//       document.removeEventListener('fullscreenchange', handleFullscreenChange);
//     };
//   }, []);

//   // Fetch ChatBot Menu on component mount - GET method
//   useEffect(() => {
//     const fetchChatBotMenu = async () => {
//       try {
//         console.log('Fetching chatbot menu...');
        
//         const response = await fetch(`${API_BASE_URL}/getChatBotMenu`, {
//           method: 'GET',
//           headers: {
//             'Content-Type': 'application/json',
//           },
//         });
        
//         const data = await response.json();
//         console.log('Menu API Response:', data);
        
//         if (data.status === 'SUCCESS') {
//           const menu = data.data.menu;
//           setMenuOptions(menu);
//           console.log('Menu options loaded:', menu);
//         } else {
//           console.error('Failed to fetch menu:', data.message);
//         }
//       } catch (error) {
//         console.error('Error fetching menu:', error);
//       }
//     };

//     fetchChatBotMenu();
//   }, []);

//   // Fullscreen functions
//   const enterFullscreen = () => {
//     const element = chatContainerRef.current;
//     if (element) {
//       if (element.requestFullscreen) {
//         element.requestFullscreen();
//       } else if (element.webkitRequestFullscreen) {
//         element.webkitRequestFullscreen();
//       } else if (element.msRequestFullscreen) {
//         element.msRequestFullscreen();
//       }
//     }
//   };

//   const exitFullscreen = () => {
//     if (document.exitFullscreen) {
//       document.exitFullscreen();
//     } else if (document.webkitExitFullscreen) {
//       document.webkitExitFullscreen();
//     } else if (document.msExitFullscreen) {
//       document.msExitFullscreen();
//     }
//   };

//   const toggleFullscreen = () => {
//     if (isFullscreen) {
//       exitFullscreen();
//     } else {
//       enterFullscreen();
//     }
//   };

//   const toggleChat = () => {
//     if (!isChatOpen) {
//       // When opening chat, show welcome message
//       const welcomeMessage = {
//         id: Date.now(),
//         text: "Welcome to BSNL Customer Support! How can I help you today?",
//         sender: 'bot'
//       };
//       setMessages([welcomeMessage]);
//       setShowMainMenu(true); // Show main menu immediately
//     }
//     setIsChatOpen(!isChatOpen);
//     // Exit fullscreen when closing chat
//     if (isFullscreen) {
//       exitFullscreen();
//     }
//   };

//   // Handle text input submission
//   const handleSendMessage = async () => {
//     if (!inputValue.trim()) return;
    
//     const userQuery = inputValue.trim();
//     const userMessage = {
//       id: Date.now(),
//       text: userQuery,
//       sender: 'user'
//     };
//     setMessages(prev => [...prev, userMessage]);
//     setInputValue('');
//     setLoading(true);
//     setShowMainMenu(false);
    
//     // Process the user query
//     await processUserQuery(userQuery);
//   };

//   // Process user queries
//   const processUserQuery = async (query) => {
//     const lowerQuery = query.toLowerCase();
    
//     // Greeting responses
//     if (lowerQuery === 'hi' || lowerQuery === 'hello' || lowerQuery === 'hey' || lowerQuery === 'hai') {
//       const botResponse = "Hi! How are you? How can I assist you today?";
//       const botMessage = {
//         id: Date.now(),
//         text: botResponse,
//         sender: 'bot'
//       };
//       setMessages(prev => [...prev, botMessage]);
//       setLoading(false);
//       setShowMainMenu(true);
//       return;
//     }
    
//     // Check if query matches any menu option
//     const matchedOption = menuOptions.find(option => 
//       lowerQuery.includes(option.showValue.toLowerCase()) ||
//       (option.backendValue.toLowerCase() === 'balanceenquiry' && (lowerQuery.includes('balance') || lowerQuery.includes('bal') || lowerQuery.includes('how much'))) ||
//       (option.backendValue.toLowerCase() === 'transactionstatus' && (lowerQuery.includes('transaction') || lowerQuery.includes('status') || lowerQuery.includes('order'))) ||
//       (option.backendValue.toLowerCase() === 'dealerstatusenquiry' && (lowerQuery.includes('dealer') || lowerQuery.includes('agent') || lowerQuery.includes('status'))) ||
//       (option.backendValue.toLowerCase() === 'customercare' && (lowerQuery.includes('customer') || lowerQuery.includes('support') || lowerQuery.includes('help') || lowerQuery.includes('care') || lowerQuery.includes('contact')))
//     );
    
//     if (matchedOption) {
//       // If query matches a menu option, call the respective API
//       await fetchChatBotStatus(matchedOption.backendValue, msisdn);
//     } else {
//       // If no match, show menu options
//       const menuList = menuOptions.map(option => `• ${option.showValue}`).join('\n');
//       const botResponse = `I understand you're asking about "${query}".\n\nHere are the options I can help with:\n\n${menuList}\n\nPlease select an option from the menu above or type a specific query like "balance", "transaction status", "dealer status", or "customer care".`;
      
//       const botMessage = {
//         id: Date.now(),
//         text: botResponse,
//         sender: 'bot'
//       };
//       setMessages(prev => [...prev, botMessage]);
//       setLoading(false);
//       setShowMainMenu(true);
//     }
//   };

//   // Handle when user selects a menu option
//   const handleOptionClick = async (option) => {
//     // Cancel any ongoing request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }
    
//     // Add user message showing what they selected
//     const userMessage = {
//       id: Date.now(),
//       text: option.showValue,
//       sender: 'user'
//     };
//     setMessages(prev => [...prev, userMessage]);
    
//     // Hide main menu and show loading
//     setShowMainMenu(false);
//     setLoading(true);
    
//     // Call second API with backendValue and msisdn
//     await fetchChatBotStatus(option.backendValue, msisdn);
//   };

//   // Second API call to get status based on selected menu - POST method
//   const fetchChatBotStatus = async (menuType, mobileNumber) => {
//     // Create new abort controller for this request
//     abortControllerRef.current = new AbortController();
    
//     try {
//       // Check if mobile number exists
//       if (!mobileNumber) {
//         throw new Error('Mobile number not found. Please login again.');
//       }

//       // Construct URL with menuType and msisdn parameters
//       const url = `${API_BASE_URL}/getChatBotStatus?menuType=${menuType}&msisdn=${mobileNumber}`;
//       console.log('Calling Status API:', url);
      
//       const response = await fetch(url, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         signal: abortControllerRef.current.signal, // Add abort signal
//       });

//       const data = await response.json();
//       console.log('Status API Response:', data);
      
//       if (data.status === 'SUCCESS') {
//         let botResponse = '';
//         const responseData = data.data;
        
//         // Format response based on menu type
//         switch(menuType) {
//           case 'BalanceEnquiry':
//             botResponse = `Balance Details\n\n` +
//                          `Postpaid Balance: ₹${responseData.postPaid || '0'}\n` +
//                          `Prepaid Balance: ₹${responseData.prePaid || '0'}`;
//             break;
            
//           case 'TransactionStatus':
//             botResponse = `Transaction Status\n\n${responseData.message || 'No transaction details available'}`;
//             break;
            
//           case 'DealerStatusEnquiry':
//             botResponse = `Dealer Status Enquiry\n\n` +
//                          `Mobile Number: ${responseData.mobile || mobileNumber}\n` +
//                          `Status: ${responseData.dealerStatus || 'N/A'}`;
//             break;
            
//           case 'Customercare':
//             botResponse = `Customer Support\n\n${responseData.mobile || 'For support, call BSNL: 1800-4444 (Landline/Broadband/Fiber) or 1800-180-1503 (Mobile).'}`;
//             break;
            
//           default:
//             botResponse = 'Information retrieved successfully.';
//         }
        
//         // Add bot response to chat
//         const botMessage = {
//           id: Date.now(),
//           text: botResponse,
//           sender: 'bot'
//         };
//         setMessages(prev => [...prev, botMessage]);
        
//         // Show main menu again after displaying result
//         setShowMainMenu(true);
//       } else {
//         throw new Error(data.message || 'Failed to fetch information');
//       }
//     } catch (error) {
//       // Check if error is from abort
//       if (error.name === 'AbortError') {
//         console.log('API request was cancelled');
//         return;
//       }
      
//       console.error('Error fetching status:', error);
//       const errorMessage = {
//         id: Date.now(),
//         text: `Error: ${error.message}\n\nPlease try again or contact support.`,
//         sender: 'bot'
//       };
//       setMessages(prev => [...prev, errorMessage]);
//       setShowMainMenu(true);
//     } finally {
//       setLoading(false);
//       abortControllerRef.current = null;
//     }
//   };

//   const handleMainMenu = () => {
//     // Cancel any ongoing API request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       abortControllerRef.current = null;
//     }
    
//     // Immediately stop loading and show main menu
//     setLoading(false);
//     setShowMainMenu(true);
//   };

//   const handleCloseChat = () => {
//     // Cancel any ongoing API request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//       abortControllerRef.current = null;
//     }
    
//     setIsChatOpen(false);
//     // Exit fullscreen when closing
//     if (isFullscreen) {
//       exitFullscreen();
//     }
//     // Reset messages when closing
//     setTimeout(() => {
//       setMessages([]);
//       setShowMainMenu(false);
//       setInputValue('');
//       setLoading(false);
//     }, 300);
//   };

//   // Handle Enter key press
//   const handleKeyPress = (e) => {
//     if (e.key === 'Enter' && !loading && inputValue.trim()) {
//       handleSendMessage();
//     }
//   };

//   return (
//     <>
//       {/* Chat Button/Logo */}
//       <div className="chat-button" onClick={toggleChat}>
//         <img src={image1} alt="Chat Support" className="chat-button-logo" />
//         {!isChatOpen && <span className="chat-button-text">Need Help?</span>}
//         {!isChatOpen && <span className="notification-badge">1</span>}
//       </div>

//       {/* Chat Window */}
//       {isChatOpen && (
//         <div 
//           ref={chatContainerRef}
//           className={`bsnl-chatbot-container ${isFullscreen ? 'fullscreen-mode' : ''}`}
//         >
//           <div className="chatbot-header">
//             <img 
//               src={image1}
//               alt="BSNL Logo" 
//               className="bsnl-logo"
//             />
//             <div className="header-text">
//               <h2>BSNL Customer Support</h2>
//               <p>How can we assist you today?</p>
//             </div>
//             <div className="header-buttons">
//               <button className="zoom-button" onClick={toggleFullscreen} title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
//                 {isFullscreen ? "⤬" : "⤢"}
//               </button>
//               <button className="close-button" onClick={handleCloseChat}>×</button>
//             </div>
//           </div>

//           <div className="chat-messages">
//             {messages.map((message, index) => (
//               <div
//                 key={message.id || index}
//                 className={`message ${message.sender === 'bot' ? 'bot-message' : 'user-message'}`}
//               >
//                 {message.sender === 'bot' && (
//                   <img 
//                     src={image1}
//                     alt="BSNL" 
//                     className="bot-avatar"
//                   />
//                 )}
//                 <div className="message-content">
//                   <p style={{ whiteSpace: 'pre-line' }}>{message.text}</p>
//                 </div>
//               </div>
//             ))}
            
//             {loading && (
//               <div className="message bot-message">
//                 <div className="message-content">
//                   <p>Fetching Details...</p>
//                 </div>
//               </div>
//             )}
//             <div ref={messagesEndRef} />
//           </div>

//           {/* Input Area */}
//           <div className="chat-input-form">
//             <input
//               ref={inputRef}
//               type="text"
//               className="chat-input"
//               placeholder="Type your question here..."
//               value={inputValue}
//               onChange={(e) => setInputValue(e.target.value)}
//               onKeyPress={handleKeyPress}
//               disabled={loading}
//             />
//             <button 
//               className="send-button" 
//               onClick={handleSendMessage}
//               disabled={loading || !inputValue.trim()}
//             >
//               Send
//             </button>
//           </div>

//           {/* Main Menu Button - Always visible when menu is not showing */}
//           {!showMainMenu && messages.length > 0 && (
//             <div className="navigation-buttons">
//               <button 
//                 onClick={handleMainMenu} 
//                 className="nav-button menu-button-nav"
//               >
//                 Main Menu
//               </button>
//             </div>
//           )}

//           {/* Main Menu Options - Display buttons from API */}
//           {showMainMenu && menuOptions.length > 0 && (
//             <div className="main-menu-options">
//               <p className="menu-title">Quick Options:</p>
//               <div className="menu-buttons">
//                 {menuOptions.map((option, index) => (
//                   <button
//                     key={index}
//                     onClick={() => handleOptionClick(option)}
//                     className="menu-button"
//                     disabled={loading}
//                   >
//                     {option.showValue}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}

//           {/* Loading state while menu is being fetched */}
//           {showMainMenu && menuOptions.length === 0 && (
//             <div className="main-menu-options">
//               <p className="menu-title">Loading options...</p>
//             </div>
//           )}
//         </div>
//       )}
//     </>
//   );
// };

// export default ChatPopup;