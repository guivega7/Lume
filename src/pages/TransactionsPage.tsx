import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Pencil, 
  Calendar
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { TransactionModal } from '@/components/TransactionModal';
import { api } from '@/services/api';
import { toast } from 'sonner';

// --- Types ---

type TransactionType = 'INCOME' | 'EXPENSE';

interface Category {
  id?: number;
  name: string;
  icon?: string;
}

interface Transaction {
  id: number;
  description: string;
  category: Category | null;
  date: string;
  account: any;
  amount: number;
  type: TransactionType;
}

// --- Components ---

const CategoryBadge = ({ categoryName }: { categoryName: string }) => {
  let styles = "bg-gray-100 text-gray-700";
  
  if (categoryName === 'Trabalho') styles = "bg-blue-100 text-blue-700";
  if (categoryName === 'Alimentação') styles = "bg-orange-100 text-orange-700";
  if (categoryName === 'Lazer') styles = "bg-purple-100 text-purple-700";
  if (categoryName === 'Transporte') styles = "bg-emerald-100 text-emerald-700";
  if (categoryName === 'Moradia') styles = "bg-indigo-100 text-indigo-700";

  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", styles)}>
      {categoryName}
    </span>
  );
};

export const TransactionsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Transactions
  const fetchTransactions = async () => {
    try {
      const response = await api.get('/transactions');
      setTransactions(response.data);
    } catch (error) {
      console.error("Erro ao buscar transações:", error);
      toast.error("Erro ao carregar transações.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSaveTransaction = async (newTransactionData: any) => {
    try {
      const payload = {
        description: newTransactionData.description,
        amount: newTransactionData.amount,
        type: newTransactionData.type,
        date: newTransactionData.date,
        category: { name: newTransactionData.category },
        account: newTransactionData.account
      };

      await api.post('/transactions', payload);
      toast.success("Transação salva com sucesso!");
      fetchTransactions();
    } catch (error) {
      console.error("Erro ao salvar transação:", error);
      toast.error("Erro ao salvar transação.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza que deseja excluir esta transação?")) return;

    try {
      await api.delete(`/transactions/${id}`);
      setTransactions(transactions.filter(t => t.id !== id));
      toast.success("Transação excluída.");
    } catch (error) {
      console.error("Erro ao excluir transação:", error);
      toast.error("Erro ao excluir.");
    }
  };

  // Filter transactions based on search
  const filteredTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.category?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transações</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie suas entradas e saídas</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Month Filter */}
          <div className="relative hidden sm:block">
            <select className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer">
              <option>Março 2024</option>
              <option>Fevereiro 2024</option>
              <option>Janeiro 2024</option>
            </select>
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>

          {/* Category Filter */}
          <div className="relative hidden sm:block">
            <select className="appearance-none bg-white border border-gray-200 text-gray-700 py-2 pl-4 pr-10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer">
              <option>Todas Categorias</option>
              <option>Alimentação</option>
              <option>Transporte</option>
              <option>Lazer</option>
            </select>
            <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm w-full sm:w-auto justify-center"
          >
            <Plus size={18} />
            Nova Transação
          </button>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar transações..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 w-[40%]">Descrição</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Conta</th>
                <th className="px-6 py-4 text-right">Valor</th>
                <th className="px-6 py-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Carregando transações...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Nenhuma transação encontrada.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{transaction.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      <CategoryBadge categoryName={transaction.category?.name || 'Sem Categoria'} />
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(transaction.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {transaction.account ? transaction.account.name : '-'}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      <span className={transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.type === 'INCOME' ? '+' : '-'} R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors">
                          <Pencil size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(transaction.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
          <span>Mostrando {filteredTransactions.length} resultados</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Anterior</button>
            <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">Próximo</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTransaction}
      />
    </div>
  );
};
