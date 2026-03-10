
const DocumentService = {
  bypassFirstReview: documentId => fetchRails(`/documents/${documentId}/bypass`, null, { method: "GET" })
}

const AssignmentsInitialReviewBypass = ({
  documentId,
  disabled,
}) => {

  const [message, setMessage] = useState({
    type: null,
    text: " ",
  });
  const [loading, setLoading] = useState(false);

  const isDisabled = disabled || loading || !documentId;

  const handleClick = () => {
    setLoading(true);
    setMessage({ text: " " })
    DocumentService.bypassFirstReview(documentId)
      .then(() => setMessage({ text: "ℹ️ First review bypassed." }))
      .catch(error => setMessage({ type: 'error', text: `❌ ${error}` }))
      .finally(() => setLoading(false))
  }

  return (
    <div style={AssignmentsInitialReviewBypassContainerStyle}>
      <Submit
        title="Bypass Initial Review »"
        callback={handleClick}
        disabled={isDisabled}
      />
      <div style={{ flex: 1 }}>
        <span style={message.type === 'error' ? { color: 'red' } : null}>{message.text}</span>
      </div>
    </div>
  )
}

const AssignmentsInitialReviewBypassContainerStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
}