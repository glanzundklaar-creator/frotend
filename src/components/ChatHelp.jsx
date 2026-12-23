import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

export default function ChatHelp() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{ sender: 'bot', text: t('bot.greeting') }]);
    }
  }, [isOpen, messages.length, t]);

  useEffect(() => {
    setMessages(prev => {
      if (prev.length <= 1 && prev[0]?.sender === 'bot') {
        return [{ sender: 'bot', text: t('bot.greeting') }];
      }
      return prev;
    });
  }, [i18n.language, t]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const response = answerFor(userMessage.toLowerCase());
      setMessages(prev => [...prev, { sender: 'bot', text: response }]);
      setIsTyping(false);
    }, 1200);
  };

  const answerFor = (input) => {
    const keywordsJob = ['job', 'work', 'career', 'apply', 'vacancy', 'وظيفة', 'عمل', 'توظيف', 'arbeit', 'stelle', 'stellenangebot'];
    const keywordsLoc = ['location', 'address', 'where', 'hq', 'موقع', 'عنوان', 'مقر', 'standort', 'adresse', 'wo', 'gebiet'];
    const keywordsContact = ['contact', 'phone', 'email', 'whatsapp', 'تواصل', 'رقم', 'هاتف', 'ايميل', 'kontakt', 'telefon'];
    const keywordsService = ['dienst', 'leistung', 'reinigung', 'putzen', 'büro', 'glas', 'fenster', 'preis', 'angebot', 'خدمة', 'تنظيف', 'سعر', 'عرض', 'مكاتب', 'زجاج'];

    if (keywordsJob.some(kw => input.includes(kw))) {
      return t('bot.job');
    }
    if (keywordsLoc.some(kw => input.includes(kw))) {
      return t('bot.location');
    }
    if (keywordsContact.some(kw => input.includes(kw))) {
      return t('bot.contact');
    }
    if (keywordsService.some(kw => input.includes(kw))) {
      return t('bot.contact');
    }
    
    return t('bot.fallback');
  };

  return (
    <>
      <button 
        onClick={toggleChat}
        className={`fixed bottom-24 right-4 sm:right-6 rtl:right-auto rtl:left-4 sm:rtl:left-6 md:bottom-6 md:right-28 md:rtl:left-28 z-[90] w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${isOpen ? 'bg-surface-container text-primary scale-90 opacity-0 pointer-events-none' : 'bg-primary text-background hover:scale-110 hover:shadow-primary/50'}`}
        aria-label="Chat"
      >
        <span className="material-symbols-outlined text-[24px] sm:text-[28px] text-amber-500">support_agent</span>
        <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-pulse border-2 border-primary"></div>
      </button>

      <div 
        dir={isRtl ? 'rtl' : 'ltr'}
        className={`fixed bottom-20 right-3 sm:right-4 rtl:right-auto rtl:left-3 sm:rtl:left-4 md:right-24 md:rtl:left-24 z-[100] w-[calc(100vw-24px)] sm:w-[380px] h-[550px] max-h-[80vh] bg-surface-container-low rounded-3xl border border-primary/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden transition-all duration-500 origin-bottom-right rtl:origin-bottom-left ${isOpen ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'}`}
      >
        <div className="px-6 py-4 bg-surface-container-highest border-b border-primary/20 flex justify-between items-center relative">
          <div className="absolute inset-0 bg-primary/5 opacity-50"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center relative">
               <span className="material-symbols-outlined text-[20px] text-amber-500">support_agent</span>
               <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-surface-container-highest rounded-full"></span>
            </div>
            <div className="flex flex-col">
              <span className="font-display-lg text-[16px] text-on-surface font-bold tracking-wide">{t('bot.title')}</span>
              <span className="font-label-sm text-[10px] text-green-500 tracking-widest uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> {t('bot.online')}
              </span>
            </div>
          </div>
          <button onClick={toggleChat} className="text-on-surface-variant hover:text-primary transition-colors relative z-10">
            <span className="material-symbols-outlined text-[24px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-background/50">
          {messages.map((msg, index) => (
            <div key={index} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-[14px] leading-relaxed shadow-sm font-body-md ${msg.sender === 'user' ? 'bg-primary text-background rounded-br-sm' : 'bg-surface-container text-on-surface border border-outline-variant/20 rounded-bl-sm'}`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex w-full justify-start">
              <div className="max-w-[80%] rounded-2xl px-5 py-4 bg-surface-container border border-outline-variant/20 rounded-bl-sm flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-on-surface-variant/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-on-surface-variant/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-on-surface-variant/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSend} className="p-4 bg-surface-container-highest border-t border-outline-variant/20 flex gap-2">
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t('bot.input')}
            className="flex-1 bg-background border border-outline-variant/30 rounded-full px-4 py-3 text-[14px] text-on-surface focus:outline-none focus:border-primary transition-colors"
          />
          <button 
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="w-12 h-12 rounded-full bg-primary text-background flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <span className={`material-symbols-outlined text-[20px] ${isRtl ? 'rotate-180 mr-1' : 'ml-1'}`}>send</span>
          </button>
        </form>
      </div>
    </>
  );
}
