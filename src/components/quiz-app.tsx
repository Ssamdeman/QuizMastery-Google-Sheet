"use client";

import { useState, useEffect } from "react";
import { Question, quizData } from "@/lib/quiz-data";
import { reasonedRetryDelay } from "@/ai/flows/reasoned-retry-delay";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, RotateCcw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type OptionStatus = "default" | "selected" | "correct" | "incorrect" | "disabled";

export default function Quiz() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [optionStatuses, setOptionStatuses] = useState<OptionStatus[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // In a real app, you'd fetch this data.
    // For now, we shuffle the quiz data to make it more engaging on reload.
    setQuestions(quizData.sort(() => Math.random() - 0.5));
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      const currentQuestion = questions[currentQuestionIndex];
      setOptionStatuses(new Array(currentQuestion.options.length).fill("default"));
      setSelectedOption(null);
      setIsSubmitted(false);
      setAttempts(0);
    }
  }, [currentQuestionIndex, questions]);

  if (questions.length === 0) {
    return (
      <Card className="w-full max-w-2xl text-center">
        <CardHeader>
          <CardTitle className="font-headline">Loading Quiz...</CardTitle>
        </CardHeader>
        <CardContent>
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  const handleSelectOption = (index: number) => {
    if (isSubmitted || optionStatuses[index] === 'incorrect') return;
    setSelectedOption(index);
    
    // Create a new status array to ensure re-render
    const newStatuses = questions[currentQuestionIndex].options.map((_, i) => {
        if(optionStatuses[i] === 'incorrect') return 'incorrect';
        return i === index ? 'selected' : 'default';
    });
    setOptionStatuses(newStatuses);
  };

  const handleNextQuestion = () => {
    setIsFading(true);
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        setQuizComplete(true);
      }
      setIsFading(false);
    }, 300);
  };
  
  const handleSubmit = async () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
    
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswerIndex;

    const newStatuses = [...optionStatuses];

    if (isCorrect) {
      newStatuses[selectedOption] = "correct";
      setOptionStatuses(newStatuses);
      setTimeout(() => {
        handleNextQuestion();
      }, 1500);
    } else {
      newStatuses[selectedOption] = "incorrect";
      setOptionStatuses(newStatuses);
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);

      setIsAiThinking(true);
      try {
        const { delay } = await reasonedRetryDelay({
          attempts: newAttempts,
          question: currentQuestion.question,
        });

        setTimeout(() => {
          setIsSubmitted(false);
          setSelectedOption(null);
          setIsAiThinking(false);
        }, delay);
      } catch (error) {
        console.error("AI delay error:", error);
        // Fallback delay
        setTimeout(() => {
          setIsSubmitted(false);
          setSelectedOption(null);
          setIsAiThinking(false);
        }, 2000);
      }
    }
  };

  const handleRestart = () => {
    setQuestions(quizData.sort(() => Math.random() - 0.5));
    setCurrentQuestionIndex(0);
    setQuizComplete(false);
    setIsFading(false);
  }

  if (quizComplete) {
    return (
      <Card className="w-full max-w-2xl animate-fade-in text-center shadow-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl text-primary">Quiz Complete!</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg text-muted-foreground mb-6">You have mastered all the questions.</p>
          <CheckCircle2 className="mx-auto h-20 w-20 text-green-500 mb-6" />
        </CardContent>
        <CardFooter>
          <Button onClick={handleRestart} className="w-full" size="lg">
            <RotateCcw className="mr-2 h-4 w-4" />
            Play Again
          </Button>
        </CardFooter>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / questions.length) * 100;

  const getOptionClass = (index: number) => {
    const status = optionStatuses[index];

    return cn(
      "flex items-center w-full text-left p-4 rounded-lg border-2 transition-all duration-300 cursor-pointer",
      status === "default" && "border-border hover:border-accent hover:bg-accent/10",
      status === "selected" && "border-accent bg-accent/20 ring-2 ring-accent",
      status === "correct" && "border-green-500 bg-green-500/20 ring-2 ring-green-500",
      status === "incorrect" && "border-destructive bg-destructive/10 ring-2 ring-destructive/50 line-through text-muted-foreground",
      status === 'incorrect' && "pointer-events-none opacity-60",
      isSubmitted && status !== 'correct' && "opacity-60 pointer-events-none"
    );
  };
  
  const getRadioClass = (index: number) => {
    const status = optionStatuses[index];
     return cn(
      "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all",
      status === "default" && "border-muted-foreground",
      status === "selected" && "border-accent bg-accent",
      status === "correct" && "border-green-500 bg-green-500",
      status === "incorrect" && "border-destructive bg-destructive"
    );
  }

  return (
    <Card className={cn("w-full max-w-2xl shadow-2xl transition-opacity duration-300", isFading && "opacity-0")}>
      <CardHeader>
        <div className="flex justify-between items-center mb-2">
          <CardTitle className="font-headline text-2xl text-primary">QuizMastery</CardTitle>
          <p className="text-sm text-muted-foreground font-medium">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>
        <Progress value={progress} className="w-full" />
        <p className="text-xl font-semibold text-center pt-6 font-headline">
          {currentQuestion.question}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {currentQuestion.options.map((option, index) => (
            <div
              key={index}
              onClick={() => handleSelectOption(index)}
              className={getOptionClass(index)}
              aria-disabled={optionStatuses[index] === 'incorrect' || isSubmitted}
            >
              <div className="flex items-center space-x-4 flex-grow">
                 <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold shrink-0">
                  {String.fromCharCode(65 + index)}
                </div>
                <span className="text-base">{option}</span>
              </div>
              <div className={getRadioClass(index)}>
                {optionStatuses[index] === 'correct' && <CheckCircle2 className="w-4 h-4 text-white"/>}
                {optionStatuses[index] === 'incorrect' && <XCircle className="w-4 h-4 text-white"/>}
                {optionStatuses[index] === 'selected' && <div className="w-3 h-3 rounded-full bg-white"></div>}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col">
        <Button
          onClick={handleSubmit}
          disabled={selectedOption === null || isSubmitted || isAiThinking}
          className="w-full"
          size="lg"
        >
          {isAiThinking ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Thinking...
            </>
          ) : (
            "Submit"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
