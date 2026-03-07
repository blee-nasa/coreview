
const AssignmentsInitialReviewBypass = ({
  assignment = {},
}) => {

  console.log({ assignment })

  const handleClick = () => fetchRails(`/documents/${assignment.doc_id}/bypass`, null, { method: "GET" })
    .then(({ body }) => console.log({ body }))
    .catch(({ message }) => console.error(message))

  return (
    <Submit
      title="Bypass Initial Review »"
      callback={handleClick}
    />
  )
}
