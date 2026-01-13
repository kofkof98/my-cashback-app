import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Calendar, X, RotateCcw, Check, CloudSnow } from 'lucide-react';

const INITIAL_OFFSET = -100;

const App = () => {
  // 狀態管理
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('cashback_logs');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  
  // 新增記錄的暫存狀態
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newItems, setNewItems] = useState([{ id: Date.now(), name: '', amount: '' }]);

  // 持久化儲存
  useEffect(() => {
    localStorage.setItem('cashback_logs', JSON.stringify(logs));
  }, [logs]);

  // 設定 iOS 專用的 Meta 標籤 (當此組件載入時)
  useEffect(() => {
    // 雖然在 React 內部修改 head 不是標準作法，但在單頁部署時很有效
    document.title = "現金回饋記錄";
    const meta = document.createElement('meta');
    meta.name = "apple-mobile-web-app-capable";
    meta.content = "yes";
    document.getElementsByTagName('head')[0].appendChild(meta);
  }, []);

  // 計算總計金額
  const totalAmount = useMemo(() => {
    const sum = logs.reduce((acc, log) => {
      return acc + log.items.reduce((itemAcc, item) => itemAcc + (parseFloat(item.amount) || 0), 0);
    }, 0);
    return INITIAL_OFFSET + sum;
  }, [logs]);

  // 新增批量品項列
  const addNewItemField = () => {
    setNewItems([...newItems, { id: Date.now(), name: '', amount: '' }]);
  };

  // 更新特定品項內容
  const updateItemField = (id, field, value) => {
    setNewItems(newItems.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  // 移除特定品項列
  const removeItemField = (id) => {
    if (newItems.length > 1) {
      setNewItems(newItems.filter(item => item.id !== id));
    }
  };

  // 儲存記錄
  const handleSaveEntry = () => {
    const validItems = newItems.filter(item => item.name.trim() !== '' && !isNaN(parseFloat(item.amount)));
    if (validItems.length === 0) return;

    const newLog = {
      id: Date.now(),
      date: newDate,
      items: validItems.map(item => ({ ...item, amount: parseFloat(item.amount) }))
    };

    setLogs([newLog, ...logs].sort((a, b) => new Date(b.date) - new Date(a.date)));
    setIsModalOpen(false);
    setNewItems([{ id: Date.now(), name: '', amount: '' }]);
  };

  // 刪除單筆記錄
  const deleteLog = (id) => {
    setLogs(logs.filter(log => log.id !== id));
  };

  // 清空所有記錄
  const clearAllLogs = () => {
    setLogs([]);
    setIsClearConfirmOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24 select-none">
      {/* 頂部累積金額顯示區 - 針對 iOS 狀態列優化高度 */}
      <div className="bg-red-600 pt-20 pb-12 px-6 rounded-b-[40px] shadow-lg text-white mb-8">
        <div className="max-w-md mx-auto">
          <p className="text-red-100 text-sm font-medium opacity-80 mb-1">累計回饋金額</p>
          <h1 className="text-5xl font-bold tracking-tight">
            ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
          </h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-6">
        {/* 操作欄 */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">歷史記錄</h2>
          {logs.length > 0 && (
            <button 
              onClick={() => setIsClearConfirmOpen(true)}
              className="text-red-600 flex items-center gap-1 text-sm font-medium px-3 py-1 bg-red-50 rounded-full active:opacity-60 transition-opacity"
            >
              <RotateCcw size={14} />
              全部清空
            </button>
          )}
        </div>

        {/* 日誌列表 */}
        <div className="space-y-4">
          {logs.length === 0 ? (
            <div className="text-center py-20 opacity-40">
              <div className="bg-slate-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar size={24} />
              </div>
              <p>尚無記錄，點擊右下角開始</p>
            </div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 transition-all active:scale-[0.98]">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{log.date}</span>
                  <button onClick={() => deleteLog(log.id)} className="text-slate-300 p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  {log.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center border-b border-slate-50 pb-2 last:border-0 last:pb-0">
                      <span className="font-medium text-slate-700">{item.name}</span>
                      <span className="font-bold text-red-600">+${item.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 固定右下角新增按鈕 - 避免被 iOS Home Indicator 擋住 */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-10 right-8 w-16 h-16 bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-transform z-10"
      >
        <Plus size={32} />
      </button>

      {/* 新增記錄彈窗 */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 pb-12 sm:pb-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">記錄現金回饋</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-500">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase">記錄日期</label>
                <input 
                  type="date" 
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-xl p-4 focus:ring-2 focus:ring-red-500 outline-none text-base"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase">品項與金額</label>
                <div className="space-y-3">
                  {newItems.map((item) => (
                    <div key={item.id} className="flex gap-2 items-center">
                      <input 
                        placeholder="品項"
                        value={item.name}
                        onChange={(e) => updateItemField(item.id, 'name', e.target.value)}
                        className="flex-1 bg-slate-50 border-none rounded-xl p-4 outline-none focus:ring-1 focus:ring-red-200 text-base"
                      />
                      <input 
                        type="number"
                        placeholder="金額"
                        value={item.amount}
                        onChange={(e) => updateItemField(item.id, 'amount', e.target.value)}
                        className="w-24 bg-slate-50 border-none rounded-xl p-4 outline-none focus:ring-1 focus:ring-red-200 text-base"
                      />
                      {newItems.length > 1 && (
                        <button onClick={() => removeItemField(item.id)} className="text-slate-300">
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                <button 
                  onClick={addNewItemField}
                  className="mt-3 w-full border-2 border-dashed border-slate-200 rounded-xl py-3 text-slate-400 flex items-center justify-center gap-2 active:bg-slate-50 transition-colors"
                >
                  <Plus size={16} />
                  <span>新增下一個品項</span>
                </button>
              </div>
            </div>

            <button 
              onClick={handleSaveEntry}
              className="mt-8 w-full bg-red-600 text-white font-bold py-4 rounded-2xl shadow-lg active:opacity-80 transition-opacity flex items-center justify-center gap-2"
            >
              <Check size={20} />
              儲存並關閉
            </button>
          </div>
        </div>
      )}

      {/* 清空確認 */}
      {isClearConfirmOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-xs rounded-3xl p-6 text-center shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-2">清空所有記錄？</h3>
            <p className="text-slate-500 text-sm mb-6">這將會移除目前所有已儲存的內容。</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setIsClearConfirmOpen(false)}
                className="flex-1 bg-slate-100 text-slate-600 font-bold py-3 rounded-xl"
              >
                取消
              </button>
              <button 
                onClick={clearAllLogs}
                className="flex-1 bg-red-600 text-white font-bold py-3 rounded-xl"
              >
                確定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;