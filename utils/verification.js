function verifyUserInput(input, menuLimit) {
  const inputCode = Number(input.trim())
  if (typeof inputCode !== "number" || inputCode.isNaN()) {
    return false
  } else if(inputCode <= 0 || inputCode >= menuLimit) {
    return false
  }
  return true
}

export default verifyUserInput