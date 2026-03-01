import { Dimension, ResultLevel } from './types';

export const DIMENSIONS: Dimension[] = [
  {
    id: 1,
    title: "REPETICIÓN Y ESCALA",
    questions: [
      { id: 1, text: "El proceso es recurrente y su volumen es constante o creciente." },
      { id: 2, text: "Si no se ejecuta oportunamente, genera acumulación o retrabajo." },
      { id: 3, text: "Más de una persona realiza esta misma tarea o podría necesitar hacerlo." },
    ],
  },
  {
    id: 2,
    title: "ESTRUCTURA Y REGLAS",
    questions: [
      { id: 4, text: "El proceso sigue pasos predecibles y similares cada vez." },
      { id: 5, text: "Las decisiones se basan en reglas claras (condiciones definidas)." },
      { id: 6, text: "Los insumos y resultados son principalmente digitales (datos, textos, formularios, sistemas)." },
    ],
  },
  {
    id: 3,
    title: "FRICCIÓN OPERATIVA",
    questions: [
      { id: 7, text: "Implica tareas mecánicas (copiar, pegar, clasificar, registrar, validar)." },
      { id: 8, text: "Genera errores humanos, olvidos o inconsistencias." },
      { id: 9, text: "Consume energía operativa que podría destinarse a actividades estratégicas." },
    ],
  },
  {
    id: 4,
    title: "IMPACTO Y ESCALABILIDAD",
    questions: [
      { id: 10, text: "Automatizarlo permitiría escalar sin aumentar proporcionalmente el equipo." },
      { id: 11, text: "Tiene impacto directo en clientes, ingresos o tiempos de respuesta." },
      { id: 12, text: "Su mejora generaría ventaja competitiva o eficiencia medible." },
    ],
  },
  {
    id: 5,
    title: "VIABILIDAD REAL",
    questions: [
      { id: 13, text: "La información está disponible y accesible digitalmente." },
      { id: 14, text: "Existen herramientas o integraciones que podrían aplicarse." },
      { id: 15, text: "El riesgo de error automatizado es controlable o supervisable." },
    ],
  },
];

export const RESULT_LEVELS: ResultLevel[] = [
  {
    min: 0,
    max: 8,
    label: "Bajo potencial",
    color: "#64748B",
    message: "No automatizar aún. Primero simplificar o rediseñar el proceso.",
    typeSugerido: "No automatizar aún",
  },
  {
    min: 9,
    max: 15,
    label: "Potencial moderado",
    color: "#D97706",
    message: "Automatización parcial viable (flujo básico o mejora puntual).",
    typeSugerido: "Automatización parcial",
  },
  {
    min: 16,
    max: 22,
    label: "Alto potencial",
    color: "#059669",
    message: "Candidato fuerte para automatización estructurada (MVP recomendado).",
    typeSugerido: "Automatización estructurada (MVP)",
  },
  {
    min: 23,
    max: 30,
    label: "Prioridad estratégica",
    color: "#DC2626",
    message: "Prioridad estratégica inmediata. Impacto operativo y competitivo claro.",
    typeSugerido: "Prioridad estratégica",
  },
];
