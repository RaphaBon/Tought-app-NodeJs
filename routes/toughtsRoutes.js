const express = require('express')
const router = express.Router()
const ToughtController = require('../controllers/ToughtController')

//helpers
const checkAuth = require('../helpers/auth').checkAuth

//Controller

router.get('/add', checkAuth, ToughtController.createToughts)
router.post('/add', checkAuth, ToughtController.createToughtsSave)
// id dinamico
router.get('/edit/:id', checkAuth, ToughtController.updateToughts)

router.post('/edit', checkAuth, ToughtController.updateToughtsSave)
router.post('/remove', checkAuth, ToughtController.removeToughts)
router.get('/dashboard', checkAuth, ToughtController.dashboard)
router.get('/', ToughtController.showToughts)


module.exports = router