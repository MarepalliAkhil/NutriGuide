import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Profile from './pages/Profile';
import NutritionPlan from './pages/NutritionPlan';
import NutritionInfo from './pages/NutritionInfo';
import BMICalculator from './pages/BMICalculator';

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="profile" element={<Profile />} />
            <Route path="plan" element={<NutritionPlan />} />
            <Route path="info" element={<NutritionInfo />} />
            <Route path="bmi" element={<BMICalculator />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
