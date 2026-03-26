import "./Game.css";
import { useEffect, useState, useRef } from "react";
import SingleCard from "./SingleCard";
import { useNavigate } from "react-router-dom";

const cardImages = [
  { src: "/img/helmet-1.png", matched: false },
  { src: "/img/potion-1.png", matched: false },
  { src: "/img/ring-1.png", matched: false },
  { src: "/img/scroll-1.png", matched: false },
  { src: "/img/shield-1.png", matched: false },
  { src: "/img/sword-1.png", matched: false },
];

function Game() {
  const [cards, setCards] = useState([]);
  const [turns, setTurns] = useState(0);
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [won, setWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const [time, setTime] = useState(60); // ⏱ countdown
  const maxTime = 60;

  const [score, setScore] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [shake, setShake] = useState(false);
  const [bestScores, setBestScores] = useState([]);

  const navigate = useNavigate();
  const bgMusicRef = useRef(null);

  

  //  Sound
  const playBeep = (freq) => {
    if (isMuted) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.setValueAtTime(1.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  };

  //  Win sound
  const playWinSound = () => {
    if (isMuted) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    const notes = [400, 500, 650, 800, 1000, 1200];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);

      gain.gain.setValueAtTime(2, ctx.currentTime + i * 0.3);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.7
      );

      osc.start(ctx.currentTime + i * 0.3);
      osc.stop(ctx.currentTime + i * 0.7);
    });
  };

  //  Background music
  useEffect(() => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.frequency.value = 100;
    osc.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.value = 0.03;
    osc.start();

    bgMusicRef.current = { ctx, osc };

    return () => {
      osc.stop();
      ctx.close();
    };
  }, []);

  useEffect(() => {
    if (!bgMusicRef.current) return;
    const { ctx } = bgMusicRef.current;
    isMuted ? ctx.suspend() : ctx.resume();
  }, [isMuted]);

  //  leaderboard
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("scores")) || [];
    setBestScores(saved);
  }, []);

  // shuffle - reset the game state
  const shuffleCards = () => {
    const shuffled = [...cardImages, ...cardImages]
      .sort(() => Math.random() - 0.5)
      .map((c) => ({ ...c, id: Math.random() }));

    setCards(shuffled);
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(0);
    setWon(false);
    setGameOver(false);
    setTime(maxTime);
    setScore(0);
  };

  // choice
  const handleChoice = (card) => {
    if (disabled || gameOver || won) return;
    playBeep(300);
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
  };

  // compare
  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);

      if (choiceOne.src === choiceTwo.src) {
        playBeep(700);

        setCards((prev) =>
          prev.map((c) =>
            c.src === choiceOne.src ? { ...c, matched: true } : c
          )
        );

        resetTurn();
      } else {
        setTimeout(resetTurn, 800);
      }
    }
  }, [choiceOne, choiceTwo]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns((t) => t + 1);
    setDisabled(false);
  };

  //  COUNTDOWN TIMER
  useEffect(() => {
    if (won || gameOver) return;

    const interval = setInterval(() => {
      setTime((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [won, gameOver]);

  //  TIME UP
  useEffect(() => {
    if (time <= 0) {
      setGameOver(true);
    }
  }, [time]);

  //  WIN
  useEffect(() => {
    if (cards.length && cards.every((c) => c.matched)) {
      setWon(true);
      playWinSound();

      setShake(true);
      setTimeout(() => setShake(false), 500);

      const finalScore = Math.max(100 - turns * 2 - time, 10);
      setScore(finalScore);

      const newScore = { score: finalScore, time, turns };
      const updated = [...bestScores, newScore]
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      setBestScores(updated);
      localStorage.setItem("scores", JSON.stringify(updated));
    }
  }, [cards]);

  useEffect(() => shuffleCards(), []);

  return (
    <div className={`App ${shake ? "shake" : ""}`}>

      <h1 className="title">✨ Magic Match ✨</h1>

      <div className="controls">
        <button className="btn" onClick={shuffleCards}>New Game</button>

        <button className="btn" onClick={() => setIsMuted(!isMuted)}>
          {isMuted ? "🔇 Unmute" : "🔊 Mute"}
        </button>
      </div>

      <div className="stats">
        <p>⏱ {time}s</p>
        <p>🔄 {turns}</p>
      </div>

      <div className="card-grid">
        {cards.map((card) => (
          <SingleCard
            key={card.id}
            card={card}
            handleChoice={handleChoice}
            flipped={
              card === choiceOne ||
              card === choiceTwo ||
              card.matched
            }
            disabled={disabled}
          />
        ))}
      </div>

      {/*  WIN */}
      {won && (
        <>
          <div className="confetti-container">
            {[...Array(80)].map((_, i) => (
              <span
                key={i}
                className="confetti"
                style={{
                  left: Math.random() * 100 + "%",
                  animationDuration: 1 + Math.random() * 4 + "s"
                }}
              ></span>
            ))}
          </div>

          <div className="popup">
            <h2>🎉 You Won!</h2>
            <p>Score: {score}</p>

            <h3>🏆 Leaderboard</h3>
            <ul>
              {bestScores.map((s, i) => (
                <li key={i}>
                  ⭐ {s.score} | ⏱ {s.time}s | 🔄 {s.turns}
                </li>
              ))}
            </ul>

            <button className="btn" onClick={shuffleCards}>
              Play Again
            </button>
          </div>
        </>
      )}

      {/*  GAME OVER */}
      {gameOver && !won && (
        <div className="popup">
          <h2>⏰ Time Up!</h2>
          <p>Try again!</p>
          {/* //  RESTART BUTTON - reset game again */}
          <button className="btn" onClick={shuffleCards}> 
            Restart  
          </button>
        </div>
      )}

      {/*  BACK BUTTON */}
      <div className="bottom-bar">
        <button className="back-btn" onClick={() => navigate("/")}>
          ⬅ Back
        </button>
      </div>

    </div>
  );
}

export default Game;