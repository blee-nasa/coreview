const DropdownTest = () => {

  const [isValid, setIsValid] = useState();
  const [isEnabled, setIsEnabled] = useState(true);

  const handleToggleValidation = () => {
    setIsValid(isValid => isValid === true ? false : isValid === false ? null : true);
  }

  const handleToggleEnabled = () => setIsEnabled(!isEnabled);

  return (
    <div style={{ borderWidth: 1, borderColor: 'black' }}>
      <span>Dropdown Test</span>
      <Dropdown label="Dropdown Label" isValid={isValid} disabled={!isEnabled} />
      <Submit title="Toggle Validation" onClick={handleToggleValidation} />
      <Submit title={!isEnabled ? "Enable" : "Disable"} onClick={handleToggleEnabled} />
    </div>
  )
}