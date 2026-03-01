/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardCheck, 
  Download, 
  FileText, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  Target,
  BarChart3,
  RefreshCcw,
  Settings2
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { DIMENSIONS, RESULT_LEVELS } from './constants';
import { Answers, ResultLevel } from './types';

export default function App() {
  const [context, setContext] = useState({
    area: '',
    processName: '',
    processDescription: ''
  });
  const [answers, setAnswers] = useState<Answers>({});
  const [showResults, setShowResults] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const totalQuestions = 15;
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / totalQuestions) * 100;

  const isContextValid = context.area.trim() !== '' && 
                        context.processName.trim() !== '' && 
                        context.processDescription.trim() !== '';

  const totalScore = useMemo(() => {
    return Object.values(answers).reduce((sum: number, val: number) => sum + val, 0);
  }, [answers]);

  const dimensionScores = useMemo(() => {
    return DIMENSIONS.map(dim => {
      const score = dim.questions.reduce((sum: number, q) => sum + (answers[q.id] || 0), 0);
      return { id: dim.id, title: dim.title, score };
    });
  }, [answers]);

  const currentLevel = useMemo(() => {
    return RESULT_LEVELS.find(l => totalScore >= l.min && totalScore <= l.max) || RESULT_LEVELS[0];
  }, [totalScore]);

  const handleAnswer = (questionId: number, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const downloadPDF = async () => {
    if (!printRef.current || isGenerating) return;
    
    setIsGenerating(true);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
    const filename = `EPA_Diagnostic_${timestamp}.pdf`;

    try {
      const element = printRef.current;
      
      // Small delay to ensure DOM is ready and settled
      await new Promise(resolve => setTimeout(resolve, 100));

      // Use html2canvas to capture the element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: true,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // If the content is taller than one page, it will be scaled down to fit
      // For this app, we designed it to fit one page
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      
      // Save the PDF
      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error al generar el PDF. Intente nuevamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const resetDiagnostic = () => {
    setAnswers({});
    setContext({
      area: '',
      processName: '',
      processDescription: ''
    });
    setShowResults(false);
  };

  const hexToRgba = (hex: string, opacity: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Header */}
      <header className="mb-12 text-center no-print">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200"
        >
          <ClipboardCheck className="w-8 h-8 text-white" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl mb-2"
        >
          EPA Diagnostic
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-slate-600"
        >
          Evaluación de Potencial de Automatización
        </motion.p>
        
        <div className="mt-8 max-w-md mx-auto">
          <div className="flex justify-between text-sm font-medium text-slate-500 mb-2">
            <span>Progreso del diagnóstico</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-indigo-600"
            />
          </div>
        </div>
      </header>

      <main>
        <AnimatePresence mode="wait">
          {!showResults ? (
            <motion.div
              key="questionnaire"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 no-print"
            >
              {/* Context Section */}
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-6"
              >
                <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                  Contextualización del Proceso
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1 uppercase tracking-tight">
                      Área o Departamento *
                    </label>
                    <input 
                      type="text"
                      value={context.area}
                      onChange={(e) => setContext(prev => ({ ...prev, area: e.target.value }))}
                      placeholder="Ej: Recursos Humanos, Finanzas, Operaciones..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1 uppercase tracking-tight">
                      Nombre de la Actividad o Proceso *
                    </label>
                    <input 
                      type="text"
                      value={context.processName}
                      onChange={(e) => setContext(prev => ({ ...prev, processName: e.target.value }))}
                      placeholder="Ej: Registro de Facturas, Onboarding de Empleados..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1 uppercase tracking-tight">
                      Breve Descripción *
                    </label>
                    <textarea 
                      value={context.processDescription}
                      onChange={(e) => setContext(prev => ({ ...prev, processDescription: e.target.value }))}
                      placeholder="Describe brevemente en qué consiste la tarea..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-100 focus:border-indigo-500 focus:outline-none transition-colors resize-none"
                    />
                  </div>
                </div>
              </motion.section>

              {DIMENSIONS.map((dimension, idx) => (
                <motion.section 
                  key={dimension.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
                      Dimensión {dimension.id}: {dimension.title}
                    </h2>
                    <span className="text-xs font-medium px-2 py-1 bg-indigo-50 text-indigo-700 rounded-lg">
                      Subtotal: {dimensionScores.find(ds => ds.id === dimension.id)?.score} / 6
                    </span>
                  </div>
                  
                  <div className="space-y-8">
                    {dimension.questions.map((q) => (
                      <div key={q.id} className="space-y-4">
                        <p className="text-lg font-medium text-slate-800 leading-snug">
                          {q.id}. {q.text}
                        </p>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: "No aplica", value: 0 },
                            { label: "Parcialmente", value: 1 },
                            { label: "Claramente", value: 2 }
                          ].map((option) => (
                            <button
                              key={option.value}
                              onClick={() => handleAnswer(q.id, option.value)}
                              className={`py-3 px-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2 ${
                                answers[q.id] === option.value
                                  ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100"
                                  : "bg-white border-slate-100 text-slate-600 hover:border-indigo-200 hover:bg-slate-50"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              ))}

              <div className="flex justify-center pt-8 pb-12">
                <button
                  disabled={answeredCount < totalQuestions || !isContextValid}
                  onClick={() => setShowResults(true)}
                  className={`flex items-center gap-2 px-10 py-4 rounded-2xl text-lg font-bold transition-all ${
                    answeredCount === totalQuestions && isContextValid
                      ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-200 cursor-pointer"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  Ver Resultados
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              {/* Print Area */}
              <div 
                id="printArea" 
                ref={printRef}
                className="bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-100"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div>
                    <h2 className="text-sm font-bold tracking-widest text-indigo-600 uppercase mb-1">
                      INFORME DE DIAGNÓSTICO
                    </h2>
                    <h1 className="text-3xl font-bold text-slate-900">
                      Potencial de Automatización
                    </h1>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="42"
                          fill="transparent"
                          stroke="#E2E8F0"
                          strokeWidth="8"
                        />
                        <motion.circle
                          cx="48"
                          cy="48"
                          r="42"
                          fill="transparent"
                          stroke={currentLevel.color}
                          strokeWidth="8"
                          strokeDasharray={263.89}
                          initial={{ strokeDashoffset: 263.89 }}
                          animate={{ strokeDashoffset: 263.89 - (263.89 * totalScore) / 30 }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-slate-900">{totalScore}</span>
                        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">/ 30 pts</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Context Info in PDF */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Área / Departamento</p>
                    <p className="text-sm font-bold text-slate-800">{context.area}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Proceso / Actividad</p>
                    <p className="text-sm font-bold text-slate-800">{context.processName}</p>
                  </div>
                  <div className="md:col-span-2 space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Descripción</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{context.processDescription}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                      Desglose por Dimensión
                    </h3>
                    <div className="space-y-4">
                      {dimensionScores.map((ds) => (
                        <div key={ds.id} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-bold text-slate-600 uppercase tracking-tight">
                            <span>{ds.title}</span>
                            <span>{ds.score} / 6</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(ds.score / 6) * 100}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                              className="h-full bg-indigo-500"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div 
                      className="flex-1 rounded-3xl p-6 flex flex-col justify-center items-center text-center"
                      style={{ backgroundColor: hexToRgba(currentLevel.color, 0.1) }}
                    >
                      <div 
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-lg"
                        style={{ backgroundColor: currentLevel.color }}
                      >
                        {totalScore >= 23 ? <Zap className="w-7 h-7 text-white" /> : 
                         totalScore >= 16 ? <Target className="w-7 h-7 text-white" /> :
                         totalScore >= 9 ? <Settings2 className="w-7 h-7 text-white" /> :
                         <AlertCircle className="w-7 h-7 text-white" />}
                      </div>
                      <h4 className="text-lg font-bold mb-1" style={{ color: currentLevel.color }}>
                        {currentLevel.label}
                      </h4>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        {currentLevel.message}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#312E81] rounded-3xl p-6 text-white mb-8">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-[rgba(255,255,255,0.1)] rounded-xl">
                      <CheckCircle2 className="w-5 h-5 text-[#A5B4FC]" />
                    </div>
                    <div>
                      <h3 className="text-md font-bold mb-1">Recomendación Estratégica</h3>
                      <p className="text-xs text-[#E0E7FF] leading-relaxed">
                        Basado en el análisis de las 5 dimensiones críticas, este proceso se clasifica como: 
                        <span className="font-bold text-white mx-1">"{currentLevel.typeSugerido}"</span>. 
                        {totalScore >= 16 
                          ? " Se recomienda iniciar con un levantamiento técnico detallado para identificar los cuellos de botella específicos y definir el stack tecnológico ideal."
                          : " Se recomienda priorizar la estandarización de procesos y la limpieza de datos antes de considerar inversiones en herramientas de automatización."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
                    Niveles de Referencia
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {RESULT_LEVELS.map((level) => (
                      <div key={level.label} className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: level.color }} />
                          <span className="text-[8px] font-bold text-slate-500 uppercase">{level.min}-{level.max} pts</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-700">{level.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4 pb-12 no-print">
                <button
                  onClick={downloadPDF}
                  disabled={isGenerating}
                  className={`flex items-center justify-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold transition-all shadow-xl shadow-slate-200 ${
                    isGenerating ? "opacity-75 cursor-wait" : "hover:bg-slate-800"
                  }`}
                >
                  {isGenerating ? (
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                  {isGenerating ? "Generando..." : "Descargar PDF"}
                </button>
                <button
                  onClick={resetDiagnostic}
                  className="flex items-center justify-center gap-2 px-8 py-4 bg-indigo-50 text-indigo-600 rounded-2xl font-bold hover:bg-indigo-100 transition-all"
                >
                  <RefreshCcw className="w-5 h-5" />
                  Reiniciar
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 text-center text-slate-400 text-sm pb-8 no-print">
        <p>© {new Date().getFullYear()} EPA Diagnostic Tool v2.1</p>
        <p className="mt-1">Evaluación de Potencial de Automatización</p>
      </footer>
    </div>
  );
}
