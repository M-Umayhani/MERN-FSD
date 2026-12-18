// An inline "Are you sure?" box (not window.confirm)
export default function ConfirmInline({ text, yesLabel = 'Yes', onYes, onNo, disabled }) {
  return (
    <div className="confirm">
      <p>{text}</p>
      <button onClick={onYes} disabled={disabled}>
        {disabled ? 'Please wait...' : yesLabel}
      </button>
      <button onClick={onNo} disabled={disabled}>
        No
      </button>
    </div>
  )
}
