import type React from 'react';

export interface Question {
  type: 'multiple-choice';
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Lesson {
  type: 'lesson';
  id: string;
  title: string;
  explanation: string;
  codeSnippet?: {
    language: string;
    code: string;
  };
  question: Question;
}

export interface LabStep {
  description: string;
  command: string;
  expectedOutput: string;
}

export interface Lab {
    type: 'lab';
    id: string;
    title: string;
    description: string;
    steps: LabStep[];
}

export type LearningUnit = Lesson | Lab;

export interface Topic {
  id:string;
  title: string;
  description: string;
  units: LearningUnit[];
  icon: React.ComponentType<{ className?: string }>;
  badge: {
    name: string;
    description: string;
  };
}