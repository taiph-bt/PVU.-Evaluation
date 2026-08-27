import React from 'react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface Professor {
  id: string;
  name: string;
  email?: string;
  password?: string;
  isSystemAdmin?: boolean;
}

// RubricItem interface updated to include category and 4 evaluation levels
export interface RubricItem {
  id: string;
  category?: string;
  criteria: string;
  maxScore: number;
  description?: string;
  level4?: string; // Outstanding (100%)
  level3?: string; // Good (75%)
  level2?: string; // Fair (50%)
  level1?: string; // Poor (25%)
}

// StudentProject interface updated to include rubricDetails for tracking granular scores
export interface StudentProject {
  id: string;
  studentName: string;
  studentId: string;
  topicName: string;
  instructorId?: string;
  reviewerId?: string;
  committeeIds: string[];
  // Mock grades for the result page
  grades?: {
    instructor?: number;
    reviewer?: number;
    committee?: Record<string, number>; // map professorId to score
  };
  // Added rubricDetails to store score per criteria for different roles
  rubricDetails?: {
    instructor?: Record<string, number>; // criteriaId -> score
    reviewer?: Record<string, number>; // criteriaId -> score
    committee?: Record<string, Record<string, number>>; // professorId -> criteriaId -> score
  };
}

export interface GradingWeights {
  instructor: number;
  reviewer: number;
  committee: number;
}

export interface EvaluationTask {
  id: string;
  name: string;
  courseCode: string;
  semester: string;
  lastModified: string;
  progress: number; // 0 to 100
  status: 'active' | 'completed' | 'draft';
}