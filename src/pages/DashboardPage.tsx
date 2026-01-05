import React, { useEffect, useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { ArrowUpRight, TrendingUp, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';

// --- Types ---

interface DailyMetric {
  date: string;
  total: number;
}

interface DashboardData {
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyResult: number;
  recentTransactions: any[];
  topCategoriesLastMonth: {
    categoryName: string;
    totalAmount: number;
  }[];
  dailyExpenses: DailyMetric[];
}

interface Account {
  id: number;
  name: string;
  currentBalance: number;
}

// --- Components ---

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white rounded-xl border border-gray-100 shadow-sm p-6", className)}>
    {children}
  </div>
);

export const DashboardPage = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [totalAssets, setTotalAssets] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [dashboardResponse, accountsResponse] = await Promise.all([
          api.get('/dashboard'),
          api.get('/accounts')
        ]);

        setData(dashboardResponse.data);

        const accountsData: Account[] = accountsResponse.data;
        const total = accountsData.reduce((sum, account) => sum + account.currentBalance, 0);
        setTotalAssets(total);

      } catch (error) {
        console.error("Erro ao buscar dados da dashboard:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Carregando dados...</div>;
  }

  // Fallback values if data is null
  const income = data?.monthlyIncome || 0;
  const expense = data?.monthlyExpense || 0;
  const result = data?.monthlyResult || 0;
  const categories = data?.topCategoriesLastMonth || [];
  const dailyExpenses = data?.dailyExpenses || [];

  // Improved logic for progress bars
  const maxFlow = Math.max(income, expense);
  const incomeBarPercentage = maxFlow > 0 ? (income / maxFlow) * 100 : 0;
  const expenseBarPercentage = maxFlow > 0 ? (expense / maxFlow) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ritmo de Gastos (Ocupa 2 colunas) */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-gray-500 text-sm font-medium mb-1">Ritmo de gastos (Últimos 30 dias)</h3>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-gray-900">
                  R$ {expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  Total do Mês
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Evolução diária das suas despesas</p>
            </div>
            <div className="p-2 bg-gray-50 rounded-lg">
              <TrendingUp className="text-gray-400" size={20} />
            </div>
          </div>
          
          <div className="h-[200px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyExpenses} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12 }} 
                  dy={10}
                  tickFormatter={(dateStr) => {
                    const date = new Date(dateStr);
                    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                  }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12 }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelFormatter={(dateStr) => new Date(dateStr).toLocaleDateString('pt-BR')}
                  formatter={(value: number) => [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Gasto']}
                />
                <Area 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#3b82f6" 
                  strokeWidth={2} 
                  fill="url(#colorTotal)" 
                  name="Gasto Diário"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Patrimônio */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-blue-50 rounded-md">
                <Wallet size={16} className="text-blue-600" />
              </div>
              <h3 className="text-gray-500 text-sm font-medium">Patrimônio Total</h3>
            </div>
            <div className="mb-6">
              <span className="text-3xl font-bold text-gray-900">
                R$ {totalAssets.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
              <div className="flex items-center gap-1 mt-1 text-sm text-green-600">
                <ArrowUpRight size={16} />
                <span className="font-medium">+0%</span>
                <span className="text-gray-400 ml-1">vs mês anterior</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Resultado Parcial */}
        <Card>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-gray-800 font-semibold">Resultado do Mês</h3>
            <span className="text-sm text-gray-400">Visão Geral</span>
          </div>

          <div className="space-y-6">
            {/* Receita */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Receitas</span>
                <span className="font-semibold text-gray-900">
                  R$ {income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-500 rounded-full" 
                  style={{ width: `${incomeBarPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Despesa */}
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Despesas</span>
                <span className="font-semibold text-gray-900">
                  R$ {expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-red-500 rounded-full" 
                  style={{ width: `${expenseBarPercentage}%` }}
                ></div>
              </div>
            </div>

            {/* Balanço */}
            <div className="pt-4 border-t border-gray-50 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500">Saldo do Mês</span>
                <span className={cn("text-xl font-bold", result >= 0 ? "text-blue-600" : "text-red-600")}>
                  R$ {result.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Principais Categorias */}
        <Card>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-gray-800 font-semibold">Top Categorias (Mês Passado)</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">Ver todas</button>
          </div>

          <div className="space-y-5">
            {categories.length > 0 ? (
              categories.map((cat, index) => {
                const maxAmount = Math.max(...categories.map(c => c.totalAmount));
                const percentage = (cat.totalAmount / maxAmount) * 100;
                
                // Colors array to cycle through
                const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];
                const color = colors[index % colors.length];

                return (
                  <div key={cat.categoryName}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-gray-700">{cat.categoryName}</span>
                      <span className="text-gray-900 font-semibold">
                        R$ {cat.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full" 
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: color 
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-400 text-sm">
                Nenhuma despesa registrada no mês passado.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
