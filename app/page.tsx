'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

interface FoodItem {
  id: number;
  repas: string;
  nom: string;
  quantite: string;
  kcal: number;
  prot: number;
  glu: number;
  lip: number;
  jour: 'LES DEUX' | 'ON';
}

interface WorkoutData {
  date: string;
  calories: number;
  protein: number;
  workout: boolean;
  cardio: boolean;
  weight?: number;
}

const defaultFoods: FoodItem[] = [
  { id: 1, repas: 'Meal 1', nom: 'Farine d\'avoine', quantite: '50 g', kcal: 190, prot: 7, glu: 30, lip: 3, jour: 'LES DEUX' },
  { id: 2, repas: 'Meal 1', nom: 'Œufs entiers', quantite: '2', kcal: 140, prot: 12, glu: 1, lip: 10, jour: 'LES DEUX' },
  { id: 3, repas: 'Meal 1', nom: 'Blancs d\'œufs', quantite: '100 g', kcal: 52, prot: 11, glu: 1, lip: 0, jour: 'LES DEUX' },
  { id: 4, repas: 'Meal 1', nom: 'Fruits rouges', quantite: '100 g', kcal: 50, prot: 1, glu: 12, lip: 0, jour: 'LES DEUX' },
  { id: 5, repas: 'Meal 1', nom: 'Beurre d\'amande', quantite: '20 g', kcal: 120, prot: 4, glu: 3, lip: 11, jour: 'LES DEUX' },
  { id: 6, repas: 'Entraînement', nom: 'Whey Protein', quantite: '1 dose', kcal: 120, prot: 25, glu: 2, lip: 1, jour: 'ON' },
  { id: 7, repas: 'Entraînement', nom: 'Crème de riz', quantite: '50 g', kcal: 180, prot: 3, glu: 40, lip: 0, jour: 'ON' },
  { id: 8, repas: 'Meal 2', nom: 'Poulet / Poisson', quantite: '150 g', kcal: 250, prot: 45, glu: 0, lip: 5, jour: 'LES DEUX' },
  { id: 9, repas: 'Meal 2', nom: 'Riz / Patate douce', quantite: '100 g', kcal: 130, prot: 3, glu: 28, lip: 0, jour: 'ON' },
  { id: 10, repas: 'Meal 2', nom: 'Légumes verts', quantite: '200 g', kcal: 70, prot: 4, glu: 12, lip: 0, jour: 'LES DEUX' },
  { id: 11, repas: 'Meal 2', nom: 'Huile d\'olive', quantite: '1 CàS', kcal: 120, prot: 0, glu: 0, lip: 14, jour: 'LES DEUX' },
  { id: 12, repas: 'Collation', nom: 'Skyr', quantite: '150 g', kcal: 100, prot: 15, glu: 6, lip: 0, jour: 'LES DEUX' },
  { id: 13, repas: 'Collation', nom: 'Ananas', quantite: '150 g', kcal: 75, prot: 1, glu: 19, lip: 0, jour: 'LES DEUX' },
];

const mealColors: Record<string, string> = {
  'Meal 1': 'from-blue-500 to-blue-600',
  'Entraînement': 'from-purple-500 to-purple-600',
  'Meal 2': 'from-orange-500 to-orange-600',
  'Collation': 'from-green-500 to-green-600',
};

const mealBadges: Record<string, string> = {
  'Meal 1': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Entraînement': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Meal 2': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Collation': 'bg-green-500/20 text-green-400 border-green-500/30',
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<'tracker' | 'dashboard' | 'setup'>('tracker');
  const [isTrainingDay, setIsTrainingDay] = useState(true);
  const [checkedItems, setCheckedItems] = useState<number[]>([]);
  const [totals, setTotals] = useState({ kcal: 0, prot: 0, glu: 0, lip: 0 });
  const [workoutData, setWorkoutData] = useState<{
    workout: boolean;
    cardio: boolean;
    duration: string;
    notes: string;
  }>({ workout: false, cardio: false, duration: '', notes: '' });
  const [weeklyData, setWeeklyData] = useState([
    { day: 'Lun', calories: 2100, protein: 165, workout: true, cardio: false },
    { day: 'Mar', calories: 2300, protein: 175, workout: true, cardio: true },
    { day: 'Mer', calories: 1900, protein: 150, workout: false, cardio: true },
    { day: 'Jeu', calories: 2400, protein: 180, workout: true, cardio: false },
    { day: 'Ven', calories: 2200, protein: 170, workout: true, cardio: true },
    { day: 'Sam', calories: 1800, protein: 140, workout: false, cardio: false },
    { day: 'Dim', calories: 2000, protein: 155, workout: false, cardio: true },
  ]);

  // Load from localStorage
  useEffect(() => {
    const savedChecked = localStorage.getItem('diet-tracker-checked');
    const savedDay = localStorage.getItem('diet-tracker-day');
    const savedWorkout = localStorage.getItem('diet-tracker-workout');
    if (savedChecked) setCheckedItems(JSON.parse(savedChecked));
    if (savedDay) setIsTrainingDay(savedDay === 'ON');
    if (savedWorkout) setWorkoutData(JSON.parse(savedWorkout));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('diet-tracker-checked', JSON.stringify(checkedItems));
    localStorage.setItem('diet-tracker-day', isTrainingDay ? 'ON' : 'OFF');
    localStorage.setItem('diet-tracker-workout', JSON.stringify(workoutData));
    
    const newTotals = { kcal: 0, prot: 0, glu: 0, lip: 0 };
    checkedItems.forEach(id => {
      const item = defaultFoods.find(f => f.id === id);
      if (item) {
        newTotals.kcal += item.kcal;
        newTotals.prot += item.prot;
        newTotals.glu += item.glu;
        newTotals.lip += item.lip;
      }
    });
    setTotals(newTotals);
  }, [checkedItems, isTrainingDay, workoutData]);

  const toggleItem = (id: number) => {
    setCheckedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const resetDay = () => {
    if (confirm('Reset tout pour aujourd\'hui ?')) {
      setCheckedItems([]);
      setWorkoutData({ workout: false, cardio: false, duration: '', notes: '' });
    }
  };

  const availableFoods = defaultFoods.filter(item => 
    item.jour === 'LES DEUX' || (isTrainingDay && item.jour === 'ON')
  );

  const checkedFood = availableFoods.filter(item => checkedItems.includes(item.id));
  const uncheckedFood = availableFoods.filter(item => !checkedItems.includes(item.id));

  const groupByMeal = (items: FoodItem[]) => {
    return items.reduce((acc, item) => {
      if (!acc[item.repas]) acc[item.repas] = [];
      acc[item.repas].push(item);
      return acc;
    }, {} as Record<string, FoodItem[]>);
  };

  const checkedByMeal = groupByMeal(checkedFood);
  const uncheckedByMeal = groupByMeal(uncheckedFood);

  const macrosProgress = [
    { name: 'Calories', value: totals.kcal, max: 2500, color: 'from-green-400 to-green-500', unit: 'kcal' },
    { name: 'Protéines', value: totals.prot, max: 180, color: 'from-blue-400 to-blue-500', unit: 'g' },
    { name: 'Glucides', value: totals.glu, max: 250, color: 'from-orange-400 to-orange-500', unit: 'g' },
    { name: 'Lipides', value: totals.lip, max: 80, color: 'from-yellow-400 to-yellow-500', unit: 'g' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Navigation */}
      <nav className="bg-gray-900/80 backdrop-blur-md border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
              🎮 Diet & Fitness AI
            </h1>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab('tracker')}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  activeTab === 'tracker' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                📊 Tracker
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  activeTab === 'dashboard' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                📈 Dashboard
              </button>
              <button
                onClick={() => setActiveTab('setup')}
                className={`px-4 py-2 rounded-lg font-semibold transition ${
                  activeTab === 'setup' ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                ⚙️ Setup
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* TRACKER TAB */}
        {activeTab === 'tracker' && (
          <div>
            {/* Header with Toggle and Macros */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold">Mode du jour</h2>
                  <p className="text-gray-400 text-sm">Choisis ton menu selon ta journée</p>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setIsTrainingDay(!isTrainingDay)}
                    className={`relative w-20 h-10 rounded-full transition-colors duration-300 ${
                      isTrainingDay ? 'bg-gradient-to-r from-orange-500 to-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
                    }`}
                  >
                    <div className={`absolute top-1 w-8 h-8 bg-white rounded-full transition-transform duration-300 shadow-lg ${
                      isTrainingDay ? 'left-11' : 'left-1'
                    }`} />
                  </button>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Mode</p>
                    <p className={`font-bold ${isTrainingDay ? 'text-orange-400' : 'text-blue-400'}`}>
                      {isTrainingDay ? '🏋️ Jour ON' : '😌 Jour OFF'}
                    </p>
                  </div>
                  <button onClick={resetDay} className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg font-semibold transition text-sm">
                    🔄 Reset
                  </button>
                </div>
              </div>

              {/* Macros Progress */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {macrosProgress.map((macro) => (
                  <div key={macro.name} className="bg-gray-900/50 rounded-xl p-4 border border-gray-700">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-400">{macro.name}</span>
                      <span className={`text-sm font-bold bg-gradient-to-r ${macro.color} bg-clip-text text-transparent`}>
                        {macro.value} {macro.unit}
                      </span>
                    </div>
                    <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
                      <div className={`h-full bg-gradient-to-r ${macro.color} transition-all duration-500`} style={{ width: `${Math.min((macro.value / macro.max) * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Workout Quick Track */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 mb-8">
              <h3 className="text-xl font-bold mb-4">💪 Séance du jour</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <label className="flex items-center space-x-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-600 transition">
                  <input type="checkbox" checked={workoutData.workout} onChange={(e) => setWorkoutData({...workoutData, workout: e.target.checked})} className="w-5 h-5 rounded" />
                  <div>
                    <p className="font-semibold">🏋️ Musculation</p>
                    <p className="text-sm text-gray-400">Séance complétée</p>
                  </div>
                </label>
                <label className="flex items-center space-x-3 p-4 bg-gray-900/50 rounded-xl border border-gray-700 cursor-pointer hover:border-gray-600 transition">
                  <input type="checkbox" checked={workoutData.cardio} onChange={(e) => setWorkoutData({...workoutData, cardio: e.target.checked})} className="w-5 h-5 rounded" />
                  <div>
                    <p className="font-semibold">🏃 Cardio</p>
                    <p className="text-sm text-gray-400">Cardio complété</p>
                  </div>
                </label>
              </div>
              <div className="mt-4">
                <input
                  type="text"
                  placeholder="Durée (ex: 45 min) + Notes..."
                  value={workoutData.duration}
                  onChange={(e) => setWorkoutData({...workoutData, duration: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Food Tracker */}
            <div className="mb-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="text-3xl">🍽️</div>
                <h2 className="text-2xl font-bold">Reste à manger</h2>
                <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 px-3 py-1 rounded-full text-sm font-semibold">
                  {uncheckedFood.length}
                </span>
              </div>

              {uncheckedFood.length === 0 ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-8 text-center">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-xl font-bold text-green-400 mb-2">Félicitations !</h3>
                  <p className="text-gray-400">Tu as mangé tous tes aliments aujourd'hui !</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(uncheckedByMeal).map(([meal, items]) => (
                    <div key={meal} className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl overflow-hidden">
                      <div className={`bg-gradient-to-r ${mealColors[meal]} px-6 py-3`}>
                        <h3 className="font-bold text-white">{meal}</h3>
                      </div>
                      <div className="p-6 space-y-3">
                        {items.map(item => (
                          <label key={item.id} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-xl border border-gray-700 hover:border-gray-600 cursor-pointer transition group">
                            <div className="flex items-center space-x-4 flex-1">
                              <input type="checkbox" checked={checkedItems.includes(item.id)} onChange={() => toggleItem(item.id)} className="w-6 h-6 rounded-lg border-2 border-gray-600 bg-gray-800 text-green-500 focus:ring-green-500 focus:ring-2 cursor-pointer" />
                              <div className="flex-1">
                                <p className="font-semibold text-white group-hover:text-gray-200 transition">{item.nom}</p>
                                <p className="text-sm text-gray-400">{item.quantite}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="text-right hidden sm:block">
                                <p className="text-xs text-gray-400">
                                  <span className="text-green-400">{item.kcal} kcal</span> • 
                                  <span className="text-blue-400 ml-1">{item.prot}g P</span> • 
                                  <span className="text-orange-400 ml-1">{item.glu}g G</span> • 
                                  <span className="text-yellow-400 ml-1">{item.lip}g L</span>
                                </p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${mealBadges[meal]}`}>{meal}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Already Eaten */}
            {checkedFood.length > 0 && (
              <div>
                <div className="flex items-center space-x-3 mb-6">
                  <div className="text-3xl">✅</div>
                  <h2 className="text-2xl font-bold">Déjà mangé</h2>
                  <span className="bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-full text-sm font-semibold">
                    {checkedFood.length}
                  </span>
                </div>
                <div className="space-y-6">
                  {Object.entries(checkedByMeal).map(([meal, items]) => (
                    <div key={meal} className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-2xl overflow-hidden opacity-75 hover:opacity-100 transition">
                      <div className={`bg-gradient-to-r ${mealColors[meal]} px-6 py-3 opacity-75`}>
                        <h3 className="font-bold text-white">{meal}</h3>
                      </div>
                      <div className="p-6 space-y-3">
                        {items.map(item => (
                          <label key={item.id} className="flex items-center justify-between p-4 bg-gray-900/30 rounded-xl border border-gray-700/50 cursor-pointer transition">
                            <div className="flex items-center space-x-4 flex-1">
                              <input type="checkbox" checked={true} onChange={() => toggleItem(item.id)} className="w-6 h-6 rounded-lg border-2 border-green-500 bg-green-500/20 text-green-500 focus:ring-green-500 focus:ring-2 cursor-pointer" />
                              <div className="flex-1">
                                <p className="font-semibold text-gray-400 line-through">{item.nom}</p>
                                <p className="text-sm text-gray-500">{item.quantite}</p>
                              </div>
                            </div>
                            <span className="text-green-400 text-xl">✓</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="text-3xl font-bold mb-6">📈 Dashboard de Suivi</h2>
            
            {/* Weekly Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">🏋️ Séances</h3>
                  <span className="text-3xl font-black text-blue-400">{weeklyData.filter(d => d.workout).length}/7</span>
                </div>
                <div className="flex space-x-1">
                  {weeklyData.map((day, i) => (
                    <div key={i} className={`flex-1 h-2 rounded-full ${day.workout ? 'bg-blue-500' : 'bg-gray-700'}`} />
                  ))}
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">🏃 Cardio</h3>
                  <span className="text-3xl font-black text-green-400">{weeklyData.filter(d => d.cardio).length}/7</span>
                </div>
                <div className="flex space-x-1">
                  {weeklyData.map((day, i) => (
                    <div key={i} className={`flex-1 h-2 rounded-full ${day.cardio ? 'bg-green-500' : 'bg-gray-700'}`} />
                  ))}
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">📊 Moyenne Calories</h3>
                  <span className="text-3xl font-black text-orange-400">{Math.round(weeklyData.reduce((a, b) => a + b.calories, 0) / 7)}</span>
                </div>
                <p className="text-sm text-gray-400">kcal / jour cette semaine</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4">🔥 Calories par jour</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} />
                    <Line type="monotone" dataKey="calories" stroke="#F97316" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-4">💪 Protéines par jour</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="day" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }} />
                    <Bar dataKey="protein" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Today's Summary */}
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4">📋 Résumé du jour</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-400 mb-2">Nutrition</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Calories</span>
                      <span className="font-bold text-green-400">{totals.kcal} / 2500 kcal</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Protéines</span>
                      <span className="font-bold text-blue-400">{totals.prot} / 180g</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Glucides</span>
                      <span className="font-bold text-orange-400">{totals.glu} / 250g</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Lipides</span>
                      <span className="font-bold text-yellow-400">{totals.lip} / 80g</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-400 mb-2">Activité</h4>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${workoutData.workout ? 'bg-blue-500' : 'bg-gray-700'}`}>
                        {workoutData.workout && <span className="text-white text-xs">✓</span>}
                      </div>
                      <span className={workoutData.workout ? 'text-white' : 'text-gray-500'}>🏋️ Musculation</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center ${workoutData.cardio ? 'bg-green-500' : 'bg-gray-700'}`}>
                        {workoutData.cardio && <span className="text-white text-xs">✓</span>}
                      </div>
                      <span className={workoutData.cardio ? 'text-white' : 'text-gray-500'}>🏃 Cardio</span>
                    </div>
                    {workoutData.duration && (
                      <p className="text-sm text-gray-400 mt-2 pl-9">{workoutData.duration}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SETUP TAB */}
        {activeTab === 'setup' && (
          <div>
            <h2 className="text-3xl font-bold mb-6">⚙️ Configuration</h2>
            
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 mb-8">
              <h3 className="text-xl font-bold mb-4">📸 Upload tes Meal Plans</h3>
              <p className="text-gray-400 mb-6">Importe tes menus ON et OFF pour analyse automatique</p>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-blue-500 transition cursor-pointer">
                  <div className="text-6xl mb-4">🏋️</div>
                  <h4 className="font-bold text-lg mb-2">Menu Jour ON</h4>
                  <p className="text-gray-400 text-sm mb-4">Jours d'entraînement</p>
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition">
                    📷 Upload Image
                  </button>
                </div>

                <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-purple-500 transition cursor-pointer">
                  <div className="text-6xl mb-4">😌</div>
                  <h4 className="font-bold text-lg mb-2">Menu Jour OFF</h4>
                  <p className="text-gray-400 text-sm mb-4">Jours de repos</p>
                  <button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold transition">
                    📷 Upload Image
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-4">🎯 Objectifs Macros</h3>
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Calories (kcal)</label>
                  <input type="number" defaultValue={2500} className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Protéines (g)</label>
                  <input type="number" defaultValue={180} className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Glucides (g)</label>
                  <input type="number" defaultValue={250} className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Lipides (g)</label>
                  <input type="number" defaultValue={80} className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>Diet & Fitness AI — Ton coach personnel 💪</p>
          <p className="mt-2">Les données sont sauvegardées localement</p>
        </div>
      </footer>
    </div>
  );
}
