import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load .env from server directory (two levels up from src/config/)
dotenv.config({ path: join(__dirname, '../../.env') })

export const PORT = process.env.PORT || 5000
export const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/animewebsite' 
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

export const ESEWA_MERCHANT_CODE = process.env.ESEWA_MERCHANT_CODE || 'EPAYTEST'
export const ESEWA_BASE_URL = process.env.ESEWA_BASE_URL || 'https://uat.esewa.com.np'
export const ESEWA_SUCCESS_URL =
  process.env.ESEWA_SUCCESS_URL || `${CLIENT_ORIGIN}/esewa/success`
export const ESEWA_FAILURE_URL =
  process.env.ESEWA_FAILURE_URL || `${CLIENT_ORIGIN}/esewa/failure`

export const SMTP_HOST = process.env.SMTP_HOST || 'localhost'
export const SMTP_PORT = process.env.SMTP_PORT || '587'
export const SMTP_SECURE = process.env.SMTP_SECURE || 'false'
export const SMTP_USER = process.env.SMTP_USER || ''
export const SMTP_PASS = process.env.SMTP_PASS || ''
export const EMAIL_FROM = process.env.EMAIL_FROM || 'Aakaran <no-reply@aakaran.com>'
export const BRAND_NAME = process.env.BRAND_NAME || 'Aakaran'
