import React, { useState, useMemo, useEffect } from 'react';
import { LearningPath } from './components/LearningPath';
import { LessonView } from './components/LessonView';
import { LabView } from './components/LabView';
import { Header } from './components/Header';
import { BadgeNotification } from './components/BadgeNotification';
import { devopsPath } from './data/devopsPath';
import type { LearningUnit, Topic } from './types';

const App: React.FC = () => {
  const [userProgress, setUserProgress] = useState<Set<string>>(() => {
    try {
      const savedProgress = localStorage.getItem('devopsQuestProgress');
      if (savedProgress) {
        const progressArray = JSON.parse(savedProgress);
        if (Array.isArray(progressArray)) {
          return new Set(progressArray);
        }
      }
    } catch (error) {
      console.error('Failed to load progress from localStorage', error);
    }
    // Pre-populate progress to unlock the Kubernetes lab for testing
    return new Set([
      'git-1', 'git-2', 'git-3', 'git-lab-1', 'git-4',
      'docker-1', 'docker-2', 'docker-lab-1', 'docker-3', 'docker-4', 'docker-5',
      'k8s-1', 'k8s-2', 'k8s-3', 'k8s-4'
    ]);
  });
  
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [newlyEarnedBadgeTopic, setNewlyEarnedBadgeTopic] = useState<Topic | null>(null);

  useEffect(() => {
    try {
      const progressArray = Array.from(userProgress);
      localStorage.setItem('devopsQuestProgress', JSON.stringify(progressArray));
    } catch (error) {
      console.error('Failed to save progress to localStorage', error);
    }
  }, [userProgress]);

  const allUnits: LearningUnit[] = useMemo(() => devopsPath.flatMap(topic => topic.units), []);

  const currentUnitId = useMemo(() => {
    return allUnits.find(unit => !userProgress.has(unit.id))?.id || null;
  }, [userProgress, allUnits]);

  const handleStartUnit = (unitId: string) => {
    if (unitId === currentUnitId || userProgress.has(unitId)) {
      setActiveUnitId(unitId);
    }
  };

  const handleCompleteUnit = (unitId: string) => {
    const newProgress = new Set(userProgress).add(unitId);
    setUserProgress(newProgress);
    setActiveUnitId(null);

    // Check for badge unlock
    const completedUnitTopic = devopsPath.find(topic => topic.units.some(u => u.id === unitId));
    if (completedUnitTopic) {
        const wasAlreadyCompleted = completedUnitTopic.units.every(u => userProgress.has(u.id));
        const allUnitsInTopicCompleted = completedUnitTopic.units.every(u => newProgress.has(u.id));
        
        if (allUnitsInTopicCompleted && !wasAlreadyCompleted) {
            setNewlyEarnedBadgeTopic(completedUnitTopic);
        }
    }
  };

  const handleExitUnit = () => {
    setActiveUnitId(null);
  }

  const handleCloseBadgeNotification = () => {
    setNewlyEarnedBadgeTopic(null);
  }

  const activeUnit = useMemo(() => {
    if (!activeUnitId) return null;
    return allUnits.find(u => u.id === activeUnitId) || null;
  }, [activeUnitId, allUnits]);
  
  const totalUnits = allUnits.length;
  const completedUnits = userProgress.size;
  const progressPercentage = totalUnits > 0 ? (completedUnits / totalUnits) * 100 : 0;

  const renderActiveUnit = () => {
    if (!activeUnit) return null;

    if (activeUnit.type === 'lesson') {
      return (
        <LessonView 
          lesson={activeUnit} 
          onComplete={() => handleCompleteUnit(activeUnit.id)}
          onExit={handleExitUnit}
        />
      );
    }

    if (activeUnit.type === 'lab') {
      return (
        <LabView 
          lab={activeUnit}
          onComplete={() => handleCompleteUnit(activeUnit.id)}
          onExit={handleExitUnit}
        />
      );
    }
    
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <Header 
          progress={progressPercentage} 
          topics={devopsPath} 
          userProgress={userProgress} 
        />
        <main className="mt-8">
          {activeUnit ? (
            renderActiveUnit()
          ) : (
            <LearningPath 
              topics={devopsPath}
              userProgress={userProgress}
              currentUnitId={currentUnitId}
              onStartUnit={handleStartUnit}
            />
          )}
        </main>
        {newlyEarnedBadgeTopic && (
          <BadgeNotification 
            topic={newlyEarnedBadgeTopic}
            onClose={handleCloseBadgeNotification}
          />
        )}
      </div>
    </div>
  );
};

export default App;