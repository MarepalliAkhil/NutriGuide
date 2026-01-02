import React, { useState } from 'react';
import { Calculator, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const BMICalculator = () => {
    const [input, setInput] = useState({
        age: '',
        gender: 'Male',
        height: '', // cm
        weight: '', // kg
    });

    const [result, setResult] = useState(null);

    const calculateBMI = () => {
        if (!input.height || !input.weight) {
            alert('Please enter Height and Weight');
            return;
        }

        const hM = parseFloat(input.height) / 100;
        const w = parseFloat(input.weight);
        const bmi = (w / (hM * hM)).toFixed(2);

        let status = '';
        let color = '';

        if (bmi < 18.5) { status = 'Underweight'; color = 'text-blue-400'; }
        else if (bmi < 24.9) { status = 'Normal Weight'; color = 'text-green-400'; }
        else if (bmi < 29.9) { status = 'Overweight'; color = 'text-yellow-400'; }
        else { status = 'Obese'; color = 'text-red-400'; }

        setResult({
            bmi,
            status,
            color,
            formula: `Weight (kg) / [Height (m)]²`,
            step1: `${w} / (${hM} * ${hM})`,
            step2: `${w} / ${(hM * hM).toFixed(4)}`
        });
    };

    const reset = () => {
        setInput({ age: '', gender: 'Male', height: '', weight: '' });
        setResult(null);
    };

    return (
        <div className="container mx-auto py-10 px-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl mx-auto glass-panel p-8 rounded-2xl border border-gray-800 bg-black/50"
            >
                <div className="flex items-center gap-3 mb-8 justify-center">
                    <Calculator className="text-primary w-10 h-10" />
                    <h1 className="text-3xl font-bold text-white">BMI Calculator</h1>
                </div>

                <div className="flex flex-col gap-6 mb-8">
                    <div className="form-group">
                        <label className="block text-gray-400 mb-2 text-sm font-medium">Age (Years)</label>
                        <input
                            type="number"
                            min="0"
                            className="input-field w-full h-12 bg-white/5 border border-gray-700 rounded-lg p-3 text-white focus:border-primary outline-none transition-colors"
                            placeholder="e.g. 25"
                            value={input.age}
                            onChange={(e) => setInput({ ...input, age: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="block text-gray-400 mb-2 text-sm font-medium">Gender</label>
                        <select
                            className="input-field w-full h-12 bg-white/5 border border-gray-700 rounded-lg p-3 text-white focus:border-primary outline-none transition-colors appearance-none"
                            value={input.gender}
                            onChange={(e) => setInput({ ...input, gender: e.target.value })}
                        >
                            <option value="Male" className="bg-black text-white">Male</option>
                            <option value="Female" className="bg-black text-white">Female</option>
                            <option value="Other" className="bg-black text-white">Other</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="block text-gray-400 mb-2 text-sm font-medium">Height (cm)</label>
                        <input
                            type="number"
                            min="0"
                            className="input-field w-full h-12 bg-white/5 border border-gray-700 rounded-lg p-3 text-white focus:border-primary outline-none transition-colors"
                            placeholder="e.g. 175"
                            value={input.height}
                            onChange={(e) => setInput({ ...input, height: e.target.value })}
                        />
                    </div>
                    <div className="form-group">
                        <label className="block text-gray-400 mb-2 text-sm font-medium">Weight (kg)</label>
                        <input
                            type="number"
                            min="0"
                            className="input-field w-full h-12 bg-white/5 border border-gray-700 rounded-lg p-3 text-white focus:border-primary outline-none transition-colors"
                            placeholder="e.g. 70"
                            value={input.weight}
                            onChange={(e) => setInput({ ...input, weight: e.target.value })}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <button
                        onClick={calculateBMI}
                        className="btn-primary h-12 rounded-xl font-bold text-lg hover:opacity-90 transition-all shadow-lg shadow-emerald-900/20 flex justify-center items-center gap-2"
                    >
                        <Calculator size={20} /> Calculate
                    </button>
                    <button
                        onClick={reset}
                        className="btn-outline h-12 rounded-xl font-bold text-lg border-2 border-gray-700 hover:bg-white/10 transition-all flex justify-center items-center gap-2 text-gray-300"
                    >
                        <RefreshCw size={20} /> Reset
                    </button>
                </div>

                {result && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 rounded-xl p-6 border border-gray-700"
                    >
                        <div className="text-center mb-6">
                            <span className="block text-gray-400 text-sm mb-1">Your BMI is</span>
                            <span className="text-5xl font-bold text-white">{result.bmi}</span>
                            <span className={`block mt-2 text-xl font-bold ${result.color}`}>
                                {result.status}
                            </span>
                        </div>

                        <div className="space-y-2 text-sm text-gray-300">
                            <div className="flex justify-between border-b border-gray-800 pb-2">
                                <span>Formula used:</span>
                                <span className="font-mono">{result.formula}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-800 pb-2">
                                <span>Step 1:</span>
                                <span className="font-mono">{result.step1}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Step 2:</span>
                                <span className="font-mono">{result.step2}</span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
};

export default BMICalculator;
