import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FOOD_DB } from '../data/foodData'; // Using the comprehensive DB

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I'm NutriGuide AI. Ask me about any food (e.g., 'Calories in Samosa' or 'Protein in Chicken').", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { text: userMsg, sender: 'user' }]);
    setInput('');

    setTimeout(() => {
      let botResponse = "I couldn't find that specific item in my verifyed database. Try standard food names like 'Rice', 'Egg', or 'Pizza'.";
      const lowerMsg = userMsg.toLowerCase();

      // --- ADVANCED ALGORITHM LINKED TO NUTRITION INFO ---
      // 1. Search for food items in the message
      const foundFood = FOOD_DB.find(food => lowerMsg.includes(food.name.toLowerCase()));

      if (foundFood) {
        // Smart Response Construction
        if (lowerMsg.includes('protein')) {
          botResponse = `${foundFood.name} contains ${foundFood.protein}g of protein per 100g.`;
        } else if (lowerMsg.includes('fat')) {
          botResponse = `${foundFood.name} has ${foundFood.fat}g of fat per 100g.`;
        } else if (lowerMsg.includes('carb')) {
          botResponse = `${foundFood.name} has ${foundFood.carbs}g of carbs per 100g.`;
        } else {
          // General Summary
          botResponse = `${foundFood.name} (100g): ${foundFood.calories} Calories. ${foundFood.desc}`;
        }
      }
      // 2. Fallback for general greetings
      else if (lowerMsg.includes('hello') || lowerMsg.includes('hi')) {
        botResponse = "Hello! I have access to data on 50+ foods. Try asking about 'Paneer', 'Biryani', or 'Apple'!";
      }
      else if (lowerMsg.includes('diet') || lowerMsg.includes('plan')) {
        botResponse = "I can't generate a full plan here, but our 'Weekly Plan' tool is perfect for that!";
      }

      setMessages(prev => [...prev, { text: botResponse, sender: 'bot' }]);
    }, 600);
  };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            className="chat-toggle glow-effect"
            onClick={() => setIsOpen(true)}
          >
            <MessageCircle size={32} color="white" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="chat-panel"
          >
            <div className="chat-header">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-yellow-300" />
                <span>NutriGuide AI</span>
              </div>
              <button className="close-btn" onClick={() => setIsOpen(false)}><X size={20} /></button>
            </div>

            <div className="chat-body">
              {messages.map((msg, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx}
                  className={`message ${msg.sender}`}
                >
                  {msg.text}
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about food..."
                className="input-field"
              />
              <button onClick={handleSend} className="btn-send"><Send size={18} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .chat-toggle {
          position: fixed;
          bottom: 40px;
          right: 30px;
          background: #000000; 
          border: 2px solid rgba(255,255,255,0.2);
          width: 65px;
          height: 65px;
          border-radius: 50%;
          box-shadow: 0 4px 15px rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          cursor: pointer;
        }
        .glow-effect { animation: glow 3s infinite alternate; }
        @keyframes glow {
           from { box-shadow: 0 0 10px rgba(255, 255, 255, 0.2); }
           to { box-shadow: 0 0 25px rgba(255, 255, 255, 0.5); }
        }

        .chat-panel {
          position: fixed;
          bottom: 110px;
          right: 30px;
          width: 350px;
          height: 500px;
          background: #000000; 
          border: 2px solid #333; /* Stronger border */
          border-radius: 20px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0,0,0,1);
        }

        .chat-header {
          background: #111;
          color: white;
          padding: 1.2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
          font-size: 1.1rem;
          border-bottom: 1px solid #333;
        }
        .close-btn { background: transparent; color: white; opacity: 1; padding: 0; }

        .chat-body {
          flex: 1;
          padding: 1rem;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: #000; 
        }

        .message {
          max-width: 80%;
          padding: 1rem;
          border-radius: 12px;
          font-size: 0.95rem;
          line-height: 1.5;
          font-weight: 500;
        }
        .message.bot {
            align-self: flex-start;
            background: #222; 
            color: #ffffff !important; /* Force Bright White */
            border: 1px solid #444;
            border-bottom-left-radius: 2px;
        }
        .message.user {
            align-self: flex-end;
            background: #ffffff; 
            color: #000000 !important; /* Black text on white */
            border-bottom-right-radius: 2px;
            font-weight: 700;
        }

        .chat-input-area {
          padding: 1rem;
          background: #111;
          border-top: 1px solid #333;
          display: flex;
          gap: 0.8rem;
        }
        .input-field {
          flex: 1;
          background: #222;
          border: 1px solid #444;
          border-radius: 25px;
          padding: 0.8rem 1.2rem;
          color: white !important;
          outline: none;
        }
        .input-field:focus { border-color: white; background: #333; }
        .btn-send {
          background: white;
          color: black;
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          transition: transform 0.2s;
        }
        .btn-send:hover { transform: scale(1.1); }
      `}</style>
    </>
  );
};

export default Chatbot;
