import { Router } from 'express'
import { requireAuth, requireAdmin } from '../middleware/auth.js'
import {
  adminDeleteAddress,
  adminUpdateAddress,
  createAddress,
  deleteAddress,
  getMyAddresses,
  listAllAddresses,
  updateAddress,
} from '../controllers/address.controller.js'

const router = Router()

router.use(requireAuth)

router.get('/admin', requireAdmin, listAllAddresses)
router.put('/admin/:id', requireAdmin, adminUpdateAddress)
router.delete('/admin/:id', requireAdmin, adminDeleteAddress)

router.get('/', getMyAddresses)
router.post('/', createAddress)
router.put('/:id', updateAddress)
router.delete('/:id', deleteAddress)

export default router
