import readline from "node:readline/promises"
import verifyUserInput from "./utils/verification"

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})