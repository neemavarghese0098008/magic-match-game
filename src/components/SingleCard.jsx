import './SingleCard.css'

function SingleCard({ card, handleChoice, flipped, disabled }) {

  const handleClick = () => {
    if (!disabled) handleChoice(card)
  }

  return (
    <div className="card" onClick={handleClick}>
      <img 
        src={card.src}
        alt="front"
        className={`front ${card.matched ? "glow" : ""} ${flipped ? "show" : "hide"}`}
      />

      <img 
        src="/img/cover.png"
        alt="back"
        className={flipped ? "hide" : "show"}
      />
    </div>
  )
}

export default SingleCard