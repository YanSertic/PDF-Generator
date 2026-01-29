
import React, { useState, useCallback, useRef } from 'react';
import { PlusCircle, FileDown, Trash2, Layout, FileText, ImageIcon, Calendar, Upload } from 'lucide-react';
import { PageType, ReportPage } from './types.ts';
import ReportPreview from './components/ReportPreview.tsx';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const App: React.FC = () => {
  const [pages, setPages] = useState<ReportPage[]>([
    {
      id: '1',
      type: PageType.COVER,
      title: 'Principais\nOperações\nde\nRV',
      subtitle: 'SVN | BP',
      date: '29/01/2026',
      content: '',
      mainImage: 'https://images.unsplash.com/photo-1541410901235-090c25345719?q=80&w=2000&auto=format&fit=crop'
    }
  ]);

  const previewRef = useRef<HTMLDivElement>(null);

  const addPage = (type: PageType) => {
    const lastPage = pages[pages.length - 1];
    const newPage: ReportPage = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      title: type === PageType.COVER ? 'Novo\nRelatório' : 'Título da Seção',
      content: 'Insira seu racional estratégico aqui para orientar a tomada de decisão...',
      mainImage: '',
      secondaryImage: '',
      brandingLogo: lastPage?.brandingLogo || '',
      date: new Date().toLocaleDateString('pt-BR')
    };
    setPages([...pages, newPage]);
  };

  const removePage = (id: string) => {
    setPages(pages.filter(p => p.id !== id));
  };

  const updatePage = (id: string, updates: Partial<ReportPage>) => {
    setPages(pages.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const handleImageUpload = (id: string, field: keyof ReportPage, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (field === 'brandingLogo') {
        setPages(pages.map(p => ({ ...p, brandingLogo: result })));
      } else {
        updatePage(id, { [field]: result });
      }
    };
    reader.readAsDataURL(file);
  };

  const generatePDF = async () => {
    if (!previewRef.current) return;
    
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [1280, 720],
      hotfixes: ["px_font_size"]
    });

    const pageElements = previewRef.current.querySelectorAll('.pdf-page');
    
    for (let i = 0; i < pageElements.length; i++) {
      const element = pageElements[i] as HTMLElement;
      
      const canvas = await html2canvas(element, { 
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#EAE6DD',
        width: 1280,
        height: 720,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.offsetWidth,
        windowHeight: document.documentElement.offsetHeight,
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      if (i > 0) doc.addPage([1280, 720], 'landscape');
      doc.addImage(imgData, 'JPEG', 0, 0, 1280, 720);
    }

    const reportName = pages[0]?.title.split('\n').join(' ').slice(0, 20) || 'relatorio';
    doc.save(`${reportName.toLowerCase()}.pdf`);
  };

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <div className="w-1/3 h-full border-r bg-white flex flex-col shadow-xl z-10">
        <div className="p-6 border-b flex justify-between items-center bg-[#1A1A1A] text-white">
          <div className="flex flex-col">
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Layout className="w-5 h-5 text-blue-500" />
              Report Engine
            </h1>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Trading Desk & Analysis</span>
          </div>
          <button 
            onClick={generatePDF}
            className="flex items-center gap-2 bg-[#0047FF] hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg transition text-sm font-bold shadow-lg active:scale-95"
          >
            <FileDown className="w-4 h-4" />
            Salvar PDF
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50/50 scrollbar-hide">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] opacity-80">Branding Institucional</h3>
              {pages[0]?.brandingLogo && <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>}
            </div>
            <label className="cursor-pointer bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl p-5 flex flex-col items-center gap-3 transition text-center group">
              <div className="bg-white/20 p-2 rounded-xl group-hover:bg-white/30 transition">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold">Carregar Logo da Empresa</span>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => handleImageUpload(pages[0]?.id, 'brandingLogo', e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            {pages[0]?.brandingLogo && (
              <div className="mt-4 p-3 bg-white rounded-2xl flex items-center justify-center shadow-inner">
                <img src={pages[0].brandingLogo} alt="Preview Logo" className="h-10 object-contain" />
              </div>
            )}
          </div>

          <div className="space-y-8">
            {pages.map((page, index) => (
              <div key={page.id} className="bg-white border-2 border-gray-100 rounded-3xl p-6 shadow-sm hover:border-blue-200 transition-all">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <span className="bg-gray-100 text-gray-500 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">{index + 1}</span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{page.type}</span>
                  </div>
                  <button 
                    onClick={() => removePage(page.id)}
                    className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2 block">Título Principal</label>
                    <textarea 
                      rows={page.type === PageType.COVER ? 3 : 2}
                      value={page.title}
                      onChange={(e) => updatePage(page.id, { title: e.target.value })}
                      className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>

                  {page.type === PageType.COVER && (
                    <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2 block text-gray-400">Data do Relatório</label>
                      <input 
                        type="text" 
                        value={page.date}
                        onChange={(e) => updatePage(page.id, { date: e.target.value })}
                        className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-2xl p-4 text-sm font-bold text-gray-900 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                    </div>
                  )}

                  {page.type === PageType.CONTENT && (
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Análise Técnica (Conteúdo)</label>
                        <span className={`text-[9px] font-bold ${page.content.length > 500 ? 'text-red-500' : 'text-gray-400'}`}>
                          {page.content.length} / 500
                        </span>
                      </div>
                      <textarea 
                        rows={6}
                        value={page.content}
                        onChange={(e) => updatePage(page.id, { content: e.target.value })}
                        className="w-full border-2 border-gray-50 bg-gray-50/30 rounded-2xl p-4 text-sm leading-relaxed text-gray-900 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5" /> {page.type === PageType.COVER ? 'Background' : 'Logo do Ativo'}
                      </label>
                      <label className="cursor-pointer bg-gray-50 hover:bg-white border-2 border-gray-100 hover:border-blue-100 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition group shadow-sm text-center">
                        <Upload className="w-4 h-4 text-gray-300 group-hover:text-blue-400 transition" />
                        <span className="text-[10px] font-bold text-gray-400 group-hover:text-blue-500 transition">Upload</span>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={(e) => handleImageUpload(page.id, 'mainImage', e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    </div>
                    {page.type === PageType.CONTENT && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider block flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5" /> Gráfico / Print
                        </label>
                        <label className="cursor-pointer bg-gray-50 hover:bg-white border-2 border-gray-100 hover:border-blue-100 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition group shadow-sm text-center">
                          <Upload className="w-4 h-4 text-gray-300 group-hover:text-blue-400 transition" />
                          <span className="text-[10px] font-bold text-gray-400 group-hover:text-blue-500 transition">Upload</span>
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handleImageUpload(page.id, 'secondaryImage', e.target.files?.[0] || null)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 pb-16">
            <button 
              onClick={() => addPage(PageType.COVER)}
              className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-200 rounded-3xl p-6 hover:border-blue-400 hover:bg-blue-50 transition-all group"
            >
              <FileText className="w-8 h-8 text-gray-300 group-hover:text-blue-500 group-hover:scale-110 transition" />
              <span className="text-[11px] font-black uppercase tracking-widest text-gray-400 group-hover:text-blue-600 transition text-center">Nova Capa</span>
            </button>
            <button 
              onClick={() => addPage(PageType.CONTENT)}
              className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-gray-200 rounded-3xl p-6 hover:border-blue-400 hover:bg-blue-50 transition-all group"
            >
              <PlusCircle className="w-8 h-8 text-gray-300 group-hover:text-blue-500 group-hover:scale-110 transition" />
              <span className="text-[11px] font-black uppercase tracking-widest text-gray-400 group-hover:text-blue-600 transition text-center">Nova Seção</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 h-full overflow-y-auto bg-[#D1CCC0] p-16 flex flex-col items-center gap-20">
        <div ref={previewRef} className="max-w-[1280px] w-full flex flex-col gap-20">
          {pages.map(page => (
            <ReportPreview key={page.id} page={page} />
          ))}
        </div>
        <div className="h-20 w-full shrink-0"></div>
      </div>
    </div>
  );
};

export default App;
