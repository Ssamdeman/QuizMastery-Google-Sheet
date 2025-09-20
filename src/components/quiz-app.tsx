'use client';

import React, { useState, useEffect, useRef } from 'react';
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

// This function takes an array and returns a new, shuffled version.
const shuffleArray = (array: Question[]) => {
  const newArray = [...array]; // Create a copy to avoid modifying the original
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]; // Swap elements
  }
  return newArray;
};


export default function QuizApp() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // --- NEW: State for Countdown ---
  const [countdown, setCountdown] = useState(10); //change count down
  const timerRef = useRef<NodeJS.Timeout | null>(null);


  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch('/api/questions');
        const data = await response.json();
        setQuestions(shuffleArray(data)); 
      } catch (error) {
        console.error("Failed to fetch questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  // --- NEW: Effect to handle the countdown timer ---
  useEffect(() => {
    if (isSubmitted && feedback?.startsWith("Incorrect") && countdown > 0) {
      timerRef.current = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      moveToNextQuestion();
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isSubmitted, feedback, countdown]);


  const currentQuestion = questions[currentQuestionIndex];

  // --- NEW: Function to handle moving to the next question ---
  const moveToNextQuestion = () => {
    if (timerRef.current) clearTimeout(timerRef.current); // Stop any active timers

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      // Reset state for the new question
      setSelectedAnswer(null);
      setIsSubmitted(false);
      setFeedback(null);
      setCountdown(10); // Reset countdown
    } else {
      setFeedback("You've completed the quiz!");
      setIsSubmitted(true); // Lock the screen on the final message
    }
  };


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
      // If correct, wait 1.5 seconds then move on
      setTimeout(moveToNextQuestion, 1500); 
    } else {
      // --- CHANGE: Logic for incorrect answer ---
      setFeedback("Incorrect. The correct answer was " + currentQuestion.correctAnswer);
      // The useEffect hook will now automatically start the countdown.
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
        <CardTitle className="text-2xl font-medium">Question {currentQuestionIndex + 1}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <p className="text-2xl font-medium text-slate-800">{currentQuestion.question}</p>
        </div>
        <div className="space-y-3">
          {options.map((option) =>
            option.text ? (
              <Button
                key={option.key}
                variant={selectedAnswer === option.key ? 'default' : 'outline'}
                className={cn(
                  "w-full justify-start h-14 text-lg p-4 rounded-xl",
                  selectedAnswer !== option.key && "hover:bg-primary/50 hover:border-primary",
                  selectedAnswer === option.key && "dark:text-white"
                )}
                onClick={() => handleOptionSelect(option.key)}
                disabled={isSubmitted}
              >
                <span className="mr-4 font-bold text-primary">{option.key}</span> {option.text}
              </Button>
            ) : null
          )}
        </div>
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
            {/* --- NEW: Display the countdown timer --- */}
            {feedback.startsWith("Incorrect") && countdown > 0 && (
              <p className="mt-2 text-lg text-slate-600">
                Moving to the next question in {countdown}...
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

