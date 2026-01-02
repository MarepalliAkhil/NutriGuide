import React, { useState, useEffect } from 'react';
import { Check, ChevronRight, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import { FOOD_DB } from '../data/foodData';

const NutritionPlan = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: '',
    preference: '',
    height: '',
    weight: '',
    goal: '',
    sex: 'Male', // Default for calculation
    // Disease Restrictions
    hasDisease: 'No',
    diseaseName: '',
    avoid: ''
  });
  const [plan, setPlan] = useState(null);
  const [targets, setTargets] = useState(null);

  const handleNext = () => {
    // Validation for Disease Step (Step 4 now, Goal is Step 5)
    if (step === 4 && formData.hasDisease === 'Yes' && !formData.diseaseName) {
      alert("Please specify the disease name.");
      return;
    }
    if (step < 5) setStep(step + 1);
    else generatePlan();
  };

  const calculateTargets = () => {
    // Mifflin-St Jeor Equation
    let bmr = 10 * formData.weight + 6.25 * formData.height - 5 * 25; // using 25 as approx age if range
    if (formData.sex === 'Male') bmr += 5;
    else bmr -= 161;

    // Activity factor (Sedentary default 1.2)
    let tdee = bmr * 1.2;

    // Goal Adjustment
    if (formData.goal === 'Weight Management') tdee -= 300; // Deficit
    else if (formData.goal === 'Healthy Lifestyle') tdee = tdee; // Maintenance

    return {
      energy: Math.round(tdee),
      protein: Math.round((tdee * 0.2) / 4), // 20%
      carbs: Math.round((tdee * 0.5) / 4),   // 50%
      fat: Math.round((tdee * 0.3) / 9),     // 30%
      sugar: 30 // Max limit
    };
  };

  const generatePlan = () => {
    // Validation checks
    if (!formData.height || !formData.weight) {
      alert("Height and Weight are required.");
      return;
    }

    const calculatedTargets = calculateTargets();
    setTargets(calculatedTargets);

    const avoidList = formData.avoid.toLowerCase().split(',').map(s => s.trim()).filter(s => s);

    // Filter DB
    const safeFoods = FOOD_DB.filter(item => {
      const itemName = item.name.toLowerCase();
      const isRestricted = avoidList.some(avoidItem => itemName.includes(avoidItem));

      // Preference Filter
      let matchesPref = true;
      const vegKeywords = ['chicken', 'egg', 'fish', 'meat', 'beef', 'tuna', 'turkey', 'sausage', 'salmon', 'steak'];
      if (formData.preference === 'Veg') {
        if (vegKeywords.some(k => itemName.includes(k))) matchesPref = false;
      }

      return !isRestricted && matchesPref;
    });

    if (safeFoods.length < 5) {
      alert("Too many restrictions! Cannot generate a varied plan.");
      return;
    }

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

    const generated = days.map(day => {
      const dayMeals = {};

      // Separate pools for meal types
      const breakfastItems = safeFoods.filter(f => f.type === 'breakfast');
      const mainItems = safeFoods.filter(f => f.type === 'main');

      const getTypeItems = (type) => {
        if (type.toLowerCase() === 'breakfast') return breakfastItems.length > 0 ? breakfastItems : safeFoods;
        return mainItems.length > 0 ? mainItems : safeFoods;
      };

      mealTypes.forEach(type => {
        const pool = getTypeItems(type);
        const randomItem = pool[Math.floor(Math.random() * pool.length)];

        // Create a "Meal" object with macros
        dayMeals[type.toLowerCase()] = {
          name: randomItem.name,
          calories: randomItem.calories,
          protein: randomItem.protein,
          carbs: randomItem.carbs,
          fat: randomItem.fat,
          sugar: randomItem.carbs * 0.05 // Est sugar low for cooked meals
        };
      });
      return { day, ...dayMeals };
    });

    setPlan(generated);

    // Persistence for Report Generator
    localStorage.setItem('nutriguide_report_data', JSON.stringify({
      patient: {
        name: 'User',
        age: formData.age,
        sex: formData.sex,
        height: formData.height,
        weight: formData.weight
      },
      diseaseInfo: {
        condition: formData.diseaseName,
        avoid: formData.avoid,
        recommended: 'Whole foods, Balanced diet'
      },
      prescription: {
        energy: calculatedTargets.energy,
        protein: calculatedTargets.protein,
        carbs: calculatedTargets.carbs,
        fat: calculatedTargets.fat,
        fibre: 30
      }
    }));
  };

  const downloadPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      let yPos = 20;

      // --- Helper: Dark Mode Background for every page ---
      const setDarkBackground = () => {
        doc.setFillColor(18, 18, 18); // Dark Grey/Black
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
      };

      // --- Helper: Check Page Break ---
      const checkPage = (heightNeeded) => {
        if (yPos + heightNeeded > 280) {
          doc.addPage();
          setDarkBackground();
          yPos = 20;
        }
      };

      // Initialize First Page
      setDarkBackground();

      // --- Title Section ---
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(16, 185, 129); // Emerald Green
      doc.text("Dietary Project Report", pageWidth / 2, yPos, { align: "center" });
      yPos += 15;

      // --- 1. Patient Profile ---
      doc.setFontSize(16);
      doc.text("1. Patient Profile", 14, yPos);
      yPos += 10;

      // Calculate BMI
      const hM = parseFloat(formData.height) / 100;
      const bmi = (parseFloat(formData.weight) / (hM * hM)).toFixed(2);
      let bmiStatus = bmi < 18.5 ? 'Underweight' : bmi < 24.9 ? 'Normal' : bmi < 29.9 ? 'Overweight' : 'Obese';

      const profileData = [
        ['Name', 'User', 'Age', formData.age],
        ['Sex', formData.sex, 'Height', `${formData.height} cm`],
        ['Weight', `${formData.weight} kg`, 'BMI', `${bmi} (${bmiStatus})`],
        ['Goal', formData.goal, 'Preference', formData.preference]
      ];

      autoTable(doc, {
        startY: yPos,
        head: [['Parameter', 'Value', 'Parameter', 'Value']],
        body: profileData,
        theme: 'grid',
        headStyles: { fillColor: [16, 185, 129], textColor: 255 },
        bodyStyles: { fillColor: [30, 30, 30], textColor: 255, lineColor: [80, 80, 80] },
        styles: { lineColor: [80, 80, 80], lineWidth: 0.1 },
      });
      yPos = doc.lastAutoTable.finalY + 15;

      // --- 2. Disease Specifics ---
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(16);
      doc.text("2. Disease Specifics & Avoidances", 14, yPos);
      yPos += 10;

      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255); // White Text
      doc.text(`Condition / Disease: ${formData.hasDisease === 'Yes' ? formData.diseaseName : 'None'}`, 14, yPos);
      yPos += 8;

      const avoidText = formData.hasDisease === 'Yes' ? formData.avoid : 'None';
      doc.text(`Foods to Avoid: ${avoidText}`, 14, yPos);
      yPos += 15;

      // --- 3. Dietary Prescription (Targets) ---
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(16);
      doc.text("3. Dietary Prescription (Daily Targets)", 14, yPos);
      yPos += 10;

      const targetData = [
        ['Energy', `${targets.energy} kcal`],
        ['Protein', `${targets.protein} g`],
        ['Carbs', `${targets.carbs} g`],
        ['Fat', `${targets.fat} g`],
        ['Fibre', '30 g']
      ];

      autoTable(doc, {
        startY: yPos,
        head: [['Nutrient', 'Target Requirement']],
        body: targetData,
        theme: 'striped',
        headStyles: { fillColor: [44, 44, 44], textColor: 255 },
        bodyStyles: { fillColor: [30, 30, 30], textColor: 255, lineColor: [80, 80, 80] },
        alternateRowStyles: { fillColor: [40, 40, 40] },
      });
      yPos = doc.lastAutoTable.finalY + 15;

      checkPage(60);

      // --- 4. Weekly Meal Plan ---
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(16);
      doc.text("4. Weekly Meal Plan & Macros", 14, yPos);
      yPos += 10;

      // Flatten logic for table
      const tableRows = [];
      plan.forEach(day => {
        // Day Header Row
        tableRows.push([{ content: day.day.toUpperCase(), colSpan: 6, styles: { fillColor: [16, 185, 129], textColor: 0, fontStyle: 'bold', halign: 'center' } }]);

        ['breakfast', 'lunch', 'dinner'].forEach(mealType => {
          const meal = day[mealType];
          tableRows.push([
            mealType.charAt(0).toUpperCase() + mealType.slice(1),
            meal.name,
            `${meal.calories}`,
            `${meal.protein}`,
            `${meal.fat}`,
            `${meal.sugar.toFixed(1)}` // Showing Sugar instead of Carbs based on User Request "Cols: Food, Cal, Prot, Fat, Sugars"
          ]);
        });
      });

      autoTable(doc, {
        startY: yPos,
        head: [['Meal', 'Food Item', 'Cals', 'Prot (g)', 'Fat (g)', 'Sugars (g)']],
        body: tableRows,
        theme: 'grid',
        headStyles: { fillColor: [30, 30, 30], textColor: [16, 185, 129], lineWidth: 0.1, lineColor: [80, 80, 80] },
        bodyStyles: { fillColor: [18, 18, 18], textColor: 255, lineColor: [80, 80, 80], lineWidth: 0.1 },
        styles: { overflow: 'linebreak', cellWidth: 'wrap' },
        columnStyles: { 1: { cellWidth: 60 } } // Food Item width
      });
      yPos = doc.lastAutoTable.finalY + 15;

      checkPage(60);

      // --- 5. Weekly Totals & Validation ---
      doc.setTextColor(16, 185, 129);
      doc.setFontSize(16);
      doc.text("5. Nutrition Summary & Validation", 14, yPos);
      yPos += 10;

      // Calculate Totals
      let totalCal = 0, totalProt = 0, totalFat = 0, totalSugar = 0;
      const daysCount = plan.length;

      plan.forEach(day => {
        ['breakfast', 'lunch', 'dinner'].forEach(m => {
          totalCal += day[m].calories;
          totalProt += day[m].protein;
          totalFat += day[m].fat;
          totalSugar += day[m].sugar;
        });
      });

      const avgCal = (totalCal / daysCount).toFixed(0);
      const avgProt = (totalProt / daysCount).toFixed(1);
      const avgFat = (totalFat / daysCount).toFixed(1);
      const avgSugar = (totalSugar / daysCount).toFixed(1);

      const summaryData = [
        ['PARAMETER', 'WEEKLY TOTAL', 'DAILY AVERAGE', 'TARGET', 'STATUS'],
        ['Calories', totalCal.toFixed(0), avgCal, targets.energy, Math.abs(avgCal - targets.energy) < 200 ? 'Meets' : 'Differs'],
        ['Protein', totalProt.toFixed(1), avgProt, targets.protein, 'Check'],
        ['Fats', totalFat.toFixed(1), avgFat, targets.fat, 'Check'],
        ['Sugars', totalSugar.toFixed(1), avgSugar, '< 30', avgSugar < 50 ? 'Good' : 'High']
      ];

      autoTable(doc, {
        startY: yPos,
        head: [['', '', '', '', '']], // Empty head, using first row as headers to control style
        body: summaryData,
        theme: 'grid',
        styles: { fillColor: [30, 30, 30], textColor: 255, lineColor: [80, 80, 80], lineWidth: 0.1 },
        firstRowStyles: { fillColor: [16, 185, 129], textColor: 0, fontStyle: 'bold' }
      });

      // Save
      doc.save("NutriGuide_Professional_Plan.pdf");

    } catch (error) {
      console.error("PDF Download failed:", error);
      alert("Failed to generate PDF. Check console.");
    }
  };

  const renderStep = () => {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="step-content">
        {step === 1 && (
          <>
            <h3>Step 1: Your Age Group</h3>
            <div className="options-grid">
              {['18-25', '26-40', '41-60', '60+'].map(opt => (
                <button key={opt} className={`option-btn ${formData.age === opt ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, age: opt })}>
                  {opt} {formData.age === opt && <Check size={16} />}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h3>Step 2: Food Preference</h3>
            <div className="options-grid">
              {['Veg', 'Non-veg'].map(opt => (
                <button key={opt} className={`option-btn ${formData.preference === opt ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, preference: opt })}>
                  {opt} {formData.preference === opt && <Check size={16} />}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <h3>Step 3: Body Details</h3>
            <div className="flex flex-col gap-4">
              <div className="input-group flex gap-4">
                <input type="number" placeholder="Height (cm)" className="input flex-1"
                  value={formData.height} onChange={e => setFormData({ ...formData, height: e.target.value })} />
                <input type="number" placeholder="Weight (kg)" className="input flex-1"
                  value={formData.weight} onChange={e => setFormData({ ...formData, weight: e.target.value })} />
              </div>
              <div className="input-group">
                <label className="block text-gray-400 mb-2 text-sm">Sex / Gender</label>
                <div className="options-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  {['Male', 'Female'].map(s => (
                    <button key={s} className={`option-btn ${formData.sex === s ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, sex: s })}>
                      {s} {formData.sex === s && <Check size={16} />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h3>Step 4: Medical / Disease Info</h3>
            <div className="flex flex-col gap-6">
              <div>
                <label className="block text-gray-400 mb-3">Do you have any disease? (e.g. Skin, Diabetes)</label>
                <div className="options-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  {['Yes', 'No'].map(opt => (
                    <button key={opt} className={`option-btn ${formData.hasDisease === opt ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, hasDisease: opt })}>
                      {opt} {formData.hasDisease === opt && <Check size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              {formData.hasDisease === 'Yes' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex flex-col gap-4">
                  <input
                    type="text"
                    placeholder="Disease Name (Required)"
                    className="input w-full"
                    value={formData.diseaseName}
                    onChange={e => setFormData({ ...formData, diseaseName: e.target.value })}
                  />
                  <div className="bg-red-900/10 p-4 border border-red-900/30 rounded-lg">
                    <label className="block text-red-400 mb-2 text-sm flex items-center gap-2">
                      <AlertCircle size={14} /> Foods to be AVOIDED (Strict Exclusions)
                    </label>
                    <textarea
                      placeholder="Enter foods separated by comma... (e.g. Sugar, Milk, Peanuts)"
                      className="input w-full h-24"
                      value={formData.avoid}
                      onChange={e => setFormData({ ...formData, avoid: e.target.value })}
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <h3>Step 5: Your Goal</h3>
            <div className="options-grid">
              {['Balanced Diet', 'Healthy Lifestyle', 'Weight Management'].map(opt => (
                <button key={opt} className={`option-btn ${formData.goal === opt ? 'selected' : ''}`}
                  onClick={() => setFormData({ ...formData, goal: opt })}>
                  {opt} {formData.goal === opt && <Check size={16} />}
                </button>
              ))}
            </div>
          </>
        )}
      </motion.div>
    );
  };

  return (
    <div className="container page-container">
      <AnimatePresence mode="wait">
        {!plan ? (
          <motion.div key="wizard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="wizard-card card">
            <div className="wizard-header">
              <h2>Create Your Custom Plan</h2>
              <div className="progress-bar"><div className="progress" style={{ width: `${(step / 5) * 100}%` }}></div></div>
            </div>
            {renderStep()}
            <button className="btn btn-primary next-btn" onClick={handleNext}>
              {step === 5 ? 'Generate Plan' : 'Next'} <ChevronRight size={18} />
            </button>
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="plan-result">
            <div className="result-header">
              <h2>Your Personalized Weekly Plan</h2>
              <div className="badge-group mb-6">
                <span className="badge">{formData.goal}</span>
                <span className="badge">{formData.preference}</span>
                <span className="badge bg-emerald-900/50">{Math.round(targets?.energy)} kcal/day</span>
              </div>
              <div className="actions-bar flex justify-center gap-4">
                <button className="btn btn-primary glow-effect flex items-center gap-2" onClick={downloadPDF}><Download size={18} /> Download Professional Report</button>
                <button className="btn btn-outline flex items-center gap-2" onClick={() => setPlan(null)}><RefreshCw size={18} /> Regenerate</button>
              </div>
            </div>

            <div className="plan-grid mb-12">
              {plan.map((row) => (
                <motion.div key={row.day} className="day-card card">
                  <div className="day-header flex justify-between items-center">
                    <span>{row.day}</span>
                    <span className="text-sm font-normal text-gray-400">
                      {Math.round(row.breakfast.calories + row.lunch.calories + row.dinner.calories)} kcal
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm mt-2">
                      <thead>
                        <tr className="text-white border-b border-gray-800">
                          <th className="pb-2 text-white">Meal</th>
                          <th className="pb-2 text-white">Food</th>
                          <th className="pb-2 text-right text-white">Cal</th>
                          <th className="pb-2 text-right text-white">P</th>
                          <th className="pb-2 text-right text-white">F</th>
                          <th className="pb-2 text-right text-white">S</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/50">
                        {['breakfast', 'lunch', 'dinner'].map(type => (
                          <tr key={type} className="text-white">
                            <td className="py-2 capitalize font-bold text-white">{type}</td>
                            <td className="py-2 text-white">{row[type].name}</td>
                            <td className="py-2 text-right text-white">{row[type].calories}</td>
                            <td className="py-2 text-right text-white">{row[type].protein}</td>
                            <td className="py-2 text-right text-white">{row[type].fat}</td>
                            <td className="py-2 text-right text-white">{row[type].sugar.toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Weekly Summary */}
            <div className="bg-black/40 border border-gray-800 rounded-2xl p-8 max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Weekly Nutrition Summary</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-emerald-400">
                    <tr>
                      <th className="p-4">Nutrient</th>
                      <th className="p-4">Weekly Total (7 Days)</th>
                      <th className="p-4">Daily Average</th>
                      <th className="p-4">Target (Daily)</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="text-white divide-y divide-gray-800">
                    {[
                      { label: 'Energy (kcal)', key: 'calories', target: targets?.energy },
                      { label: 'Protein (g)', key: 'protein', target: targets?.protein },
                      { label: 'Fats (g)', key: 'fat', target: targets?.fat },
                      { label: 'Sugars (g)', key: 'sugar', target: '< 30' }
                    ].map(item => {
                      let total = 0;
                      plan.forEach(d => {
                        total += d.breakfast[item.key] + d.lunch[item.key] + d.dinner[item.key];
                      });
                      const avg = total / 7;
                      return (
                        <tr key={item.label}>
                          <td className="p-4 font-bold text-white">{item.label}</td>
                          <td className="p-4 text-white">{total.toFixed(0)}</td>
                          <td className="p-4 text-white font-bold">{avg.toFixed(1)}</td>
                          <td className="p-4 text-emerald-400 font-bold">{item.target}</td>
                          <td className="p-4 text-white">
                            {item.label === 'Sugars (g)' ? (avg < 50 ? 'Good' : 'High') :
                              (Math.abs(avg - item.target) < item.target * 0.2 ? 'On Track' : 'Needs Adjustment')}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .page-container { padding-top: 2rem; max-width: 1200px; margin: 0 auto; padding-bottom: 4rem; }
        .wizard-card { max-width: 600px; margin: 4rem auto; text-align: center; padding: 3rem; background: #111; border: 1px solid #333; }
        .wizard-header h2 { margin-bottom: 2rem; color: #fff; }
        .progress-bar { height: 6px; background: #333; border-radius: 4px; margin-bottom: 3rem; }
        .progress { height: 100%; background: var(--primary); transition: width 0.4s; }
        
        .step-content h3 { margin-bottom: 2rem; color: #ffffff; font-size: 1.5rem; }
        
        .options-grid { display: grid; gap: 1rem; margin-bottom: 1rem; }
        .option-btn {
          padding: 1.2rem;
          border: 1px solid #444;
          background: #222;
          color: #ffffff;
          display: flex; justify-content: space-between; align-items: center;
          font-size: 1.1rem;
        }
        .option-btn:hover { border-color: var(--primary); background: #333; }
        .option-btn.selected { border-color: var(--primary); background: rgba(16, 185, 129, 0.2); color: white; }
        
        .input { width: 100%; background: #222; border: 1px solid #444; color: white; padding: 1rem; border-radius: 8px; outline: none; }
        .input:focus { border-color: var(--primary); }

        .next-btn { margin-top: 3rem; width: 100%; font-size: 1.2rem; padding: 1rem; }

        /* Result Styles */
        .result-header { text-align: center; margin-bottom: 2rem; }
        .result-header h2 { color: #10b981; font-size: 2.2rem; margin-bottom: 1rem; }
        .badge { background: #111; color: #ffffff !important; padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid #10b981; margin: 0 0.5rem; }
        
        .plan-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 1.5rem; }
        .day-card { padding: 1.5rem; background: #1a1a1a; border: 1px solid #444; overflow: hidden; }
        .day-card:hover { border-color: var(--primary); box-shadow: 0 0 15px rgba(16, 185, 129, 0.1); }
        .day-header { font-size: 1.2rem; font-weight: 800; color: #6ee7b7 !important; margin-bottom: 1rem; border-bottom: 1px solid #444; padding-bottom: 0.5rem; }
      `}</style>
    </div>
  );
};

export default NutritionPlan;
