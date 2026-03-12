const { useState } = React;

const DropdownTest = () => {

  const [isValid, setIsValid] = useState();
  const [isEnabled, setIsEnabled] = useState(true);

  const handleToggleValidation = () => {
    setIsValid(isValid => isValid === true ? false : isValid === false ? null : true);
  }

  const handleToggleEnabled = () => setIsEnabled(!isEnabled);

  return (
    <div style={{ borderWidth: 1, borderColor: 'black' }}>
      <Dropdown label="Dropdown Label" isValid={isValid} disabled={!isEnabled} required />
      <Submit title="Toggle Validation" onClick={handleToggleValidation} />
      <Submit title={!isEnabled ? "Enable" : "Disable"} onClick={handleToggleEnabled} />
      <Search />
    </div>
  )
}