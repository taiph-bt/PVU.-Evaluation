
import React, { useState, useRef, useEffect } from 'react';
import { db, doc, setDoc, getDoc } from '../services/firebase';
import { EvaluationTask, Professor, StudentProject, GradingWeights, RubricItem } from '../types';

type ViewState = 'menu' | 'create' | 'saved' | 'manage' | 'evaluation' | 'grading';
type SubTab = 'management' | 'result';
type EvaluationRoleTab = 'instructor' | 'reviewer' | 'committee';
type ManageTab = 'faculty' | 'students' | 'rubrics';

// --- Rubric Templates ---

const JUNIOR_SENIOR_RUBRIC_DEFAULT: Record<EvaluationRoleTab, RubricItem[]> = {
    instructor: [
        { id: 'inst_1', category: 'General', criteria: 'Problem and Planning', maxScore: 20, level4: 'Excellent: Clear goals. Optimal method. Detailed timeline', level3: 'Good: Defined goals. Proper method. Realistic timeline', level2: 'Developing: Vague goals. Weak method. Sparse timeline', level1: 'Unsatisfactory: No goals. Invalid method. No timeline' },
        { id: 'inst_2', category: 'General', criteria: 'Technical and Algorithm', maxScore: 30, level4: 'Excellent: Complex tech. Optimized logic. High innovation', level3: 'Good: Correct tech. Logical. Meets requirements', level2: 'Developing: Basic tech. Minor logic errors. Low depth', level1: 'Unsatisfactory: Incorrect tech. Major errors. No depth' },
        { id: 'inst_3', category: 'General', criteria: 'Execution and Results', maxScore: 20, level4: 'Excellent: 100% complete. Robust. Deep evaluation', level3: 'Good: Mostly complete. Stable. Adequate evaluation', level2: 'Developing: Partial. Buggy. Surface evaluation', level1: 'Unsatisfactory: Not functional. No results. No evaluation' },
        { id: 'inst_4', category: 'General', criteria: 'Process and Docs', maxScore: 15, level4: 'Excellent: Professional docs. On time. Well organized', level3: 'Good: Complete docs. On time. Clear organization', level2: 'Developing: Missing docs. Delayed. Poor organization', level1: 'Unsatisfactory: Messy docs. Late. No evidence of work' },
        { id: 'inst_5', category: 'General', criteria: 'Presentation and QA', maxScore: 15, level4: 'Excellent: Compelling delivery. Pro slides. Sharp defense', level3: 'Good: Clear delivery. Good slides. Confident answers', level2: 'Developing: Hesitant. Weak slides. Vague answers', level1: 'Unsatisfactory: Poor delivery. Messy slides. No defense' }
    ],
    reviewer: [
        { id: 'rev_1', category: 'General', criteria: 'Problem and Analysis', maxScore: 25, level4: 'Excellent: Excellent basic science application. Deep design analysis', level3: 'Good: Competent science application. Clear design analysis', level2: 'Developing: Moderate science knowledge. Partial design analysis', level1: 'Unsatisfactory: Unable to apply science. No design analysis' },
        { id: 'rev_2', category: 'General', criteria: 'Design and Implementation', maxScore: 30, level4: 'Excellent: Full implementation. Future design mindset. Optimized', level3: 'Good: Acceptable implementation. Satisfies most constraints', level2: 'Developing: Incomplete implementation. Satisfies few constraints', level1: 'Unsatisfactory: Bad implementation. Fails requirements' },
        { id: 'rev_3', category: 'General', criteria: 'Ethics and Global Impact', maxScore: 15, level4: 'Excellent: Original work. Wide references. Detailed global impact', level3: 'Good: Mostly original. Proper references. Identifies global impact', level2: 'Developing: Many copied parts. Poor references. Weak global impact', level1: 'Unsatisfactory: Plagiarism. No references. No global impact awareness' },
        { id: 'rev_4', category: 'General', criteria: 'Technical Tools and Study', maxScore: 15, level4: 'Excellent: Advanced tools used. High self-study application', level3: 'Good: Essential tools used. Some self-study application', level2: 'Developing: Basic tools only. No application of new knowledge', level1: 'Unsatisfactory: No supporting tools. Only uses course material' },
        { id: 'rev_5', category: 'General', criteria: 'Report and Communication', maxScore: 15, level4: 'Excellent: Logical structure. Clear ideas. Precise explanation', level3: 'Good: Clear structure. Mostly consistent. Good explanation', level2: 'Developing: Unclear structure. Lack of data. Weak explanation', level1: 'Unsatisfactory: Inappropriate structure. No data. Unclear content' }
    ],
    committee: [
        { id: 'com_1', category: 'General', criteria: 'Technical Foundations', maxScore: 25, level4: 'Excellent: Outstanding science application. Deep design analysis', level3: 'Good: Competent science application. Clear design analysis', level2: 'Developing: Moderate science knowledge. Partial design analysis', level1: 'Unsatisfactory: Unable to apply science. No design analysis' },
        { id: 'com_2', category: 'General', criteria: 'Project Execution', maxScore: 20, level4: 'Excellent: Complete implementation. Satisfies all constraints', level3: 'Good: Acceptable implementation. Satisfies most constraints', level2: 'Developing: Partial implementation. Some constraints missed', level1: 'Unsatisfactory: Failed implementation. Does not meet requirements' },
        { id: 'com_3', category: 'General', criteria: 'Q&A and Critical Thinking', maxScore: 30, level4: 'Excellent: Clear and accurate answers. Strong defense logic', level3: 'Good: Accurate answers for basic questions. Calm defense', level2: 'Developing: Can only answer simple questions. Weak logic', level1: 'Unsatisfactory: Unable to answer or defend the project' },
        { id: 'com_4', category: 'General', criteria: 'Presentation and Slides', maxScore: 15, level4: 'Excellent: Fluent delivery. Sharp visuals. No grammar errors', level3: 'Good: Confident delivery. Good visuals. Minor errors', level2: 'Developing: Hesitant delivery. Boring slides. Some errors', level1: 'Unsatisfactory: Not confident. Blurry visuals. Many errors' },
        { id: 'com_5', category: 'General', criteria: 'Tools and Self-study', maxScore: 10, level4: 'Excellent: Comprehensive tool use. Advanced self-study', level3: 'Good: Good tool use. Adequate self-study', level2: 'Developing: Basic tool use. Course materials only', level1: 'Unsatisfactory: No tool understanding. No self-study evidence' }
    ]
};

const FINAL_PROJECT_RUBRIC_DEFAULT: Record<EvaluationRoleTab, RubricItem[]> = {
    instructor: [
        { id: 'cap_inst_1', category: 'General', criteria: 'Technical and Design', maxScore: 25, level4: 'Outstanding science application. Deep design analysis. Satisfies all constraints. Future-ready solution', level3: 'Competent science application. Clear design analysis. Satisfies most constraints', level2: 'Moderate science knowledge. Partial design analysis. Weak constraint satisfaction', level1: 'Unable to apply science. No design analysis. Fails requirements' },
        { id: 'cap_inst_2', category: 'General', criteria: 'Implementation and Results', maxScore: 25, level4: 'Complete implementation. Satisfies all requirements. Robust performance. Deep evaluation', level3: 'Acceptable implementation. Satisfies almost requirements. Stable performance. Clear evaluation', level2: 'Partial implementation. Satisfies some requirements. Buggy performance. Surface evaluation', level1: 'Incomplete implementation. Fails core requirements. Significant bugs. No evaluation' },
        { id: 'cap_inst_3', category: 'General', criteria: 'Report and Communication', maxScore: 15, level4: 'Logical report structure. Perfectly connected ideas. Precise explanation. Clear supporting data', level3: 'Clear report structure. Mostly consistent ideas. Good explanation. Adequate data', level2: 'Unclear report structure. Inconsistent ideas. Weak explanation. Lack of data', level1: 'Inappropriate report structure. Disconnected ideas. No data. Unclear content' },
        { id: 'cap_inst_4', category: 'General', criteria: 'Ethics and Global Impact', maxScore: 15, level4: 'Original work. Professional referencing. Detailed global impact analysis. High ethical standards', level3: 'Mostly original. Proper referencing. Identifies variety of global impacts. Good ethical awareness', level2: 'Largely copied. Failed referencing. Aware of few global impacts. Low ethical standards', level1: 'Plagiarism. No referencing. Unaware of engineering impacts' },
        { id: 'cap_inst_5', category: 'General', criteria: 'Tools and Self-study', maxScore: 20, level4: 'Comprehensive tool mastery. Innovative use. Search and apply advanced self-study knowledge', level3: 'Good tool mastery. Standard use. Search and apply self-study knowledge', level2: 'Basic tool mastery. Uses only provided materials. Read but not apply new knowledge', level1: 'No tool understanding. Only use course curriculum. No self-study' }
    ],
    reviewer: [
        { id: 'cap_rev_1', category: 'General', criteria: 'Scientific and Design', maxScore: 25, level4: 'Outstanding science application. Deep and full design analysis. Future-ready solution', level3: 'Competent science application. Clear design analysis. Satisfies new constraints', level2: 'Moderate science knowledge. Partial design analysis. Cannot satisfy new constraints', level1: 'Unable to apply science. No design analysis. Fails requirements' },
        { id: 'cap_rev_2', category: 'General', criteria: 'Technical Implementation', maxScore: 30, level4: 'Complete implementation. Satisfies all requirements and constraints. Robust performance', level3: 'Acceptable implementation. Satisfies almost requirements and constraints. Stable performance', level2: 'Partial implementation. Satisfies some requirements. Buggy performance', level1: 'Incomplete implementation. Fails core requirements. Significant bugs' },
        { id: 'cap_rev_3', category: 'General', criteria: 'Report and Data', maxScore: 15, level4: 'Logical report structure. Perfectly connected ideas. Precise explanation. Strong supporting data', level3: 'Clear report structure. Mostly consistent ideas. Good explanation. Adequate data', level2: 'Unclear report structure. Inconsistent ideas. Weak explanation. Lack of data', level1: 'Inappropriate report structure. Disconnected ideas. No data. Unclear content' },
        { id: 'cap_rev_4', category: 'General', criteria: 'Ethics and Global Impact', maxScore: 20, level4: 'Original work. Professional referencing. Detailed global impact analysis. High ethical standards', level3: 'Mostly original. Proper referencing. Identifies variety of global impacts. Good ethical awareness', level2: 'Largely copied. Failed referencing. Aware of few global impacts. Low ethical standards', level1: 'Plagiarism. No referencing. Unaware of engineering impacts. Ethical violation' },
        { id: 'cap_rev_5', category: 'General', criteria: 'Tools and Self-study', maxScore: 10, level4: 'Comprehensive tool mastery. Innovative use. Deep self-study knowledge application', level3: 'Good tool mastery. Standard use. Evidence of self-study knowledge application', level2: 'Basic tool mastery. Uses only course materials. Read but not apply new knowledge', level1: 'No tool understanding. No self-study evidence. Only course curriculum' }
    ],
    committee: [
        { id: 'cap_com_1', category: 'General', criteria: 'Scientific Application', maxScore: 25, level4: 'Outstanding science knowledge. Optimal design analysis. Future-ready solution', level3: 'Competent science knowledge. Clear design analysis. Satisfies constraints', level2: 'Moderate science knowledge. Partial design analysis. Weak constraints', level1: 'Unable to apply science. No design analysis. Fails requirements' },
        { id: 'cap_com_2', category: 'General', criteria: 'Implementation and Results', maxScore: 20, level4: 'Complete implementation. Satisfies all requirements. Robust performance', level3: 'Acceptable implementation. Satisfies most requirements. Stable performance', level2: 'Partial implementation. Missing key features. Minor bugs', level1: 'Incomplete implementation. Fails core requirements. Significant bugs' },
        { id: 'cap_com_3', category: 'General', criteria: 'Q&A and Defense', maxScore: 30, level4: 'Excellent listening. Accurate answers. Strong and logical defense', level3: 'Good listening. Accurate answers for basic questions. Calm defense', level2: 'Careless listening. Answers some basic questions. Weak logic', level1: 'Unable to answer questions. No defense capability. Lack of understanding' },
        { id: 'cap_com_4', category: 'General', criteria: 'Presentation and Slides', maxScore: 15, level4: 'Logical structure. Professional visuals. Fluent delivery. Sharp illustrations', level3: 'Clear structure. Good visuals. Confident delivery. Minor slide errors', level2: 'Unclear structure. Boring visuals. Hesitant delivery. Some spelling errors', level1: 'Inappropriate structure. Blurry visuals. Not confident. Many errors' },
        { id: 'cap_com_5', category: 'General', criteria: 'Tools and Self-study', maxScore: 10, level4: 'Comprehensive tool mastery. Advanced self-study application. Innovative use', level3: 'Good tool mastery. Adequate self-study application. Standard use', level2: 'Basic tool mastery. Uses only provided materials. No application', level1: 'No tool understanding. No evidence of self-study or new knowledge' }
    ]
};

const Projects: React.FC = () => {
  const [view, setView] = useState<ViewState>('menu');
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('management');
  const [professors, setProfessors] = useState<Professor[]>([{ id: 'admin-001', name: 'Administrator', password: '1234', isSystemAdmin: true }]);
  const [tasks, setTasks] = useState<EvaluationTask[]>([]);
  const [students, setStudents] = useState<StudentProject[]>([]);
  const [newProfName, setNewProfName] = useState('');
  const [newProfPassword, setNewProfPassword] = useState('');
  const [newStudentData, setNewStudentData] = useState({ name: '', id: '', topic: '' });
  const [activeManageTab, setActiveManageTab] = useState<ManageTab>('faculty');
  const [activeRubricRole, setActiveRubricRole] = useState<EvaluationRoleTab>('instructor');
  const [rubrics, setRubrics] = useState<Record<EvaluationRoleTab, RubricItem[]>>(JUNIOR_SENIOR_RUBRIC_DEFAULT);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginCredentials, setLoginCredentials] = useState({ userId: '', password: '' });
  const [currentUser, setCurrentUser] = useState<Professor | null>(null);
  const [evaluationTab, setEvaluationTab] = useState<EvaluationRoleTab>('instructor');
  const [weights, setWeights] = useState<GradingWeights>({ instructor: 25, reviewer: 25, committee: 50 });
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [currentScores, setCurrentScores] = useState<Record<string, number>>({});
  const [formData, setFormData] = useState({ projectType: 'Junior project', className: '', sheetName: '', academicYear: '', semester: '', batch: '', defenseDate: '' });
  
  // Cloud Sync State


  const profFileRef = useRef<HTMLInputElement>(null);
  const studentFileRef = useRef<HTMLInputElement>(null);
  const rubricFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const isFinal = formData.projectType.toLowerCase().includes('final');
    setRubrics(JSON.parse(JSON.stringify(isFinal ? FINAL_PROJECT_RUBRIC_DEFAULT : JUNIOR_SENIOR_RUBRIC_DEFAULT)));
  }, [formData.projectType]);

  // Load Cloud Config from Local Storage on mount
  useEffect(() => {
    const savedUrl = localStorage.getItem('pvu_cloud_url');
    if (savedUrl) setCloudUrl(savedUrl);
    
    const savedTime = localStorage.getItem('pvu_last_sync');
    if (savedTime) setLastSyncTime(savedTime);
  }, []);

  const getRubric = (role: EvaluationRoleTab) => rubrics[role];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: EvaluationTask = { id: `task-${Date.now()}`, name: formData.className, courseCode: formData.projectType, semester: `${formData.academicYear} - S${formData.semester}`, lastModified: new Date().toLocaleDateString(), progress: 0, status: 'active' };
    setTasks(prev => [...prev, newTask]);
    setStudents([]); 
    setWeights({ instructor: 25, reviewer: 25, committee: 50 });
    // Default sheet name if empty
    setFormData(prev => ({ ...prev, sheetName: prev.sheetName || `${prev.className}_Data` }));
    setView('manage');
    setActiveSubTab('management');
  };

  const loadTask = (task: EvaluationTask) => {
      setFormData(prev => ({ ...prev, className: task.name, projectType: task.courseCode, sheetName: `${task.name}_Data` }));
      setView('manage');
  };

  const handleUpdateCriteria = (role: EvaluationRoleTab, id: string, field: keyof RubricItem, value: any) => {
      setRubrics(prev => ({ ...prev, [role]: prev[role].map(item => item.id === id ? { ...item, [field]: value } : item) }));
  };

  const handleAddCriteria = (role: EvaluationRoleTab) => {
      const newId = `custom_${role}_${Date.now()}`;
      setRubrics(prev => ({ ...prev, [role]: [...prev[role], { id: newId, category: 'General', criteria: 'New Criteria', maxScore: 10, level4: 'Excellent', level3: 'Good', level2: 'Fair', level1: 'Poor' }] }));
  };

  const handleDeleteCriteria = (role: EvaluationRoleTab, id: string) => {
      setRubrics(prev => ({ ...prev, [role]: prev[role].filter(item => item.id !== id) }));
  };

  const handleProfCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim() !== '');
      const newProfs: Professor[] = lines.slice(1).map((line, idx) => {
        const parts = line.split(',').map(p => p.trim());
        return { id: `new-p-${Date.now()}-${idx}`, name: parts[0] || 'Unknown', password: parts[1] || '1234' };
      });
      setProfessors(prev => [...prev, ...newProfs]);
    };
    reader.readAsText(file);
    if(profFileRef.current) profFileRef.current.value = '';
  };

  const handleStudentCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
        const text = event.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        const allProfIds = professors.filter(p => !p.isSystemAdmin).map(p => p.id);
        const newStudents: StudentProject[] = lines.slice(1).map((line, idx) => {
            const parts = line.split(',').map(p => p.trim());
            return { id: `new-s-${Date.now()}-${idx}`, studentId: parts[0] || '', studentName: parts[1] || 'Unknown', topicName: parts[2] || 'Untitled Topic', committeeIds: [...allProfIds] };
        });
        setStudents(prev => [...prev, ...newStudents]);
    };
    reader.readAsText(file);
    if(studentFileRef.current) studentFileRef.current.value = '';
  };

  const handleRubricCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const lines = content.split('\n').filter(l => l.trim());
      if (lines.length <= 1) return;
      const newItems: RubricItem[] = lines.slice(1).map((line, idx) => {
        const [criteria, maxScore, l4, l3, l2, l1] = line.split(',').map(s => s.trim());
        return {
          id: `imp-${Date.now()}-${idx}`,
          category: 'General',
          criteria: criteria || 'New Criteria',
          maxScore: parseInt(maxScore) || 10,
          level4: l4 || '',
          level3: l3 || '',
          level2: l2 || '',
          level1: l1 || ''
        };
      });
      setRubrics(prev => ({ ...prev, [activeRubricRole]: newItems }));
    };
    reader.readAsText(file);
    if(rubricFileRef.current) rubricFileRef.current.value = '';
  };

  const addProfessor = () => { if (!newProfName.trim() || !newProfPassword.trim()) return; setProfessors(prev => [...prev, { id: `p-${Date.now()}`, name: newProfName.trim(), password: newProfPassword.trim() }]); setNewProfName(''); setNewProfPassword(''); };
  const removeProfessor = (id: string) => { if (professors.find(p => p.id === id)?.isSystemAdmin) return; setProfessors(prev => prev.filter(p => p.id !== id)); };
  const addStudent = () => { if (!newStudentData.name || !newStudentData.id) return; setStudents(prev => [...prev, { id: `s-${Date.now()}`, studentId: newStudentData.id, studentName: newStudentData.name, topicName: newStudentData.topic || "Untitled", committeeIds: professors.filter(p => !p.isSystemAdmin).map(p => p.id) }]); setNewStudentData({ name: '', id: '', topic: '' }); };
  const removeStudent = (id: string) => { setStudents(prev => prev.filter(s => s.id !== id)); };

  const workspaceFileRef = useRef<HTMLInputElement>(null);

  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  const handleCloudSync = async () => {
      if(!formData.sheetName) return alert("Please specify a Cloud Workspace ID in Setup.");
      
      setIsSyncing(true);
      try {
          const workspaceData = { version: "1.0", formData, professors, students, rubrics, weights, settings };
          await setDoc(doc(db, "workspaces", formData.sheetName), workspaceData);
          
          const now = new Date().toLocaleString();
          setLastSyncTime(now);
          alert(`Upload Successful: Data saved to cloud workspace "${formData.sheetName}".`);
      } catch(e) {
          console.error(e);
          alert("Sync Error: Could not connect to the cloud database.");
      }
      setIsSyncing(false);
  };

  const handleCloudLoad = async () => {
      if(!formData.sheetName) return alert("Please specify a Cloud Workspace ID to load from.");
      
      setIsSyncing(true);
      try {
          const docSnap = await getDoc(doc(db, "workspaces", formData.sheetName));
          
          if (docSnap.exists()) {
               const data = docSnap.data();
               if (data.professors) setProfessors(data.professors);
               if (data.students) setStudents(data.students);
               if (data.rubrics) setRubrics(data.rubrics);
               if (data.weights) setWeights(data.weights);
               if (data.settings) setSettings(data.settings);
               if (data.formData) setFormData(data.formData);
               alert(`Download Complete: Data restored from cloud workspace "${formData.sheetName}".`);
          } else {
               alert(`No data found in cloud workspace "${formData.sheetName}".`);
          }
      } catch(e) {
          console.error(e);
          alert("Load Error: Could not retrieve data from cloud.");
      }
      setIsSyncing(false);
  };

  const handleExportWorkspace = () => {
      const workspaceData = { version: "1.0", formData, professors, students, rubrics, weights, settings };
      const blob = new Blob([JSON.stringify(workspaceData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `PVU_Batch_${new Date().toISOString().split('T')[0]}.pvu`;
      link.click();
      URL.revokeObjectURL(url);
  };

  const handleImportWorkspace = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const data = JSON.parse(event.target?.result as string);
              if (data.professors) setProfessors(data.professors);
              if (data.students) setStudents(data.students);
              if (data.rubrics) setRubrics(data.rubrics);
              if (data.weights) setWeights(data.weights);
              if (data.settings) setSettings(data.settings);
              if (data.formData) setFormData(data.formData);
              alert("Batch file loaded successfully!");
          } catch (err) {
              alert("Invalid batch file format.");
          }
      };
      reader.readAsText(file);
      if(workspaceFileRef.current) workspaceFileRef.current.value = '';
  };

  const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      const user = professors.find(p => p.id === loginCredentials.userId);
      if (user && user.password === loginCredentials.password) {
          setCurrentUser(user); setShowLoginModal(false); setLoginCredentials({ userId: '', password: '' });
          if (user.isSystemAdmin) setView('menu'); else { setView('evaluation'); setEvaluationTab('instructor'); }
      } else alert("Invalid credentials.");
  };

  const handleLogout = () => { setCurrentUser(null); setView('menu'); };

  const handleStartEvaluation = (studentId: string) => {
      setSelectedStudentId(studentId);
      const student = students.find(s => s.id === studentId);
      if (student && currentUser) {
          let scores = {};
          if (evaluationTab === 'instructor') scores = student.rubricDetails?.instructor || {};
          else if (evaluationTab === 'reviewer') scores = student.rubricDetails?.reviewer || {};
          else if (evaluationTab === 'committee') scores = student.rubricDetails?.committee?.[currentUser.id] || {};
          setCurrentScores(scores);
      } else setCurrentScores({});
      setView('grading');
  };

  const handleLevelSelect = (criteriaId: string, levelValue: number, maxScore: number) => {
      const score = (levelValue / 4) * maxScore;
      setCurrentScores(prev => ({ ...prev, [criteriaId]: score }));
  };

  const handleSubmitGrade = () => {
      if (!selectedStudentId || !currentUser) return;
      const rubric = getRubric(evaluationTab);
      const totalScore = rubric.reduce((acc, item) => acc + (currentScores[item.id] || 0), 0);
      setStudents(prev => prev.map(s => {
          if (s.id !== selectedStudentId) return s;
          const ns = { ...s, grades: { ...s.grades }, rubricDetails: { ...s.rubricDetails } };
          if (!ns.grades) ns.grades = {}; if (!ns.grades.committee) ns.grades.committee = {};
          if (!ns.rubricDetails) ns.rubricDetails = {}; if (!ns.rubricDetails.committee) ns.rubricDetails.committee = {};
          if (evaluationTab === 'instructor') { ns.grades.instructor = totalScore; ns.rubricDetails.instructor = currentScores; }
          else if (evaluationTab === 'reviewer') { ns.grades.reviewer = totalScore; ns.rubricDetails.reviewer = currentScores; }
          else if (evaluationTab === 'committee') { ns.grades.committee[currentUser.id] = totalScore; ns.rubricDetails.committee[currentUser.id] = currentScores; }
          return ns;
      }));
      setView('evaluation');
      setSelectedStudentId(null);
  };

  const calculateResult = (student: StudentProject) => {
    const iGrade = student.grades?.instructor || 0;
    const rGrade = student.grades?.reviewer || 0;
    const cGrades = Object.values(student.grades?.committee || {});
    const cAvg = cGrades.length > 0 ? cGrades.reduce((a, b) => a + b, 0) / cGrades.length : 0;
    const final = (iGrade * (weights.instructor / 100)) + (rGrade * (weights.reviewer / 100)) + (cAvg * (weights.committee / 100));
    return { cAvg: cAvg.toFixed(2), final: final.toFixed(2) };
  };

  const exportToCSV = () => {
    const headers = ['Student Name', 'Student ID', 'Topic', 'Instructor Score', 'Reviewer Score', 'Committee Avg', 'Final Grade'];
    const rows = students.map(s => {
      const result = calculateResult(s);
      return [s.studentName, s.studentId, s.topicName, s.grades?.instructor || 0, s.grades?.reviewer || 0, result.cAvg, result.final];
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${formData.className || 'results'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const updateStudentRole = (studentId: string, roleField: 'instructorId' | 'reviewerId', professorId: string) => {
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, [roleField]: professorId } : s));
  };

  const toggleCommitteeMember = (studentId: string, professorId: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      const committeeIds = s.committeeIds || [];
      const newIds = committeeIds.includes(professorId) ? committeeIds.filter(id => id !== professorId) : [...committeeIds, professorId];
      return { ...s, committeeIds: newIds };
    }));
  };
  
  // --- Cloud Logic ---
  
  const handleSaveCloudConfig = () => {
      localStorage.setItem('pvu_cloud_url', cloudUrl);
      setShowCloudSettings(false);
      alert("Cloud connection updated.");
  };



  const renderGradingView = () => {
      if (!selectedStudentId || !currentUser) return null;
      const student = students.find(s => s.id === selectedStudentId);
      if (!student) return null;
      const rubric = getRubric(evaluationTab);
      const totalScore = rubric.reduce((acc, item) => acc + (currentScores[item.id] || 0), 0);
      const maxPossible = rubric.reduce((acc, item) => acc + item.maxScore, 0);

      return (
          <div className="animate-fade-in max-w-6xl mx-auto pb-12 pt-2">
              <div className="mb-4 flex items-center justify-between bg-white p-3 rounded-xl border border-slate-300 shadow-sm">
                   <button onClick={() => setView('evaluation')} className="text-slate-900 hover:text-indigo-700 font-bold text-sm flex items-center gap-2 uppercase tracking-wider">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
                        Exit
                    </button>
                    <div className="text-right">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Role</span>
                        <div className="text-xs font-black text-indigo-700 uppercase">{evaluationTab}</div>
                    </div>
              </div>

              <div className="bg-slate-900 rounded-xl p-6 mb-6 text-white shadow-lg border border-slate-800">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="max-w-2xl text-center md:text-left">
                          <h1 className="text-xl font-black mb-1 uppercase tracking-tight">{student.topicName}</h1>
                          <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 text-indigo-300 text-[10px] font-black uppercase">
                              <span className="bg-white/10 px-2 py-1 rounded">{student.studentName}</span>
                              <span className="bg-white/10 px-2 py-1 rounded">{student.studentId}</span>
                          </div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-4 border border-white/10 min-w-[120px] text-center">
                           <div className="text-[10px] uppercase font-black text-slate-400 mb-1">Score</div>
                           <div className="text-3xl font-black">{totalScore.toFixed(0)}<span className="text-sm opacity-50 ml-1">/{maxPossible}</span></div>
                      </div>
                  </div>
              </div>

              <div className="space-y-3">
                  {rubric.map((item) => {
                        const currentCriteriaScore = currentScores[item.id] || 0;
                        const selectedLevel = currentCriteriaScore === 0 ? 0 : Math.round((currentCriteriaScore / item.maxScore) * 4);
                        const activeLevelDescription = selectedLevel === 4 ? item.level4 : selectedLevel === 3 ? item.level3 : selectedLevel === 2 ? item.level2 : item.level1;
                        
                        return (
                            <div key={item.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-3 hover:border-indigo-300 transition-all">
                                <div className="flex flex-col md:flex-row md:items-start gap-4">
                                    {/* Left Side: Name and Rating */}
                                    <div className="md:w-1/3 shrink-0">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-tight truncate max-w-[200px]" title={item.criteria}>{item.criteria}</h4>
                                            <span className="text-[9px] font-black text-slate-400 uppercase ml-2 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">[{item.maxScore}]</span>
                                        </div>
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4].map((star) => (
                                                <button 
                                                    key={star}
                                                    onClick={() => handleLevelSelect(item.id, star, item.maxScore)}
                                                    className={`transition-all transform active:scale-90 ${selectedLevel >= star ? 'text-amber-400' : 'text-slate-200'} hover:text-amber-500`}
                                                >
                                                    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24">
                                                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
                                                    </svg>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Right Side: Description */}
                                    <div className="flex-1">
                                        <div className="bg-slate-50 border border-slate-100 rounded-md p-2 min-h-[50px] flex items-center shadow-inner">
                                            {selectedLevel > 0 ? (
                                                <p className="text-[10px] font-bold text-slate-700 leading-tight">
                                                    <span className="font-black text-indigo-600 mr-2 uppercase tracking-widest bg-white px-1 py-0.5 rounded border border-indigo-100 shadow-sm">L0{selectedLevel}</span>
                                                    {activeLevelDescription}
                                                </p>
                                            ) : (
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic opacity-60">Assign a rating to view standard...</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                  })}
              </div>
              
              <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-5xl px-4 z-[60]">
                  <div className="bg-indigo-700 rounded-xl p-3 flex justify-between items-center shadow-2xl border border-indigo-600">
                      <div className="text-white ml-2 flex items-center gap-3">
                          <div className="text-[10px] font-black uppercase text-indigo-200">Task Status</div>
                          <div className="text-xs font-black uppercase tracking-wider">
                              {Object.keys(currentScores).length} / {rubric.length} Criteria Filled
                          </div>
                      </div>
                      <button onClick={handleSubmitGrade} className="px-8 py-2.5 bg-white text-indigo-700 rounded-lg font-black text-xs uppercase tracking-widest shadow-lg hover:bg-indigo-50 active:scale-95 transition-all">
                          Finalize Grades
                      </button>
                  </div>
              </div>
          </div>
      );
  };

  const renderEvaluationView = () => {
    if (!currentUser) return null;
    const lists = { instructor: students.filter(s => s.instructorId === currentUser.id), reviewer: students.filter(s => s.reviewerId === currentUser.id), committee: students.filter(s => s.committeeIds?.includes(currentUser.id)) };
    const activeList = lists[evaluationTab];

    return (
      <div className="animate-fade-in max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-300 p-4 mb-4 flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight">Evaluator Workspace</h2>
            <div className="h-4 w-px bg-slate-300 hidden md:block"></div>
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Prof. {currentUser.name}</p>
          </div>

          <div className="flex items-center gap-3">
               <div className="flex items-center gap-2">
                   <button onClick={handleCloudLoad} disabled={isSyncing} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-black uppercase border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1 transition-colors">
                       <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>
                       Sync Cloud
                   </button>
                   <button onClick={handleCloudSync} disabled={isSyncing} className="px-3 py-1.5 bg-blue-600 text-white rounded text-[9px] font-black uppercase shadow hover:bg-blue-700 flex items-center gap-1 transition-colors">
                       <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
                       Push Cloud
                   </button>
               </div>
               <div className="h-6 w-px bg-slate-300 mx-2"></div>
               <button onClick={handleLogout} className="text-xs font-black text-red-600 uppercase tracking-widest hover:underline px-3 py-1">Logout</button>
          </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-300 mb-4 w-fit">
            {(['instructor', 'reviewer', 'committee'] as EvaluationRoleTab[]).map((role) => (
              <button key={role} onClick={() => setEvaluationTab(role)} className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${evaluationTab === role ? 'bg-white text-indigo-700 shadow-sm border border-slate-300' : 'text-slate-500 hover:text-slate-800'}`}>
                {role}
                <span className={`px-1.5 py-0.5 rounded text-[10px] ${evaluationTab === role ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-600'}`}>{lists[role].length}</span>
              </button>
            ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Student Info</th>
                <th className="px-6 py-3 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Topic</th>
                <th className="px-6 py-3 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">My Assigned Score</th>
                <th className="px-6 py-3 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {activeList.map((s) => {
                let currentScore: number | undefined;
                if (evaluationTab === 'instructor') currentScore = s.grades?.instructor;
                else if (evaluationTab === 'reviewer') currentScore = s.grades?.reviewer;
                else if (evaluationTab === 'committee') currentScore = s.grades?.committee?.[currentUser.id];
                const isGraded = currentScore !== undefined;

                return (
                  <tr key={s.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="text-sm font-black text-slate-900 uppercase">{s.studentName}</div>
                      <div className="text-[10px] font-bold text-indigo-600 uppercase mt-0.5">ID: {s.studentId}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="text-xs font-bold text-slate-700 italic line-clamp-1 max-w-md leading-relaxed">"{s.topicName}"</div>
                    </td>
                    <td className="px-6 py-3 text-center">
                      {isGraded ? (
                        <div className="inline-flex items-center gap-2">
                          <span className="text-base font-black text-emerald-600">{currentScore?.toFixed(1)}</span>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">PTS</span>
                        </div>
                      ) : (
                        <span className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">UNGRADED</span>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <button onClick={() => handleStartEvaluation(s.id)} className={`px-5 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${isGraded ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                        {isGraded ? 'Edit' : 'Evaluate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {activeList.length === 0 && (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-black uppercase tracking-widest text-xs">No student assignments found for this role</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderResultTab = () => {
    const instScale = rubrics.instructor.reduce((a, b) => a + b.maxScore, 0);
    const revScale = rubrics.reviewer.reduce((a, b) => a + b.maxScore, 0);
    const commScale = rubrics.committee.reduce((a, b) => a + b.maxScore, 0);
    const committeeProfs = professors.filter(p => !p.isSystemAdmin);

    return (
        <div className="animate-fade-in pb-4">
            <div className="bg-white rounded-xl shadow-md border border-slate-300 overflow-hidden">
                <div className="px-6 py-3 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                    <h3 className="text-sm font-black text-slate-900 uppercase">Grades Registry Dashboard</h3>
                    <div className="flex gap-2">
                         <button onClick={handleCloudLoad} disabled={isSyncing} className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded text-[10px] font-black uppercase hover:bg-blue-100 transition-all border border-blue-100">Sync Cloud</button>
                         <button onClick={exportToCSV} className="px-4 py-1.5 bg-emerald-600 text-white rounded text-[10px] font-black uppercase hover:bg-emerald-700 transition-all">Export CSV</button>
                    </div>
                </div>
                <div className="overflow-x-auto max-h-[75vh]">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-900 text-white sticky top-0 z-20">
                            <tr>
                                <th rowSpan={2} className="px-4 py-4 text-left text-[10px] font-black uppercase tracking-widest border-r border-white/10">Student Profile</th>
                                <th rowSpan={2} className="px-4 py-4 text-left text-[10px] font-black uppercase tracking-widest border-r border-white/10">Project Topic</th>
                                <th className="px-3 py-2 text-center text-[10px] font-black uppercase tracking-widest border-b border-white/10 bg-white/5 whitespace-nowrap">
                                  Instructor ({weights.instructor}%)
                                </th>
                                <th className="px-3 py-2 text-center text-[10px] font-black uppercase tracking-widest border-b border-white/10 bg-white/5 whitespace-nowrap">
                                  Reviewer ({weights.reviewer}%)
                                </th>
                                <th colSpan={committeeProfs.length + 1} className="px-3 py-2 text-center text-[10px] font-black uppercase tracking-widest border-b border-white/10 bg-white/5 whitespace-nowrap">
                                  Committee Evaluation ({weights.committee}%)
                                </th>
                                <th rowSpan={2} className="px-4 py-4 text-center text-[10px] font-black uppercase tracking-widest bg-slate-950 border-l border-white/10">Total Grade</th>
                            </tr>
                            <tr>
                                <th className="px-3 py-2 text-center text-[9px] font-black text-slate-400 border-l border-white/10 uppercase tracking-tighter">Scale:{instScale}</th>
                                <th className="px-3 py-2 text-center text-[9px] font-black text-slate-400 border-l border-white/10 uppercase tracking-tighter">Scale:{revScale}</th>
                                {committeeProfs.map(p => (
                                    <th key={p.id} className="px-2 py-2 text-center text-[8px] font-black text-indigo-300 uppercase border-l border-white/10 truncate max-w-[70px]">{p.name}</th>
                                ))}
                                <th className="px-3 py-2 text-center text-[9px] font-black text-slate-400 border-l border-white/10 uppercase tracking-tighter">AVG ({commScale})</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {students.map((student) => {
                                const result = calculateResult(student);
                                return (
                                    <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-2 border-r border-slate-100">
                                          <div className="text-[11px] font-black text-slate-900 uppercase truncate max-w-[120px]">{student.studentName}</div>
                                          <div className="text-[9px] font-bold text-indigo-600">{student.studentId}</div>
                                        </td>
                                        <td className="px-4 py-2 text-[10px] font-bold text-slate-600 italic border-r border-slate-100 truncate max-w-[200px]">"{student.topicName}"</td>
                                        <td className="px-3 py-2 text-center font-black text-slate-900 text-xs">
                                            {student.grades?.instructor !== undefined ? student.grades.instructor.toFixed(1) : (
                                                <span className="text-[9px] font-bold text-slate-400 normal-case leading-tight block">
                                                    {professors.find(p => p.id === student.instructorId)?.name || '—'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-center font-black text-slate-900 text-xs border-l border-slate-100">
                                            {student.grades?.reviewer !== undefined ? student.grades.reviewer.toFixed(1) : (
                                                <span className="text-[9px] font-bold text-slate-400 normal-case leading-tight block">
                                                    {professors.find(p => p.id === student.reviewerId)?.name || '—'}
                                                </span>
                                            )}
                                        </td>
                                        {committeeProfs.map(p => {
                                            const score = student.grades?.committee?.[p.id];
                                            return (
                                                <td key={p.id} className="px-2 py-2 text-center text-[10px] font-black text-indigo-800 border-l border-slate-100 bg-slate-50/20">
                                                    {score !== undefined ? score.toFixed(1) : (
                                                        <span className="text-[9px] font-bold text-slate-400 normal-case leading-tight block">
                                                            {p.name}
                                                        </span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                        <td className="px-3 py-2 text-center font-black text-slate-900 text-xs border-l border-slate-100 bg-slate-50/50">{result.cAvg}</td>
                                        <td className="px-4 py-2 text-center bg-slate-900 border-l border-white/10">
                                            <span className={`inline-flex items-center justify-center px-3 py-1 rounded text-xs font-black ring-1 ${Number(result.final) >= 50 ? 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/40 shadow-sm' : 'bg-red-500/10 text-red-400 ring-red-500/40 shadow-sm'}`}>
                                                {result.final}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {students.length === 0 && (
                                <tr><td colSpan={10} className="px-6 py-12 text-center text-slate-400 font-black uppercase tracking-widest text-xs italic">No student records initialized in this session</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
  };

  // Define renderManagementTab as a constant arrow function inside the Projects component before use.
  const renderManagementTab = () => {
    const totalMaxScore = rubrics[activeRubricRole].reduce((sum, item) => sum + item.maxScore, 0);

    return (
    <div className="flex flex-col h-full animate-fade-in">
        <div className="flex bg-white p-2 rounded-xl border border-slate-300 shadow-sm mb-4 justify-between items-center gap-4">
             <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                {['faculty', 'students', 'rubrics'].map((tab) => (
                    <button key={tab} onClick={() => setActiveManageTab(tab as ManageTab)} className={`px-6 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeManageTab === tab ? 'bg-white text-indigo-700 shadow-sm border border-slate-300' : 'text-slate-500 hover:text-slate-800'}`}>
                        {tab}
                    </button>
                ))}
            </div>
            
            <div className="flex items-center gap-2 relative">
                {/* File Name Input (Setup Tab Only) */}
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg px-2 h-9">
                    <span className="text-[9px] font-black text-slate-400 uppercase mr-2 tracking-widest">Workspace ID:</span>
                    <input 
                        type="text" 
                        value={formData.sheetName} 
                        onChange={(e) => setFormData({...formData, sheetName: e.target.value})}
                        className="bg-transparent text-[10px] font-bold text-indigo-700 uppercase outline-none w-32 placeholder-slate-300"
                        placeholder="ID_STRING"
                    />
                </div>

                <div className="h-6 w-px bg-slate-300 mx-1"></div>
                
                <button onClick={handleCloudLoad} disabled={isSyncing} className="px-4 py-1.5 bg-white text-slate-700 text-[10px] font-black uppercase rounded shadow-sm border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>
                    Sync Cloud
                </button>
                
                <button onClick={handleCloudSync} disabled={isSyncing} className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded shadow hover:bg-indigo-700 transition-all flex items-center gap-2">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
                    Push Cloud
                </button>
            </div>
        </div>

        {activeManageTab === 'faculty' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-300 p-6 h-full overflow-auto">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-900 uppercase">Personnel Registry</h3>
                    <button onClick={() => profFileRef.current?.click()} className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase border border-indigo-100 rounded hover:bg-indigo-100">CSV Import</button>
                    <input type="file" accept=".csv" ref={profFileRef} className="hidden" onChange={handleProfCSVImport} />
                </div>
                <div className="flex gap-2 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                     <input type="text" placeholder="Member Full Name" value={newProfName} onChange={(e) => setNewProfName(e.target.value)} className="flex-1 rounded-lg border-2 border-slate-200 text-[10px] font-black px-3 h-9 focus:border-indigo-600 bg-white uppercase text-slate-900" />
                     <input type="text" placeholder="Password" value={newProfPassword} onChange={(e) => setNewProfPassword(e.target.value)} className="w-32 rounded-lg border-2 border-slate-200 text-[10px] font-black px-3 h-9 focus:border-indigo-600 bg-white text-slate-900" />
                     <button onClick={addProfessor} className="px-6 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase shadow hover:bg-indigo-700">Add</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {professors.map(p => (
                        <div key={p.id} className="p-3 border border-slate-200 rounded-lg flex justify-between items-center bg-white group hover:border-indigo-600 relative overflow-hidden">
                            {p.isSystemAdmin && <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600"></div>}
                            <div className="min-w-0">
                                <div className="font-black text-slate-900 text-[11px] truncate uppercase">{p.name}</div>
                                <div className="text-[9px] font-bold text-slate-400 mt-0.5">KEY: {p.password}</div>
                            </div>
                            {!p.isSystemAdmin && (
                                <button onClick={() => removeProfessor(p.id)} className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"/></svg></button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        )}

        {activeManageTab === 'students' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-300 p-6 h-full flex flex-col overflow-hidden">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-900 uppercase">Participant Roll</h3>
                    <button onClick={() => studentFileRef.current?.click()} className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase border border-indigo-100 rounded hover:bg-indigo-100">CSV Enroll</button>
                    <input type="file" accept=".csv" ref={studentFileRef} className="hidden" onChange={handleStudentCSVImport} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
                     <input type="text" placeholder="ID" value={newStudentData.id} onChange={(e) => setNewStudentData({...newStudentData, id: e.target.value})} className="rounded border-2 border-slate-200 text-[10px] font-black px-2 h-8 bg-white uppercase text-slate-900" />
                     <input type="text" placeholder="Name" value={newStudentData.name} onChange={(e) => setNewStudentData({...newStudentData, name: e.target.value})} className="rounded border-2 border-slate-200 text-[10px] font-black px-2 h-8 bg-white uppercase text-slate-900" />
                     <input type="text" placeholder="Project" value={newStudentData.topic} onChange={(e) => setNewStudentData({...newStudentData, topic: e.target.value})} className="rounded border-2 border-slate-200 text-[10px] font-black px-2 h-8 bg-white uppercase text-slate-900 md:col-span-1" />
                     <button onClick={addStudent} className="py-1 bg-indigo-600 text-white rounded text-[10px] font-black uppercase shadow hover:bg-indigo-700">Add</button>
                </div>
                <div className="flex-1 overflow-auto rounded-lg border border-slate-200">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50 sticky top-0 z-20 shadow-sm">
                            <tr>
                                <th className="px-4 py-2 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Student</th>
                                <th className="px-4 py-2 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Project</th>
                                <th className="px-3 py-2 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Advisor</th>
                                <th className="px-3 py-2 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Reviewer</th>
                                <th className="px-3 py-2 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">Committee</th>
                                <th className="px-2 py-2"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                            {students.map((s) => (
                                <tr key={s.id} className="hover:bg-slate-50">
                                    <td className="px-4 py-2">
                                        <div className="text-[11px] font-black text-slate-900 uppercase truncate max-w-[100px]">{s.studentName}</div>
                                        <div className="text-[9px] font-black text-indigo-600 uppercase mt-0.5">{s.studentId}</div>
                                    </td>
                                    <td className="px-4 py-2">
                                        <div className="text-[10px] font-bold text-slate-700 italic max-w-[150px] truncate leading-tight">"{s.topicName}"</div>
                                    </td>
                                    <td className="px-3 py-2">
                                        <select value={s.instructorId || ''} onChange={(e) => updateStudentRole(s.id, 'instructorId', e.target.value)} className="text-[9px] border-slate-300 rounded p-1 font-black w-full uppercase bg-white text-slate-900 focus:border-indigo-600">
                                            <option value="">—</option>
                                            {professors.filter(p => !p.isSystemAdmin && p.id !== s.reviewerId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-3 py-2">
                                        <select value={s.reviewerId || ''} onChange={(e) => updateStudentRole(s.id, 'reviewerId', e.target.value)} className="text-[9px] border-slate-300 rounded p-1 font-black w-full uppercase bg-white text-slate-900 focus:border-indigo-600">
                                            <option value="">—</option>
                                            {professors.filter(p => !p.isSystemAdmin && p.id !== s.instructorId).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </td>
                                    <td className="px-3 py-2">
                                        <details className="relative">
                                            <summary className="list-none cursor-pointer">
                                                <div className="px-2 py-1 text-[9px] font-black uppercase bg-white border border-slate-300 rounded text-indigo-700 text-center hover:border-indigo-600">{s.committeeIds?.length || 0} PANEL</div>
                                            </summary>
                                            <div className="absolute z-[100] w-40 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl p-2 right-0">
                                                <div className="max-h-32 overflow-y-auto space-y-1">
                                                    {professors.filter(p => !p.isSystemAdmin).map(p => (
                                                        <label key={p.id} className="flex items-center gap-2 p-1 hover:bg-slate-50 rounded cursor-pointer">
                                                            <input type="checkbox" checked={s.committeeIds?.includes(p.id)} onChange={() => toggleCommitteeMember(s.id, p.id)} className="h-3 w-3 text-indigo-600 rounded border-slate-300" />
                                                            <span className="text-[9px] font-black text-slate-800 uppercase truncate">{p.name}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        </details>
                                    </td>
                                    <td className="px-2 py-2 text-right">
                                        <button onClick={() => removeStudent(s.id)} className="text-slate-300 hover:text-red-600 font-black text-lg transition-all leading-none">×</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )}

        {activeManageTab === 'rubrics' && (
             <div className="bg-white rounded-xl shadow-sm border border-slate-300 h-full flex flex-col overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                         <h3 className="text-lg font-black text-slate-900 uppercase">Assessment Rubric</h3>
                         <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest mt-0.5">Template Context: {formData.projectType}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex bg-slate-200 p-1 rounded-lg border border-slate-300">
                            {['instructor', 'reviewer', 'committee'].map((role) => (
                                <button key={role} onClick={() => setActiveRubricRole(role as EvaluationRoleTab)} className={`px-4 py-1 text-[9px] font-black uppercase tracking-widest rounded transition-all ${activeRubricRole === role ? 'bg-white text-indigo-700 shadow-sm border border-slate-300' : 'text-slate-500 hover:text-slate-900'}`}>
                                    {role}
                                </button>
                            ))}
                        </div>
                        <button onClick={() => rubricFileRef.current?.click()} className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded shadow hover:bg-indigo-700 active:scale-95 transition-all">Upload</button>
                        <input type="file" accept=".csv" ref={rubricFileRef} className="hidden" onChange={handleRubricCSVImport} />
                    </div>
                </div>

                <div className="flex-1 overflow-auto bg-white">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50 sticky top-0 z-20 backdrop-blur-md border-b border-slate-300">
                            <tr>
                                <th className="px-6 py-3 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest w-48">Criteria</th>
                                <th className="px-4 py-3 text-center text-[9px] font-black text-slate-500 uppercase tracking-widest w-20">Weight</th>
                                <th className="px-4 py-3 text-left text-[9px] font-black text-slate-500 uppercase tracking-widest">L4 - L1 Standards</th>
                                <th className="px-4 py-3 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {rubrics[activeRubricRole].map((item) => (
                                <tr key={item.id} className="group hover:bg-slate-50 transition-all">
                                    <td className="px-6 py-4 align-top">
                                        <textarea rows={3} value={item.criteria} onChange={(e) => handleUpdateCriteria(activeRubricRole, item.id, 'criteria', e.target.value)} className="w-full text-xs font-black text-slate-900 border-2 border-slate-200 bg-white rounded-lg p-3 min-h-[80px] resize-y leading-tight tracking-tight" />
                                    </td>
                                    <td className="px-4 py-4 align-top">
                                        <input type="number" min="1" value={item.maxScore} onChange={(e) => handleUpdateCriteria(activeRubricRole, item.id, 'maxScore', parseInt(e.target.value) || 0)} className="w-full text-center text-xs font-black text-indigo-700 border-2 border-slate-200 bg-white rounded-lg p-2 shadow-none" />
                                    </td>
                                    <td className="px-4 py-4 align-top">
                                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-2">
                                            {[4, 3, 2, 1].map(lvl => (
                                                <div key={lvl} className="flex flex-col">
                                                    <span className={`text-[8px] font-black mb-0.5 px-1 uppercase ${lvl === 4 ? 'text-emerald-700' : lvl === 1 ? 'text-red-700' : 'text-slate-500'}`}>L0{lvl}</span>
                                                    <textarea rows={4} value={item[`level${lvl}` as keyof RubricItem] || ''} onChange={(e) => handleUpdateCriteria(activeRubricRole, item.id, `level${lvl}` as keyof RubricItem, e.target.value)} className="w-full text-[11px] font-medium text-slate-700 border border-slate-300 bg-white rounded p-2 min-h-[100px] resize-y leading-snug" />
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 align-top text-right">
                                        <button onClick={() => handleDeleteCriteria(activeRubricRole, item.id)} className="text-slate-300 hover:text-red-600 font-black text-xl leading-none transform translate-y-1">×</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="p-4 bg-slate-50 border-t border-slate-200">
                        <button onClick={() => handleAddCriteria(activeRubricRole)} className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 text-[10px] font-black uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-700 bg-white shadow-sm">+ Add New Metric</button>
                    </div>
                </div>
                <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white relative">
                    <div className="flex gap-10">
                        <div className="flex flex-col">
                            <span className="text-[8px] font-black uppercase text-slate-500 mb-0.5">METRICS</span>
                            <span className="text-sm font-black">{rubrics[activeRubricRole].length} <span className="text-[10px] font-bold text-slate-600 ml-0.5">UNITS</span></span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[8px] font-black uppercase text-slate-500 mb-0.5">TOTAL SCALE</span>
                            <span className="text-sm font-black text-emerald-400">{totalMaxScore} <span className="text-[10px] font-bold text-emerald-900/50 ml-0.5">POINTS</span></span>
                        </div>
                    </div>
                </div>
             </div>
        )}
    </div>
    );
  };

  const isAdminView = currentUser?.isSystemAdmin === true;

  if (view === 'evaluation') return renderEvaluationView();
  if (view === 'grading') return renderGradingView();

  return (
    <div className="animate-fade-in max-w-7xl mx-auto pb-4">
        {view === 'menu' && (
           <div className="text-center pt-8">
               <h1 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tighter">PVU EVALUATION ENGINE</h1>
               <p className="text-slate-500 text-[10px] mb-10 font-bold uppercase tracking-widest">Faculty assessment platform for specialized Petroleum courses</p>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 max-w-5xl mx-auto">
                   <button onClick={() => setShowLoginModal(true)} className="flex items-center p-4 bg-white border border-slate-300 hover:border-indigo-600 hover:shadow-md rounded-xl transition-all group text-left cursor-pointer relative shadow-sm">
                       <div className="w-12 h-12 shrink-0 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mr-4 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/></svg>
                       </div>
                       <div>
                           <h3 className="text-sm font-black text-slate-900 uppercase">Evaluator Access</h3>
                           <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Faculty Grading</p>
                       </div>
                   </button>

                   <button onClick={() => isAdminView ? setView('manage') : setShowLoginModal(true)} className="flex items-center p-4 bg-white border border-slate-300 hover:border-slate-900 hover:shadow-md rounded-xl transition-all group text-left cursor-pointer relative shadow-sm">
                       <div className="w-12 h-12 shrink-0 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center mr-4 group-hover:bg-slate-900 group-hover:text-white transition-all">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"/></svg>
                       </div>
                       <div>
                           <h3 className="text-sm font-black text-slate-900 uppercase">Admin Console</h3>
                           <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Setup & Management</p>
                       </div>
                   </button>

                   <button onClick={handleCloudLoad} disabled={isSyncing} className="flex items-center p-4 bg-white border border-slate-300 hover:border-emerald-600 hover:shadow-md rounded-xl transition-all group text-left cursor-pointer relative shadow-sm">
                       <div className="w-12 h-12 shrink-0 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center mr-4 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m8 17 4 4 4-4"/></svg>
                       </div>
                       <div>
                           <h3 className="text-sm font-black text-slate-900 uppercase">Sync from Cloud</h3>
                           <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Load Workspace</p>
                       </div>
                   </button>

                   <button onClick={handleCloudSync} disabled={isSyncing} className="flex items-center p-4 bg-white border border-slate-300 hover:border-blue-600 hover:shadow-md rounded-xl transition-all group text-left cursor-pointer relative shadow-sm">
                       <div className="w-12 h-12 shrink-0 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mr-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/></svg>
                       </div>
                       <div>
                           <h3 className="text-sm font-black text-slate-900 uppercase">Push to Cloud</h3>
                           <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Save Workspace</p>
                       </div>
                   </button>
               </div>
           </div>
        )}
        
        {view === 'create' && (
          <div className="max-w-2xl mx-auto pt-8">
               <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-black text-slate-900 uppercase">Initialize Session</h2>
                   <button onClick={() => setView('menu')} className="px-4 py-1.5 text-[10px] font-black uppercase text-slate-500 hover:text-slate-900 border border-slate-300 rounded-lg">Abort</button>
               </div>
               <div className="bg-white rounded-2xl border border-slate-300 p-8 shadow-sm">
                   <form onSubmit={handleSubmitCreate} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">Task Category</label>
                                <select name="projectType" value={formData.projectType} onChange={handleInputChange} className="w-full border-2 border-slate-200 rounded-lg font-black text-xs h-10 bg-white px-3 uppercase text-slate-900 appearance-none focus:border-indigo-600">
                                    <option value="Junior project">Junior project</option>
                                    <option value="Senior project">Senior project</option>
                                    <option value="Final project">Final project</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">Task ID/Title</label>
                                <input type="text" name="className" value={formData.className} onChange={handleInputChange} placeholder="e.g. CAP-PE-2024" className="w-full border-2 border-slate-200 rounded-lg font-black text-xs h-10 px-3 bg-white text-slate-900 uppercase focus:border-indigo-600" required />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">Year</label>
                                <input type="text" name="academicYear" value={formData.academicYear} onChange={handleInputChange} placeholder="2024" className="w-full border-2 border-slate-200 rounded-lg font-black text-xs h-10 px-3 bg-white text-slate-900 uppercase focus:border-indigo-600" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">Semester</label>
                                <input type="text" name="semester" value={formData.semester} onChange={handleInputChange} placeholder="1" className="w-full border-2 border-slate-200 rounded-lg font-black text-xs h-10 px-3 bg-white text-slate-900 uppercase focus:border-indigo-600" required />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-500 mb-1 uppercase tracking-widest">Defense Date</label>
                                <input type="date" name="defenseDate" value={formData.defenseDate} onChange={handleInputChange} className="w-full border-2 border-slate-200 rounded-lg font-black text-xs h-10 px-3 bg-white text-slate-900 uppercase focus:border-indigo-600" required />
                            </div>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button type="submit" className="px-8 py-3 bg-indigo-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95">Commit Initial Session</button>
                        </div>
                   </form>
               </div>
          </div>
        )}

        {view === 'saved' && (
          <div className="max-w-4xl mx-auto pt-8">
               <div className="flex justify-between items-center mb-6">
                   <h2 className="text-2xl font-black text-slate-900 uppercase">Archived Sessions</h2>
                   <button onClick={() => setView('menu')} className="px-4 py-1.5 text-[10px] font-black uppercase text-slate-500 hover:text-slate-900 border border-slate-300 rounded-lg">Back</button>
               </div>
               <div className="grid grid-cols-1 gap-3">
                   {tasks.length === 0 ? (
                       <div className="py-20 bg-white border-2 border-dashed border-slate-300 rounded-xl text-center text-slate-400 font-black uppercase tracking-widest text-xs">Registry Vault Empty</div>
                   ) : tasks.map(t => (
                       <div key={t.id} className="bg-white p-4 border border-slate-300 rounded-xl flex justify-between items-center hover:shadow-md transition-all border-l-8 border-l-indigo-600">
                           <div>
                               <h4 className="text-sm font-black text-slate-900 uppercase">{t.name}</h4>
                               <p className="text-[10px] font-bold text-slate-500 mt-0.5">{t.courseCode} • {t.semester}</p>
                           </div>
                           <button onClick={() => loadTask(t)} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 active:scale-95 transition-all">Restore</button>
                       </div>
                   ))}
               </div>
          </div>
        )}

        {view === 'manage' && (
            <div className="pt-2">
                <div className="mb-4 flex flex-col lg:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-slate-300 shadow-sm">
                    <div className="flex flex-col text-center lg:text-left">
                        <h1 className="text-xl font-black text-slate-900 uppercase leading-none">Console Manager</h1>
                        <span className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-1">{formData.className || 'NEW SESSION'}</span>
                    </div>
                    <div className="flex gap-1 bg-slate-100 p-1 rounded-lg border border-slate-300">
                        <button onClick={() => setActiveSubTab('management')} className={`px-6 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab==='management' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>Setup</button>
                        <button onClick={() => setActiveSubTab('result')} className={`px-6 py-1.5 rounded text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab==='result' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}>Grades</button>
                        <div className="w-px h-5 bg-slate-300 mx-1 self-center"></div>
                        <button onClick={() => setView('menu')} className="px-4 py-1.5 text-[10px] font-black uppercase text-red-600 hover:bg-red-50 rounded">Exit</button>
                    </div>
                </div>
                {activeSubTab === 'management' && renderManagementTab()}
                {activeSubTab === 'result' && renderResultTab()}
            </div>
        )}

        {showLoginModal && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                <div className="bg-white rounded-2xl w-full max-w-sm p-8 shadow-2xl border border-slate-100 text-center">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 uppercase">Verification</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase mt-1 tracking-widest">Faculty Protocol</p>
                    <form onSubmit={handleLogin} className="space-y-5 mt-6 text-left">
                        <div>
                            <label className="block text-[9px] font-black text-slate-500 mb-1 uppercase tracking-widest">Identity</label>
                            <select value={loginCredentials.userId} onChange={(e) => setLoginCredentials({...loginCredentials, userId: e.target.value})} className="w-full border-2 border-slate-100 rounded-lg h-10 px-3 text-xs font-black bg-slate-50 text-slate-900 uppercase" required>
                                <option value="">Select ID</option>
                                {professors.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[9px] font-black text-slate-500 mb-1 uppercase tracking-widest">Pin</label>
                            <input type="password" value={loginCredentials.password} onChange={(e) => setLoginCredentials({...loginCredentials, password: e.target.value})} className="w-full border-2 border-slate-100 rounded-lg h-10 px-3 text-xs font-black bg-slate-50 text-slate-900 tracking-widest text-center" placeholder="••••" required />
                        </div>
                        <div className="pt-2 flex flex-col gap-2">
                            <button type="submit" className="w-full py-3 bg-indigo-600 text-white rounded-lg font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">Authorize</button>
                            <button type="button" onClick={() => setShowLoginModal(false)} className="w-full py-1 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:underline">Abort</button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
  );
};

export default Projects;
