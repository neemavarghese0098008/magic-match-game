import { Routes, Route } from "react-router-dom";
import Game from "./components/Game";   // ✅ FIXED
import Home from "./components/Home";   // ✅ FIXED

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/game" element={<Game />} />
    </Routes>
  );
}

export default App;