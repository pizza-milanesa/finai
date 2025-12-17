import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, Receipt, Settings, Sparkles } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Expense, FinancialInsight } from './types';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { Dashboard } from './components/Dashboard';
import { generateInsights } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<'dashboard' | 'expenses' | 'settings'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  
  // AI Insights State
  const [insights, setInsights] = useState<FinancialInsight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Generate insights when expenses change significantly (e.g., every 5 additions or initial load)
  // For this demo, we'll do it on initial load if expenses exist, and via a manual refresh button
  useEffect(() => {
    if (expenses.length > 0 && insights.length === 0) {
      refreshInsights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshInsights = async () => {
    if (expenses.length < 3) return; 
    setLoadingInsights(true);
    try {
      const newInsights = await generateInsights(expenses.slice(0, 20)); // Analyze last 20
      setInsights(newInsights);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleAddExpense = (data: Omit<Expense, 'id'>) => {
    const newExpense: Expense = { ...data, id: uuidv4() };
    setExpenses([newExpense, ...expenses]);
    setShowAddModal(false);
  };

  const handleEditExpense = (data: Omit<Expense, 'id'>) => {
    if (!editingExpense) return;
    const updated = expenses.map(e => e.id === editingExpense.id ? { ...data, id: editingExpense.id } : e);
    setExpenses(updated);
    setEditingExpense(null);
    setShowAddModal(false);
  };

  const handleDeleteExpense = (id: string) => {
    if (confirm('¿Estás seguro de eliminar este gasto?')) {
      setExpenses(expenses.filter(e => e.id !== id));
    }
  };

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setShowAddModal(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-0 font-sans">
      
      {/* Mobile Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3 md:hidden flex justify-between items-center">
         <h1 className="text-xl font-bold text-indigo-700 flex items-center gap-2">
           <Receipt className="w-6 h-6" /> Finanzas
         </h1>
         <button onClick={() => setShowAddModal(true)} className="bg-indigo-600 text-white p-2 rounded-full shadow-md">
           <Plus className="w-5 h-5" />
         </button>
      </header>

      <div className="flex max-w-7xl mx-auto min-h-screen">
        
        {/* Sidebar Desktop */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 fixed h-full z-40">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-indigo-700 flex items-center gap-2">
              <Receipt className="w-8 h-8" /> FinAI
            </h1>
          </div>
          
          <nav className="flex-1 px-4 space-y-2">
            <button 
              onClick={() => setView('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'dashboard' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <LayoutDashboard className="w-5 h-5" /> Panel
            </button>
            <button 
              onClick={() => setView('expenses')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'expenses' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Receipt className="w-5 h-5" /> Gastos
            </button>
            <button 
              onClick={() => setView('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${view === 'settings' ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Settings className="w-5 h-5" /> Configuración
            </button>
          </nav>

          <div className="p-4">
            <button 
              onClick={() => { setEditingExpense(null); setShowAddModal(true); }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" /> Agregar Gasto
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
          
          {/* Top Bar Desktop */}
          <div className="hidden md:flex justify-between items-center mb-8">
            <div>
               <h2 className="text-2xl font-bold text-slate-800">
                 {view === 'dashboard' ? 'Resumen Financiero' : 
                  view === 'expenses' ? 'Historial de Gastos' : 'Configuración'}
               </h2>
               <p className="text-slate-500">
                 {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
               </p>
            </div>
            {view === 'dashboard' && (
              <button 
                onClick={refreshInsights}
                disabled={loadingInsights}
                className="flex items-center gap-2 text-sm text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors"
              >
                <Sparkles className={`w-4 h-4 ${loadingInsights ? 'animate-spin' : ''}`} />
                {loadingInsights ? 'Analizando...' : 'Actualizar IA'}
              </button>
            )}
          </div>

          <div className="max-w-5xl mx-auto">
            {view === 'dashboard' && (
              <Dashboard 
                expenses={expenses} 
                insights={insights}
                isLoadingInsights={loadingInsights}
              />
            )}

            {view === 'expenses' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center md:hidden">
                   <h2 className="text-lg font-bold">Mis Gastos</h2>
                </div>
                <ExpenseList 
                  expenses={expenses} 
                  onDelete={handleDeleteExpense} 
                  onEdit={openEditModal} 
                />
              </div>
            )}
            
            {view === 'settings' && (
              <div className="bg-white p-8 rounded-xl shadow-sm text-center text-slate-500">
                <Settings className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>Configuración próximamente disponible.</p>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-30 md:hidden pb-safe">
        <button onClick={() => setView('dashboard')} className={`flex flex-col items-center ${view === 'dashboard' ? 'text-indigo-600' : 'text-slate-400'}`}>
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-xs mt-1">Panel</span>
        </button>
        <button onClick={() => setView('expenses')} className={`flex flex-col items-center ${view === 'expenses' ? 'text-indigo-600' : 'text-slate-400'}`}>
          <Receipt className="w-6 h-6" />
          <span className="text-xs mt-1">Gastos</span>
        </button>
        <button onClick={() => setView('settings')} className={`flex flex-col items-center ${view === 'settings' ? 'text-indigo-600' : 'text-slate-400'}`}>
          <Settings className="w-6 h-6" />
          <span className="text-xs mt-1">Ajustes</span>
        </button>
      </nav>

      {/* Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <ExpenseForm 
            initialData={editingExpense || {}}
            onSubmit={editingExpense ? handleEditExpense : handleAddExpense}
            onCancel={() => { setShowAddModal(false); setEditingExpense(null); }}
          />
        </div>
      )}
    </div>
  );
};

export default App;