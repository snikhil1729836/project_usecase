import React, { useState } from 'react';
import './App.css';

const sampleQuizzes = {
  javascript: [
    { question: "What keyword declares a block-scoped variable?", options: ["var", "let", "both", "none"], answer: 1 },
    { question: "Which method converts JSON to a JavaScript object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.toObject()"], answer: 1 },
    { question: "What does '===' check?", options: ["Value only", "Type only", "Value and type", "Reference"], answer: 2 },
    { question: "Which is NOT a primitive type?", options: ["string", "boolean", "object", "number"], answer: 2 },
    { question: "What does Array.map() return?", options: ["undefined", "A new array", "The original array", "A boolean"], answer: 1 }
  ],
  python: [
    { question: "How do you start a function definition?", options: ["function", "fun", "def", "define"], answer: 2 },
    { question: "Which is a mutable data type?", options: ["tuple", "string", "list", "frozenset"], answer: 2 },
    { question: "What does len() return?", options: ["Data type", "Length", "Last element", "First element"], answer: 1 },
    { question: "How do you write a comment?", options: ["//", "/* */", "#", "--"], answer: 2 },
    { question: "Which keyword handles exceptions?", options: ["catch", "except", "handle", "error"], answer: 1 }
  ],
  react: [
    { question: "What hook manages state in functional components?", options: ["useEffect", "useState", "useRef", "useMemo"], answer: 1 },
    { question: "What is JSX?", options: ["A database", "JavaScript XML syntax", "A CSS framework", "A test library"], answer: 1 },
    { question: "Which method renders a React component?", options: ["ReactDOM.render()", "React.create()", "React.mount()", "ReactDOM.build()"], answer: 0 },
    { question: "What are props?", options: ["CSS styles", "Database queries", "Data passed to components", "Event handlers"], answer: 2 },
    { question: "What does useEffect handle?", options: ["Styling", "Routing", "Side effects", "State management"], answer: 2 }
  ]
};

function App() {
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  const startQuiz = () => {
    const key = topic.toLowerCase().trim();
    const matched = Object.keys(sampleQuizzes).find(k => key.includes(k));
    const qs = matched ? sampleQuizzes[matched] : sampleQuizzes.javascript;
    setQuestions(qs);
    setCurrentQ(0);
    setScore(0);
    setSelected(null);
    setShowResult(false);
    setQuizStarted(true);
  };

  const handleAnswer = (index) => {
    if (selected !== null) return;
    setSelected(index);
    if (index === questions[currentQ].answer) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQ + 1 < questions.length) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
    } else {
      setShowResult(true);
    }
  };

  const restart = () => {
    setQuizStarted(false);
    setTopic('');
    setQuestions([]);
    setShowResult(false);
  };

  return (
    <div className="app">
      <h1>AI Quiz App</h1>
      {!quizStarted ? (
        <div className="start-screen">
          <p>Choose a topic to start the quiz</p>
          <input type="text" placeholder="e.g. JavaScript, Python, React" value={topic} onChange={(e) => setTopic(e.target.value)} />
          <button onClick={startQuiz} disabled={!topic.trim()}>Start Quiz</button>
        </div>
      ) : showResult ? (
        <div className="result-screen">
          <h2>Quiz Complete!</h2>
          <p className="score">You scored {score} out of {questions.length}</p>
          <p className="percentage">{Math.round((score / questions.length) * 100)}%</p>
          <button onClick={restart}>Try Again</button>
        </div>
      ) : (
        <div className="quiz-screen">
          <div className="progress">Question {currentQ + 1} of {questions.length}</div>
          <h2>{questions[currentQ].question}</h2>
          <div className="options">
            {questions[currentQ].options.map((opt, i) => (
              <button key={i} className={`option ${selected !== null ? (i === questions[currentQ].answer ? 'correct' : i === selected ? 'wrong' : '') : ''}`} onClick={() => handleAnswer(i)}>{opt}</button>
            ))}
          </div>
          {selected !== null && (
            <button className="next-btn" onClick={nextQuestion}>{currentQ + 1 < questions.length ? 'Next Question' : 'See Results'}</button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;