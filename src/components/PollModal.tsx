import React, { useState } from 'react';
import { X, Plus, Trash2, BarChart2 } from 'lucide-react';
import { PollOption } from '../types';

interface PollModalProps {
  onClose: () => void;
  onCreatePoll: (question: string, options: PollOption[], allowMultiple: boolean) => void;
  isDark: boolean;
}

export const PollModal: React.FC<PollModalProps> = ({
  onClose,
  onCreatePoll,
  isDark,
}) => {
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState<string[]>(['', '']);
  const [allowMultiple, setAllowMultiple] = useState(false);

  const handleAddOption = () => {
    if (options.length < 8) {
      setOptions([...options, '']);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const handleOptionChange = (text: string, index: number) => {
    const next = [...options];
    next[index] = text;
    setOptions(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    const validOptions = options.filter(o => o.trim().length > 0);
    if (validOptions.length < 2) return;

    const pollOptions: PollOption[] = validOptions.map((text, idx) => ({
      id: `opt-${idx + 1}-${Date.now()}`,
      text: text.trim(),
      votes: [],
    }));

    onCreatePoll(question.trim(), pollOptions, allowMultiple);
    onClose();
  };

  const isValid = question.trim().length > 0 && options.filter(o => o.trim().length > 0).length >= 2;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md rounded-2xl ${isDark ? 'bg-[#202c33] text-neutral-100 border border-neutral-700' : 'bg-white text-neutral-900 border border-neutral-200'} shadow-2xl overflow-hidden flex flex-col`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b ${isDark ? 'border-neutral-700/60 bg-[#111b21]' : 'border-neutral-200 bg-neutral-50'}`}>
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-base">Create Poll</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-neutral-200 hover:bg-neutral-700/30 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
              Poll Question
            </label>
            <input
              type="text"
              placeholder="Ask a question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border ${isDark ? 'bg-[#111b21] border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-300 text-neutral-900'} focus:border-emerald-500 outline-none text-sm`}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">
              Options
            </label>
            <div className="space-y-2">
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={(e) => handleOptionChange(e.target.value, idx)}
                    className={`flex-1 px-3.5 py-2 rounded-xl border ${isDark ? 'bg-[#111b21] border-neutral-700 text-white' : 'bg-neutral-50 border-neutral-300 text-neutral-900'} focus:border-emerald-500 outline-none text-sm`}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2 text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {options.length < 8 && (
              <button
                type="button"
                onClick={handleAddOption}
                className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-500 hover:text-emerald-400 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Option</span>
              </button>
            )}
          </div>

          {/* Multiple answers toggle */}
          <div className={`flex items-center justify-between p-3 rounded-xl ${isDark ? 'bg-[#111b21]' : 'bg-neutral-100'}`}>
            <span className="text-xs font-medium">Allow multiple answers</span>
            <button
              type="button"
              onClick={() => setAllowMultiple(!allowMultiple)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${allowMultiple ? 'bg-emerald-600' : 'bg-neutral-600'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${allowMultiple ? 'left-6' : 'left-1'}`} />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${isDark ? 'text-neutral-400 hover:bg-neutral-800' : 'text-neutral-600 hover:bg-neutral-100'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold shadow-lg transition active:scale-95 cursor-pointer"
            >
              Send Poll
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
