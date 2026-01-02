import React, { useState } from 'react';
import { Search, Info, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { FOOD_DB } from '../data/foodData'; // Importing the shared DB

const NutritionInfo = () => {
  const [query, setQuery] = useState('');
  const [quantity, setQuantity] = useState('100');
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!query) return;
    setNotFound(false);
    const lowerQ = query.toLowerCase().trim();

    // Improved exact matches then partial matches
    let found = FOOD_DB.find(f => f.name.toLowerCase() === lowerQ);
    if (!found) found = FOOD_DB.find(f => f.name.toLowerCase().includes(lowerQ));

    if (!found) { setResult(null); setNotFound(true); return; }
    calculate(found);
  };

  const calculate = (foodItem) => {
    const qty = parseFloat(quantity) || 100;
    const ratio = qty / 100;
    setResult({ ...foodItem, qty, cal: (foodItem.calories * ratio).toFixed(1), pro: (foodItem.protein * ratio).toFixed(1), cbs: (foodItem.carbs * ratio).toFixed(1), ft: (foodItem.fat * ratio).toFixed(1) });
    setNotFound(false);
  };

  return (
    <div className="container page-container">
      <div className="search-section">
        <h2 className="title">Discover Nutrition</h2>
        <p className="subtitle">Search 50+ verified food items (Raw, Cooked, or Snacks).</p>
        <form className="search-form" onSubmit={handleSearch}>
          <div className="input-wrapper">
            <input type="text" placeholder="Search food (e.g. Rice, Coke)" className="input" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="qty-wrapper">
            <input type="number" placeholder="Qty" className="input qty-input" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            <button type="submit" className="btn btn-primary search-btn"><Search size={20} /></button>
          </div>
        </form>
      </div>

      <AnimatePresence mode="wait">
        {notFound && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="not-found-card">
            <AlertCircle size={30} className="text-red-400" />
            <div>
              <h3>Food Not Found</h3>
              <p style={{ color: '#ffcccc' }}>We checked our local database but couldn't find this item. Try standard terms like "Rice", "Apple", "Pizza".</p>
            </div>
          </motion.div>
        )}

        {result ? (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="result-container">
            <div className="result-card">
              <div className="result-header">
                <h3>{result.name}</h3>
                <span className="qty-badge">{result.qty}g Serving</span>
              </div>
              <div className="nutrition-grid">
                <div className="nutri-item calories">
                  <span className="val">{result.cal}</span>
                  <span className="lbl">Calories</span>
                </div>
                <div className="nutri-item">
                  <span className="val">{result.pro}g</span>
                  <span className="lbl">Protein</span>
                </div>
                <div className="nutri-item">
                  <span className="val">{result.cbs}g</span>
                  <span className="lbl">Carbs</span>
                </div>
                <div className="nutri-item">
                  <span className="val">{result.ft}g</span>
                  <span className="lbl">Fats</span>
                </div>
              </div>
              <div className="impact-box">
                <Info size={18} className="icon" /> {result.desc}
              </div>
              <button className="btn btn-outline" onClick={() => { setResult(null); setQuery(''); }} style={{ marginTop: '1.5rem', width: '100%' }}>
                Analyze Another
              </button>
            </div>
          </motion.div>
        ) : !notFound && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="suggestions">
            <h3>Popular Verified Items</h3>
            <div className="food-grid">
              {FOOD_DB.slice(0, 8).map((food) => (
                <motion.div key={food.name} className="food-card"
                  onClick={() => { setQuery(food.name); calculate(food); }}
                  whileHover={{ y: -5, borderColor: '#10b981' }}>
                  <h4>{food.name}</h4>
                  <div className="food-meta">
                    <span>{food.calories} kcal</span>
                    <span>100g</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .page-container { padding-top: 3rem; max-width: 800px; margin: 0 auto; }
        .search-section { text-align: center; margin-bottom: 4rem; }
        
        /* STRICT BRIGHTNESS: Force White and Neon Green */
        .title { 
            font-size: 3.5rem; 
            margin-bottom: 1rem; 
            color: #000000 !important; 
            text-shadow: 0 0 20px rgba(16, 185, 129, 0.4);
        }
        .subtitle { 
            color: #ffffff !important; /* Force White */
            font-size: 1.2rem; 
            margin-bottom: 2rem; 
            opacity: 0.9;
        }

        .search-form { display: flex; gap: 1rem; max-width: 600px; margin: 0 auto; flex-wrap: wrap; }
        .input-wrapper { flex: 1; min-width: 200px; }
        .qty-wrapper { display: flex; gap: 0.5rem; }
        .qty-input { width: 100px; }

        .suggestions h3 { 
            margin-bottom: 1.5rem; 
            color: #10b981 !important; /* Bright Green */
            text-transform: uppercase; 
            letter-spacing: 2px; 
            font-weight: 800;
        }
        .food-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 1.5rem; }
        .food-card { 
            background: #111111; 
            border: 1px solid #444; 
            padding: 1.5rem; 
            border-radius: 16px; 
            cursor: pointer; 
            transition: all 0.3s; 
        }
        .food-card:hover { 
            background: #000; 
            border-color: #10b981; 
            box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
        }
        .food-card h4 { 
            font-size: 1.2rem; 
            margin-bottom: 0.5rem; 
            color: #ffffff !important; /* Bright White */
        }
        .food-meta { 
            display: flex; 
            justify-content: space-between; 
            font-size: 0.9rem; 
            color: #6ee7b7 !important; /* Bright Light Green */
            font-weight: 600;
        }

        .not-found-card { background: rgba(239, 68, 68, 0.1); border: 1px solid #7f1d1d; padding: 1.5rem; border-radius: 12px; display: flex; gap: 1rem; max-width: 500px; margin: 0 auto; text-align: left; }

        .result-card { 
            width: 100%; 
            max-width: 500px; 
            background: #000000; 
            border: 2px solid #333; 
            border-radius: 24px; 
            padding: 2.5rem; 
            box-shadow: 0 0 40px rgba(16, 185, 129, 0.15); 
        }
        .result-header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            margin-bottom: 2rem; 
            border-bottom: 1px solid #333; 
            padding-bottom: 1rem; 
        }
        .result-header h3 { color: #ffffff !important; font-size: 2rem; }
        
        .qty-badge { 
            background: #111; 
            padding: 0.5rem 1rem; 
            border-radius: 20px; 
            font-size: 1rem; 
            color: #ffffff !important; /* White text */
            border: 1px solid #10b981; /* Green Border */
            font-weight: 600;
        }

        .nutrition-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 2rem; }
        .nutri-item { 
            background: #111; 
            padding: 1rem; 
            border-radius: 16px; 
            text-align: center; 
            display: flex; 
            flex-direction: column; 
            border: 1px solid #333;
        }
        .nutri-item.calories { 
            grid-column: span 2; 
            background: rgba(16, 185, 129, 0.15); 
            border: 1px solid #10b981; 
        }
        .nutri-item .val { 
            font-size: 1.8rem; 
            font-weight: 700; 
            color: #ffffff !important; /* Bright White */
        }
        .nutri-item.calories .val { 
            font-size: 2.5rem; 
            color: #6ee7b7 !important; /* Bright Green for Cals */
            text-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
        }
        .nutri-item .lbl { 
            font-size: 0.9rem; 
            color: #dddddd !important; /* High Contrast Gray */
            text-transform: uppercase; 
            font-weight: 600;
            margin-top: 5px;
        }

        .impact-box { 
            display: flex; 
            align-items: flex-start; 
            gap: 1rem; 
            background: rgba(139, 92, 246, 0.15); 
            border: 1px solid #8b5cf6; 
            padding: 1.2rem; 
            border-radius: 12px; 
            font-size: 1rem; 
            line-height: 1.5; 
            color: #ffffff !important; /* Bright White */
        }
      `}</style>
    </div>
  );
};

export default NutritionInfo;
