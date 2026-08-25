import pinoHttp from 'pino-http'
import logger from '../utils/logger.js'

const requestLogger = pinoHttp({
  logger,
  customLogLevel: (req, res, err) => {
    if (res.statusCode >= 500 || err) return 'error'
    if (res.statusCode >= 400) return 'warn'
    return 'info'
  },
  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} ${res.statusCode}`
  },
  customErrorMessage: (req, res, err) => {
    return `${req.method} ${req.url} ${res.statusCode} - ${err.message}`
  },
  redact: {
    paths: ['req.headers.cookie', 'req.body.password'],
    censor: '[REDACTED]',
  },
})

export default requestLogger
