import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Wallet, Building2 } from 'lucide-react';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';
import { AccountModal } from '@/components/AccountModal';

interface Account {
  id: number;
  name: string;
  bank: string;
  currentBalance: number;
}

export const AccountsPage = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data);
    } catch (error) {
      console.error("Erro ao buscar contas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Tem certeza? Isso não apagará as transações, mas desvinculará a conta.")) return;
    try {
      // Backend needs DELETE endpoint for accounts, assuming it exists or will be created
      // For now, let's just simulate UI removal if backend endpoint is not ready
      // await api.delete(`/accounts/${id}`); 
      alert("Funcionalidade de excluir conta ainda não implementada no backend (opcional).");
    } catch (error) {
      console.error("Erro ao excluir conta:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Minhas Contas</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie seus saldos e instituições</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          Nova Conta
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">Carregando contas...</div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200 border-dashed">
          <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <Wallet className="text-gray-400" size={24} />
          </div>
          <h3 className="text-gray-900 font-medium mb-1">Nenhuma conta cadastrada</h3>
          <p className="text-gray-500 text-sm mb-4">Adicione suas contas bancárias para controlar o saldo.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="text-blue-600 font-medium text-sm hover:underline"
          >
            Cadastrar primeira conta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => (
            <div key={account.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow group relative">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{account.name}</h3>
                    <p className="text-xs text-gray-500">{account.bank}</p>
                  </div>
                </div>
                {/* Delete Button (Hidden by default, shown on hover) */}
                {/* <button 
                  onClick={() => handleDelete(account.id)}
                  className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={18} />
                </button> */}
              </div>
              
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">Saldo Atual</p>
                <p className={cn(
                  "text-2xl font-bold",
                  account.currentBalance >= 0 ? "text-gray-900" : "text-red-600"
                )}>
                  R$ {account.currentBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <AccountModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={fetchAccounts} 
      />
    </div>
  );
};
