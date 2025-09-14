# **App Name**: QuizMastery

## Core Features:

- Fetch Questions: Fetch quiz questions and answers from the Google Sheet.
- Display Question: Display the current question and answer options.
- Handle Selection: Visually indicate the user's answer selection.
- Validate Answer: Check if the selected answer is correct and provide feedback.
- Correct Answer Flow: If the answer is correct, highlight it green and load the next question.
- Incorrect Answer Flow: If the answer is incorrect, highlight it red, strikethrough the text, disable the option, and prompt the user to try again. The LLM tool will use reasoning to decide on an appropriate delay before prompting the user.

## Style Guidelines:

- Primary color: A vibrant blue (#29ABE2) to convey trustworthiness and focus.
- Background color: A light, desaturated blue (#E5F6FD) for a calm and clean interface.
- Accent color: A warm orange (#F2994A) to highlight important actions, like the submit button and correct answers.
- Body and headline font: 'Inter', a sans-serif font, for clear and modern readability.
- Simple, outline-style icons for visual clarity.
- Card-based layout centered on the page for focus.
- Subtle animations for correct/incorrect answers and question transitions.