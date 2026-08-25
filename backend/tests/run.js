import { Mocha } from 'mocha'
import { register } from 'tsx/esm/api'

const api = await register()

const mocha = new Mocha({
  timeout: 15000,
  exit: true,
  color: true,
})

mocha.addFile('tests/auth.test.js')
mocha.addFile('tests/notes.test.js')

await new Promise((resolve) => {
  mocha.run((failures) => {
    process.exitCode = failures ? 1 : 0
    resolve()
  })
})

await api.dispose()
