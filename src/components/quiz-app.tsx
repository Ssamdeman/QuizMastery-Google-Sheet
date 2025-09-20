'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

type Question = {
  id: number;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE: string | null;
  correctAnswer: string;
};

export default function QuizApp() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch('/api/questions');
        const data = await response.json();
        setQuestions(data);
      } catch (error) {
        console.error("Failed to fetch questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  const currentQuestion = questions[currentQuestionIndex];

  const handleOptionSelect = (optionKey: string) => {
    if (isSubmitted) return;
    setSelectedAnswer(optionKey);
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) {
      setFeedback("Please select an answer.");
      return;
    }

    setIsSubmitted(true);
    if (selectedAnswer === currentQuestion.correctAnswer) {
      setFeedback("Correct!");
      setTimeout(() => {
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex(currentQuestionIndex + 1);
          setSelectedAnswer(null);
          setIsSubmitted(false);
          setFeedback(null);
        } else {
          setFeedback("You've completed the quiz!");
        }
      }, 1500);
    } else {
      setFeedback("Incorrect. The correct answer was " + currentQuestion.correctAnswer);
    }
  };

  if (loading) {
    return <div>Loading questions...</div>;
  }

  if (!currentQuestion) {
    return <div>Quiz finished or no questions found.</div>;
  }

  const options = [
    { key: 'A', text: currentQuestion.optionA },
    { key: 'B', text: currentQuestion.optionB },
    { key: 'C', text: currentQuestion.optionC },
    { key: 'D', text: currentQuestion.optionD },
    { key: 'E', text: currentQuestion.optionE },
  ];

  return (
    <Card className="max-w-2xl mx-auto border-2 rounded-2xl shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">Question {currentQuestion.id}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          {/* --- CHANGE: Increased question text size and weight --- */}
          <p className="text-xl font-medium text-slate-800">{currentQuestion.question}</p>
        </div>
        <div className="space-y-3">
          {options.map((option) =>
            option.text ? (
              <Button
                key={option.key}
                variant={selectedAnswer === option.key ? 'default' : 'outline'}
                // --- CHANGE: Added custom hover styles and other style tweaks ---
                className={cn(
                  "w-full justify-start h-14 text-lg p-4 rounded-xl",
                  selectedAnswer !== option.key && "hover:bg-primary/10 hover:border-primary", // Soft purple hover for unselected
                  selectedAnswer === option.key && "dark:text-white" // Ensure text is visible on selection
                )}
                onClick={() => handleOptionSelect(option.key)}
                disabled={isSubmitted}
              >
                <span className="mr-4 font-bold text-primary">{option.key}</span> {option.text}
              </Button>
            ) : null
          )}
        </div>
        {/* --- CHANGE: Wrapped button in a div to center it --- */}
        <div className="mt-8 flex justify-center">
          <Button onClick={handleSubmit} disabled={isSubmitted} className="h-12 px-8 rounded-xl text-lg">
            Submit
          </Button>
        </div>
        {feedback && (
          <div className="text-center">
            <p className={cn(
              "mt-4 text-xl font-semibold",
              feedback === "Correct!" ? "text-green-600" : "text-red-600"
            )}>
              {feedback}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
