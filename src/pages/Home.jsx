import React from 'react';
import { useNavigate } from 'react-router-dom';
import Chatbot from '../components/Chatbot';
import { Calendar, BookOpen, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const Home = () => {
  const navigate = useNavigate();

  return (
    <>
      <div className="home-container">
        {/* Inner Black Container (Hero Card) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="hero-card"
        >
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="title"
          >
            NutriGuide
          </motion.h1>

          {/* Quote Container: White Background, Black Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="quote-container"
          >
            <p className="quote">
              “Eat with understanding, not confusion.”
            </p>
          </motion.div>

          {/* Added subtle text for extra instructions ensuring visibility */}


          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="hero-actions"
          >
            <button className="btn btn-primary hero-btn" onClick={() => navigate('/plan')}>
              <Calendar size={20} />
              <span>Get Weekly Plan</span>
              <ArrowRight size={18} className="arrow" />
            </button>
            <button className="btn btn-outline hero-btn" onClick={() => navigate('/info')}>
              <BookOpen size={20} />
              <span>Nutrition Info</span>
            </button>
          </motion.div>
        </motion.div>

        <Chatbot />
      </div>

      <style>{`
        /* Main Home Container: White Background */
        .home-container {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #ffffff; /* White BG */
          position: absolute; /* Cover the global dark theme */
          top: 0;
          left: 0;
          z-index: 10;
        }

        /* Inner Hero Card: Black Background */
        .hero-card {
           background-color: #000000; /* Black BG */
           padding: 4rem;
           border-radius: 40px;
           display: flex;
           flex-direction: column;
           align-items: center;
           gap: 2rem;
           max-width: 900px;
           width: 90%;
           box-shadow: 0 30px 60px rgba(0,0,0,0.5);
           text-align: center;
           border: 1px solid #333;
        }

        .title {
           font-size: 5rem;
           margin: 0;
           line-height: 1.1;
           /* INSTRUCTION: Remove Green Color, Keep Shadow (Green) */
           color: #ffffff; 
           font-weight: 800;
           letter-spacing: -2px;
           text-shadow: 0 0 25px rgba(16, 185, 129, 0.8), 0 0 50px rgba(16, 185, 129, 0.4); 
        }

        /* White Container for Quote */
        .quote-container {
           background-color: #ffffff;
           padding: 1.2rem 3rem;
           border-radius: 50px;
           box-shadow: 0 0 20px rgba(255,255,255,0.3);
        }

        .quote {
           font-size: 1.6rem;
           color: #000000 !important; /* Force Black Text inside White Box */
           text-shadow: none !important; /* No shadow needed for black on white */
           font-family: 'Outfit', sans-serif;
           font-weight: 700;
           margin: 0;
        }

        .hero-actions {
           display: flex;
           gap: 1.5rem;
           flex-wrap: wrap;
           justify-content: center;
           margin-top: 1rem;
        }

        .hero-btn {
           padding: 1.1rem 2.2rem;
           font-size: 1.1rem;
           border-radius: 50px;
           font-weight: 700;
        }
        
        /* Outline button visibility fix */
        .btn-outline {
            border: 2px solid white;
            color: white !important;
            background: transparent;
        }
        .btn-outline:hover {
            background: white;
            color: black !important;
            text-shadow: none !important;
        }

        @media (min-width: 768px) {
           .title { font-size: 7rem; }
        }
      `}</style>
    </>
  );
};

export default Home;
