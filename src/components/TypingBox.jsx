import React, { useState, useEffect, useRef } from 'react';

const TypingBox = () => {
  // Sentences data
  const sentences = [
    { text: "آج موسم بہت اچھا ہے", level: 1 },
    { text: "علم حاصل کرنا اچھی بات ہے", level: 1 },
    { text: "پاکستان ایک خوبصورت ملک ہے", level: 1 },
    { text: "استاد کا درجہ بہت بلند ہے", level: 1 },
    { text: "محنت کرنے والے کامیاب ہوتے ہیں", level: 1 },
    { text: "صحت سب سے بڑی نعمت ہے", level: 1 },
    { text: "استاد کا درجہ بہت بلند ہے اور وہ قوم کی رہنمائی کرتے ہیں", level: 2 },
    { text: "صحت مند زندگی کے لیے ورزش ضروری ہے اور متوازن غذا کھانا چاہیے", level: 2 },
    { text: "محنت کرنے والے کبھی ناکام نہیں ہوتے اور کامیابی ان کے قدم چومتی ہے", level: 2 },
    { text: "پاکستان ایک خوبصورت ملک ہے جس میں چاروں موسم آتے ہیں یہاں کے لوگ مہمان نواز ہیں", level: 3 },
    { text: "اردو زبان بہت خوبصورت ہے یہ پاکستان کی قومی زبان ہے اور دنیا بھر میں لاکھوں لوگ اسے بولتے ہیں", level: 3 },
  ];

  const [currentSentence, setCurrentSentence] = useState(null);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [completedSentences, setCompletedSentences] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerMode, setTimerMode] = useState(60);
  const [gameActive, setGameActive] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  // Get random sentence based on level
  const getRandomSentence = (level) => {
    const levelSentences = sentences.filter(s => s.level === level);
    const randomIndex = Math.floor(Math.random() * levelSentences.length);
    return levelSentences[randomIndex];
  };

  // Update level based on completed sentences
  useEffect(() => {
    if (completedSentences >= 8) {
      setCurrentLevel(3);
    } else if (completedSentences >= 4) {
      setCurrentLevel(2);
    } else {
      setCurrentLevel(1);
    }
  }, [completedSentences]);

  // Timer effect
  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setGameActive(false);
            setGameFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameActive]);

  // Load new sentence when level changes or game starts
  useEffect(() => {
    if (gameActive && !gameFinished) {
      const newSentence = getRandomSentence(currentLevel);
      setCurrentSentence(newSentence);
      setUserInput('');
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }, [currentLevel, gameActive]);

  const startGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameActive(true);
    setGameFinished(false);
    setTimeLeft(timerMode);
    setCompletedSentences(0);
    setCurrentLevel(1);
    setWpm(0);
    setAccuracy(0);
    setStartTime(null);
    const firstSentence = getRandomSentence(1);
    setCurrentSentence(firstSentence);
    setUserInput('');
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.value = '';
        inputRef.current.focus();
      }
    }, 100);
  };

  const resetGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameActive(false);
    setGameFinished(false);
    setUserInput('');
    setWpm(0);
    setAccuracy(0);
    setCompletedSentences(0);
    setCurrentLevel(1);
    setTimeLeft(timerMode);
    setStartTime(null);
    const firstSentence = getRandomSentence(1);
    setCurrentSentence(firstSentence);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const changeTimerMode = (seconds) => {
    if (!gameActive) {
      setTimerMode(seconds);
      setTimeLeft(seconds);
    }
  };

  const calculateStats = (input, original) => {
    if (!gameActive || !original) return;
    
    let correct = 0;
    for (let i = 0; i < input.length; i++) {
      if (i < original.length && input[i] === original[i]) correct++;
    }
    const accuracyPercent = input.length > 0 
      ? (correct / input.length) * 100 
      : 0;
    
    if (startTime && input.length > 0 && gameActive) {
      const minutes = (Date.now() - startTime) / 60000;
      const words = input.trim().split(/\s+/).length;
      const currentWpm = minutes > 0 ? Math.round(words / minutes) : 0;
      setWpm(currentWpm);
    }
    setAccuracy(Math.round(accuracyPercent));
  };

  const handleInputChange = (e) => {
    if (!gameActive || gameFinished || !currentSentence) return;
    
    const value = e.target.value;
    setUserInput(value);
    
    if (!startTime && value.length === 1) {
      setStartTime(Date.now());
    }
    
    calculateStats(value, currentSentence.text);
    
    // Check if sentence is completed
    if (value === currentSentence.text) {
      const newCompletedCount = completedSentences + 1;
      setCompletedSentences(newCompletedCount);
      
      // Load next sentence immediately
      const nextLevel = newCompletedCount >= 8 ? 3 : (newCompletedCount >= 4 ? 2 : 1);
      const nextSentence = getRandomSentence(nextLevel);
      setCurrentSentence(nextSentence);
      setUserInput('');
      setStartTime(null);
      setWpm(0);
      setAccuracy(0);
      
      if (inputRef.current) {
        inputRef.current.value = '';
        inputRef.current.focus();
      }
    }
  };

  const renderTextWithHighlight = () => {
    if (!currentSentence) return null;
    const original = currentSentence.text;
    const typed = userInput;
    
    return original.split('').map((char, index) => {
      let color = '#6B7280';
      let bgColor = 'transparent';
      
      if (index < typed.length) {
        if (typed[index] === char) {
          color = '#059669';
          bgColor = '#D1FAE5';
        } else {
          color = '#DC2626';
          bgColor = '#FEE2E2';
        }
      }
      
      return (
        <span key={index} style={{ color, backgroundColor: bgColor, display: 'inline-block', borderRadius: '2px', padding: '2px 1px' }}>
          {char}
        </span>
      );
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentSentence && !gameActive) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <h1 style={styles.title}>اردو ٹائپنگ پریکٹس</h1>
            <p style={styles.subtitle}>Urdu Typing Practice</p>
          </div>
          <button onClick={startGame} style={styles.startButton}>Start Game</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>اردو ٹائپنگ پریکٹس</h1>
          <p style={styles.subtitle}>Urdu Typing Practice</p>
        </div>
        
        {gameActive && (
          <div style={styles.quickResetContainer}>
            <button onClick={resetGame} style={styles.quickResetButton}>Reset Game</button>
          </div>
        )}
        
        {!gameActive && !gameFinished && (
          <div style={styles.modeSelector}>
            <button onClick={() => changeTimerMode(30)} style={timerMode === 30 ? styles.modeButtonActive : styles.modeButton}>30 sec</button>
            <button onClick={() => changeTimerMode(60)} style={timerMode === 60 ? styles.modeButtonActive : styles.modeButton}>60 sec</button>
            <button onClick={() => changeTimerMode(120)} style={timerMode === 120 ? styles.modeButtonActive : styles.modeButton}>120 sec</button>
          </div>
        )}
        
        {gameActive && (
          <div style={styles.timerContainer}>
            <div style={styles.timerCircle}>
              <div style={styles.timerValue}>{formatTime(timeLeft)}</div>
              <div style={styles.timerLabel}>Time Left</div>
            </div>
          </div>
        )}
        
        {gameFinished && (
          <div style={styles.resultsContainer}>
            <h2 style={styles.resultsTitle}>Time's Up!</h2>
            <div style={styles.resultsStats}>
              <div style={styles.resultItem}>
                <div style={styles.resultLabel}>Final WPM</div>
                <div style={styles.resultValue}>{wpm}</div>
              </div>
              <div style={styles.resultItem}>
                <div style={styles.resultLabel}>Accuracy</div>
                <div style={styles.resultValue}>{accuracy}%</div>
              </div>
              <div style={styles.resultItem}>
                <div style={styles.resultLabel}>Sentences</div>
                <div style={styles.resultValue}>{completedSentences}</div>
              </div>
            </div>
            <div style={styles.resultsButtons}>
              <button onClick={startGame} style={styles.playAgainButton}>Play Again</button>
              <button onClick={() => { setGameFinished(false); resetGame(); }} style={styles.newModeButton}>Change Mode</button>
            </div>
          </div>
        )}
        
        {!gameFinished && (
          <>
            <div style={styles.statsContainer}>
              <div style={styles.statBox}>
                <div style={styles.statLabel}>WPM</div>
                <div style={styles.statValue}>{wpm}</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statLabel}>Accuracy</div>
                <div style={styles.statValue}>{accuracy}%</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statLabel}>Completed</div>
                <div style={styles.statValue}>{completedSentences}</div>
              </div>
              <div style={styles.statBox}>
                <div style={styles.statLabel}>Level</div>
                <div style={styles.statValue}>{currentLevel}</div>
              </div>
            </div>
            
            <div style={styles.levelProgressContainer}>
              <div style={styles.levelProgressLabel}>
                <span>Level 1</span>
                <span>Level 2</span>
                <span>Level 3</span>
              </div>
              <div style={styles.levelProgressBar}>
                <div style={{ ...styles.levelProgressFill, width: `${Math.min((completedSentences / 12) * 100, 100)}%` }} />
              </div>
              <div style={styles.levelProgressHint}>
                {completedSentences < 4 && `${4 - completedSentences} more to reach Level 2`}
                {completedSentences >= 4 && completedSentences < 8 && `${8 - completedSentences} more to reach Level 3`}
                {completedSentences >= 8 && `Level 3 - Great job!`}
              </div>
            </div>
            
            <div style={styles.textDisplay}>
              <div style={styles.textLabel}>Type this:</div>
              <div style={styles.textContent}>{renderTextWithHighlight()}</div>
            </div>
            
            <div style={styles.inputContainer}>
              <textarea
                ref={inputRef}
                value={userInput}
                onChange={handleInputChange}
                placeholder={gameActive ? "Start typing here..." : "Select time mode and click Start"}
                style={styles.textarea}
                dir="rtl"
                disabled={!gameActive}
              />
            </div>
            
            {!gameActive && (
              <button onClick={startGame} style={styles.startButton}>Start Game</button>
            )}
            
            {userInput.length > 0 && gameActive && currentSentence && (
              <div style={styles.progressContainer}>
                <div style={styles.progressBar}>
                  <div style={{ ...styles.progressFill, width: `${(userInput.length / currentSentence.text.length) * 100}%` }} />
                </div>
                <div style={styles.progressText}>{userInput.length} / {currentSentence.text.length} characters</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    backgroundColor: '#F3F4F6',
  },
  card: {
    maxWidth: '700px',
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '28px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    fontFamily: "'Noto Nastaliq Urdu', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  header: {
    textAlign: 'center',
    marginBottom: '28px',
    paddingBottom: '16px',
    borderBottom: '1px solid #E5E7EB',
  },
  title: {
    fontSize: '24px',
    color: '#111827',
    marginBottom: '6px',
    fontWeight: '600',
  },
  subtitle: {
    fontSize: '13px',
    color: '#6B7280',
  },
  quickResetContainer: {
    marginBottom: '20px',
    textAlign: 'center',
  },
  quickResetButton: {
    padding: '8px 16px',
    backgroundColor: '#FEF2F2',
    border: '1px solid #FEE2E2',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#DC2626',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  modeSelector: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    marginBottom: '28px',
  },
  modeButton: {
    padding: '8px 20px',
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#374151',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  modeButtonActive: {
    padding: '8px 20px',
    backgroundColor: '#111827',
    border: '1px solid #111827',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: '500',
    color: '#FFFFFF',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  timerContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '28px',
  },
  timerCircle: {
    textAlign: 'center',
    padding: '15px 25px',
    backgroundColor: '#F9FAFB',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    minWidth: '140px',
  },
  timerValue: {
    fontSize: '36px',
    fontWeight: '600',
    color: '#111827',
    fontFamily: 'monospace',
  },
  timerLabel: {
    fontSize: '11px',
    color: '#6B7280',
    marginTop: '5px',
  },
  statsContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
    marginBottom: '20px',
  },
  statBox: {
    backgroundColor: '#F9FAFB',
    padding: '10px 8px',
    borderRadius: '8px',
    textAlign: 'center',
    border: '1px solid #E5E7EB',
  },
  statLabel: {
    fontSize: '11px',
    color: '#6B7280',
    marginBottom: '6px',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '22px',
    color: '#111827',
    fontWeight: '600',
  },
  levelProgressContainer: {
    marginBottom: '20px',
    padding: '12px',
    backgroundColor: '#F9FAFB',
    borderRadius: '8px',
    border: '1px solid #E5E7EB',
  },
  levelProgressLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '10px',
    color: '#6B7280',
    marginBottom: '8px',
  },
  levelProgressBar: {
    height: '6px',
    backgroundColor: '#E5E7EB',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '8px',
  },
  levelProgressFill: {
    height: '100%',
    backgroundColor: '#111827',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  },
  levelProgressHint: {
    fontSize: '10px',
    color: '#6B7280',
    textAlign: 'center',
  },
  textDisplay: {
    backgroundColor: '#F9FAFB',
    padding: '20px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #E5E7EB',
  },
  textLabel: {
    fontSize: '11px',
    color: '#6B7280',
    marginBottom: '12px',
    fontWeight: '500',
  },
  textContent: {
    fontSize: '18px',
    lineHeight: '1.8',
    textAlign: 'right',
    wordWrap: 'break-word',
  },
  inputContainer: {
    marginBottom: '20px',
  },
  textarea: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    fontFamily: "'Noto Nastaliq Urdu', monospace",
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    resize: 'vertical',
    minHeight: '120px',
    textAlign: 'right',
    direction: 'rtl',
    outline: 'none',
    backgroundColor: '#FFFFFF',
    color: '#111827',
  },
  startButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#111827',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#FFFFFF',
    cursor: 'pointer',
    fontFamily: 'inherit',
    marginBottom: '20px',
  },
  progressContainer: {
    marginBottom: '20px',
  },
  progressBar: {
    height: '4px',
    backgroundColor: '#E5E7EB',
    borderRadius: '2px',
    overflow: 'hidden',
    marginBottom: '6px',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#111827',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  },
  progressText: {
    fontSize: '10px',
    color: '#6B7280',
    textAlign: 'center',
  },
  resultsContainer: {
    textAlign: 'center',
    padding: '20px 0',
  },
  resultsTitle: {
    fontSize: '24px',
    color: '#111827',
    marginBottom: '24px',
    fontWeight: '600',
  },
  resultsStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
    marginBottom: '28px',
  },
  resultItem: {
    padding: '16px',
    backgroundColor: '#F9FAFB',
    borderRadius: '8px',
    border: '1px solid #E5E7EB',
  },
  resultLabel: {
    fontSize: '11px',
    color: '#6B7280',
    marginBottom: '8px',
  },
  resultValue: {
    fontSize: '28px',
    color: '#111827',
    fontWeight: '600',
  },
  resultsButtons: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
  },
  playAgainButton: {
    padding: '12px 24px',
    backgroundColor: '#111827',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#FFFFFF',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  newModeButton: {
    padding: '12px 24px',
    backgroundColor: '#F9FAFB',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#374151',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
};

export default TypingBox;