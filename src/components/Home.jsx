import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home">
      <h1 className="home-title">✨ Magic Match Game ✨</h1>

      <p className="desc">
        Welcome to Magic Match!
        <br />  
        Test your memory skills by matching pairs of cards.
      </p>

      <div className="rules">
        <h2>📜 Rules & Instructions</h2>
        <ul>
          <li>Flip two cards at a time</li>
          <li>If cards match → they stay open ✅</li>
          <li>If not → they flip back ❌</li>
          <li>Match all cards to win 🏆</li>
          <li>Complete with fewer turns & time for higher score ⭐</li>
        </ul>
      </div>

      <button className="start-btn" onClick={() => navigate("/game")}>
        (◔◡◔)Start Game(◔◡◔)
      </button>
    </div>
  );
}

export default Home;